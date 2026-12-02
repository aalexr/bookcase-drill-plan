/** All lengths are in millimetres. */

export type Joint = 'cam' | 'dowel' | 'screw';
export type BackPanel = 'nailed' | 'groove' | 'none';
export type CamDistance = 24 | 34;
export type DoorCount = 0 | 1 | 2;
export type DoorHeight = 'full' | 'lower';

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
  /** Number of full-overlay doors (0 = open bookcase) */
  doors: DoorCount;
  /** Full height, or only over the lowest compartment */
  doorHeight: DoorHeight;
  /** Plinth height: the bottom panel sits this far above the floor (0 = no plinth) */
  P: number;
}

export type NumericSetting = 'W' | 'H' | 'D' | 'T' | 'F' | 'A' | 'P';

export type HoleType = 'cam' | 'dowel' | 'pin' | 'screw' | 'hinge';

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
export type HolePurpose =
  | 'camBolt'
  | 'dowel'
  | 'confirmat'
  | 'pin'
  | 'camHousing'
  | 'hingeCup'
  | 'hingePlate'
  | 'plinthDowel';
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
  /** Hinge number (1-based, from the bottom) for hinge cups and mounting-plate holes */
  hinge?: number;
  /** Mounting-plate hole that falls on an existing shelf-pin hole (drilled a little deeper) */
  sharedPin?: boolean;
  /** A hole on the other face than the panel's main face (the plinth dowels under the bottom panel) */
  face?: Face;
}

/**
 * A hole drilled into an edge, centred in the board's thickness: into the left or right end
 * (at distance `y` from the front edge), or into the top edge of the plinth rail (at `x` from the left end).
 */
export interface Bore extends HoleSpec {
  end: End | 'top';
  y: number;
  x?: number;
  type: HoleType;
  purpose: BorePurpose;
}

/** A groove along the whole length of a panel's main face (for the back panel). */
export interface Groove {
  /** Near side of the groove, from the front edge */
  y: number;
  width: number;
  depth: number;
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

export type PanelKey = 'side' | 'top' | 'bottom' | 'fixed' | 'door' | 'plinth';

/** The face that gets the face holes ('none' when a panel only has end-edge holes). */
export type Face = 'inside' | 'underside' | 'topFace' | 'doorBack' | 'none';

export interface Panel {
  key: PanelKey;
  qty: number;
  len: number;
  dep: number;
  face: Face;
  /** Edge the across-measurements start from: the front edge, a door's hinge edge, or the plinth rail's bottom edge */
  refEdge: 'front' | 'hinge' | 'floor';
  holes: Hole[];
  bores: Bore[];
  pinGroups: PinGroup[];
  grooves?: Groove[];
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

export type CutPart =
  | 'side'
  | 'top'
  | 'bottom'
  | 'fixed'
  | 'adjustable'
  | 'back'
  | 'door'
  | 'plinth';

export interface CutRow {
  part: CutPart;
  qty: number;
  /** Length */
  a: number;
  /** Width */
  b: number;
  /** Thickness */
  t: number;
  /** Edge banding: front edge only, all four edges (doors), or none */
  band: 'front' | 'all' | 'none';
}

export type HardwareItem =
  | 'camHousing'
  | 'camBolt'
  | 'dowel'
  | 'confirmat'
  | 'shelfPin'
  | 'nails'
  | 'wallAnchor'
  | 'hinge'
  | 'mountingPlate'
  | 'euroScrew'
  | 'hingeScrew'
  | 'handle';
export type HardwareRow = [item: HardwareItem, qty: number];

export type Warning =
  | { code: 'sag'; span: number; T: number }
  | { code: 'shortCompartment'; height: number }
  | { code: 'camThinBoard' }
  | { code: 'noDowelRoom' }
  | { code: 'pinsSomeCompartments' }
  | { code: 'pinsNoShelves' }
  | { code: 'tipOver' }
  | { code: 'doorsNeedFixedShelf' }
  | { code: 'doorTooWide'; width: number }
  | { code: 'doorThinBoard' };

/** Where the doors sit, in front-view coordinates (mm from the left / from the floor). */
export interface DoorLayout {
  count: 1 | 2;
  /** Only over the lowest compartment (false also when "lower" fell back to full height) */
  lower: boolean;
  width: number;
  height: number;
  /** Bottom and top edge of the doors above the floor */
  bottom: number;
  top: number;
  /** Hinge centre heights above the floor (same on both sides) */
  hinges: number[];
  /** Left edge of each door */
  xs: number[];
}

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
  doors: DoorLayout | null;
  adjL: number;
  adjD: number;
}
