import type { Groove, Settings } from './types';

/**
 * Back panel: 3 mm hardboard, either nailed onto the back edges or slid into a groove
 * (German: Nut) on the inside of the side, top and bottom panels.
 */
export const BACK = {
  thickness: 3,
  /** Groove width: 3 mm board plus 1 mm play; a 4 mm slot cutter or two saw passes */
  grooveWidth: 4,
  /** From the back edge to the near side of the groove */
  grooveInset: 10,
  /** Play between the back panel and the bottom of the groove, per side */
  play: 1,
} as const;

/** About 45 % of the board thickness, at most 10 mm, so the board stays strong behind the groove. */
export function grooveDepth(T: number): number {
  return Math.min(10, Math.round(T * 0.45));
}

/** How much depth the back panel takes from the inside: nothing when nailed on behind the case. */
export function backZone(s: Settings): number {
  return s.back === 'groove' ? BACK.grooveInset + BACK.grooveWidth : 0;
}

/** The groove, measured from the front edge like every other position on these panels. */
export function backGroove(s: Settings): Groove | null {
  if (s.back !== 'groove') return null;
  return {
    y: s.D - BACK.grooveInset - BACK.grooveWidth,
    width: BACK.grooveWidth,
    depth: grooveDepth(s.T),
  };
}

/** Back panel size: [height, width]. */
export function backPanelSize(s: Settings): [number, number] {
  if (s.back === 'groove') {
    const gd = grooveDepth(s.T);
    // Between top and bottom (and between the sides), plus into both grooves, minus play.
    const height = s.H - s.P - 2 * s.T + 2 * gd - 2 * BACK.play;
    const width = s.W - 2 * s.T + 2 * gd - 2 * BACK.play;
    return [height, width];
  }
  // Nailed on: 1 mm inside the outer edges all round.
  return [s.H - 2, s.W - 2];
}
