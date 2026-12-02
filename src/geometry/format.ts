export type Lang = 'en' | 'de' | 'ru';

/** German and Russian write a decimal comma (13,5). */
export function decimalComma(lang: Lang): boolean {
  return lang !== 'en';
}

/** Round to 0.1 mm and drop a trailing ".0". German and Russian use a decimal comma (13,5). */
export function fmt(v: number, lang: Lang = 'en'): string {
  const r = Math.round(v * 10) / 10;
  const s = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return decimalComma(lang) ? s.replace('.', ',') : s;
}

/** Unique values rounded to 0.1 mm, ascending. */
export function uniqSorted(values: number[]): number[] {
  return [...new Set(values.map((v) => Math.round(v * 10) / 10))].sort(
    (a, b) => a - b,
  );
}
