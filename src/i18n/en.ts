import type {
  BorePurpose,
  CutPart,
  DoorCount,
  Face,
  HardwareItem,
  HolePurpose,
  Joint,
  PanelKey,
} from '../geometry/types';

/**
 * English texts. This object's shape is the `Messages` type, so every other language must
 * provide exactly the same keys (TypeScript refuses to build otherwise).
 *
 * Numbers passed into these functions are already formatted for the language.
 */
export const en = {
  langName: 'English',

  header: {
    title: 'Bookcase Drill Plan',
    eyebrow: '32 mm system · all dimensions in mm',
    intro:
      'Enter the outside size of your bookcase and the board you are using. You get a cut list and a drawing for every panel showing where each hole goes, how wide it is and how deep to drill it.',
    print: 'Print plan',
    printHint:
      'Each panel prints on its own page. Before drilling, check your fitting datasheet and test one joint in offcuts.',
    language: 'Language',
  },

  form: {
    outside: 'Outside size',
    width: 'Width',
    height: 'Height',
    depth: 'Depth',
    board: 'Board',
    thickness: 'Thickness',
    shelves: 'Shelves',
    fixed: 'Fixed shelves',
    adjustable: 'Adjustable shelves',
    drillPins: 'Drill shelf-pin holes',
    shelvesHint:
      'Fixed shelves are screwed in like the top and bottom and stiffen the case. Adjustable shelves rest on pins.',
    joints: 'Joints',
    connectWith: 'Connect panels with',
    joint: {
      cam: 'Cam locks + dowels (flat-pack)',
      dowel: 'Dowels only (glued)',
      screw: 'Confirmat screws',
    } satisfies Record<Joint, string>,
    camDistance: 'Cam distance from end',
    back: 'Back',
    backPanel: 'Back panel',
    backNailed: '3 mm hardboard, nailed on',
    backGroove: '3 mm hardboard in a groove',
    backNone: 'No back panel',
    plinth: 'Plinth',
    plinthHeight: 'Plinth height',
    plinthHint:
      '0 = no plinth. The bottom shelf is raised by this much, and a plinth rail set back 20 mm closes the gap at the front. The rail is doweled to the underside of the bottom shelf, so the bookcase still comes apart.',
    doors: 'Doors',
    doorCount: 'Doors',
    doorOptions: { 0: 'No doors', 1: '1 door', 2: '2 doors' } satisfies Record<
      DoorCount,
      string
    >,
    doorHeight: 'Door height',
    doorFull: 'Full height',
    doorLower: 'Lower compartment only',
    doorsHint:
      'Doors cover the front of the case and hang on Ø35 mm cup hinges. A single door can hang on either side: both side panels get the mounting-plate holes.',
    reset: 'Reset to example',
  },

  overview: {
    title: 'Overview',
    outside: (dims: string) => `${dims} outside`,
    caption:
      'Front view. Numbers on the right are clear heights inside each compartment. Dashed shelves are adjustable.',
    parts: 'Parts',
    holes: 'Holes to drill',
    board: (t: string) => `${t} mm board`,
    banding: 'Edge banding',
    ok: 'No problems found with these dimensions.',
    drawingLabel: 'Front view of the bookcase',
    view3dLabel: '3D view of the bookcase without doors',
    caption3d:
      '3D view without doors: outside width, depth and height, and the clear inside width, height and depth.',
    doorsCaption: 'Doors are drawn as outlines; the marks show the hinges.',
  },

  warnings: {
    sag: (span: string, t: string) =>
      `Shelves span ${span} mm between the sides. ${t} mm particleboard bends under books past about 800 mm. Narrow the case, use thicker board, or stiffen the shelves with a strip under the front edge.`,
    shortCompartment: (h: string) =>
      `Each compartment is only ${h} mm tall inside. Use fewer fixed shelves or a taller case.`,
    camThinBoard:
      'Ø15 cam locks need boards at least 15 mm thick. Use dowels or Confirmat screws for thinner board.',
    noDowelRoom:
      'The case is too shallow for dowels beside the cam locks. The joints hold, but expect a little more wobble.',
    pinsSomeCompartments:
      'Some compartments are too short for shelf-pin holes, so adjustable shelves only fit in the taller ones.',
    pinsNoShelves:
      'Shelf-pin holes are on, but there are no adjustable shelves in the cut list.',
    tipOver: 'A bookcase this tall can tip over. Anchor it to the wall.',
    doorsNeedFixedShelf:
      'Doors for the lower compartment need at least one fixed shelf, so the doors are planned at full height.',
    doorTooWide: (w: string) =>
      `A single door ${w} mm wide is heavy and swings far into the room. Above 600 mm, two doors work better.`,
    doorThinBoard: 'Ø35 hinge cups need doors at least 16 mm thick.',
  },

  cut: {
    title: 'Cut list',
    copy: 'Copy cut list',
    copied: 'Copied. Paste into a spreadsheet.',
    copyBlocked: 'Copy was blocked. Select the table and copy it by hand.',
    printSheet: 'Print sheet',
    cols: {
      part: 'Part',
      qty: 'Qty',
      length: 'Length',
      width: 'Width',
      thick: 'Thick',
      band: 'Edge band',
      thickness: 'Thickness',
    },
    parts: {
      side: 'Side',
      top: 'Top',
      bottom: 'Bottom',
      fixed: 'Fixed shelf',
      adjustable: 'Adjustable shelf',
      back: 'Back panel (hardboard)',
      door: 'Door',
      plinth: 'Plinth rail',
    } satisfies Record<CutPart, string>,
    bandFront: 'Front edge',
    bandAll: 'All edges',
    bandNone: '—',
    hint: (shallower: string, groove: boolean) =>
      `Length runs along the wood grain or the board's long direction. Adjustable shelves are 2 mm shorter so they slide in, and ${shallower} mm shallower so they sit back from the front${groove ? ' and clear the back panel. Fixed shelves stop in front of the back panel too' : ''}.`,
  },

  legend: {
    label: 'Hole colours',
    cam: 'Cam lock',
    dowel: 'Dowel',
    screw: 'Confirmat screw',
    pin: 'Shelf pin',
    hinge: 'Hinge',
    bore: 'Bore drilled into the end edge',
    groove: 'Groove for the back panel (routed or sawn)',
    otherFace: 'Dashed circle: drilled from the other face',
    enlarged: 'Hole circles are enlarged for legibility',
  },

  panel: {
    names: {
      side: 'Side panel',
      top: 'Top',
      bottom: 'Bottom',
      fixed: 'Fixed shelf',
      door: 'Door',
      plinth: 'Plinth rail',
    } satisfies Record<PanelKey, string>,
    /** Names of the horizontal panels a side-panel hole connects to */
    part: {
      bottom: 'Bottom',
      top: 'Top',
      fixed: (k?: number) => (k ? `Fixed shelf ${k}` : 'Fixed shelf'),
    },
    faces: {
      inside: 'Inside face',
      underside: 'Underside',
      topFace: 'Top face',
      doorBack: 'Back of door',
      none: '—',
    } satisfies Record<Face, string>,
    alongSide: 'From bottom end',
    alongHorizontal: 'From left end',
    endsSide: ['◂ BOTTOM END', 'TOP END ▸'] as [string, string],
    endsHorizontal: ['◂ LEFT END', 'RIGHT END ▸'] as [string, string],
    frontEdge: 'FRONT EDGE · numbers on the left are from here',
    hingeEdge: 'HINGE EDGE · numbers on the left are from here',
    /** Short versions for narrow drawings */
    frontEdgeShort: 'FRONT EDGE',
    hingeEdgeShort: 'HINGE EDGE',
    floorEdge: 'BOTTOM EDGE · stands on the floor',
    floorEdgeShort: 'BOTTOM EDGE',
    pinRows: (n: number) => `${n} rows · 32 apart`,
    drawingLabel: (name: string) => `${name} drilling drawing`,
    printSheet: 'Print sheet',
    printHint:
      'Before drilling, check your fitting datasheet and test one joint in offcuts.',
    cols: {
      hole: 'Hole',
      face: 'Face / edge',
      fromFront: 'From front edge',
      fromHinge: 'From hinge edge',
      position: 'Position',
      size: 'Ø × depth',
    },
    holes: {
      camBolt: 'Cam bolt',
      dowel: 'Dowel',
      confirmat: 'Confirmat',
      pin: 'Shelf pin',
      camHousing: 'Cam housing',
      hingeCup: 'Hinge cup',
      hingePlate: 'Mounting plate',
      plinthDowel: 'Dowel for plinth rail',
    } satisfies Record<HolePurpose, string>,
    hingeNo: (k: number) => `hinge ${k}`,
    noteSharedPins: (depth: string) =>
      ` Where a mounting-plate hole lands on a shelf-pin hole, drill that hole to ${depth} mm.`,
    bores: {
      camBoltBore: 'Cam bolt bore',
      dowel: 'Dowel',
      confirmatPilot: 'Confirmat pilot',
    } satisfies Record<BorePurpose, string>,
    end: { left: 'left', right: 'right' },
    pins: (comp: number) => `Shelf pins · compartment ${comp}`,
    pinRange: (from: string, to: string) => `${from} to ${to}`,
    pinEvery: (rows: number) => `every 32 (${rows} rows)`,
    and: (a: string, b: string) => `${a} and ${b}`,
    /** `half` is half the board thickness: the bore's distance from either face */
    endEdge: (end: 'left' | 'right', half: string) =>
      `${end === 'left' ? 'Left' : 'Right'} end edge, centred (${half}\u00a0mm)`,
    intoEnd: 'into end',
    grooveLabel: 'Groove for back panel',
    fullLength: 'full length',
    grooveRange: (from: string, to: string) => `${from} to ${to}`,
    grooveSize: (width: string, depth: string) =>
      `${width} wide × ${depth} deep`,
    noteGroove: (fromBack: string) =>
      ` The groove for the back panel runs the full length, ${fromBack} mm from the back edge. Cut it with a router or table saw before drilling.`,
    bothEnds: (half: string) => `Both end edges, centred (${half}\u00a0mm)`,
    topEdge: (half: string) => `Top edge, centred (${half}\u00a0mm)`,
    intoTopEdge: 'into top edge',
    through: 'through',
    noteSide:
      'Drill both sides with these numbers on their inside faces. Every hole is measured from the front edge and the bottom end, so the two sides come out as mirror images automatically.',
    noteSideScrew:
      ' Confirmat holes go right through: drill from the inside face and countersink to Ø10 on the outside.',
    noteSameQty: (n: number) => ` All ${n} are drilled the same way.`,
    noteCam: (face: 'underside' | 'topFace') =>
      `Cam housings go in the ${face === 'underside' ? 'underside' : 'top face'} so they are hidden once assembled. Each end also gets bores drilled straight into the end edge (dashed). They meet the cam housings, which is how the cam grips the bolt.`,
    noteEndsOnly:
      'All holes go straight into the end edges (dashed in the drawing). Use a dowel jig to keep them square and centred.',
    noteSideDoor:
      ' The mounting-plate holes are on both sides, so the door can hang left or right.',
    noteDoor:
      'Lay the door back side up with the hinge edge towards you. Drill the Ø35 cups with a Forstner bit and a depth stop. Set each hinge square in its cup and mark its screw holes through the hinge.',
    noteDoorPair:
      ' Both doors are drilled the same way: measured from the hinge edge, they come out as a mirrored pair.',
    noteBottomPlinth: (y: string) =>
      ` The underside also gets dowel holes for the plinth rail, ${y} mm from the front edge (dashed in the drawing).`,
    notePlinth: (setback: string) =>
      `Drill the dowel holes straight down into the top edge, centred in the thickness. Glue the dowels into the rail, then press the bottom shelf onto them. The rail sits ${setback} mm behind the front edge.`,
  },

  hardware: {
    title: 'Hardware',
    cols: { item: 'Item', qty: 'Qty' },
    items: {
      camHousing: 'Cam lock housings, Ø15 (e.g. Minifix 15)',
      camBolt: 'Screw-in cam bolts for Ø5 holes',
      dowel: 'Wooden dowels Ø8 × 30',
      confirmat: 'Confirmat screws 7 × 50',
      shelfPin: 'Shelf pins Ø5',
      nails: 'Panel nails ~20 mm (about every 100 mm)',
      wallAnchor: 'Wall anchor kit (tip-over restraint)',
      hinge: 'Cup hinges Ø35, full overlay',
      mountingPlate: 'Mounting plates, 0 mm (32 mm hole spacing)',
      euroScrew: 'Euro screws 6.3 × 10.5 for the mounting plates',
      hingeScrew: 'Chipboard screws 3.5 × 16 for the hinge cups',
      handle: 'Door handles or knobs',
    } satisfies Record<HardwareItem, string>,
    hint: 'Buy a few spares of the small parts.',
  },

  tips: {
    title: 'Before you drill',
    referenceTitle: 'Mark from the reference edges',
    reference:
      "Always measure from the front edge and from the bottom or left end, never from the opposite side. Small cutting errors then end up at the back and top, where they don't show.",
    depthTitle: 'Set the depth',
    depth: (t: string, extra: string) =>
      `Use a depth stop collar or a flag of tape on the bit. On ${t} mm board a shelf-pin hole only ${extra} mm deeper than planned comes out the other side.`,
    jigTitle: 'Use a jig for repeats',
    jig: 'A 32 mm shelf-pin jig (or a strip of pegboard) makes the pin rows on both sides line up. A dowel jig keeps end-edge holes square and centred.',
    fittingsTitle: 'Check your fittings',
    fittings: (b: string) =>
      `Cam lock sizes vary by brand. Compare the Ø15 housing depth and the ${b} mm distance from the panel end with your fitting's datasheet.`,
    forstnerTitle: 'Use a Forstner bit for cams',
    forstner:
      'A 15 mm Forstner bit gives a clean, flat-bottomed housing. Drill slowly and stop at the depth mark.',
    hingesTitle: 'Check the hinges',
    hinges: (fromEdge: string) =>
      `This plan assumes full-overlay hinges with the cup centre ${fromEdge} mm from the door edge and 0 mm mounting plates. Compare with your hinge's datasheet, and keep adjustable shelves away from hinge height: hinges and plates stick out into the case.`,
    grooveTitle: 'Cut the grooves first',
    groove: (width: string, inset: string) =>
      `Cut the ${width} mm grooves with a router or a table saw, with the fence ${inset} mm from the back edge. Try the back panel in a groove cut into an offcut: it should slide in with a little play.`,
    testTitle: 'Test on an offcut first',
    test: 'Drill one complete joint in scrap and put it together before drilling the real panels.',
  },

  print: {
    printed: (date: string) => `printed ${date}`,
    outside: (w: string, h: string, d: string) =>
      `${w} × ${h} × ${d} mm outside`,
    board: (t: string) => `${t} mm board`,
    shelves: (fixed: number, adjustable: number) =>
      `${fixed} fixed ${fixed === 1 ? 'shelf' : 'shelves'}, ${adjustable} adjustable ${adjustable === 1 ? 'shelf' : 'shelves'}`,
    joint: {
      cam: (b: string) => `Cam locks + dowels, cams ${b} mm from the panel end`,
      dowel: () => 'Dowels only (glued)',
      screw: () => 'Confirmat screws',
    } satisfies Record<Joint, (b: string) => string>,
    backNailed: '3 mm hardboard back',
    backGroove: '3 mm hardboard back in a groove',
    backNone: 'No back panel',
    doors: (count: 1 | 2, lower: boolean) =>
      `${count === 1 ? '1 door' : '2 doors'}, ${lower ? 'lower compartment' : 'full height'}`,
    plinth: (h: string) => `${h} mm plinth`,
  },
};

export type Messages = typeof en;
