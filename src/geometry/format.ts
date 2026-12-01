import type { HoleSpec, Settings } from './types';

/** Round to 0.1 mm and drop a trailing ".0". */
export function fmt(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** "Ø8 × 12" or "Ø7 × through". */
export function dimTxt(h: HoleSpec): string {
  return `Ø${fmt(h.dia)} × ${h.depth === 'through' ? 'through' : fmt(h.depth)}`;
}

/** The settings in words, for printouts (the settings form is not printed). */
export function settingsSummary(s: Settings): string[] {
  const shelves = (n: number, kind: string) => `${n} ${kind} ${n === 1 ? 'shelf' : 'shelves'}`;
  const joint = {
    cam: `Cam locks + dowels, cams ${s.B} mm from the panel end`,
    dowel: 'Dowels only (glued)',
    screw: 'Confirmat screws',
  }[s.joint];
  return [
    `${fmt(s.W)} × ${fmt(s.H)} × ${fmt(s.D)} mm outside`,
    `${fmt(s.T)} mm board`,
    `${shelves(s.F, 'fixed')}, ${shelves(s.A, 'adjustable')}`,
    joint,
    s.back === 'nailed' ? '3 mm hardboard back' : 'No back panel',
  ];
}

/** Unique values rounded to 0.1 mm, ascending. */
export function uniqSorted(values: number[]): number[] {
  return [...new Set(values.map(v => Math.round(v * 10) / 10))].sort((a, b) => a - b);
}
