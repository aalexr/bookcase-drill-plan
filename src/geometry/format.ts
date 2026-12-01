import type { HoleSpec } from './types';

/** Round to 0.1 mm and drop a trailing ".0". */
export function fmt(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** "Ø8 × 12" or "Ø7 × through". */
export function dimTxt(h: HoleSpec): string {
  return `Ø${fmt(h.dia)} × ${h.depth === 'through' ? 'through' : fmt(h.depth)}`;
}

/** Unique values rounded to 0.1 mm, ascending. */
export function uniqSorted(values: number[]): number[] {
  return [...new Set(values.map(v => Math.round(v * 10) / 10))].sort((a, b) => a - b);
}
