import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  DEFAULTS,
  NUMERIC_KEYS,
  clampSetting,
  sanitize,
} from './geometry/settings';
import type { NumericSetting, Settings } from './geometry/types';

/** Same key as the original single-file page, so saved settings carry over. */
const STORAGE_KEY = 'bookcase-drill-plan-v1';

type RawNumbers = Record<NumericSetting, string>;
type Choices = Omit<Settings, NumericSetting>;

function load(): Settings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return sanitize(JSON.parse(saved));
  } catch {
    // Storage blocked or corrupt: start from the defaults.
  }
  return { ...DEFAULTS };
}

function toRaw(s: Settings): RawNumbers {
  return Object.fromEntries(
    NUMERIC_KEYS.map((k) => [k, String(s[k])]),
  ) as RawNumbers;
}

function toChoices(s: Settings): Choices {
  return {
    joint: s.joint,
    B: s.B,
    pins: s.pins,
    back: s.back,
    doors: s.doors,
    doorHeight: s.doorHeight,
  };
}

/**
 * Settings state. Number fields keep exactly what the user typed (so typing "1" on the way to
 * "1200" isn't overwritten), while the plan is always computed from clamped values.
 */
export function useSettings() {
  const [initial] = useState(load);
  const [raw, setRaw] = useState<RawNumbers>(() => toRaw(initial));
  const [choices, setChoices] = useState<Choices>(() => toChoices(initial));

  const settings = useMemo<Settings>(() => {
    const s = { ...choices } as Settings;
    for (const k of NUMERIC_KEYS) s[k] = clampSetting(k, raw[k]);
    return s;
  }, [raw, choices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Not saved; the page still works.
    }
  }, [settings]);

  return {
    settings,
    raw,
    setNumber: (k: NumericSetting, value: string) =>
      setRaw((r) => ({ ...r, [k]: value })),
    /** Show the clamped value once the user leaves the field. */
    commitNumber: (k: NumericSetting) =>
      setRaw((r) => ({ ...r, [k]: String(clampSetting(k, r[k])) })),
    setChoice: <K extends keyof Choices>(k: K, value: Choices[K]) =>
      setChoices((c) => ({ ...c, [k]: value })),
    reset: () => {
      setRaw(toRaw(DEFAULTS));
      setChoices(toChoices(DEFAULTS));
    },
  };
}
