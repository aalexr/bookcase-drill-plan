import type {
  DoorLayout,
  HorizontalPanel,
  Panel,
  PinGroup,
  Settings,
  Warning,
} from './types';

/**
 * Full-overlay doors on Ø35 mm cup hinges with 0 mm mounting plates (32 mm system).
 * The doors cover the front edges of the case and leave a small gap all round.
 */
export const DOOR = {
  /** Gap below and above the doors */
  reveal: 2,
  /** Gap at the outer sides (the door covers the rest of the side panel's front edge) */
  sideGap: 1.5,
  /** Gap between two doors */
  midGap: 3,
  /** Hinge centre from the door's top and bottom ends */
  hingeFromEnd: 100,
  /** Hinge cup: Ø35, drilled 13 deep, centre 21.5 mm from the door edge (4 mm drilling distance) */
  cup: { dia: 35, depth: 13 },
  cupFromEdge: 21.5,
  /** Mounting plate: two Ø5 holes 32 apart on the front pin row (same as EDGE in plan.ts) */
  plateFromFront: 37,
  plateSpacing: 32,
  plateHole: { dia: 5, depth: 11 },
  /** Free space a hinge and its plate need above and below a fixed panel */
  panelClearance: 40,
} as const;

/** Common guideline: more hinges for taller doors. */
export function hingeCount(doorHeight: number): number {
  return doorHeight <= 900
    ? 2
    : doorHeight <= 1600
      ? 3
      : doorHeight <= 2000
        ? 4
        : 5;
}

/**
 * Move a hinge so its mounting plate does not hit a fixed panel, then snap it onto the
 * shelf-pin grid so the plate's two holes reuse pin holes instead of adding new ones nearby.
 */
function placeHinge(
  h: number,
  s: Settings,
  hz: HorizontalPanel[],
  groups: PinGroup[],
  min: number,
  max: number,
): number {
  for (const p of hz) {
    const lo = p.yc - s.T / 2 - DOOR.panelClearance;
    const hi = p.yc + s.T / 2 + DOOR.panelClearance;
    if (h > lo && h < hi) {
      const down = lo >= min,
        up = hi <= max;
      if (down && (!up || h - lo <= hi - h)) h = lo;
      else if (up) h = hi;
    }
  }
  const half = DOOR.plateSpacing / 2;
  for (const g of groups) {
    const end = g.start + (g.rows - 1) * DOOR.plateSpacing;
    if (g.rows >= 2 && h >= g.start && h <= end) {
      const k = Math.min(
        g.rows - 2,
        Math.max(0, Math.round((h - half - g.start) / DOOR.plateSpacing)),
      );
      return g.start + half + k * DOOR.plateSpacing;
    }
  }
  return h;
}

/** Door sizes and hinge heights, or null for an open bookcase. */
export function doorLayout(
  s: Settings,
  hz: HorizontalPanel[],
  groups: PinGroup[],
): { layout: DoorLayout | null; warn: Warning[] } {
  const warn: Warning[] = [];
  if (!s.doors) return { layout: null, warn };

  let lower = s.doorHeight === 'lower';
  if (lower && s.F === 0) {
    warn.push({ code: 'doorsNeedFixedShelf' });
    lower = false;
  }
  // Doors cover the bottom panel's front edge; a plinth below stays visible.
  const bottom = s.P + DOOR.reveal;
  // Lower doors stop at the middle of the first fixed shelf's front edge.
  const top = lower ? hz[1].yc - DOOR.sideGap : s.H - DOOR.reveal;
  const height = top - bottom;
  const count = s.doors;
  const width =
    count === 1
      ? s.W - 2 * DOOR.sideGap
      : (s.W - 2 * DOOR.sideGap - DOOR.midGap) / 2;
  const xs =
    count === 1
      ? [DOOR.sideGap]
      : [DOOR.sideGap, DOOR.sideGap + width + DOOR.midGap];

  const n = hingeCount(height);
  const first = bottom + DOOR.hingeFromEnd;
  const last = top - DOOR.hingeFromEnd;
  const raw = Array.from(
    { length: n },
    (_, i) => first + ((last - first) * i) / (n - 1),
  );
  const snapGroups = s.pins ? groups : [];
  const hinges = [
    ...new Set(
      raw.map((h) => placeHinge(h, s, hz, snapGroups, bottom + 50, top - 50)),
    ),
  ].sort((a, b) => a - b);

  if (count === 1 && width > 600) warn.push({ code: 'doorTooWide', width });
  if (s.T < 16) warn.push({ code: 'doorThinBoard' });

  return {
    layout: { count, lower, width, height, bottom, top, hinges, xs },
    warn,
  };
}

/**
 * Add the mounting-plate holes to the side panel. Where a plate hole lands on a shelf-pin hole
 * it replaces it (same Ø5, drilled a little deeper), so no hole is counted twice.
 */
export function addPlateHoles(side: Panel, layout: DoorLayout) {
  const half = DOOR.plateSpacing / 2;
  layout.hinges.forEach((h, i) => {
    for (const x of [h - half, h + half]) {
      const y = DOOR.plateFromFront;
      const pin = side.holes.findIndex(
        (p) => p.type === 'pin' && Math.abs(p.x - x) < 0.01 && p.y === y,
      );
      if (pin >= 0) side.holes.splice(pin, 1);
      side.holes.push({
        x,
        y,
        ...DOOR.plateHole,
        type: 'hinge',
        purpose: 'hingePlate',
        hinge: i + 1,
        sharedPin: pin >= 0,
      });
    }
  });
}

/** The door's drilling sheet: lying back side up, hinge edge towards you. */
export function doorPanel(layout: DoorLayout): Panel {
  return {
    key: 'door',
    qty: layout.count,
    len: layout.height,
    dep: layout.width,
    face: 'doorBack',
    refEdge: 'hinge',
    holes: layout.hinges.map((h, i) => ({
      x: h - layout.bottom,
      y: DOOR.cupFromEdge,
      ...DOOR.cup,
      type: 'hinge' as const,
      purpose: 'hingeCup' as const,
      hinge: i + 1,
    })),
    bores: [],
    pinGroups: [],
  };
}
