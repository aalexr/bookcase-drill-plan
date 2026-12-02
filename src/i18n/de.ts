import type { Messages } from './en';

/** German texts, using the terms found on Baumarkt labels and in hardware catalogues. */
export const de: Messages = {
  langName: 'Deutsch',

  header: {
    title: 'Regal-Bohrplan',
    eyebrow: '32-mm-Raster · alle Maße in mm',
    intro:
      'Geben Sie die Außenmaße Ihres Regals und die Stärke der Platten ein. Sie erhalten eine Zuschnittliste und für jedes Teil eine Zeichnung, die zeigt, wo jede Bohrung sitzt, wie groß sie ist und wie tief gebohrt wird.',
    print: 'Plan drucken',
    printHint:
      'Jedes Teil kommt auf eine eigene Seite. Vor dem Bohren Datenblatt der Beschläge prüfen und eine Verbindung im Reststück testen.',
    language: 'Sprache',
  },

  form: {
    outside: 'Außenmaße',
    width: 'Breite',
    height: 'Höhe',
    depth: 'Tiefe',
    board: 'Platte',
    thickness: 'Stärke',
    shelves: 'Böden',
    fixed: 'Feste Böden',
    adjustable: 'Einlegeböden',
    drillPins: 'Lochreihen für Bodenträger bohren',
    shelvesHint:
      'Feste Böden werden wie Ober- und Unterboden verbunden und steifen den Korpus aus. Einlegeböden liegen auf Bodenträgern.',
    joints: 'Verbindungen',
    connectWith: 'Teile verbinden mit',
    joint: {
      cam: 'Exzenterverbinder + Dübel (Möbelbausatz)',
      dowel: 'Nur Holzdübel (verleimt)',
      screw: 'Konfirmatschrauben',
    },
    camDistance: 'Abstand Exzenter zur Stirnkante',
    back: 'Rückwand',
    backPanel: 'Rückwand',
    backNailed: '3 mm Hartfaserplatte, genagelt',
    backGroove: '3 mm Hartfaserplatte in Nut',
    backNone: 'Keine Rückwand',
    plinth: 'Sockel',
    plinthHeight: 'Sockelhöhe',
    plinthHint:
      '0 = kein Sockel. Der Unterboden wird um dieses Maß angehoben, und eine 20 mm zurückgesetzte Sockelblende schließt die Lücke vorne. Die Blende wird unter den Unterboden gedübelt, so lässt sich das Regal weiterhin zerlegen.',
    doors: 'Türen',
    doorCount: 'Türen',
    doorOptions: { 0: 'Keine Türen', 1: '1 Tür', 2: '2 Türen' },
    doorHeight: 'Türhöhe',
    doorFull: 'Volle Höhe',
    doorLower: 'Nur unteres Fach',
    doorsHint:
      'Die Türen liegen vor dem Korpus auf und hängen an Ø35-mm-Topfscharnieren. Eine einzelne Tür kann links oder rechts angeschlagen werden: Beide Seitenwände bekommen die Bohrungen für die Montageplatten.',
    reset: 'Beispiel wiederherstellen',
  },

  overview: {
    title: 'Übersicht',
    outside: (dims: string) => `${dims} außen`,
    caption:
      'Vorderansicht. Rechts stehen die lichten Höhen der einzelnen Fächer. Gestrichelte Böden sind Einlegeböden.',
    parts: 'Teile',
    holes: 'Bohrungen',
    board: (t: string) => `${t} mm Platte`,
    banding: 'Umleimer',
    ok: 'Keine Probleme mit diesen Maßen gefunden.',
    drawingLabel: 'Vorderansicht des Regals',
    view3dLabel: '3D-Ansicht des Regals ohne Türen',
    caption3d:
      '3D-Ansicht ohne Türen: Außenbreite, -tiefe und -höhe sowie die lichte Breite, Höhe und Tiefe innen.',
    doorsCaption:
      'Türen sind als Umriss gezeichnet, die Markierungen zeigen die Scharniere.',
  },

  warnings: {
    sag: (span: string, t: string) =>
      `Die Böden sind zwischen den Seitenwänden ${span} mm lang. ${t} mm Spanplatte biegt sich unter Büchern ab etwa 800 mm durch. Bauen Sie den Korpus schmaler, nehmen Sie eine stärkere Platte oder versteifen Sie die Böden mit einer Leiste unter der Vorderkante.`,
    shortCompartment: (h: string) =>
      `Jedes Fach ist innen nur ${h} mm hoch. Wählen Sie weniger feste Böden oder einen höheren Korpus.`,
    camThinBoard:
      'Exzenterverbinder Ø15 brauchen mindestens 15 mm starke Platten. Für dünnere Platten Dübel oder Konfirmatschrauben verwenden.',
    noDowelRoom:
      'Der Korpus ist zu flach für Dübel neben den Exzenterverbindern. Die Verbindung hält, wackelt aber etwas mehr.',
    pinsSomeCompartments:
      'Einige Fächer sind zu niedrig für Bodenträger-Lochreihen. Einlegeböden passen dann nur in die höheren Fächer.',
    pinsNoShelves:
      'Lochreihen für Bodenträger sind eingeschaltet, aber die Zuschnittliste enthält keine Einlegeböden.',
    tipOver: 'Ein so hohes Regal kann umkippen. Befestigen Sie es an der Wand.',
    doorsNeedFixedShelf:
      'Türen nur für das untere Fach brauchen mindestens einen festen Boden. Die Türen sind deshalb in voller Höhe geplant.',
    doorTooWide: (w: string) =>
      `Eine einzelne Tür mit ${w} mm Breite ist schwer und schwenkt weit in den Raum. Ab 600 mm sind zwei Türen besser.`,
    doorThinBoard:
      'Ø35-Scharniertöpfe brauchen Türen mit mindestens 16 mm Stärke.',
  },

  cut: {
    title: 'Zuschnittliste',
    copy: 'Zuschnittliste kopieren',
    copied: 'Kopiert. In eine Tabelle einfügen.',
    copyBlocked:
      'Kopieren wurde blockiert. Markieren Sie die Tabelle und kopieren Sie sie von Hand.',
    printSheet: 'Blatt drucken',
    cols: {
      part: 'Teil',
      qty: 'Anzahl',
      length: 'Länge',
      width: 'Breite',
      thick: 'Stärke',
      band: 'Kante',
      thickness: 'Stärke',
    },
    parts: {
      side: 'Seitenwand',
      top: 'Oberboden',
      bottom: 'Unterboden',
      fixed: 'Fester Boden',
      adjustable: 'Einlegeboden',
      back: 'Rückwand (Hartfaserplatte)',
      door: 'Tür',
      plinth: 'Sockelblende',
    },
    bandFront: 'Vorderkante',
    bandAll: 'Rundum',
    bandNone: '—',
    hint: (shallower: string, groove: boolean) =>
      `Die Länge verläuft in Faser- bzw. Längsrichtung der Platte. Einlegeböden sind 2 mm kürzer, damit sie sich einschieben lassen, und ${shallower} mm schmaler, damit sie hinter der Vorderkante zurückstehen${groove ? ' und vor der Rückwand enden. Auch feste Böden enden vor der Rückwand' : ''}.`,
  },

  legend: {
    label: 'Farben der Bohrungen',
    cam: 'Exzenterverbinder',
    dowel: 'Holzdübel',
    screw: 'Konfirmatschraube',
    pin: 'Bodenträger',
    hinge: 'Topfscharnier',
    bore: 'Bohrung in die Stirnkante',
    groove: 'Nut für die Rückwand (gefräst oder gesägt)',
    otherFace: 'Gestrichelter Kreis: von der anderen Seite gebohrt',
    enlarged: 'Bohrungen zur besseren Lesbarkeit vergrößert',
  },

  panel: {
    names: {
      side: 'Seitenwand',
      top: 'Oberboden',
      bottom: 'Unterboden',
      fixed: 'Fester Boden',
      door: 'Tür',
      plinth: 'Sockelblende',
    },
    part: {
      bottom: 'Unterboden',
      top: 'Oberboden',
      fixed: (k?: number) => (k ? `Fester Boden ${k}` : 'Fester Boden'),
    },
    faces: {
      inside: 'Innenseite',
      underside: 'Unterseite',
      topFace: 'Oberseite',
      doorBack: 'Türinnenseite',
      none: '—',
    },
    alongSide: 'Ab unterem Ende',
    alongHorizontal: 'Ab linkem Ende',
    endsSide: ['◂ UNTERES ENDE', 'OBERES ENDE ▸'],
    endsHorizontal: ['◂ LINKES ENDE', 'RECHTES ENDE ▸'],
    frontEdge: 'VORDERKANTE · Maße links werden von hier gemessen',
    hingeEdge: 'SCHARNIERKANTE · Maße links werden von hier gemessen',
    frontEdgeShort: 'VORDERKANTE',
    hingeEdgeShort: 'SCHARNIERKANTE',
    floorEdge: 'UNTERKANTE · steht auf dem Boden',
    floorEdgeShort: 'UNTERKANTE',
    pinRows: (n: number) => `${n} Reihen · Abstand 32`,
    drawingLabel: (name: string) => `Bohrzeichnung ${name}`,
    printSheet: 'Blatt drucken',
    printHint:
      'Vor dem Bohren Datenblatt der Beschläge prüfen und eine Verbindung im Reststück testen.',
    cols: {
      hole: 'Bohrung',
      face: 'Fläche / Kante',
      fromFront: 'Ab Vorderkante',
      fromHinge: 'Ab Scharnierkante',
      position: 'Lage',
      size: 'Ø × Tiefe',
    },
    holes: {
      camBolt: 'Exzenterbolzen',
      dowel: 'Holzdübel',
      confirmat: 'Konfirmatschraube',
      pin: 'Bodenträger',
      camHousing: 'Exzentergehäuse',
      hingeCup: 'Topfbohrung',
      hingePlate: 'Montageplatte',
      plinthDowel: 'Holzdübel für Sockelblende',
    },
    hingeNo: (k: number) => `Scharnier ${k}`,
    noteSharedPins: (depth: string) =>
      ` Wo eine Bohrung für die Montageplatte auf ein Bodenträgerloch fällt, dieses Loch auf ${depth} mm bohren.`,
    bores: {
      camBoltBore: 'Bolzenbohrung',
      dowel: 'Holzdübel',
      confirmatPilot: 'Vorbohrung Konfirmat',
    },
    end: { left: 'links', right: 'rechts' },
    pins: (comp: number) => `Bodenträger · Fach ${comp}`,
    pinRange: (from: string, to: string) => `${from} bis ${to}`,
    pinEvery: (rows: number) => `alle 32 (${rows} Reihen)`,
    and: (a: string, b: string) => `${a} und ${b}`,
    endEdge: (end: 'left' | 'right', half: string) =>
      `${end === 'left' ? 'Linke' : 'Rechte'} Stirnkante, mittig (${half}\u00a0mm)`,
    intoEnd: 'in Stirnkante',
    grooveLabel: 'Nut für Rückwand',
    fullLength: 'ganze Länge',
    grooveRange: (from: string, to: string) => `${from} bis ${to}`,
    grooveSize: (width: string, depth: string) =>
      `${width} breit × ${depth} tief`,
    noteGroove: (fromBack: string) =>
      ` Die Nut für die Rückwand läuft über die ganze Länge, ${fromBack} mm von der Hinterkante. Sie wird vor dem Bohren mit der Oberfräse oder der Kreissäge geschnitten.`,
    bothEnds: (half: string) => `Beide Stirnkanten, mittig (${half}\u00a0mm)`,
    topEdge: (half: string) => `Obere Kante, mittig (${half}\u00a0mm)`,
    intoTopEdge: 'in obere Kante',
    through: 'durch',
    noteSide:
      'Beide Seitenwände mit diesen Maßen auf der Innenseite bohren. Jede Bohrung wird von der Vorderkante und vom unteren Ende aus gemessen, so werden die beiden Seiten automatisch spiegelbildlich.',
    noteSideScrew:
      ' Konfirmat-Bohrungen gehen durch: von innen bohren und außen auf Ø10 ansenken.',
    noteSameQty: (n: number) => ` Alle ${n} werden gleich gebohrt.`,
    noteCam: (face: 'underside' | 'topFace') =>
      `Die Exzentergehäuse kommen in die ${face === 'underside' ? 'Unterseite' : 'Oberseite'}, damit sie nach dem Zusammenbau nicht zu sehen sind. Zusätzlich wird an jedem Ende gerade in die Stirnkante gebohrt (gestrichelt). Diese Bohrungen treffen auf die Exzentergehäuse, so greift der Exzenter den Bolzen.`,
    noteEndsOnly:
      'Alle Bohrungen gehen gerade in die Stirnkanten (in der Zeichnung gestrichelt). Mit einer Dübellehre bleiben sie rechtwinklig und mittig.',
    noteSideDoor:
      ' Die Bohrungen für die Montageplatten sind auf beiden Seiten, so kann die Tür links oder rechts angeschlagen werden.',
    noteDoor:
      'Die Tür mit der Innenseite nach oben und der Scharnierkante zu sich hinlegen. Die Ø35-Töpfe mit einem Forstnerbohrer und Tiefenanschlag bohren. Jedes Scharnier gerade in seinen Topf setzen und die Schraubenlöcher durch das Scharnier anzeichnen.',
    noteDoorPair:
      ' Beide Türen werden gleich gebohrt: Von der Scharnierkante gemessen ergeben sie automatisch ein spiegelbildliches Paar.',
    noteBottomPlinth: (y: string) =>
      ` Auf der Unterseite kommen außerdem Dübelbohrungen für die Sockelblende, ${y} mm von der Vorderkante (in der Zeichnung gestrichelt).`,
    notePlinth: (setback: string) =>
      `Die Dübellöcher senkrecht in die obere Kante bohren, mittig in der Plattenstärke. Die Dübel in die Blende leimen und den Unterboden daraufdrücken. Die Blende sitzt ${setback} mm hinter der Vorderkante.`,
  },

  hardware: {
    title: 'Beschläge',
    cols: { item: 'Artikel', qty: 'Anzahl' },
    items: {
      camHousing: 'Exzentergehäuse Ø15 (z. B. Minifix 15)',
      camBolt: 'Einschraubbolzen für Ø5-Bohrungen',
      dowel: 'Holzdübel Ø8 × 30 (Riffeldübel)',
      confirmat: 'Konfirmatschrauben 7 × 50',
      shelfPin: 'Bodenträger Ø5',
      nails: 'Rückwandnägel ca. 20 mm (etwa alle 100 mm)',
      wallAnchor: 'Kippsicherung (Wandbefestigung)',
      hinge: 'Topfscharniere Ø35, aufliegend (Vollaufschlag)',
      mountingPlate: 'Montageplatten 0 mm (Lochabstand 32 mm)',
      euroScrew: 'Euroschrauben 6,3 × 10,5 für die Montageplatten',
      hingeScrew: 'Spanplattenschrauben 3,5 × 16 für die Scharniertöpfe',
      handle: 'Türgriffe oder Knöpfe',
    },
    hint: 'Kleinteile am besten mit ein paar Stück Reserve kaufen.',
  },

  tips: {
    title: 'Vor dem Bohren',
    referenceTitle: 'Von den Bezugskanten messen',
    reference:
      'Immer von der Vorderkante und vom unteren bzw. linken Ende aus messen, nie von der Gegenseite. Kleine Zuschnittfehler landen dann hinten und oben, wo man sie nicht sieht.',
    depthTitle: 'Bohrtiefe einstellen',
    depth: (t: string, extra: string) =>
      `Verwenden Sie einen Tiefenanschlag oder eine Markierung aus Klebeband am Bohrer. Bei ${t} mm Platte kommt eine Bodenträgerbohrung, die nur ${extra} mm zu tief ist, auf der anderen Seite heraus.`,
    jigTitle: 'Schablonen für Wiederholungen',
    jig: 'Eine Lochreihen-Bohrschablone im 32-mm-Raster (oder ein Streifen Lochplatte) sorgt dafür, dass die Lochreihen auf beiden Seiten übereinstimmen. Eine Dübellehre hält die Bohrungen in den Stirnkanten rechtwinklig und mittig.',
    fittingsTitle: 'Beschläge prüfen',
    fittings: (b: string) =>
      `Exzentermaße unterscheiden sich je nach Hersteller. Vergleichen Sie die Bohrtiefe für das Ø15-Gehäuse und den Abstand von ${b} mm zur Stirnkante mit dem Datenblatt Ihrer Beschläge.`,
    forstnerTitle: 'Forstnerbohrer für die Exzenter',
    forstner:
      'Ein 15-mm-Forstnerbohrer bohrt ein sauberes Loch mit flachem Grund. Langsam bohren und an der Tiefenmarkierung stoppen.',
    hingesTitle: 'Scharniere prüfen',
    hinges: (fromEdge: string) =>
      `Dieser Plan geht von aufliegenden Scharnieren mit der Topfmitte ${fromEdge} mm von der Türkante und Montageplatten mit 0 mm Distanz aus. Vergleichen Sie das mit dem Datenblatt Ihrer Scharniere, und setzen Sie Einlegeböden nicht auf Scharnierhöhe: Scharniere und Montageplatten ragen in den Korpus.`,
    grooveTitle: 'Zuerst die Nuten schneiden',
    groove: (width: string, inset: string) =>
      `Die ${width}-mm-Nuten mit der Oberfräse oder der Kreissäge schneiden, Anschlag ${inset} mm von der Hinterkante. Die Rückwand vorher in einer Probenut im Reststück testen: Sie soll sich mit etwas Spiel einschieben lassen.`,
    testTitle: 'Erst am Reststück testen',
    test: 'Bohren Sie eine komplette Verbindung in einem Reststück und bauen Sie sie zusammen, bevor Sie die echten Teile bohren.',
  },

  print: {
    printed: (date: string) => `gedruckt am ${date}`,
    outside: (w: string, h: string, d: string) => `${w} × ${h} × ${d} mm außen`,
    board: (t: string) => `${t} mm Platte`,
    shelves: (fixed: number, adjustable: number) =>
      `${fixed} ${fixed === 1 ? 'fester Boden' : 'feste Böden'}, ${adjustable} ${adjustable === 1 ? 'Einlegeboden' : 'Einlegeböden'}`,
    joint: {
      cam: (b: string) =>
        `Exzenterverbinder + Dübel, Exzenter ${b} mm von der Stirnkante`,
      dowel: () => 'Nur Holzdübel (verleimt)',
      screw: () => 'Konfirmatschrauben',
    },
    backNailed: '3 mm Hartfaserplatte als Rückwand',
    backGroove: '3 mm Hartfaserplatte als Rückwand in Nut',
    backNone: 'Keine Rückwand',
    doors: (count: 1 | 2, lower: boolean) =>
      `${count === 1 ? '1 Tür' : '2 Türen'}, ${lower ? 'unteres Fach' : 'volle Höhe'}`,
    plinth: (h: string) => `${h} mm Sockel`,
  },
};
