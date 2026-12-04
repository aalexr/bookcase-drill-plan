import { describe, expect, it } from 'bun:test';
import { computePlan } from './plan';
import { DOOR, hingeCount } from './doors';
import { DEFAULTS } from './settings';
import type { Settings } from './types';

const plan = (over: Partial<Settings> = {}) =>
  computePlan({ ...DEFAULTS, ...over });
const sideOf = (p: ReturnType<typeof plan>) =>
  p.panels.find((x) => x.key === 'side')!;
const doorOf = (p: ReturnType<typeof plan>) =>
  p.panels.find((x) => x.key === 'door');

describe('no doors (default)', () => {
  it('leaves the open bookcase unchanged', () => {
    const p = plan();
    expect(p.doors).toBeNull();
    expect(doorOf(p)).toBeUndefined();
    expect(p.holeCount).toBe(276);
    expect(sideOf(p).holes.some((h) => h.type === 'hinge')).toBe(false);
  });
});

describe('two full-height doors on 800 × 2020 × 280', () => {
  const p = plan({ doors: 2 });
  const d = p.doors!;

  it('sizes the doors with 1.5 mm side gaps, 3 mm between and 2 mm top and bottom', () => {
    expect(d.count).toBe(2);
    expect(d.width).toBe(397);
    expect(d.height).toBe(2016);
    expect([d.bottom, d.top]).toEqual([2, 2018]);
    expect(d.lower).toBe(false);
    expect(d.xs).toEqual([1.5, 401.5]);
  });

  it('uses five hinges, clear of the fixed shelf and snapped onto the pin grid', () => {
    // Raw: 102, 556, 1010, 1464, 1918. 1010 is at the fixed shelf, so it moves below it (961);
    // the others snap so their plate holes reuse pin holes (pin rows start at 94 and 1095).
    expect(d.hinges).toEqual([110, 558, 961, 1463, 1911]);
  });

  it('drills the hinge cups 21.5 mm from the hinge edge', () => {
    const door = doorOf(p)!;
    expect(door).toMatchObject({
      qty: 2,
      len: 2016,
      dep: 397,
      face: 'doorBack',
      refEdge: 'hinge',
    });
    expect(door.holes.map((h) => h.x)).toEqual([108, 556, 959, 1461, 1909]);
    expect(door.holes[0]).toMatchObject({
      y: 21.5,
      dia: 35,
      depth: 13,
      type: 'hinge',
      purpose: 'hingeCup',
      hinge: 1,
    });
  });

  it('puts mounting-plate holes 16 mm above and below each hinge, reusing pin holes where possible', () => {
    const plates = sideOf(p).holes.filter((h) => h.purpose === 'hingePlate');
    expect(plates.map((h) => h.x)).toEqual([
      94, 126, 542, 574, 945, 977, 1447, 1479, 1895, 1927,
    ]);
    expect(
      plates.every((h) => h.y === 37 && h.dia === 5 && h.depth === 11),
    ).toBe(true);
    expect(plates.filter((h) => h.sharedPin).length).toBe(8);
    expect(plates.filter((h) => !h.sharedPin).map((h) => h.x)).toEqual([
      945, 977,
    ]);
    // A shared hole is listed once, as a plate hole, not also as a pin hole.
    expect(
      sideOf(p).holes.filter((h) => h.x === 94 && h.y === 37),
    ).toHaveLength(1);
  });

  it('counts holes, adds the doors to the cut list and the hinges to the hardware', () => {
    expect(p.holeCount).toBe(276 + 2 * 2 + 2 * 5);
    expect(p.cut.find((r) => r.part === 'door')).toEqual({
      part: 'door',
      qty: 2,
      a: 2016,
      b: 397,
      t: 18,
      band: 'all',
    });
    expect(p.bandLen).toBeCloseTo(9.38 + (2 * 2 * (2016 + 397)) / 1000, 3);
    expect(Object.fromEntries(p.hw)).toMatchObject({
      hinge: 10,
      mountingPlate: 10,
      euroScrew: 20,
      hingeScrew: 20,
      handle: 2,
    });
  });
});

describe('one door over the lower compartment', () => {
  const p = plan({ doors: 1, doorHeight: 'lower' });
  const d = p.doors!;

  it('stops at the middle of the fixed shelf', () => {
    expect(d.lower).toBe(true);
    expect(d.top).toBe(1008.5);
    expect(d.height).toBe(1006.5);
    expect(d.width).toBe(797);
    expect(d.hinges).toEqual([110, 494, 910]);
  });

  it('warns that a single wide door is heavy', () => {
    expect(p.warn).toContainEqual({ code: 'doorTooWide', width: 797 });
  });

  it('falls back to full height without a fixed shelf', () => {
    const q = plan({ doors: 1, doorHeight: 'lower', F: 0, W: 500 });
    expect(q.warn.map((w) => w.code)).toContain('doorsNeedFixedShelf');
    expect(q.doors!.top).toBe(2018);
    expect(q.doors!.lower).toBe(false);
  });
});

describe('hinge rules', () => {
  it('adds hinges for taller doors', () => {
    expect([600, 900, 901, 1600, 2000, 2001].map(hingeCount)).toEqual([
      2, 2, 3, 3, 4, 5,
    ]);
  });

  it('does not snap without shelf-pin holes', () => {
    expect(plan({ doors: 2, pins: false }).doors!.hinges).toEqual([
      102, 556, 961, 1464, 1918,
    ]);
  });

  it('warns that hinge cups need 16 mm doors', () => {
    expect(plan({ doors: 2, T: 15 }).warn.map((w) => w.code)).toContain(
      'doorThinBoard',
    );
  });

  it('keeps every hinge clear of the fixed panels and inside the door, for many cases', () => {
    let seed = 7;
    const rnd = () =>
      (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    let checked = 0;
    for (let i = 0; i < 600; i++) {
      const s: Settings = {
        ...DEFAULTS,
        W: 300 + Math.round(rnd() * 900),
        H: 600 + Math.round(rnd() * 1800),
        D: 200 + Math.round(rnd() * 300),
        T: 16 + Math.round(rnd() * 9),
        F: Math.floor(rnd() * 4),
        A: 2,
        pins: rnd() > 0.3,
        doors: rnd() > 0.5 ? 2 : 1,
        doorHeight: rnd() > 0.5 ? 'lower' : 'full',
      };
      const p = computePlan(s);
      if (p.c < 300) continue; // very short compartments leave no room for a hinge
      const d = p.doors!;
      const plates = sideOf(p).holes.filter((h) => h.purpose === 'hingePlate');
      expect(plates).toHaveLength(2 * d.hinges.length);
      for (const h of d.hinges) {
        expect(h, JSON.stringify(s)).toBeGreaterThanOrEqual(d.bottom + 50);
        expect(h, JSON.stringify(s)).toBeLessThanOrEqual(d.top - 50);
        for (const hz of p.hz) {
          expect(Math.abs(h - hz.yc), JSON.stringify(s)).toBeGreaterThanOrEqual(
            s.T / 2 + DOOR.panelClearance,
          );
        }
      }
      checked++;
    }
    expect(checked).toBeGreaterThan(200);
  });
});
