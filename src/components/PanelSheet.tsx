import { STEP } from '../geometry/plan';
import { dimTxt, fmt } from '../geometry/format';
import type { HoleType, Panel, Plan } from '../geometry/types';
import { PanelDrawing } from './PanelDrawing';
import { Legend } from './Sections';
import { printPlan } from '../print';

const COLOR: Record<HoleType, string> = {
  cam: 'var(--accent)',
  dowel: 'var(--dowel)',
  pin: 'var(--pin)',
  screw: 'var(--screw)',
};

const Dot = ({ type }: { type: HoleType }) => <span class="dot" style={{ background: COLOR[type] }} />;

function panelNote(p: Panel, plan: Plan): string {
  const { s } = plan;
  if (p.key === 'side') {
    let t = 'Drill both sides with these numbers on their inside faces. Every hole is measured from the front edge and the bottom end, so the two sides come out as mirror images automatically.';
    if (s.joint === 'screw') t += ' Confirmat holes go right through: drill from the inside face and countersink to Ø10 on the outside.';
    return t;
  }
  const qty = p.qty > 1 ? ` All ${p.qty} are drilled the same way.` : '';
  if (s.joint === 'cam') {
    return `Cam housings go in the ${p.face.toLowerCase()} so they are hidden once assembled. Each end also gets bores drilled straight into the end edge (dashed). They meet the cam housings, which is how the cam grips the bolt.${qty}`;
  }
  return `All holes go straight into the end edges (dashed in the drawing). Use a dowel jig to keep them square and centred.${qty}`;
}

function HoleTable({ panel: p, plan }: { panel: Panel; plan: Plan }) {
  const faceHoles = p.holes.filter(h => !h.grouped).sort((a, b) => a.x - b.x || a.y - b.y);
  const bores = p.bores.slice().sort((a, b) => (a.end === b.end ? 0 : a.end === 'left' ? -1 : 1) || a.y - b.y);
  return (
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Hole</th><th>Face / edge</th><th>{p.along}</th><th>From front edge</th><th>Ø × depth</th></tr>
        </thead>
        <tbody>
          {faceHoles.map((h, i) => (
            <tr key={'h' + i}>
              <td><Dot type={h.type} />{h.role}</td>
              <td>{p.face}</td>
              <td class="num">{fmt(h.x)}</td>
              <td class="num">{fmt(h.y)}</td>
              <td class="num">{dimTxt(h)}</td>
            </tr>
          ))}
          {p.pinGroups.map(g => (
            <tr key={'g' + g.comp} class="pin-row">
              <td><Dot type="pin" />Shelf pins · compartment {g.comp}</td>
              <td>{p.face}</td>
              <td class="num">{fmt(g.start)} to {fmt(g.start + (g.rows - 1) * STEP)}<br />every 32 ({g.rows} rows)</td>
              <td class="num">{fmt(g.cols[0])} and {fmt(g.cols[1])}</td>
              <td class="num">{dimTxt(plan.sp.pin)}</td>
            </tr>
          ))}
          {bores.map((b, i) => (
            <tr key={'b' + i}>
              <td><Dot type={b.type} />{b.role}</td>
              <td>{b.end === 'left' ? 'Left' : 'Right'} end edge, centred in the {fmt(plan.s.T)} mm thickness</td>
              <td class="num">into end</td>
              <td class="num">{fmt(b.y)}</td>
              <td class="num">{dimTxt(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PanelSheet({ panel, plan }: { panel: Panel; plan: Plan }) {
  return (
    <section class="sheet panel-sheet" data-sheet={panel.key}>
      <div class="sheet-head">
        <h3>{panel.name}<span class="qty">×{panel.qty}</span></h3>
        <div class="row-actions">
          <span class="meta">{fmt(panel.len)} × {fmt(panel.dep)} × {fmt(plan.s.T)}</span>
          <button type="button" class="no-print" onClick={() => printPlan(panel.key)}>Print sheet</button>
        </div>
      </div>
      <p class="muted">{panelNote(panel, plan)}</p>
      <div class="print-only"><Legend plan={plan} /></div>
      <div class="drawing"><PanelDrawing panel={panel} /></div>
      <HoleTable panel={panel} plan={plan} />
    </section>
  );
}
