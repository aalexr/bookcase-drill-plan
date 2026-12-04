import { describe, expect, it } from 'bun:test';
import { computePlan } from './plan';
import { BACK, grooveDepth } from './back';
import { DEFAULTS, sanitize } from './settings';
import type { Settings } from './types';

const plan = (over: Partial<Settings> = {}) =>
  computePlan({ ...DEFAULTS, ...over });
const panel = (p: ReturnType<typeof plan>, key: string) =>
  p.panels.find((x) => x.key === key)!;
const cutOf = (p: ReturnType<typeof plan>, part: string) =>
  p.cut.find((r) => r.part === part);

describe('nailed-on back (default)', () => {
  it('covers the whole back, 1 mm inside the edges, with nails and no grooves', () => {
    const p = plan();
    expect(cutOf(p, 'back')).toMatchObject({ a: 2018, b: 798, t: 3 });
    expect(Object.fromEntries(p.hw).nails).toBe(80);
    expect(p.panels.every((x) => !x.grooves)).toBe(true);
    expect(cutOf(p, 'fixed')!.b).toBe(280);
    expect(p.adjD).toBe(270);
  });
});

describe('back in a groove on 800 × 2020 × 280, 18 mm', () => {
  const p = plan({ back: 'groove' });

  it('cuts an 8 mm deep, 4 mm wide groove 10 mm from the back edge into the sides, top and bottom', () => {
    const groove = { y: 266, width: 4, depth: 8 };
    expect(panel(p, 'side').grooves).toEqual([groove]);
    expect(panel(p, 'top').grooves).toEqual([groove]);
    expect(panel(p, 'bottom').grooves).toEqual([groove]);
    expect(panel(p, 'fixed').grooves).toBeUndefined();
  });

  it('sizes the back panel to reach into the grooves with 1 mm play', () => {
    // Height: 2020 − 2 × 18 + 2 × 8 − 2 = 1998; width: 800 − 2 × 18 + 2 × 8 − 2 = 778
    expect(cutOf(p, 'back')).toEqual({
      part: 'back',
      qty: 1,
      a: 1998,
      b: 778,
      t: 3,
      band: 'none',
    });
  });

  it('makes fixed and adjustable shelves stop in front of the back panel', () => {
    expect(cutOf(p, 'fixed')!.b).toBe(266);
    expect(panel(p, 'fixed').dep).toBe(266);
    expect(p.adjD).toBe(256);
    expect(cutOf(p, 'adjustable')!.b).toBe(256);
  });

  it('keeps all holes clear of the groove', () => {
    const g = panel(p, 'side').grooves![0];
    for (const key of ['side', 'top', 'bottom']) {
      const x = panel(p, key);
      for (const h of x.holes)
        expect(
          Math.abs(h.y - (g.y + g.width / 2)),
          `${key} ${h.purpose}`,
        ).toBeGreaterThan(h.dia / 2 + g.width / 2);
      for (const b of x.bores)
        if (b.end !== 'top')
          expect(Math.abs(b.y - (g.y + g.width / 2))).toBeGreaterThan(
            b.dia / 2 + g.width / 2,
          );
    }
  });

  it('needs no nails and leaves the joints and hole count unchanged', () => {
    expect(p.hw.some(([item]) => item === 'nails')).toBe(false);
    expect(p.holeCount).toBe(276);
  });

  it('fits between the plinth and the top when there is a plinth', () => {
    expect(cutOf(plan({ back: 'groove', P: 80 }), 'back')!.a).toBe(
      2020 - 80 - 36 + 16 - 2,
    );
  });
});

describe('groove depth', () => {
  it('is about 45 % of the board, at most 10 mm', () => {
    expect([12, 16, 18, 19, 22, 25].map(grooveDepth)).toEqual([
      5, 7, 8, 9, 10, 10,
    ]);
    expect(BACK.grooveWidth).toBe(4);
  });

  it('is kept when loading saved settings', () => {
    expect(sanitize({ back: 'groove' }).back).toBe('groove');
  });
});
