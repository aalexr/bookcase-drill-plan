import { STEP } from '../geometry/plan';
import type { Bore, Hole, HoleType, Panel, Plan } from '../geometry/types';
import { useI18n } from '../i18n/context';
import {
  boreEdge,
  boreLabel,
  holeLabel,
  holeSize,
  panelName,
  panelNote,
} from '../i18n/text';
import { printPlan } from '../print';
import { PanelDrawing } from './PanelDrawing';
import { Legend } from './Sections';

const COLOR: Record<HoleType, string> = {
  cam: 'var(--accent)',
  dowel: 'var(--dowel)',
  pin: 'var(--pin)',
  screw: 'var(--screw)',
  hinge: 'var(--hinge)',
};

const Dot = ({ type }: { type: HoleType }) => (
  <span class="dot" style={{ background: COLOR[type] }} />
);

function HoleTable({ panel: p, plan }: { panel: Panel; plan: Plan }) {
  const i18n = useI18n();
  const { m, n } = i18n;
  const face = m.panel.faces[p.face];
  const along =
    p.key === 'side' || p.key === 'door'
      ? m.panel.alongSide
      : m.panel.alongHorizontal;
  const fromRef =
    p.refEdge === 'hinge'
      ? m.panel.cols.fromHinge
      : p.refEdge === 'floor'
        ? m.panel.cols.position
        : m.panel.cols.fromFront;
  // Holes that only differ in their position along the panel share one row:
  // each hinge's two mounting-plate holes ("94 and 126") and the plinth dowels ("50, 216, 382 …").
  type Row = { hole: Hole; xs: number[] };
  const rows: Row[] = [];
  for (const h of p.holes) {
    if (h.grouped) continue;
    const same =
      h.purpose === 'hingePlate'
        ? (r: Row) =>
            r.hole.purpose === 'hingePlate' && r.hole.hinge === h.hinge
        : h.purpose === 'plinthDowel'
          ? (r: Row) => r.hole.purpose === 'plinthDowel'
          : // Cam housings at both ends of a shelf, same distance from the front ("34 and 730")
            h.purpose === 'camHousing'
            ? (r: Row) => r.hole.purpose === 'camHousing' && r.hole.y === h.y
            : null;
    const row = same ? rows.find(same) : undefined;
    if (row) row.xs.push(h.x);
    else rows.push({ hole: h, xs: [h.x] });
  }
  rows.sort((a, b) => a.xs[0] - b.xs[0] || a.hole.y - b.hole.y);
  const xList = (xs: number[]) =>
    xs.length === 2 ? m.panel.and(n(xs[0]), n(xs[1])) : xs.map(n).join(', ');
  // Both ends of a shelf get the same holes: one row per position, "Both end edges".
  type EndRow = { bore: Bore; both: boolean };
  const endRows: EndRow[] = [];
  for (const b of p.bores) {
    if (b.end === 'top') continue;
    const twin = endRows.find(
      (r) =>
        r.bore.y === b.y &&
        r.bore.purpose === b.purpose &&
        r.bore.end !== b.end,
    );
    if (twin) twin.both = true;
    else endRows.push({ bore: b, both: false });
  }
  endRows.sort((a, b) => a.bore.y - b.bore.y);
  const topBores = p.bores.filter((b) => b.end === 'top');
  return (
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{m.panel.cols.hole}</th>
            <th>{m.panel.cols.face}</th>
            <th>{along}</th>
            <th>{fromRef}</th>
            <th>{m.panel.cols.size}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ hole: h, xs }, i) => (
            <tr key={'h' + i}>
              <td>
                <Dot type={h.type} />
                {xs.length > 1 && h.purpose === 'camHousing'
                  ? m.panel.holes.camHousing
                  : holeLabel(i18n, h)}
              </td>
              <td>{h.face ? m.panel.faces[h.face] : face}</td>
              <td class={xs.length > 2 ? 'num list' : 'num'}>{xList(xs)}</td>
              <td class="num">{n(h.y)}</td>
              <td class="num">{holeSize(i18n, h)}</td>
            </tr>
          ))}
          {(p.grooves ?? []).map((g, i) => (
            <tr key={'gr' + i} class="groove-row">
              <td>
                <span class="dot groove" />
                {m.panel.grooveLabel}
              </td>
              <td>{face}</td>
              <td class="num">{m.panel.fullLength}</td>
              <td class="num">
                {m.panel.grooveRange(n(g.y), n(g.y + g.width))}
              </td>
              <td class="num">{m.panel.grooveSize(n(g.width), n(g.depth))}</td>
            </tr>
          ))}
          {p.pinGroups.map((g) => (
            <tr key={'g' + g.comp} class="pin-row">
              <td>
                <Dot type="pin" />
                {m.panel.pins(g.comp)}
              </td>
              <td>{face}</td>
              <td class="num">
                {m.panel.pinRange(n(g.start), n(g.start + (g.rows - 1) * STEP))}
                <br />
                {m.panel.pinEvery(g.rows)}
              </td>
              <td class="num">{m.panel.and(n(g.cols[0]), n(g.cols[1]))}</td>
              <td class="num">{holeSize(i18n, plan.sp.pin)}</td>
            </tr>
          ))}
          {endRows.map(({ bore: b, both }, i) => (
            <tr key={'b' + i}>
              <td>
                <Dot type={b.type} />
                {boreLabel(i18n, b)}
              </td>
              <td>
                {both
                  ? m.panel.bothEnds(n(plan.s.T / 2))
                  : boreEdge(i18n, b, plan.s.T)}
              </td>
              <td class="num">{m.panel.intoEnd}</td>
              <td class="num">{n(b.y)}</td>
              <td class="num">{holeSize(i18n, b)}</td>
            </tr>
          ))}
          {topBores.length > 0 && (
            <tr>
              <td>
                <Dot type={topBores[0].type} />
                {boreLabel(i18n, topBores[0])}
              </td>
              <td>{boreEdge(i18n, topBores[0], plan.s.T)}</td>
              <td class="num list">{xList(topBores.map((b) => b.x ?? 0))}</td>
              <td class="num">{m.panel.intoTopEdge}</td>
              <td class="num">{holeSize(i18n, topBores[0])}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function PanelSheet({
  panel,
  plan,
  defaultOpen = false,
}: {
  panel: Panel;
  plan: Plan;
  defaultOpen?: boolean;
}) {
  const i18n = useI18n();
  const { m, n } = i18n;
  return (
    <details class="sheet-collapsible panel-sheet-collapsible" open={defaultOpen}>
      <summary class="sheet-collapsible-summary no-print">
        <span class="sheet-collapsible-summary-main">
          <span>
            {panelName(i18n, panel)}
            <span class="qty">×{panel.qty}</span>
          </span>
          <span class="meta">
            {n(panel.len)} × {n(panel.dep)} × {n(plan.s.T)}
          </span>
        </span>
        <span class="sheet-collapsible-summary-actions">
          <button
            type="button"
            title={m.panel.printHint}
            aria-label={`${m.panel.printSheet}. ${m.panel.printHint}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              printPlan(panel.key);
            }}
          >
            {m.panel.printSheet}
          </button>
        </span>
      </summary>
      <section class="sheet panel-sheet" data-sheet={panel.key}>
        <div class="sheet-head panel-sheet-head">
          <h3>
            {panelName(i18n, panel)}
            <span class="qty">×{panel.qty}</span>
          </h3>
          <div class="row-actions">
            <span class="meta">
              {n(panel.len)} × {n(panel.dep)} × {n(plan.s.T)}
            </span>
            <button
              type="button"
              class="no-print"
              title={m.panel.printHint}
              aria-label={`${m.panel.printSheet}. ${m.panel.printHint}`}
              onClick={() => printPlan(panel.key)}
            >
              {m.panel.printSheet}
            </button>
          </div>
        </div>
        <p class="muted">{panelNote(i18n, panel, plan.s)}</p>
        <div class="print-only">
          <Legend plan={plan} />
        </div>
        <div class="drawing">
          <PanelDrawing panel={panel} />
        </div>
        <HoleTable panel={panel} plan={plan} />
      </section>
    </details>
  );
}
