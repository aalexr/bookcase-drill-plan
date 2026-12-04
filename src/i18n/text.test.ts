import { describe, expect, it } from 'bun:test';
import { computePlan } from '../geometry/plan';
import { DEFAULTS } from '../geometry/settings';
import type { Settings } from '../geometry/types';
import { de } from './de';
import { en } from './en';
import { ru } from './ru';
import {
  boreEdge,
  boreLabel,
  cutListTsv,
  detectLang,
  holeLabel,
  holeSize,
  panelNote,
  settingsSummary,
  textFor,
  warningText,
} from './text';

const EN = textFor('en');
const DE = textFor('de');
const RU = textFor('ru');
const plan = (over: Partial<Settings> = {}) =>
  computePlan({ ...DEFAULTS, ...over });

/** Walk two message trees side by side, calling `visit` for every leaf. */
function walk(
  a: unknown,
  b: unknown,
  path: string,
  visit: (path: string, a: unknown, b: unknown) => void,
) {
  if (a && typeof a === 'object' && !Array.isArray(a)) {
    expect(Object.keys(b as object).sort(), path).toEqual(
      Object.keys(a).sort(),
    );
    for (const k of Object.keys(a))
      walk(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k],
        `${path}.${k}`,
        visit,
      );
  } else {
    visit(path, a, b);
  }
}

describe.each([
  ['German', de],
  ['Russian', ru],
])('%s message catalogue', (_, cat) => {
  it('has the same keys and kinds of values as English, and nothing is empty', () => {
    walk(en, cat, 'm', (path, a, b) => {
      expect(typeof b, path).toBe(typeof a);
      if (Array.isArray(a))
        expect((b as unknown[]).length, path).toBe(a.length);
      if (typeof b === 'string') expect(b.trim(), path).not.toBe('');
    });
  });

  it('has no English text left', () => {
    const sameOnPurpose = new Set([
      'm.cut.bandNone',
      'm.panel.faces.none',
      // Door counts are bare digits in every language.
      'm.form.doorOptions.1',
      'm.form.doorOptions.2',
    ]);
    const leftovers: string[] = [];
    walk(en, cat, 'm', (path, a, b) => {
      if (typeof a === 'string' && a === b && !sameOnPurpose.has(path))
        leftovers.push(path);
      if (Array.isArray(a))
        a.forEach((v, i) => {
          if (v === (b as unknown[])[i]) leftovers.push(`${path}[${i}]`);
        });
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
    const bolt = side.holes.find((h) => h.purpose === 'camBolt')!;
    expect(holeLabel(EN, bolt)).toBe('Cam bolt · Bottom');
    expect(holeLabel(DE, bolt)).toBe('Exzenterbolzen · Unterboden');
  });

  it('numbers fixed shelves only when there are several', () => {
    const p2 = plan({ F: 2 });
    const labels = p2.panels[0].holes
      .filter((h) => h.purpose === 'dowel')
      .map((h) => holeLabel(DE, h));
    expect(labels).toContain('Holzdübel · Fester Boden 2');
    expect(
      holeLabel(
        DE,
        side.holes.find((h) => h.part?.kind === 'fixed')!,
      ),
    ).toBe('Exzenterbolzen · Fester Boden');
  });

  it('labels cam housings and end bores', () => {
    expect(holeLabel(DE, top.holes[0])).toBe('Exzentergehäuse · links');
    expect(boreLabel(DE, top.bores[0])).toBe('Bolzenbohrung');
    expect(boreLabel(EN, top.bores[0])).toBe('Cam bolt bore');
  });

  it('explains each panel', () => {
    expect(panelNote(DE, top, p.s)).toMatch(
      /^Die Exzentergehäuse kommen in die Unterseite/,
    );
    expect(panelNote(EN, p.panels[2], p.s)).toMatch(/in the top face/);
    const screw = plan({ joint: 'screw' });
    expect(panelNote(DE, screw.panels[0], screw.s)).toMatch(/ansenken/);
    expect(panelNote(EN, screw.panels[1], screw.s)).toMatch(
      /^All holes go straight into the end edges/,
    );
  });
});

describe('warnings', () => {
  it('fills in numbers in the right format', () => {
    const w = plan({ W: 1000 }).warn[0];
    expect(warningText(EN, w)).toMatch(/^Shelves span 964 mm/);
    expect(warningText(DE, w)).toMatch(
      /^Die Böden sind zwischen den Seitenwänden 964 mm lang/,
    );
    expect(
      warningText(DE, { code: 'shortCompartment', height: 150.5 }),
    ).toMatch(/nur 150,5 mm hoch/);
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
    const s = {
      ...DEFAULTS,
      F: 2,
      A: 1,
      joint: 'screw' as const,
      back: 'none' as const,
    };
    expect(settingsSummary(EN, s).slice(2)).toEqual([
      '2 fixed shelves, 1 adjustable shelf',
      'Confirmat screws',
      'No back panel',
    ]);
    expect(settingsSummary(DE, s).slice(2)).toEqual([
      '2 feste Böden, 1 Einlegeboden',
      'Konfirmatschrauben',
      'Keine Rückwand',
    ]);
  });

  it('uses Russian plural forms', () => {
    expect(settingsSummary(RU, DEFAULTS).slice(0, 3)).toEqual([
      '800 × 2020 × 280 мм снаружи',
      'плита 18 мм',
      '1 неподвижная полка, 4 переставные полки',
    ]);
    expect(RU.m.print.shelves(5, 21)).toBe(
      '5 неподвижных полок, 21 переставная полка',
    );
    expect(RU.m.print.shelves(11, 12)).toBe(
      '11 неподвижных полок, 12 переставных полок',
    );
  });
});

describe('cut list for spreadsheets', () => {
  it('writes German headings, part names and decimal commas', () => {
    const tsv = cutListTsv(DE, [
      { part: 'side', qty: 2, a: 2020, b: 280, t: 18, band: 'front' },
      { part: 'back', qty: 1, a: 2018, b: 798.5, t: 3, band: 'none' },
    ]).split('\n');
    expect(tsv[0]).toBe('Teil\tAnzahl\tLänge\tBreite\tStärke\tKante');
    expect(tsv[1]).toBe('Seitenwand\t2\t2020\t280\t18\tVorderkante');
    expect(tsv[2]).toBe('Rückwand (Hartfaserplatte)\t1\t2018\t798,5\t3\t—');
  });

  it('uses a decimal comma in Russian', () => {
    expect(
      cutListTsv(RU, [
        { part: 'back', qty: 1, a: 2018, b: 798.5, t: 3, band: 'none' },
      ]).split('\n')[1],
    ).toBe('Задняя стенка (ДВП)\t1\t2018\t798,5\t3\t—');
  });

  it('keeps the English version', () => {
    expect(cutListTsv(EN, plan().cut).split('\n')[1]).toBe(
      'Side\t2\t2020\t280\t18\tFront edge',
    );
  });
});

describe('language detection', () => {
  it('prefers a saved choice, then the browser languages, then English', () => {
    expect(detectLang('de', ['en-US'])).toBe('de');
    expect(detectLang(null, ['de-DE', 'en'])).toBe('de');
    expect(detectLang(null, ['fr-FR', 'de-AT'])).toBe('de');
    expect(detectLang(null, ['fr-FR'])).toBe('en');
    expect(detectLang('xx', [])).toBe('en');
    expect(detectLang('ru', ['de-DE'])).toBe('ru');
    expect(detectLang(null, ['ru-RU', 'en'])).toBe('ru');
  });
});

describe('end-edge bores', () => {
  it('gives the distance from the face (half the board thickness)', () => {
    expect(en.panel.endEdge('left', textFor('en').n(18 / 2))).toBe(
      'Left end edge, centred (9\u00a0mm)',
    );
    expect(de.panel.endEdge('right', textFor('de').n(19 / 2))).toBe(
      'Rechte Stirnkante, mittig (9,5\u00a0mm)',
    );
  });
});

describe('doors', () => {
  const p = plan({ doors: 2 });
  const side = p.panels.find((x) => x.key === 'side')!;
  const door = p.panels.find((x) => x.key === 'door')!;

  it('labels hinge cups and mounting-plate holes', () => {
    expect(holeLabel(DE, door.holes[0])).toBe('Topfbohrung · Scharnier 1');
    expect(holeLabel(EN, door.holes[4])).toBe('Hinge cup · hinge 5');
    const plate = side.holes.find((h) => h.purpose === 'hingePlate')!;
    expect(holeLabel(DE, plate)).toBe('Montageplatte · Scharnier 1');
    expect(plate).toMatchObject({ sharedPin: true, depth: 11 });
    expect(panelNote(DE, side, p.s)).toMatch(/dieses Loch auf 11 mm bohren\.$/);
  });

  it('explains the door sheet and the reversible single door', () => {
    expect(panelNote(DE, door, p.s)).toMatch(
      /Scharnierkante zu sich.*spiegelbildliches Paar/,
    );
    const single = plan({ doors: 1, W: 500 });
    expect(panelNote(EN, single.panels[0], single.s)).toMatch(
      /can hang left or right\. Where a mounting-plate hole lands on a shelf-pin hole, drill that hole to 11 mm\.$/,
    );
    expect(
      panelNote(
        EN,
        single.panels.find((x) => x.key === 'door')!,
        single.s,
      ),
    ).not.toMatch(/mirrored pair/);
  });

  it('adds the doors to the print summary and the cut list', () => {
    expect(settingsSummary(DE, p.s, p.doors).at(-1)).toBe(
      '2 Türen, volle Höhe',
    );
    const lower = plan({ doors: 1, doorHeight: 'lower' });
    expect(settingsSummary(EN, lower.s, lower.doors).at(-1)).toBe(
      '1 door, lower compartment',
    );
    expect(
      cutListTsv(DE, p.cut)
        .split('\n')
        .find((l) => l.startsWith('Tür')),
    ).toBe('Tür\t2\t2016\t397\t18\tRundum');
  });

  it('translates the door warnings', () => {
    expect(warningText(DE, { code: 'doorTooWide', width: 797 })).toMatch(
      /^Eine einzelne Tür mit 797 mm Breite/,
    );
    expect(warningText(EN, { code: 'doorsNeedFixedShelf' })).toMatch(
      /at least one fixed shelf/,
    );
  });
});

describe('plinth', () => {
  const p = plan({ P: 80 });
  const bottom = p.panels.find((x) => x.key === 'bottom')!;
  const rail = p.panels.find((x) => x.key === 'plinth')!;

  it('labels the rail, its top-edge bores and the dowel holes under the bottom panel', () => {
    expect(DE.m.panel.names.plinth).toBe('Sockelblende');
    expect(boreEdge(DE, rail.bores[0], 18)).toBe(
      'Obere Kante, mittig (9\u00a0mm)',
    );
    expect(boreEdge(EN, bottom.bores[0], 18)).toBe(
      'Left end edge, centred (9\u00a0mm)',
    );
    expect(
      holeLabel(
        DE,
        bottom.holes.find((h) => h.purpose === 'plinthDowel')!,
      ),
    ).toBe('Holzdübel für Sockelblende');
  });

  it('explains the rail and the extra holes in the bottom panel', () => {
    expect(panelNote(EN, rail, p.s)).toMatch(
      /The rail sits 20 mm behind the front edge\.$/,
    );
    expect(panelNote(DE, bottom, p.s)).toMatch(
      /Dübelbohrungen für die Sockelblende, 29 mm von der Vorderkante/,
    );
    expect(
      panelNote(
        EN,
        p.panels.find((x) => x.key === 'top')!,
        p.s,
      ),
    ).not.toMatch(/plinth/);
  });

  it('adds the plinth to the print summary and the cut list', () => {
    expect(settingsSummary(DE, p.s, p.doors).at(-1)).toBe('80 mm Sockel');
    expect(
      cutListTsv(EN, p.cut)
        .split('\n')
        .find((l) => l.startsWith('Plinth')),
    ).toBe('Plinth rail\t1\t764\t80\t18\t—');
  });
});

describe('back panel in a groove', () => {
  const p = plan({ back: 'groove' });
  const side = p.panels.find((x) => x.key === 'side')!;
  const top = p.panels.find((x) => x.key === 'top')!;
  const fixed = p.panels.find((x) => x.key === 'fixed')!;

  it('mentions the groove on the panels that have one', () => {
    expect(panelNote(EN, side, p.s)).toMatch(
      /runs the full length, 10 mm from the back edge\. Cut it with a router or table saw before drilling\.$/,
    );
    expect(panelNote(DE, top, p.s)).toMatch(
      /Nut für die Rückwand läuft über die ganze Länge, 10 mm von der Hinterkante/,
    );
    expect(panelNote(EN, fixed, p.s)).not.toMatch(/groove/);
  });

  it('explains the shallower shelves in the cut-list hint', () => {
    expect(EN.m.cut.hint(EN.n(DEFAULTS.D - p.adjD), true)).toMatch(
      /24 mm shallower so they sit back from the front and clear the back panel\. Fixed shelves stop in front of the back panel too\.$/,
    );
    expect(DE.m.cut.hint('10', false)).toMatch(
      /10 mm schmaler, damit sie hinter der Vorderkante zurückstehen\.$/,
    );
  });

  it('names the groove in the print summary and the table', () => {
    expect(settingsSummary(DE, p.s, p.doors)).toContain(
      '3 mm Hartfaserplatte als Rückwand in Nut',
    );
    expect(DE.m.panel.grooveSize(DE.n(4), DE.n(8))).toBe('4 breit × 8 tief');
    expect(EN.m.panel.grooveRange(EN.n(266), EN.n(270))).toBe('266 to 270');
  });
});
