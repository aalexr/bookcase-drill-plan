import { describe, expect, it } from 'bun:test';
import { computePlan } from './plan';
import { PLINTH, plinthDowelXs } from './plinth';
import { DEFAULTS, clampSetting } from './settings';
import type { Settings } from './types';

const plan = (over: Partial<Settings> = {}) =>
  computePlan({ ...DEFAULTS, ...over });
const panel = (p: ReturnType<typeof plan>, key: string) =>
  p.panels.find((x) => x.key === key);

describe('no plinth (default)', () => {
  it('keeps the bottom panel on the floor and adds no rail', () => {
    const p = plan();
    expect(p.hz[0].yc).toBe(9);
    expect(panel(p, 'plinth')).toBeUndefined();
    expect(p.cut.some((r) => r.part === 'plinth')).toBe(false);
    expect(p.holeCount).toBe(276);
  });
});

describe('80 mm plinth on 800 × 2020 × 280', () => {
  const p = plan({ P: 80 });

  it('raises the bottom panel and shares the remaining height between the compartments', () => {
    expect(p.hz.map((h) => h.yc)).toEqual([89, 1050, 2011]);
    expect(p.c).toBe(943);
    expect(p.comps).toEqual([
      { lo: 98, hi: 1041 },
      { lo: 1059, hi: 2002 },
    ]);
  });

  it('moves the bottom joint holes and the shelf-pin rows up on the side panels', () => {
    const side = panel(p, 'side')!;
    expect(
      side.holes.filter((h) => h.part?.kind === 'bottom').map((h) => h.x),
    ).toEqual([89, 89, 89, 89]);
    expect(side.pinGroups.map((g) => [g.start, g.rows])).toEqual([
      [170, 26],
      [1131, 26],
    ]);
  });

  it('dowels the rail to the underside of the bottom panel', () => {
    expect(plinthDowelXs(764)).toEqual([50, 216, 382, 548, 714]);
    const under = panel(p, 'bottom')!.holes.filter(
      (h) => h.purpose === 'plinthDowel',
    );
    expect(under.map((h) => h.x)).toEqual([50, 216, 382, 548, 714]);
    // On the rail's centre line: 20 mm setback + half the 18 mm rail
    expect(
      under.every(
        (h) =>
          h.y === 29 && h.face === 'underside' && h.dia === 8 && h.depth === 12,
      ),
    ).toBe(true);
  });

  it('drills matching holes into the top edge of the rail', () => {
    const rail = panel(p, 'plinth')!;
    expect(rail).toMatchObject({
      qty: 1,
      len: 764,
      dep: 80,
      face: 'none',
      refEdge: 'floor',
      holes: [],
    });
    expect(rail.bores.map((b) => b.x)).toEqual([50, 216, 382, 548, 714]);
    expect(rail.bores[0]).toMatchObject({
      end: 'top',
      dia: 8,
      depth: 20,
      purpose: 'dowel',
    });
  });

  it('keeps the plinth dowels clear of the cam fittings in the same panel', () => {
    for (const B of [24, 34] as const) {
      const bottom = panel(plan({ P: 80, B }), 'bottom')!;
      const dowels = bottom.holes.filter((h) => h.purpose === 'plinthDowel');
      const cams = bottom.holes.filter((h) => h.purpose === 'camHousing');
      for (const d of dowels) {
        for (const c of cams)
          expect(Math.hypot(d.x - c.x, d.y - c.y)).toBeGreaterThan(
            d.dia / 2 + c.dia / 2,
          );
        // Cam bolt bores run in from each end as far as B
        expect(Math.min(d.x, 764 - d.x) - d.dia / 2).toBeGreaterThan(B + 4);
      }
    }
  });

  it('adds the rail to the cut list and its dowels to the hardware', () => {
    expect(p.cut.find((r) => r.part === 'plinth')).toEqual({
      part: 'plinth',
      qty: 1,
      a: 764,
      b: 80,
      t: 18,
      band: 'none',
    });
    expect(Object.fromEntries(p.hw).dowel).toBe(12 + 5);
    // 4 fewer pin holes (26 rows instead of 27 per compartment), 5 + 5 plinth dowel holes
    expect(p.holeCount).toBe(276 - 4 * 2 + 10);
  });

  it('starts the doors above the plinth', () => {
    const d = plan({ P: 80, doors: 2 }).doors!;
    expect([d.bottom, d.top, d.height]).toEqual([82, 2018, 1936]);
    expect(d.hinges).toHaveLength(4);
    expect(d.hinges[0]).toBeGreaterThanOrEqual(82 + 50);
  });

  it('uses fewer dowels on narrow rails', () => {
    expect(plinthDowelXs(300 - 36)).toEqual([50, 214]);
    expect(PLINTH.setback).toBe(20);
  });
});

describe('plinth height input', () => {
  it('is 0 or between 40 and 150 mm, in whole millimetres', () => {
    expect(clampSetting('P', '0')).toBe(0);
    expect(clampSetting('P', '20')).toBe(40);
    expect(clampSetting('P', '75.4')).toBe(75);
    expect(clampSetting('P', '500')).toBe(150);
    expect(clampSetting('P', '')).toBe(0);
  });
});
