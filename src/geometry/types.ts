/** All lengths are in millimetres. */

export type Joint = 'cam' | 'dowel' | 'screw';
export type BackPanel = 'nailed' | 'none';
export type CamDistance = 24 | 34;

/** What the user enters. */
export interface Settings {
  /** Outside width */
  W: number;
  /** Outside height */
  H: number;
  /** Carcass depth (without the back panel) */
  D: number;
  /** Board thickness */
  T: number;
  /** Number of fixed shelves */
  F: number;
  /** Number of adjustable shelves */
  A: number;
  joint: Joint;
  /** Cam housing centre distance from the panel end */
  B: CamDistance;
  pins: boolean;
  back: BackPanel;
}

export type NumericSetting = 'W' | 'H' | 'D' | 'T' | 'F' | 'A';

export type HoleType = 'cam' | 'dowel' | 'pin' | 'screw';

export interface HoleSpec {
  dia: number;
  depth: number | 'through';
}

export interface HoleSpecs {
  cam: HoleSpec;
  camEdge: HoleSpec;
  bolt: HoleSpec;
  dowelFace: HoleSpec;
  dowelEnd: HoleSpec;
  screwSide: HoleSpec;
  screwEnd: HoleSpec;
  pin: HoleSpec;
}

export type End = 'left' | 'right';
export type HorizontalKind = 'bottom' | 'fixed' | 'top';

/** Which horizontal panel a side-panel hole belongs to. */
export interface PartRef {
  kind: HorizontalKind;
  /** Fixed shelf number (1-based) */
  k?: number;
}

/** What a hole is for. The UI turns this into words in the chosen language. */
export type HolePurpose = 'camBolt' | 'dowel' | 'confirmat' | 'pin' | 'camHousing';
export type BorePurpose = 'camBoltBore' | 'dowel' | 'confirmatPilot';

/** A hole drilled into a panel face. */
export interface Hole extends HoleSpec {
  /** Distance along the panel length (from the bottom end for sides, from the left end for horizontals) */
  x: number;
  /** Distance from the front edge */
  y: number;
  type: HoleType;
  purpose: HolePurpose;
  /** Side panels: the horizontal panel this joint hole connects to */
  part?: PartRef;
  /** Horizontal panels: which end a cam housing is at */
  end?: End;
  /** Part of a shelf-pin group (listed as one row in the hole table) */
  grouped?: boolean;
}

/** A hole drilled into a panel's end edge, centred in its thickness. */
export interface Bore extends HoleSpec {
  end: End;
  y: number;
  type: HoleType;
  purpose: BorePurpose;
}

export interface PinGroup {
  /** Position of the first row, from the bottom end */
  start: number;
  rows: number;
  /** 1-based compartment number, counted from the bottom */
  comp: number;
  /** Distances of the two pin columns from the front edge */
  cols: [number, number];
}

export type PanelKey = 'side' | 'top' | 'bottom' | 'fixed';

/** The face that gets the face holes ('none' when a panel only has end-edge holes). */
export type Face = 'inside' | 'underside' | 'topFace' | 'none';

export interface Panel {
  key: PanelKey;
  qty: number;
  len: number;
  dep: number;
  face: Face;
  holes: Hole[];
  bores: Bore[];
  pinGroups: PinGroup[];
}

export interface HorizontalPanel extends PartRef {
  /** Height of the panel's centre line above the bottom of the sides */
  yc: number;
}

export interface Compartment {
  /** Top face of the panel below */
  lo: number;
  /** Underside of the panel above */
  hi: number;
}

export interface JointPositions {
  cams: number[];
  dowels: number[];
  screws: number[];
}

export type CutPart = 'side' | 'top' | 'bottom' | 'fixed' | 'adjustable' | 'back';

export interface CutRow {
  part: CutPart;
  qty: number;
  /** Length */
  a: number;
  /** Width */
  b: number;
  /** Thickness */
  t: number;
  /** Edge banding on the front edge */
  band: boolean;
}

export type HardwareItem = 'camHousing' | 'camBolt' | 'dowel' | 'confirmat' | 'shelfPin' | 'nails' | 'wallAnchor';
export type HardwareRow = [item: HardwareItem, qty: number];

export type Warning =
  | { code: 'sag'; span: number; T: number }
  | { code: 'shortCompartment'; height: number }
  | { code: 'camThinBoard' }
  | { code: 'noDowelRoom' }
  | { code: 'pinsSomeCompartments' }
  | { code: 'pinsNoShelves' }
  | { code: 'tipOver' };

export interface Plan {
  s: Settings;
  sp: HoleSpecs;
  /** Length of horizontal panels between the sides */
  L: number;
  /** Clear height of each compartment */
  c: number;
  hz: HorizontalPanel[];
  comps: Compartment[];
  jp: JointPositions;
  panels: Panel[];
  cut: CutRow[];
  hw: HardwareRow[];
  /** Board area in m² (parts in the main board thickness) */
  boardArea: number;
  /** Edge banding length in m */
  bandLen: number;
  holeCount: number;
  warn: Warning[];
  adjL: number;
  adjD: number;
}
