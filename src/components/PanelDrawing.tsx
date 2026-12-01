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

function HoleMark({ h, cy, minR }: { h: Hole; cy: number; minR: number }) {
  const r = displayRadius(h.dia, minR);
  if (h.type === 'cam' && h.dia >= 10) {
    return (
      <g>
        <circle class="ring-cam" cx={h.x} cy={cy} r={r} />
        <circle class="h-cam" cx={h.x} cy={cy} r={minR * 0.45} />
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
  const isSide = p.key === 'side';
  const along = isSide ? m.panel.alongSide : m.panel.alongHorizontal;
  const ends = isSide ? m.panel.endsSide : m.panel.endsHorizontal;
  const len = p.len, dep = p.dep;
  const u = Math.max(len, 640) / 640;
  const fs = 11 * u;
  const padL = 56 * u, padR = 22 * u, padT = 46 * u, padB = 44 * u;
  const Y = (y: number) => dep - y;
  const minR = 3 * u;

  // Dimensions along the length (above the panel); alternate rows when labels get close.
  const topDims: JSX.Element[] = [];
  let lastX = -1e9, lvl = 0;
  for (const x of uniqSorted(p.holes.filter(h => !h.grouped).map(h => h.x))) {
    lvl = x - lastX < 52 * u ? 1 - lvl : 0;
    lastX = x;
    topDims.push(
      <g key={'x' + x}>
        <line class="tick" x1={x} y1={-8 * u} x2={x} y2={0} />
        <text x={x} y={-(12 + lvl * 15) * u} font-size={fs} text-anchor="middle">{n(x)}</text>
      </g>,
    );
  }

  // Dimensions from the front edge (left of the panel); skip labels that would overlap.
  const leftDims: JSX.Element[] = [];
  let lastY = -1e9;
  for (const y of uniqSorted([...p.holes.map(h => h.y), ...p.bores.map(b => b.y)])) {
    if (y - lastY < 13 * u) continue;
    lastY = y;
    leftDims.push(
      <g key={'y' + y}>
        <line class="tick" x1={-8 * u} y1={Y(y)} x2={0} y2={Y(y)} />
        <text x={-11 * u} y={Y(y) + fs * 0.35} font-size={fs} text-anchor="end">{n(y)}</text>
      </g>,
    );
  }

  return (
    <svg viewBox={`${-padL} ${-padT} ${len + padL + padR} ${dep + padT + padB}`} role="img" aria-label={m.panel.drawingLabel(panelName(i18n, p))}>
      <rect class="pnl" x={0} y={0} width={len} height={dep} />
      <line class="band" x1={0} y1={dep} x2={len} y2={dep} />

      {p.bores.map((b, i) => {
        const h = Math.max(b.dia, 2.4 * u);
        const depth = typeof b.depth === 'number' ? b.depth : 0;
        const x0 = b.end === 'left' ? 0 : len - depth;
        return <rect key={'b' + i} class={`bore b-${b.type}`} x={x0} y={Y(b.y) - h / 2} width={depth} height={h} />;
      })}

      {p.holes.map((h, i) => <HoleMark key={'h' + i} h={h} cy={Y(h.y)} minR={minR} />)}

      {p.pinGroups.map(g => {
        const a = g.start, b = g.start + (g.rows - 1) * STEP;
        return (
          <g key={'pg' + g.comp}>
            <text class="pin-note" x={(a + b) / 2} y={dep / 2 + fs * 0.35} font-size={fs} text-anchor="middle">{m.panel.pinRows(g.rows)}</text>
            <line class="tick" x1={a} y1={-5 * u} x2={a} y2={0} />
            <line class="tick" x1={b} y1={-5 * u} x2={b} y2={0} />
            <text class="pin-note" x={a} y={-12 * u} font-size={fs * 0.9} text-anchor="middle">{n(a)}</text>
            <text class="pin-note" x={b} y={-12 * u} font-size={fs * 0.9} text-anchor="middle">{n(b)}</text>
          </g>
        );
      })}

      {topDims}
      <text class="lbl" x={len} y={-padT + fs * 1.2} font-size={fs} text-anchor="end">{along.toUpperCase()} →</text>
      {leftDims}

      <text class="lbl" x={len / 2} y={dep + 17 * u} font-size={fs} text-anchor="middle">{m.panel.frontEdge}</text>
      <text x={0} y={dep + 34 * u} font-size={fs}>{ends[0]}</text>
      <text x={len} y={dep + 34 * u} font-size={fs} text-anchor="end">{ends[1]}</text>
      <text x={len} y={dep + 17 * u} font-size={fs} text-anchor="end">{n(len)} × {n(dep)}</text>
    </svg>
  );
}
