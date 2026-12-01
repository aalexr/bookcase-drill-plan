import { describe, expect, it } from 'vitest';
import { computePlan } from '../geometry/plan';
import { DEFAULTS } from '../geometry/settings';
import type { Settings } from '../geometry/types';
import { de } from './de';
import { en } from './en';
import {
  boreLabel, cutListTsv, detectLang, holeLabel, holeSize, panelNote, settingsSummary, textFor, warningText,
} from './text';

const EN = textFor('en');
const DE = textFor('de');
const plan = (over: Partial<Settings> = {}) => computePlan({ ...DEFAULTS, ...over });

/** Walk two message trees side by side, calling `visit` for every leaf. */
function walk(a: unknown, b: unknown, path: string, visit: (path: string, a: unknown, b: unknown) => void) {
  if (a && typeof a === 'object' && !Array.isArray(a)) {
    expect(Object.keys(b as object).sort(), path).toEqual(Object.keys(a).sort());
    for (const k of Object.keys(a)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`, visit);
  } else {
    visit(path, a, b);
  }
}

describe('message catalogues', () => {
  it('German has the same keys and kinds of values as English, and nothing is empty', () => {
    walk(en, de, 'm', (path, a, b) => {
      expect(typeof b, path).toBe(typeof a);
      if (Array.isArray(a)) expect((b as unknown[]).length, path).toBe(a.length);
      if (typeof b === 'string') expect(b.trim(), path).not.toBe('');
    });
  });

  it('has no English text left in the German catalogue', () => {
    const sameOnPurpose = new Set(['m.cut.bandNone', 'm.panel.faces.none']);
    const leftovers: string[] = [];
    walk(en, de, 'm', (path, a, b) => {
      if (typeof a === 'string' && a === b && !sameOnPurpose.has(path)) leftovers.push(path);
      if (Array.isArray(a)) a.forEach((v, i) => { if (v === (b as unknown[])[i]) leftovers.push(`${path}[${i}]`); });
    });
    expect(leftovers).toEqual([]);
  });
});

describe('numbers', () => {
  it('uses a decimal comma in German', () => {
    expect(DE.n(13.5)).toBe('13,5');
    expect(EN.n(13.5)).toBe('13.5');
    expect(holeSize(DE, { dia: 15, depth: 13.5 })).toBe('Ø15 × 13,5');
    expect(holeSize(DE, { dia: 7, depth: 'through' })).toBe('Ø7 × durch');
    expect(holeSize(EN, { dia: 7, depth: 'through' })).toBe('Ø7 × through');
  });
});

describe('hole and panel labels', () => {
  const p = plan();
  const side = p.panels[0];
  const top = p.panels[1];

  it('names side-panel holes after the panel they join', () => {
    const bolt = side.holes.find(h => h.purpose === 'camBolt')!;
    expect(holeLabel(EN, bolt)).toBe('Cam bolt · Bottom');
    expect(holeLabel(DE, bolt)).toBe('Exzenterbolzen · Unterboden');
  });

  it('numbers fixed shelves only when there are several', () => {
    const p2 = plan({ F: 2 });
    const labels = p2.panels[0].holes.filter(h => h.purpose === 'dowel').map(h => holeLabel(DE, h));
    expect(labels).toContain('Holzdübel · Fester Boden 2');
    expect(holeLabel(DE, side.holes.find(h => h.part?.kind === 'fixed')!)).toBe('Exzenterbolzen · Fester Boden');
  });

  it('labels cam housings and end bores', () => {
    expect(holeLabel(DE, top.holes[0])).toBe('Exzentergehäuse · links');
    expect(boreLabel(DE, top.bores[0])).toBe('Bolzenbohrung');
    expect(boreLabel(EN, top.bores[0])).toBe('Cam bolt bore');
  });

  it('explains each panel', () => {
    expect(panelNote(DE, top, p.s)).toMatch(/^Die Exzentergehäuse kommen in die Unterseite/);
    expect(panelNote(EN, p.panels[2], p.s)).toMatch(/in the top face/);
    const screw = plan({ joint: 'screw' });
    expect(panelNote(DE, screw.panels[0], screw.s)).toMatch(/ansenken/);
    expect(panelNote(EN, screw.panels[1], screw.s)).toMatch(/^All holes go straight into the end edges/);
  });
});

describe('warnings', () => {
  it('fills in numbers in the right format', () => {
    const w = plan({ W: 1000 }).warn[0];
    expect(warningText(EN, w)).toMatch(/^Shelves span 964 mm/);
    expect(warningText(DE, w)).toMatch(/^Die Böden sind zwischen den Seitenwänden 964 mm lang/);
    expect(warningText(DE, { code: 'shortCompartment', height: 150.5 })).toMatch(/nur 150,5 mm hoch/);
    expect(warningText(DE, { code: 'tipOver' })).toBe(de.warnings.tipOver);
  });
});

describe('print summary', () => {
  it('describes the default bookcase', () => {
    expect(settingsSummary(EN, DEFAULTS)).toEqual([
      '800 × 2020 × 280 mm outside',
      '18 mm board',
      '1 fixed shelf, 4 adjustable shelves',
      'Cam locks + dowels, cams 34 mm from the panel end',
      '3 mm hardboard back',
    ]);
    expect(settingsSummary(DE, DEFAULTS)).toEqual([
      '800 × 2020 × 280 mm außen',
      '18 mm Platte',
      '1 fester Boden, 4 Einlegeböden',
      'Exzenterverbinder + Dübel, Exzenter 34 mm von der Stirnkante',
      '3 mm Hartfaserplatte als Rückwand',
    ]);
  });

  it('handles plurals, other joints and no back', () => {
    const s = { ...DEFAULTS, F: 2, A: 1, joint: 'screw' as const, back: 'none' as const };
    expect(settingsSummary(EN, s).slice(2)).toEqual(['2 fixed shelves, 1 adjustable shelf', 'Confirmat screws', 'No back panel']);
    expect(settingsSummary(DE, s).slice(2)).toEqual(['2 feste Böden, 1 Einlegeboden', 'Konfirmatschrauben', 'Keine Rückwand']);
  });
});

describe('cut list for spreadsheets', () => {
  it('writes German headings, part names and decimal commas', () => {
    const tsv = cutListTsv(DE, [
      { part: 'side', qty: 2, a: 2020, b: 280, t: 18, band: true },
      { part: 'back', qty: 1, a: 2018, b: 798.5, t: 3, band: false },
    ]).split('\n');
    expect(tsv[0]).toBe('Teil\tAnzahl\tLänge\tBreite\tStärke\tKante');
    expect(tsv[1]).toBe('Seitenwand\t2\t2020\t280\t18\tVorderkante');
    expect(tsv[2]).toBe('Rückwand (Hartfaserplatte)\t1\t2018\t798,5\t3\t—');
  });

  it('keeps the English version', () => {
    expect(cutListTsv(EN, plan().cut).split('\n')[1]).toBe('Side\t2\t2020\t280\t18\tFront edge');
  });
});

describe('language detection', () => {
  it('prefers a saved choice, then the browser languages, then English', () => {
    expect(detectLang('de', ['en-US'])).toBe('de');
    expect(detectLang(null, ['de-DE', 'en'])).toBe('de');
    expect(detectLang(null, ['fr-FR', 'de-AT'])).toBe('de');
    expect(detectLang(null, ['fr-FR'])).toBe('en');
    expect(detectLang('xx', [])).toBe('en');
  });
});

describe('end-edge bores', () => {
  it('gives the distance from the face (half the board thickness)', () => {
    expect(en.panel.endEdge('left', textFor('en').n(18 / 2))).toBe('Left end edge, centred (9 mm)');
    expect(de.panel.endEdge('right', textFor('de').n(19 / 2))).toBe('Rechte Stirnkante, mittig (9,5 mm)');
  });
});
