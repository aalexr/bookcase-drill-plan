export type Lang = 'en' | 'de';

/** Round to 0.1 mm and drop a trailing ".0". German uses a decimal comma (13,5). */
export function fmt(v: number, lang: Lang = 'en'): string {
  const r = Math.round(v * 10) / 10;
  const s = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return lang === 'de' ? s.replace('.', ',') : s;
}

/** Unique values rounded to 0.1 mm, ascending. */
export function uniqSorted(values: number[]): number[] {
  return [...new Set(values.map((v) => Math.round(v * 10) / 10))].sort(
    (a, b) => a - b,
  );
}
