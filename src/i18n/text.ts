/**
 * Turn plan data (codes and numbers) into text for one language.
 * Pure functions: no DOM, no Preact, so they are easy to test.
 */
import { fmt, type Lang } from '../geometry/format';
import type {
  Bore,
  CutRow,
  DoorLayout,
  Hole,
  HoleSpec,
  Panel,
  Settings,
  Warning,
} from '../geometry/types';
import { de } from './de';
import { ru } from './ru';
import { en, type Messages } from './en';
import { PLINTH } from '../geometry/plinth';

export type { Lang };
export const LANGS: Lang[] = ['en', 'de', 'ru'];
export const MESSAGES: Record<Lang, Messages> = { en, de, ru };

/** Everything a component needs to write text in one language. */
export interface Text {
  lang: Lang;
  m: Messages;
  /** Format a millimetre value: 13.5 or 13,5 */
  n: (v: number) => string;
}

export function textFor(lang: Lang): Text {
  return { lang, m: MESSAGES[lang], n: (v) => fmt(v, lang) };
}

/** "Ø8 × 12", "Ø15 × 13,5" or "Ø7 × durch". */
export function holeSize({ m, n }: Text, h: HoleSpec): string {
  return `Ø${n(h.dia)} × ${h.depth === 'through' ? m.panel.through : n(h.depth)}`;
}

export function holeLabel({ m }: Text, h: Hole): string {
  const what = m.panel.holes[h.purpose];
  if (h.part) {
    const part =
      h.part.kind === 'fixed'
        ? m.panel.part.fixed(h.part.k)
        : m.panel.part[h.part.kind];
    return `${what} · ${part}`;
  }
  if (h.end) return `${what} · ${m.panel.end[h.end]}`;
  if (h.hinge) return `${what} · ${m.panel.hingeNo(h.hinge)}`;
  return what;
}

export function boreLabel({ m }: Text, b: Bore): string {
  return m.panel.bores[b.purpose];
}

export function panelName({ m }: Text, p: Panel): string {
  return m.panel.names[p.key];
}

export function panelNote(t: Text, p: Panel, s: Settings): string {
  const { m, n } = t;
  if (p.key === 'door')
    return m.panel.noteDoor + (p.qty > 1 ? m.panel.noteDoorPair : '');
  if (p.key === 'plinth') return m.panel.notePlinth(n(PLINTH.setback));
  if (p.key === 'side') {
    const shared = p.holes.find((h) => h.sharedPin);
    return (
      m.panel.noteSide +
      (s.joint === 'screw' ? m.panel.noteSideScrew : '') +
      (s.doors === 1 ? m.panel.noteSideDoor : '') +
      (shared && typeof shared.depth === 'number'
        ? m.panel.noteSharedPins(n(shared.depth))
        : '') +
      grooveNote(t, p)
    );
  }
  const qty = p.qty > 1 ? m.panel.noteSameQty(p.qty) : '';
  const plinth = p.holes.find((h) => h.purpose === 'plinthDowel');
  const plinthNote = plinth ? m.panel.noteBottomPlinth(n(plinth.y)) : '';
  const extra = plinthNote + grooveNote(t, p) + qty;
  if (p.face === 'underside' || p.face === 'topFace')
    return m.panel.noteCam(p.face) + extra;
  return m.panel.noteEndsOnly + extra;
}

export function warningText({ m, n }: Text, w: Warning): string {
  switch (w.code) {
    case 'sag':
      return m.warnings.sag(n(w.span), n(w.T));
    case 'shortCompartment':
      return m.warnings.shortCompartment(n(w.height));
    case 'doorTooWide':
      return m.warnings.doorTooWide(n(w.width));
    default:
      return m.warnings[w.code];
  }
}

/** The settings in words, for printouts (the settings form is not printed). */
export function settingsSummary(
  { m, n }: Text,
  s: Settings,
  doors?: DoorLayout | null,
): string[] {
  const lines = [
    m.print.outside(n(s.W), n(s.H), n(s.D)),
    m.print.board(n(s.T)),
    m.print.shelves(s.F, s.A),
    m.print.joint[s.joint](n(s.B)),
    s.back === 'nailed'
      ? m.print.backNailed
      : s.back === 'groove'
        ? m.print.backGroove
        : m.print.backNone,
  ];
  if (s.P > 0) lines.push(m.print.plinth(n(s.P)));
  // Use the layout, not the setting: "lower" falls back to full height without a fixed shelf.
  if (doors) lines.push(m.print.doors(doors.count, doors.lower));
  return lines;
}

/** "The groove for the back panel runs the full length, 10 mm from the back edge." */
function grooveNote({ m, n }: Text, p: Panel): string {
  const g = p.grooves?.[0];
  return g ? m.panel.noteGroove(n(p.dep - g.y - g.width)) : '';
}

/** Which edge a bore goes into: "Left end edge, centred (9 mm)" or "Top edge, centred (9 mm)". */
export function boreEdge({ m, n }: Text, b: Bore, T: number): string {
  return b.end === 'top'
    ? m.panel.topEdge(n(T / 2))
    : m.panel.endEdge(b.end, n(T / 2));
}

/** Edge-banding cell for the cut list. */
export function bandText({ m }: Text, band: CutRow['band']): string {
  return band === 'front'
    ? m.cut.bandFront
    : band === 'all'
      ? m.cut.bandAll
      : m.cut.bandNone;
}

/** Tab-separated cut list for pasting into a spreadsheet (decimal comma in German and Russian). */
export function cutListTsv(t: Text, cut: CutRow[]): string {
  const { m, n } = t;
  const c = m.cut.cols;
  return [
    [c.part, c.qty, c.length, c.width, c.thickness, c.band].join('\t'),
    ...cut.map((r) =>
      [
        m.cut.parts[r.part],
        r.qty,
        n(r.a),
        n(r.b),
        n(r.t),
        bandText(t, r.band),
      ].join('\t'),
    ),
  ].join('\n');
}

/** Pick the language: saved choice first, then the browser's languages, else English. */
export function detectLang(
  saved: string | null,
  browserLangs: readonly string[],
): Lang {
  const known = (code: string | null): code is Lang =>
    (LANGS as (string | null)[]).includes(code);
  if (known(saved)) return saved;
  for (const l of browserLangs) {
    const code = l.toLowerCase().slice(0, 2);
    if (known(code)) return code;
  }
  return 'en';
}
