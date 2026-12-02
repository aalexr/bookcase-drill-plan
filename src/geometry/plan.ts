import type {
  Bore,
  CamDistance,
  Compartment,
  CutRow,
  Face,
  HardwareRow,
  HoleSpecs,
  HorizontalPanel,
  Joint,
  JointPositions,
  Panel,
  PanelKey,
  PinGroup,
  Plan,
  Settings,
  Warning,
} from './types';
import { addPlateHoles, doorLayout, doorPanel } from './doors';
import { addPlinthDowels, plinthDowelXs, plinthRail } from './plinth';
import { backGroove, backPanelSize, backZone } from './back';

/** Distance of joint holes and shelf-pin columns from the front and back edges. */
export const EDGE = 37;
/** Grid spacing of the 32 mm system. */
export const STEP = 32;
/** Minimum distance between a shelf-pin hole and a fixed panel. */
export const PIN_MARGIN = 64;

/** Where joints sit across the depth of a panel, measured from the front edge. */
export function jointPositions(D: number, joint: Joint): JointPositions {
  let cams: number[] = [];
  let dowels: number[] = [];
  let screws: number[] = [];
  if (joint === 'cam') {
    cams = [EDGE, D - EDGE];
    const a = EDGE + STEP;
    const b = D - EDGE - STEP;
    if (b - a >= STEP) dowels = [a, b];
    if (D >= 450) dowels.push(D / 2);
  } else if (joint === 'dowel') {
    dowels = [EDGE, D - EDGE];
    if (D - 2 * EDGE >= 200) dowels.push(D / 2);
  } else {
    screws = [EDGE, D - EDGE];
    if (D >= 450) screws.push(D / 2);
  }
  const asc = (a: number[]) => a.sort((x, y) => x - y);
  return { cams: asc(cams), dowels: asc(dowels), screws: asc(screws) };
}

/** Hole diameters and depths for the chosen board thickness and cam distance. */
export function holeSpecs(T: number, B: CamDistance): HoleSpecs {
  const camDepth = T >= 19 ? 14 : T >= 18 ? 13.5 : T >= 16 ? 12.5 : 12;
  const dowelFace = Math.min(12, Math.round(T * 0.65));
  return {
    cam: { dia: 15, depth: camDepth },
    camEdge: { dia: 8, depth: B },
    bolt: { dia: 5, depth: 11 },
    dowelFace: { dia: 8, depth: dowelFace },
    // 30 mm dowel plus 2 mm room for glue
    dowelEnd: { dia: 8, depth: 32 - dowelFace },
    screwSide: { dia: 7, depth: 'through' },
    // Confirmat 7 × 50 through the side, plus 2 mm
    screwEnd: { dia: 5, depth: 50 - T + 2 },
    pin: { dia: 5, depth: Math.min(12, Math.round(T * 0.55)) },
  };
}

/** Panels between the sides, bottom to top, with their centre heights. A plinth raises the bottom panel. */
export function horizontalPanels(s: Settings): {
  hz: HorizontalPanel[];
  comps: Compartment[];
  c: number;
} {
  const Hi = s.H - s.P - 2 * s.T;
  const c = (Hi - s.F * s.T) / (s.F + 1);
  const hz: HorizontalPanel[] = [{ kind: 'bottom', yc: s.P + s.T / 2 }];
  for (let k = 1; k <= s.F; k++)
    hz.push({
      kind: 'fixed',
      k,
      yc: s.P + s.T + k * c + (k - 1) * s.T + s.T / 2,
    });
  hz.push({ kind: 'top', yc: s.H - s.T / 2 });
  const comps: Compartment[] = [];
  for (let i = 0; i < hz.length - 1; i++)
    comps.push({ lo: hz[i].yc + s.T / 2, hi: hz[i + 1].yc - s.T / 2 });
  return { hz, comps, c };
}

/** Rows of shelf-pin holes, centred in each compartment that is tall enough. */
export function pinGroups(comps: Compartment[], D: number): PinGroup[] {
  const groups: PinGroup[] = [];
  comps.forEach((cp, i) => {
    const lo = cp.lo + PIN_MARGIN;
    const hi = cp.hi - PIN_MARGIN;
    if (hi < lo) return;
    const rows = Math.floor((hi - lo) / STEP) + 1;
    const start = Math.round((cp.lo + cp.hi) / 2 - ((rows - 1) * STEP) / 2);
    groups.push({ start, rows, comp: i + 1, cols: [EDGE, D - EDGE] });
  });
  return groups;
}

function sidePanel(
  s: Settings,
  sp: HoleSpecs,
  hz: HorizontalPanel[],
  comps: Compartment[],
  jp: JointPositions,
): Panel {
  const side: Panel = {
    key: 'side',
    qty: 2,
    len: s.H,
    dep: s.D,
    face: 'inside',
    refEdge: 'front',
    holes: [],
    bores: [],
    pinGroups: [],
  };
  for (const h of hz) {
    // Number fixed shelves only when there is more than one.
    const part = { kind: h.kind, k: s.F > 1 ? h.k : undefined };
    jp.cams.forEach((y) =>
      side.holes.push({
        x: h.yc,
        y,
        ...sp.bolt,
        type: 'cam',
        purpose: 'camBolt',
        part,
      }),
    );
    jp.dowels.forEach((y) =>
      side.holes.push({
        x: h.yc,
        y,
        ...sp.dowelFace,
        type: 'dowel',
        purpose: 'dowel',
        part,
      }),
    );
    jp.screws.forEach((y) =>
      side.holes.push({
        x: h.yc,
        y,
        ...sp.screwSide,
        type: 'screw',
        purpose: 'confirmat',
        part,
      }),
    );
  }
  if (s.pins) {
    side.pinGroups = pinGroups(comps, s.D);
    for (const g of side.pinGroups) {
      for (let r = 0; r < g.rows; r++) {
        for (const y of g.cols)
          side.holes.push({
            x: g.start + r * STEP,
            y,
            ...sp.pin,
            type: 'pin',
            purpose: 'pin',
            grouped: true,
          });
      }
    }
  }
  return side;
}

function horizontal(
  key: Exclude<PanelKey, 'side' | 'door' | 'plinth'>,
  qty: number,
  camFace: Face,
  s: Settings,
  sp: HoleSpecs,
  L: number,
  jp: JointPositions,
  dep = s.D,
): Panel {
  const p: Panel = {
    key,
    qty,
    len: L,
    dep,
    face: s.joint === 'cam' ? camFace : 'none',
    refEdge: 'front',
    holes: [],
    bores: [],
    pinGroups: [],
  };
  for (const end of ['left', 'right'] as const) {
    const xb = end === 'left' ? s.B : L - s.B;
    const bore = (
      y: number,
      spec: { dia: number; depth: number | 'through' },
      type: Bore['type'],
      purpose: Bore['purpose'],
    ) => p.bores.push({ end, y, ...spec, type, purpose });
    jp.cams.forEach((y) => {
      p.holes.push({
        x: xb,
        y,
        ...sp.cam,
        type: 'cam',
        purpose: 'camHousing',
        end,
      });
      bore(y, sp.camEdge, 'cam', 'camBoltBore');
    });
    jp.dowels.forEach((y) => bore(y, sp.dowelEnd, 'dowel', 'dowel'));
    jp.screws.forEach((y) => bore(y, sp.screwEnd, 'screw', 'confirmatPilot'));
  }
  return p;
}

/** Everything the page shows, worked out from the user's settings. */
export function computePlan(s: Settings): Plan {
  const sp = holeSpecs(s.T, s.B);
  const L = s.W - 2 * s.T;
  const { hz, comps, c } = horizontalPanels(s);
  const jp = jointPositions(s.D, s.joint);

  const side = sidePanel(s, sp, hz, comps, jp);
  const bottom = horizontal('bottom', 1, 'topFace', s, sp, L, jp);
  const top = horizontal('top', 1, 'underside', s, sp, L, jp);
  const panels: Panel[] = [side, top, bottom];
  // A back panel in a groove: the sides, top and bottom get the groove; fixed shelves stop in front of the back.
  const zone = backZone(s);
  const fixedDepth = s.D - zone;
  if (s.F > 0)
    panels.push(
      horizontal('fixed', s.F, 'underside', s, sp, L, jp, fixedDepth),
    );
  const groove = backGroove(s);
  if (groove) for (const p of [side, top, bottom]) p.grooves = [groove];
  if (s.P > 0) {
    addPlinthDowels(bottom, s, sp, L);
    panels.push(plinthRail(s, sp, L));
  }

  const { layout: doors, warn: doorWarn } = doorLayout(s, hz, side.pinGroups);
  if (doors) {
    addPlateHoles(side, doors);
    panels.push(doorPanel(doors));
  }

  // Adjustable shelves: 1 mm play each side, set back 10 mm from the front.
  const adjL = L - 2;
  const adjD = s.D - 10 - zone;
  const cut: CutRow[] = [
    { part: 'side', qty: 2, a: s.H, b: s.D, t: s.T, band: 'front' },
    { part: 'top', qty: 1, a: L, b: s.D, t: s.T, band: 'front' },
    { part: 'bottom', qty: 1, a: L, b: s.D, t: s.T, band: 'front' },
  ];
  if (s.F)
    cut.push({
      part: 'fixed',
      qty: s.F,
      a: L,
      b: fixedDepth,
      t: s.T,
      band: 'front',
    });
  if (s.A)
    cut.push({
      part: 'adjustable',
      qty: s.A,
      a: adjL,
      b: adjD,
      t: s.T,
      band: 'front',
    });
  if (doors)
    cut.push({
      part: 'door',
      qty: doors.count,
      a: doors.height,
      b: doors.width,
      t: s.T,
      band: 'all',
    });
  if (s.P > 0)
    cut.push({ part: 'plinth', qty: 1, a: L, b: s.P, t: s.T, band: 'none' });
  if (s.back !== 'none') {
    const [bh, bw] = backPanelSize(s);
    cut.push({ part: 'back', qty: 1, a: bh, b: bw, t: 3, band: 'none' });
  }

  const boardArea =
    cut
      .filter((r) => r.t === s.T)
      .reduce((sum, r) => sum + r.qty * r.a * r.b, 0) / 1e6;
  const bandPerPart = (r: CutRow) =>
    r.band === 'front' ? r.a : r.band === 'all' ? 2 * (r.a + r.b) : 0;
  const bandLen =
    cut.reduce((sum, r) => sum + r.qty * bandPerPart(r), 0) / 1000;

  const ends = (s.F + 2) * 2;
  const hw: HardwareRow[] = [];
  if (jp.cams.length) {
    hw.push(['camHousing', jp.cams.length * ends]);
    hw.push(['camBolt', jp.cams.length * ends]);
  }
  const dowels =
    jp.dowels.length * ends + (s.P > 0 ? plinthDowelXs(L).length : 0);
  if (dowels) hw.push(['dowel', dowels]);
  if (jp.screws.length) hw.push(['confirmat', jp.screws.length * ends]);
  if (s.A) hw.push(['shelfPin', s.A * 4]);
  if (s.back === 'nailed')
    hw.push(['nails', Math.ceil((2 * (s.W + s.H) + (s.F + 2) * L) / 100)]);
  if (doors) {
    const hinges = doors.hinges.length * doors.count;
    hw.push(
      ['hinge', hinges],
      ['mountingPlate', hinges],
      ['euroScrew', 2 * hinges],
      ['hingeScrew', 2 * hinges],
      ['handle', doors.count],
    );
  }
  if (s.H > 1000) hw.push(['wallAnchor', 1]);

  const holeCount = panels.reduce(
    (sum, p) => sum + p.qty * (p.holes.length + p.bores.length),
    0,
  );

  const warn: Warning[] = [];
  if (L > 800) warn.push({ code: 'sag', span: L, T: s.T });
  if (c < 180) warn.push({ code: 'shortCompartment', height: c });
  if (s.joint === 'cam' && s.T < 15) warn.push({ code: 'camThinBoard' });
  if (s.joint === 'cam' && !jp.dowels.length)
    warn.push({ code: 'noDowelRoom' });
  if (s.pins && s.A && side.pinGroups.length < comps.length)
    warn.push({ code: 'pinsSomeCompartments' });
  if (s.pins && s.A === 0) warn.push({ code: 'pinsNoShelves' });
  warn.push(...doorWarn);
  if (s.H > 1000) warn.push({ code: 'tipOver' });

  return {
    s,
    sp,
    L,
    c,
    hz,
    comps,
    jp,
    panels,
    cut,
    hw,
    boardArea,
    bandLen,
    holeCount,
    warn,
    adjL,
    adjD,
    doors,
  };
}

/** Where to draw the adjustable shelves in the front view: spread round-robin over the compartments. */
export function adjustableShelfPositions(plan: Plan): number[] {
  const { s, comps } = plan;
  const per = comps.map(() => 0);
  for (let i = 0; i < s.A; i++) per[i % comps.length]++;
  const ys: number[] = [];
  comps.forEach((cp, i) => {
    const k = per[i];
    if (!k) return;
    const gap = (cp.hi - cp.lo - k * s.T) / (k + 1);
    for (let j = 1; j <= k; j++) ys.push(cp.lo + j * gap + (j - 1) * s.T);
  });
  return ys;
}
