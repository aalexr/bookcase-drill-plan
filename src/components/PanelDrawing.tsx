import type { JSX } from 'preact';
import { STEP } from '../geometry/plan';
import { uniqSorted } from '../geometry/format';
import { useI18n } from '../i18n/context';
import { panelName } from '../i18n/text';
import type { Hole, Panel } from '../geometry/types';

/** Hole symbols are enlarged so small holes stay visible on long panels. */
function displayRadius(dia: number, minR: number) {
  return Math.max(dia / 2, minR * (0.55 + dia / 12));
}

/**
 * A cam lock housing seen from the drilled face: the round pocket, the cam disc inside it with
 * its mouth turned toward the panel end (the bolt comes in through the edge bore on that side),
 * the cross slot you turn it with, and four ticks outside the pocket marking the drill centre.
 * `dir` is -1 when the housing sits at the left end and the mouth faces left, +1 for the right.
 */
export function CamHousing({
  cx,
  cy,
  r,
  dir,
}: {
  cx: number;
  cy: number;
  r: number;
  dir: -1 | 1;
}) {
  const disc = r * 0.72;
  const mouth = (38 * Math.PI) / 180; // half the angle the mouth leaves open
  const face = dir > 0 ? 0 : Math.PI;
  const at = (rad: number, a: number) =>
    `${cx + rad * Math.cos(a)} ${cy + rad * Math.sin(a)}`;
  // The disc runs the long way round, from one side of the mouth to the other.
  const discPath = `M${at(disc, face + mouth)} A${disc} ${disc} 0 1 1 ${at(disc, face - mouth)}`;
  const slotLen = disc * 1.15,
    slotW = disc * 0.24;
  const tick = (a: number) => (
    <line
      class="cam-centre"
      x1={cx + r * 1.12 * Math.cos(a)}
      y1={cy + r * 1.12 * Math.sin(a)}
      x2={cx + r * 1.5 * Math.cos(a)}
      y2={cy + r * 1.5 * Math.sin(a)}
    />
  );
  return (
    <g class="cam-housing">
      <circle class="ring-cam" cx={cx} cy={cy} r={r} />
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map(tick)}
      <path class="cam-disc" d={discPath} />
      {[45, -45].map((deg) => (
        <rect
          key={deg}
          class="h-cam"
          x={cx - slotLen / 2}
          y={cy - slotW / 2}
          width={slotLen}
          height={slotW}
          rx={slotW / 2}
          transform={`rotate(${deg} ${cx} ${cy})`}
        />
      ))}
    </g>
  );
}

function HoleMark({ h, cy, minR }: { h: Hole; cy: number; minR: number }) {
  const r = displayRadius(h.dia, minR);
  // Drilled from the other face (plinth dowels under the bottom panel): dashed outline.
  if (h.face)
    return (
      <circle class={`other-face h-ring-${h.type}`} cx={h.x} cy={cy} r={r} />
    );
  if (h.type === 'cam' && h.dia >= 10) {
    // Drawn larger than life: at true size the disc and slot are a blur on screen. At most
    // twice true size, so it stays clear of the dowel bores 32 mm away.
    return (
      <CamHousing
        cx={h.x}
        cy={cy}
        r={Math.max(r, Math.min(minR * 3.6, h.dia))}
        dir={h.end === 'right' ? 1 : -1}
      />
    );
  }
  if (h.type === 'hinge' && h.dia >= 20) {
    return (
      <g>
        <circle class="ring-hinge" cx={h.x} cy={cy} r={h.dia / 2} />
        <circle class="h-hinge" cx={h.x} cy={cy} r={minR * 0.45} />
      </g>
    );
  }
  if (h.type === 'screw') {
    return (
      <g>
        <circle class="ring-screw" cx={h.x} cy={cy} r={r * 1.45} />
        <circle class="h-screw" cx={h.x} cy={cy} r={r} />
      </g>
    );
  }
  return <circle class={`h-${h.type}`} cx={h.x} cy={cy} r={r} />;
}

/** One panel lying flat on the bench: length left to right, front edge at the bottom. */
export function PanelDrawing({ panel: p }: { panel: Panel }) {
  const i18n = useI18n();
  const { m, n } = i18n;
  const isSide = p.key === 'side' || p.key === 'door';
  const along = isSide ? m.panel.alongSide : m.panel.alongHorizontal;
  const ends = isSide ? m.panel.endsSide : m.panel.endsHorizontal;
  const len = p.len,
    dep = p.dep;
  // Text and symbol size scale with the drawing. Deep panels (like a door) are shrunk to fit the
  // drawing's height limit, so their depth counts too: otherwise their labels become unreadable.
  const u = Math.max(len, dep * 3, 640) / 640;
  const fs = 11 * u;
  const Y = (y: number) => dep - y;
  const minR = 3 * u;

  // Dimensions along the length (above the panel). Each label takes the lowest of three rows
  // where it doesn't touch its neighbour; shelf-pin range ends are labelled the same way.
  const holeXs = uniqSorted([
    ...p.holes.filter((h) => !h.grouped).map((h) => h.x),
    ...p.bores.flatMap((b) =>
      b.end === 'top' && b.x !== undefined ? [b.x] : [],
    ),
  ]);
  const pinEnds = p.pinGroups
    .flatMap((g) => [g.start, g.start + (g.rows - 1) * STEP])
    .filter((x) => !holeXs.includes(x));
  const labels = [
    ...holeXs.map((x) => ({ x, pin: false })),
    ...pinEnds.map((x) => ({ x, pin: true })),
  ].sort((a, b) => a.x - b.x);
  const rowEnd = [-1e9, -1e9, -1e9];
  const topDims: JSX.Element[] = [];
  let maxRow = 0;
  for (const { x, pin } of labels) {
    const text = n(x);
    const half = (text.length * 0.62 * fs) / 2 + 3 * u;
    let row = rowEnd.findIndex((end) => x - half > end);
    if (row < 0) row = rowEnd.indexOf(Math.min(...rowEnd));
    rowEnd[row] = x + half;
    maxRow = Math.max(maxRow, row);
    topDims.push(
      <g key={(pin ? 'p' : 'x') + x}>
        <line class="tick" x1={x} y1={-(pin ? 5 : 8) * u} x2={x} y2={0} />
        <text
          class={pin ? 'pin-note' : undefined}
          x={x}
          y={-(12 + row * 14) * u}
          font-size={pin ? fs * 0.9 : fs}
          text-anchor="middle"
        >
          {text}
        </text>
      </g>,
    );
  }
  // The end names and the panel size share the row under the edge label; on narrow panels
  // they would overlap, so the size drops to a row of its own.
  const sizeText = `${n(len)} × ${n(dep)}`;
  const sizeOwnRow =
    (ends[0].length + ends[1].length + sizeText.length) * 0.62 * fs + 24 * u >
    len;
  const padL = 56 * u,
    padR = 22 * u,
    padB = (sizeOwnRow ? 61 : 44) * u;
  // The long edge label explains the measurements; narrow drawings get the short one.
  const [longEdge, shortEdge] =
    p.refEdge === 'hinge'
      ? [m.panel.hingeEdge, m.panel.hingeEdgeShort]
      : p.refEdge === 'floor'
        ? [m.panel.floorEdge, m.panel.floorEdgeShort]
        : [m.panel.frontEdge, m.panel.frontEdgeShort];
  const edgeLabel =
    longEdge.length * 0.62 * fs < len * 0.95 ? longEdge : shortEdge;
  // The "from bottom end →" heading sits above the highest label row.
  const padT = (46 + 14 * maxRow) * u;

  // Dimensions from the front edge (left of the panel); skip labels that would overlap.
  const leftDims: JSX.Element[] = [];
  let lastY = -1e9;
  // (Bores into the top edge have no distance from the front, so they get no label here.)
  for (const y of uniqSorted([
    ...p.holes.map((h) => h.y),
    ...p.bores.filter((b) => b.end !== 'top').map((b) => b.y),
    ...(p.grooves ?? []).map((g) => g.y),
  ])) {
    if (y - lastY < 13 * u) continue;
    lastY = y;
    leftDims.push(
      <g key={'y' + y}>
        <line class="tick" x1={-8 * u} y1={Y(y)} x2={0} y2={Y(y)} />
        <text x={-11 * u} y={Y(y) + fs * 0.35} font-size={fs} text-anchor="end">
          {n(y)}
        </text>
      </g>,
    );
  }

  return (
    <svg
      viewBox={`${-padL} ${-padT} ${len + padL + padR} ${dep + padT + padB}`}
      role="img"
      aria-label={m.panel.drawingLabel(panelName(i18n, p))}
    >
      <rect class="pnl" x={0} y={0} width={len} height={dep} />
      <line class="band" x1={0} y1={dep} x2={len} y2={dep} />
      {(p.grooves ?? []).map((g, i) => (
        <rect
          key={'g' + i}
          class="groove"
          x={0}
          y={Y(g.y + g.width)}
          width={len}
          height={Math.max(g.width, 2.4 * u)}
        />
      ))}

      {p.bores.map((b, i) => {
        const h = Math.max(b.dia, 2.4 * u);
        const depth = typeof b.depth === 'number' ? b.depth : 0;
        if (b.end === 'top') {
          // Straight down from the top edge
          return (
            <rect
              key={'b' + i}
              class={`bore b-${b.type}`}
              x={(b.x ?? 0) - h / 2}
              y={0}
              width={h}
              height={depth}
            />
          );
        }
        const x0 = b.end === 'left' ? 0 : len - depth;
        return (
          <rect
            key={'b' + i}
            class={`bore b-${b.type}`}
            x={x0}
            y={Y(b.y) - h / 2}
            width={depth}
            height={h}
          />
        );
      })}

      {p.holes.map((h, i) => (
        <HoleMark key={'h' + i} h={h} cy={Y(h.y)} minR={minR} />
      ))}

      {p.pinGroups.map((g) => {
        const a = g.start,
          b = g.start + (g.rows - 1) * STEP;
        return (
          <g key={'pg' + g.comp}>
            <text
              class="pin-note"
              x={(a + b) / 2}
              y={dep / 2 + fs * 0.35}
              font-size={fs}
              text-anchor="middle"
            >
              {m.panel.pinRows(g.rows)}
            </text>
          </g>
        );
      })}

      {topDims}
      <text
        class="lbl"
        x={len}
        y={-padT + fs * 1.2}
        font-size={fs}
        text-anchor="end"
      >
        {along.toUpperCase()} →
      </text>
      {leftDims}

      <text
        class="lbl"
        x={len / 2}
        y={dep + 17 * u}
        font-size={fs}
        text-anchor="middle"
      >
        {edgeLabel}
      </text>
      <text x={0} y={dep + 34 * u} font-size={fs}>
        {ends[0]}
      </text>
      <text x={len} y={dep + 34 * u} font-size={fs} text-anchor="end">
        {ends[1]}
      </text>
      <text
        x={len / 2}
        y={dep + (sizeOwnRow ? 51 : 34) * u}
        font-size={fs}
        text-anchor="middle"
      >
        {sizeText}
      </text>
    </svg>
  );
}
