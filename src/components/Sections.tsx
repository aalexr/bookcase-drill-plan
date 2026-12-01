import { useEffect, useRef, useState } from 'preact/hooks';
import { cutListTsv } from '../geometry/plan';
import { fmt } from '../geometry/format';
import type { Plan } from '../geometry/types';
import { OverviewDrawing } from './OverviewDrawing';
import { printPlan } from '../print';

export function Overview({ plan }: { plan: Plan }) {
  const { s } = plan;
  const depthOut = s.D + (s.back === 'nailed' ? 3 : 0);
  const parts = plan.cut.reduce((a, c) => a + c.qty, 0);
  return (
    <section class="sheet">
      <div class="sheet-head">
        <h2>Overview</h2>
        <span class="meta">{fmt(s.W)} × {fmt(s.H)} × {fmt(depthOut)} outside</span>
      </div>
      <div class="overview">
        <div>
          <OverviewDrawing plan={plan} />
          <p class="hint caption">Front view. Numbers on the right are clear heights inside each compartment. Dashed shelves are adjustable.</p>
        </div>
        <div class="overview-side">
          <div class="stats">
            <div class="stat"><b>{parts}</b><span>Parts</span></div>
            <div class="stat"><b>{plan.holeCount}</b><span>Holes to drill</span></div>
            <div class="stat"><b>{plan.boardArea.toFixed(2)} m²</b><span>{fmt(s.T)} mm board</span></div>
            <div class="stat"><b>{plan.bandLen.toFixed(1)} m</b><span>Edge banding</span></div>
          </div>
          {plan.warn.length
            ? <ul class="warnings">{plan.warn.map(w => <li key={w}>{w}</li>)}</ul>
            : <p class="ok">No problems found with these dimensions.</p>}
        </div>
      </div>
    </section>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API unavailable (e.g. plain http on a non-localhost address): fall back.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    document.body.removeChild(ta);
    return ok;
  }
}

export function CutList({ plan }: { plan: Plan }) {
  const [status, setStatus] = useState('');
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    const ok = await copyText(cutListTsv(plan.cut));
    setStatus(ok ? 'Copied. Paste into a spreadsheet.' : 'Copy was blocked. Select the table and copy it by hand.');
    window.clearTimeout(timer.current);
    if (ok) timer.current = window.setTimeout(() => setStatus(''), 2500);
  };

  return (
    <section class="sheet" data-sheet="cut">
      <div class="sheet-head">
        <h2>Cut list</h2>
        <div class="row-actions no-print">
          <span class="copy-status" aria-live="polite">{status}</span>
          <button type="button" onClick={onCopy}>Copy cut list</button>
          <button type="button" onClick={() => printPlan('cut')}>Print sheet</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Part</th><th>Qty</th><th>Length</th><th>Width</th><th>Thick</th><th>Edge band</th></tr></thead>
          <tbody>
            {plan.cut.map(c => (
              <tr key={c.part}>
                <td>{c.part}</td>
                <td class="num">{c.qty}</td>
                <td class="num">{fmt(c.a)}</td>
                <td class="num">{fmt(c.b)}</td>
                <td class="num">{fmt(c.t)}</td>
                <td>{c.band}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="hint">Length runs along the wood grain or the board's long direction. Adjustable shelves are 2 mm shorter so they slide in, and 10 mm shallower so they sit back from the front.</p>
    </section>
  );
}

export function Legend({ plan }: { plan: Plan }) {
  const { jp, s } = plan;
  return (
    <div class="legend" aria-label="Hole colours">
      {jp.cams.length > 0 && <span><i class="sw cam" />Cam lock</span>}
      {jp.dowels.length > 0 && <span><i class="sw dowel" />Dowel</span>}
      {jp.screws.length > 0 && <span><i class="sw screw" />Confirmat screw</span>}
      {s.pins && <span><i class="sw pin" />Shelf pin</span>}
      <span><i class="sw bore" />Bore drilled into the end edge</span>
      <span>Hole circles are enlarged for legibility</span>
    </div>
  );
}

export function Hardware({ plan }: { plan: Plan }) {
  return (
    <section class="sheet">
      <h2>Hardware</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Item</th><th>Qty</th></tr></thead>
          <tbody>
            {plan.hw.map(([name, qty]) => <tr key={name}><td>{name}</td><td class="num">{qty}</td></tr>)}
          </tbody>
        </table>
      </div>
      <p class="hint">Buy a few spares of the small parts.</p>
    </section>
  );
}

export function Tips({ plan }: { plan: Plan }) {
  const { s, sp } = plan;
  const pinDepth = typeof sp.pin.depth === 'number' ? sp.pin.depth : 0;
  return (
    <section class="sheet">
      <h2>Before you drill</h2>
      <div class="notes">
        <div><h4>Mark from the reference edges</h4><p>Always measure from the front edge and from the bottom or left end, never from the opposite side. Small cutting errors then end up at the back and top, where they don't show.</p></div>
        <div><h4>Set the depth</h4><p>Use a depth stop collar or a flag of tape on the bit. On {fmt(s.T)} mm board a shelf-pin hole only {fmt(s.T - pinDepth + 1)} mm deeper than planned comes out the other side.</p></div>
        <div><h4>Use a jig for repeats</h4><p>A 32 mm shelf-pin jig (or a strip of pegboard) makes the pin rows on both sides line up. A dowel jig keeps end-edge holes square and centred.</p></div>
        <div><h4>Check your fittings</h4><p>Cam lock sizes vary by brand. Compare the Ø15 housing depth and the {fmt(s.B)} mm distance from the panel end with your fitting's datasheet.</p></div>
        <div><h4>Use a Forstner bit for cams</h4><p>A 15 mm Forstner bit gives a clean, flat-bottomed housing. Drill slowly and stop at the depth mark.</p></div>
        <div><h4>Test on an offcut first</h4><p>Drill one complete joint in scrap and put it together before drilling the real panels.</p></div>
      </div>
    </section>
  );
}
