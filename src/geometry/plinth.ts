import type { HoleSpecs, Panel, Settings } from './types';

/**
 * Plinth: the bottom panel sits `P` mm above the floor and a plinth rail closes the gap at the
 * front. The rail is doweled to the underside of the bottom panel rather than to the side panels,
 * so a cam-lock bookcase still comes apart.
 */
export const PLINTH = {
  /** Rail set back from the front edge, so feet don't bump it and the front reads as a shadow gap */
  setback: 20,
  /** First and last dowel from the rail's ends */
  dowelFromEnd: 50,
  /** Largest gap between dowels */
  maxDowelSpacing: 200,
} as const;

/** Dowel positions along the rail (and along the bottom panel), from the left end. */
export function plinthDowelXs(L: number): number[] {
  const span = L - 2 * PLINTH.dowelFromEnd;
  const n = Math.max(2, Math.ceil(span / PLINTH.maxDowelSpacing) + 1);
  return Array.from({ length: n }, (_, i) =>
    Math.round(PLINTH.dowelFromEnd + (span * i) / (n - 1)),
  );
}

/** The rail's drilling sheet: dowel holes straight down into its top edge. */
export function plinthRail(s: Settings, sp: HoleSpecs, L: number): Panel {
  return {
    key: 'plinth',
    qty: 1,
    len: L,
    dep: s.P,
    face: 'none',
    refEdge: 'floor',
    holes: [],
    bores: plinthDowelXs(L).map((x) => ({
      end: 'top' as const,
      x,
      y: s.P,
      ...sp.dowelEnd,
      type: 'dowel' as const,
      purpose: 'dowel' as const,
    })),
    pinGroups: [],
  };
}

/** Matching dowel holes in the underside of the bottom panel, on the rail's centre line. */
export function addPlinthDowels(
  bottom: Panel,
  s: Settings,
  sp: HoleSpecs,
  L: number,
) {
  const y = PLINTH.setback + s.T / 2;
  for (const x of plinthDowelXs(L)) {
    bottom.holes.push({
      x,
      y,
      ...sp.dowelFace,
      type: 'dowel',
      purpose: 'plinthDowel',
      face: 'underside',
    });
  }
}
