import { describe, expect, it } from 'vitest';
import { adjustableShelfPositions, computePlan, cutListTsv, holeSpecs, jointPositions } from './plan';
import { DEFAULTS, clampSetting, sanitize } from './settings';
import { dimTxt, fmt, settingsSummary } from './format';
import type { Settings } from './types';

const plan = (over: Partial<Settings> = {}) => computePlan({ ...DEFAULTS, ...over });
const panel = (p: ReturnType<typeof plan>, key: string) => {
  const found = p.panels.find(x => x.key === key);
  if (!found) throw new Error('no panel ' + key);
  return found;
};

describe('default bookcase (800 × 2020 × 280, 18 mm, cam locks)', () => {
  const p = plan();

  it('puts horizontal panels between the sides', () => {
    expect(p.L).toBe(764);
    expect(p.hz.map(h => h.yc)).toEqual([9, 1010, 2011]);
    expect(p.c).toBe(983);
  });

  it('places side-panel joint holes on each panel centre line', () => {
    const side = panel(p, 'side');
    const bottomBolts = side.holes.filter(h => h.type === 'cam' && h.x === 9);
    expect(bottomBolts.map(h => h.y)).toEqual([37, 243]);
    expect(bottomBolts[0]).toMatchObject({ dia: 5, depth: 11 });
    const dowels = side.holes.filter(h => h.type === 'dowel' && h.x === 1010);
    expect(dowels.map(h => h.y)).toEqual([69, 211]);
    expect(dowels[0]).toMatchObject({ dia: 8, depth: 12 });
  });

  it('centres shelf-pin rows in each compartment on a 32 mm grid', () => {
    const side = panel(p, 'side');
    expect(side.pinGroups).toEqual([
      { start: 94, rows: 27, comp: 1, cols: [37, 243] },
      { start: 1095, rows: 27, comp: 2, cols: [37, 243] },
    ]);
    const pins = side.holes.filter(h => h.type === 'pin');
    expect(pins).toHaveLength(2 * 27 * 2);
    expect(pins[0]).toMatchObject({ dia: 5, depth: 10 });
  });

  it('keeps pin holes at least 64 mm from fixed panels', () => {
    const side = panel(p, 'side');
    for (const g of side.pinGroups) {
      const cp = p.comps[g.comp - 1];
      expect(g.start - cp.lo).toBeGreaterThanOrEqual(64);
      expect(cp.hi - (g.start + (g.rows - 1) * 32)).toBeGreaterThanOrEqual(64);
    }
  });

  it('drills cam housings 34 mm from each end of horizontal panels', () => {
    const top = panel(p, 'top');
    expect(top.face).toBe('Underside');
    expect(panel(p, 'bottom').face).toBe('Top face');
    expect(top.holes.map(h => [h.x, h.y])).toEqual([[34, 37], [34, 243], [730, 37], [730, 243]]);
    expect(top.holes[0]).toMatchObject({ dia: 15, depth: 13.5 });
    const leftBores = top.bores.filter(b => b.end === 'left');
    expect(leftBores.map(b => [b.type, b.y, b.dia, b.depth])).toEqual([
      ['cam', 37, 8, 34], ['cam', 243, 8, 34], ['dowel', 69, 8, 20], ['dowel', 211, 8, 20],
    ]);
  });

  it('counts holes, board and edge banding', () => {
    expect(p.holeCount).toBe(276);
    expect(p.boardArea).toBeCloseTo(2.596, 3);
    expect(p.bandLen).toBeCloseTo(9.38, 2);
  });

  it('builds the cut list', () => {
    expect(p.cut).toEqual([
      { part: 'Side', qty: 2, a: 2020, b: 280, t: 18, band: 'Front edge' },
      { part: 'Top', qty: 1, a: 764, b: 280, t: 18, band: 'Front edge' },
      { part: 'Bottom', qty: 1, a: 764, b: 280, t: 18, band: 'Front edge' },
      { part: 'Fixed shelf', qty: 1, a: 764, b: 280, t: 18, band: 'Front edge' },
      { part: 'Adjustable shelf', qty: 4, a: 762, b: 270, t: 18, band: 'Front edge' },
      { part: 'Back panel (hardboard)', qty: 1, a: 2018, b: 798, t: 3, band: '—' },
    ]);
    expect(cutListTsv(p.cut).split('\n')[1]).toBe('Side\t2\t2020\t280\t18\tFront edge');
  });

  it('lists hardware', () => {
    expect(Object.fromEntries(p.hw)).toEqual({
      'Cam lock housings, Ø15 (e.g. Minifix 15)': 12,
      'Screw-in cam bolts for Ø5 holes': 12,
      'Wooden dowels Ø8 × 30': 12,
      'Shelf pins Ø5': 16,
      'Panel nails ~20 mm (about every 100 mm)': 80,
      'Wall anchor kit (tip-over restraint)': 1,
    });
  });

  it('only warns about tipping over', () => {
    expect(p.warn).toEqual(['A bookcase this tall can tip over. Anchor it to the wall.']);
  });
});

describe('joint layouts', () => {
  it('adds dowels beside cams only when there is room', () => {
    expect(jointPositions(280, 'cam')).toEqual({ cams: [37, 243], dowels: [69, 211], screws: [] });
    expect(jointPositions(150, 'cam').dowels).toEqual([]);
    expect(jointPositions(500, 'cam').dowels).toEqual([69, 250, 431]);
  });

  it('uses two dowels, plus a middle one in deep cases', () => {
    // A middle dowel once the outer two are at least 200 mm apart
    expect(jointPositions(270, 'dowel').dowels).toEqual([37, 233]);
    expect(jointPositions(280, 'dowel').dowels).toEqual([37, 140, 243]);
  });

  it('puts Confirmat screws through the sides', () => {
    const p = plan({ joint: 'screw' });
    const side = panel(p, 'side');
    expect(side.holes.filter(h => h.type === 'screw')[0]).toMatchObject({ dia: 7, depth: 'through' });
    expect(panel(p, 'top').holes).toEqual([]);
    expect(panel(p, 'top').face).toBe('—');
    expect(panel(p, 'top').bores[0]).toMatchObject({ type: 'screw', dia: 5, depth: 34 });
  });

  it('uses the 24 mm cam distance when chosen', () => {
    expect(panel(plan({ B: 24 }), 'top').holes.map(h => h.x)).toEqual([24, 24, 740, 740]);
  });

  it('scales hole depths with board thickness', () => {
    expect(holeSpecs(16, 34).cam.depth).toBe(12.5);
    expect(holeSpecs(19, 34).cam.depth).toBe(14);
    expect(holeSpecs(16, 34).dowelFace.depth).toBe(10);
    expect(holeSpecs(16, 34).dowelEnd.depth).toBe(22);
  });
});

describe('shelves', () => {
  it('splits the inside height evenly between fixed shelves', () => {
    const p = plan({ F: 2 });
    expect(p.hz.map(h => h.name)).toEqual(['Bottom', 'Fixed shelf 1', 'Fixed shelf 2', 'Top']);
    const heights = p.comps.map(c => c.hi - c.lo);
    heights.forEach(h => expect(h).toBeCloseTo(p.c, 6));
  });

  it('leaves out the fixed shelf sheet when there are none', () => {
    expect(plan({ F: 0 }).panels.map(x => x.key)).toEqual(['side', 'top', 'bottom']);
  });

  it('skips pin holes when turned off', () => {
    const side = panel(plan({ pins: false }), 'side');
    expect(side.pinGroups).toEqual([]);
    expect(side.holes.some(h => h.type === 'pin')).toBe(false);
  });

  it('spreads adjustable shelves over the compartments', () => {
    const ys = adjustableShelfPositions(plan());
    expect(ys).toHaveLength(4);
    expect(ys.filter(y => y < 1001)).toHaveLength(2);
  });
});

describe('warnings', () => {
  it('warns about sagging wide shelves', () => {
    expect(plan({ W: 1000 }).warn[0]).toMatch(/span 964 mm/);
  });
  it('warns about short compartments', () => {
    expect(plan({ H: 900, F: 4 }).warn.some(w => w.includes('only'))).toBe(true);
  });
  it('warns that cam locks need thick board', () => {
    expect(plan({ T: 12 }).warn.some(w => w.includes('at least 15 mm'))).toBe(true);
  });
  it('warns when there is no room for dowels', () => {
    expect(plan({ D: 150 }).warn.some(w => w.includes('too shallow'))).toBe(true);
  });
  it('does not ask for a wall anchor on low cases', () => {
    const p = plan({ H: 900 });
    expect(p.warn.some(w => w.includes('tip over'))).toBe(false);
    expect(p.hw.some(([n]) => n.includes('Wall anchor'))).toBe(false);
  });
});

describe('settings', () => {
  it('clamps and rounds input', () => {
    expect(clampSetting('W', '5000')).toBe(1200);
    expect(clampSetting('W', 'abc')).toBe(800);
    expect(clampSetting('F', '2.6')).toBe(3);
  });
  it('sanitizes stored settings', () => {
    expect(sanitize({ W: 900, joint: 'nails', B: 99, pins: false })).toEqual({ ...DEFAULTS, W: 900, pins: false });
    expect(sanitize(null)).toEqual(DEFAULTS);
  });
});

describe('print summary', () => {
  it('describes the default bookcase', () => {
    expect(settingsSummary(DEFAULTS)).toEqual([
      '800 × 2020 × 280 mm outside',
      '18 mm board',
      '1 fixed shelf, 4 adjustable shelves',
      'Cam locks + dowels, cams 34 mm from the panel end',
      '3 mm hardboard back',
    ]);
  });
  it('describes other joints and no back', () => {
    const s = settingsSummary({ ...DEFAULTS, F: 0, A: 1, joint: 'screw', back: 'none' });
    expect(s[2]).toBe('0 fixed shelves, 1 adjustable shelf');
    expect(s[3]).toBe('Confirmat screws');
    expect(s[4]).toBe('No back panel');
  });
});

describe('formatting', () => {
  it('formats millimetres', () => {
    expect(fmt(1010)).toBe('1010');
    expect(fmt(13.5)).toBe('13.5');
    expect(fmt(2.96)).toBe('3');
    expect(dimTxt({ dia: 7, depth: 'through' })).toBe('Ø7 × through');
  });
});
