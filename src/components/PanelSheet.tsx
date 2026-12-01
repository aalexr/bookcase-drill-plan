import { STEP } from '../geometry/plan';
import type { Hole, HoleType, Panel, Plan } from '../geometry/types';
import { useI18n } from '../i18n/context';
import { boreLabel, holeLabel, holeSize, panelName, panelNote } from '../i18n/text';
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

const Dot = ({ type }: { type: HoleType }) => <span class="dot" style={{ background: COLOR[type] }} />;

function HoleTable({ panel: p, plan }: { panel: Panel; plan: Plan }) {
  const i18n = useI18n();
  const { m, n } = i18n;
  const face = m.panel.faces[p.face];
  const along = p.key === 'side' || p.key === 'door' ? m.panel.alongSide : m.panel.alongHorizontal;
  const fromRef = p.refEdge === 'hinge' ? m.panel.cols.fromHinge : m.panel.cols.fromFront;
  // Mounting-plate holes come in pairs; list each pair as one row ("94 and 126").
  type Row = { hole: Hole; xs: number[] };
  const rows: Row[] = [];
  for (const h of p.holes) {
    if (h.grouped) continue;
    const pair = h.purpose === 'hingePlate' ? rows.find(r => r.hole.purpose === 'hingePlate' && r.hole.hinge === h.hinge) : undefined;
    if (pair) pair.xs.push(h.x);
    else rows.push({ hole: h, xs: [h.x] });
  }
  rows.sort((a, b) => a.xs[0] - b.xs[0] || a.hole.y - b.hole.y);
  const bores = p.bores.slice().sort((a, b) => (a.end === b.end ? 0 : a.end === 'left' ? -1 : 1) || a.y - b.y);
  return (
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>{m.panel.cols.hole}</th><th>{m.panel.cols.face}</th><th>{along}</th><th>{fromRef}</th><th>{m.panel.cols.size}</th></tr>
        </thead>
        <tbody>
          {rows.map(({ hole: h, xs }, i) => (
            <tr key={'h' + i}>
              <td><Dot type={h.type} />{holeLabel(i18n, h)}</td>
              <td>{face}</td>
              <td class="num">{xs.length === 2 ? m.panel.and(n(xs[0]), n(xs[1])) : n(xs[0])}</td>
              <td class="num">{n(h.y)}</td>
              <td class="num">{holeSize(i18n, h)}</td>
            </tr>
          ))}
          {p.pinGroups.map(g => (
            <tr key={'g' + g.comp} class="pin-row">
              <td><Dot type="pin" />{m.panel.pins(g.comp)}</td>
              <td>{face}</td>
              <td class="num">{m.panel.pinRange(n(g.start), n(g.start + (g.rows - 1) * STEP))}<br />{m.panel.pinEvery(g.rows)}</td>
              <td class="num">{m.panel.and(n(g.cols[0]), n(g.cols[1]))}</td>
              <td class="num">{holeSize(i18n, plan.sp.pin)}</td>
            </tr>
          ))}
          {bores.map((b, i) => (
            <tr key={'b' + i}>
              <td><Dot type={b.type} />{boreLabel(i18n, b)}</td>
              <td>{m.panel.endEdge(b.end, n(plan.s.T / 2))}</td>
              <td class="num">{m.panel.intoEnd}</td>
              <td class="num">{n(b.y)}</td>
              <td class="num">{holeSize(i18n, b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PanelSheet({ panel, plan }: { panel: Panel; plan: Plan }) {
  const i18n = useI18n();
  const { m, n } = i18n;
  return (
    <section class="sheet panel-sheet" data-sheet={panel.key}>
      <div class="sheet-head">
        <h3>{panelName(i18n, panel)}<span class="qty">×{panel.qty}</span></h3>
        <div class="row-actions">
          <span class="meta">{n(panel.len)} × {n(panel.dep)} × {n(plan.s.T)}</span>
          <button type="button" class="no-print" onClick={() => printPlan(panel.key)}>{m.panel.printSheet}</button>
        </div>
      </div>
      <p class="muted">{panelNote(i18n, panel, plan.s)}</p>
      <div class="print-only"><Legend plan={plan} /></div>
      <div class="drawing"><PanelDrawing panel={panel} /></div>
      <HoleTable panel={panel} plan={plan} />
    </section>
  );
}
