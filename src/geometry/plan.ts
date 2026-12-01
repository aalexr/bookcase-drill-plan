import { fmt } from './format';
import type {
  Bore, CamDistance, Compartment, CutRow, HardwareRow, HoleSpecs, HorizontalPanel,
  Joint, JointPositions, Panel, PanelKey, PinGroup, Plan, Settings,
} from './types';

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

/** Panels between the sides, bottom to top, with their centre heights. */
export function horizontalPanels(s: Settings): { hz: HorizontalPanel[]; comps: Compartment[]; c: number } {
  const Hi = s.H - 2 * s.T;
  const c = (Hi - s.F * s.T) / (s.F + 1);
  const hz: HorizontalPanel[] = [{ kind: 'bottom', yc: s.T / 2, name: 'Bottom' }];
  for (let k = 1; k <= s.F; k++) {
    hz.push({
      kind: 'fixed', k,
      yc: s.T + k * c + (k - 1) * s.T + s.T / 2,
      name: 'Fixed shelf' + (s.F > 1 ? ' ' + k : ''),
    });
  }
  hz.push({ kind: 'top', yc: s.H - s.T / 2, name: 'Top' });
  const comps: Compartment[] = [];
  for (let i = 0; i < hz.length - 1; i++) comps.push({ lo: hz[i].yc + s.T / 2, hi: hz[i + 1].yc - s.T / 2 });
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
    const start = Math.round((cp.lo + cp.hi) / 2 - (rows - 1) * STEP / 2);
    groups.push({ start, rows, comp: i + 1, cols: [EDGE, D - EDGE] });
  });
  return groups;
}

function sidePanel(s: Settings, sp: HoleSpecs, hz: HorizontalPanel[], comps: Compartment[], jp: JointPositions): Panel {
  const side: Panel = {
    key: 'side', name: 'Side panel', qty: 2, len: s.H, dep: s.D,
    along: 'From bottom end', ends: ['◂ BOTTOM END', 'TOP END ▸'], face: 'Inside face',
    holes: [], bores: [], pinGroups: [],
  };
  for (const h of hz) {
    jp.cams.forEach(y => side.holes.push({ x: h.yc, y, ...sp.bolt, type: 'cam', role: 'Cam bolt · ' + h.name }));
    jp.dowels.forEach(y => side.holes.push({ x: h.yc, y, ...sp.dowelFace, type: 'dowel', role: 'Dowel · ' + h.name }));
    jp.screws.forEach(y => side.holes.push({ x: h.yc, y, ...sp.screwSide, type: 'screw', role: 'Confirmat · ' + h.name }));
  }
  if (s.pins) {
    side.pinGroups = pinGroups(comps, s.D);
    for (const g of side.pinGroups) {
      for (let r = 0; r < g.rows; r++) {
        for (const y of g.cols) side.holes.push({ x: g.start + r * STEP, y, ...sp.pin, type: 'pin', grouped: true });
      }
    }
  }
  return side;
}

function horizontal(
  key: Exclude<PanelKey, 'side'>, name: string, qty: number, camFace: string,
  s: Settings, sp: HoleSpecs, L: number, jp: JointPositions,
): Panel {
  const p: Panel = {
    key, name, qty, len: L, dep: s.D,
    along: 'From left end', ends: ['◂ LEFT END', 'RIGHT END ▸'],
    face: s.joint === 'cam' ? camFace : '—',
    holes: [], bores: [], pinGroups: [],
  };
  for (const end of ['left', 'right'] as const) {
    const xb = end === 'left' ? s.B : L - s.B;
    const bore = (y: number, spec: { dia: number; depth: number | 'through' }, type: Bore['type'], role: string) =>
      p.bores.push({ end, y, ...spec, type, role });
    jp.cams.forEach(y => {
      p.holes.push({ x: xb, y, ...sp.cam, type: 'cam', role: 'Cam housing · ' + end });
      bore(y, sp.camEdge, 'cam', 'Cam bolt bore');
    });
    jp.dowels.forEach(y => bore(y, sp.dowelEnd, 'dowel', 'Dowel'));
    jp.screws.forEach(y => bore(y, sp.screwEnd, 'screw', 'Confirmat pilot'));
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
  const panels: Panel[] = [
    side,
    horizontal('top', 'Top', 1, 'Underside', s, sp, L, jp),
    horizontal('bottom', 'Bottom', 1, 'Top face', s, sp, L, jp),
  ];
  if (s.F > 0) panels.push(horizontal('fixed', 'Fixed shelf', s.F, 'Underside', s, sp, L, jp));

  // Adjustable shelves: 1 mm play each side, set back 10 mm from the front.
  const adjL = L - 2;
  const adjD = s.D - 10;
  const cut: CutRow[] = [
    { part: 'Side', qty: 2, a: s.H, b: s.D, t: s.T, band: 'Front edge' },
    { part: 'Top', qty: 1, a: L, b: s.D, t: s.T, band: 'Front edge' },
    { part: 'Bottom', qty: 1, a: L, b: s.D, t: s.T, band: 'Front edge' },
  ];
  if (s.F) cut.push({ part: 'Fixed shelf', qty: s.F, a: L, b: s.D, t: s.T, band: 'Front edge' });
  if (s.A) cut.push({ part: 'Adjustable shelf', qty: s.A, a: adjL, b: adjD, t: s.T, band: 'Front edge' });
  if (s.back === 'nailed') cut.push({ part: 'Back panel (hardboard)', qty: 1, a: s.H - 2, b: s.W - 2, t: 3, band: '—' });

  const boardArea = cut.filter(r => r.t === s.T).reduce((sum, r) => sum + r.qty * r.a * r.b, 0) / 1e6;
  const bandLen = cut.filter(r => r.band !== '—').reduce((sum, r) => sum + r.qty * r.a, 0) / 1000;

  const ends = (s.F + 2) * 2;
  const hw: HardwareRow[] = [];
  if (jp.cams.length) {
    hw.push(['Cam lock housings, Ø15 (e.g. Minifix 15)', jp.cams.length * ends]);
    hw.push(['Screw-in cam bolts for Ø5 holes', jp.cams.length * ends]);
  }
  if (jp.dowels.length) hw.push(['Wooden dowels Ø8 × 30', jp.dowels.length * ends]);
  if (jp.screws.length) hw.push(['Confirmat screws 7 × 50', jp.screws.length * ends]);
  if (s.A) hw.push(['Shelf pins Ø5', s.A * 4]);
  if (s.back === 'nailed') hw.push(['Panel nails ~20 mm (about every 100 mm)', Math.ceil((2 * (s.W + s.H) + (s.F + 2) * L) / 100)]);
  if (s.H > 1000) hw.push(['Wall anchor kit (tip-over restraint)', 1]);

  const holeCount = panels.reduce((sum, p) => sum + p.qty * (p.holes.length + p.bores.length), 0);

  const warn: string[] = [];
  if (L > 800) warn.push(`Shelves span ${fmt(L)} mm between the sides. ${s.T} mm particleboard bends under books past about 800 mm. Narrow the case, use thicker board, or stiffen the shelves with a strip under the front edge.`);
  if (c < 180) warn.push(`Each compartment is only ${fmt(c)} mm tall inside. Use fewer fixed shelves or a taller case.`);
  if (s.joint === 'cam' && s.T < 15) warn.push('Ø15 cam locks need boards at least 15 mm thick. Use dowels or Confirmat screws for thinner board.');
  if (s.joint === 'cam' && !jp.dowels.length) warn.push('The case is too shallow for dowels beside the cam locks. The joints hold, but expect a little more wobble.');
  if (s.pins && s.A && side.pinGroups.length < comps.length) warn.push('Some compartments are too short for shelf-pin holes, so adjustable shelves only fit in the taller ones.');
  if (s.pins && s.A === 0) warn.push('Shelf-pin holes are on, but there are no adjustable shelves in the cut list.');
  if (s.H > 1000) warn.push('A bookcase this tall can tip over. Anchor it to the wall.');

  return { s, sp, L, c, hz, comps, jp, panels, cut, hw, boardArea, bandLen, holeCount, warn, adjL, adjD };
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

/** Tab-separated cut list for pasting into a spreadsheet. */
export function cutListTsv(cut: CutRow[]): string {
  return [
    'Part\tQty\tLength\tWidth\tThickness\tEdge band',
    ...cut.map(c => [c.part, c.qty, fmt(c.a), fmt(c.b), fmt(c.t), c.band].join('\t')),
  ].join('\n');
}
