import type { NumericSetting, Settings } from './types';

export const DEFAULTS: Settings = {
  W: 800,
  H: 2020,
  D: 280,
  T: 18,
  F: 1,
  A: 4,
  joint: 'cam',
  B: 34,
  pins: true,
  back: 'nailed',
  doors: 0,
  doorHeight: 'full',
  P: 0,
};

/** A plinth lower than this has no room for its rail; anything between 0 and this is raised to it. */
export const MIN_PLINTH = 40;

export const LIMITS: Record<NumericSetting, [min: number, max: number]> = {
  W: [300, 1200],
  H: [300, 2400],
  D: [150, 600],
  T: [12, 25],
  F: [0, 6],
  A: [0, 20],
  P: [0, 150],
};

export const NUMERIC_KEYS = Object.keys(LIMITS) as NumericSetting[];

/** Parse what the user typed and keep it inside the allowed range. */
export function clampSetting(
  key: NumericSetting,
  raw: string | number,
): number {
  let v = typeof raw === 'number' ? raw : parseFloat(raw);
  if (!Number.isFinite(v)) v = DEFAULTS[key];
  const [min, max] = LIMITS[key];
  v = Math.min(max, Math.max(min, v));
  if (key === 'F' || key === 'A' || key === 'P') v = Math.round(v);
  if (key === 'P' && v > 0 && v < MIN_PLINTH) v = MIN_PLINTH;
  return v;
}

/** Turn anything (e.g. stored JSON) into valid settings, falling back to defaults. */
export function sanitize(input: unknown): Settings {
  const o = (input && typeof input === 'object' ? input : {}) as Record<
    string,
    unknown
  >;
  const s: Settings = { ...DEFAULTS };
  for (const k of NUMERIC_KEYS) {
    const v = o[k];
    if (typeof v === 'number' || typeof v === 'string')
      s[k] = clampSetting(k, v);
  }
  if (o.joint === 'cam' || o.joint === 'dowel' || o.joint === 'screw')
    s.joint = o.joint;
  if (o.B === 24 || o.B === 34) s.B = o.B;
  if (typeof o.pins === 'boolean') s.pins = o.pins;
  if (o.back === 'nailed' || o.back === 'groove' || o.back === 'none')
    s.back = o.back;
  if (o.doors === 0 || o.doors === 1 || o.doors === 2) s.doors = o.doors;
  if (o.doorHeight === 'full' || o.doorHeight === 'lower')
    s.doorHeight = o.doorHeight;
  return s;
}
