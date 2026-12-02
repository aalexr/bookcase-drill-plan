import { useEffect, useRef, useState } from 'preact/hooks';
import type { Plan } from '../geometry/types';
import { DOOR } from '../geometry/doors';
import { BACK } from '../geometry/back';
import { decimalComma } from '../geometry/format';
import { useI18n } from '../i18n/context';
import { bandText, cutListTsv, warningText } from '../i18n/text';
import { printPlan } from '../print';
import { Copy, Printer } from 'lucide-preact';
import { OverviewDrawing } from './OverviewDrawing';
import { CamHousing } from './PanelDrawing';
import { ThreeDView } from './ThreeDView';

export function Overview({ plan }: { plan: Plan }) {
  const i18n = useI18n();
  const { m, n, lang } = i18n;
  const { s } = plan;
  const depthOut = s.D + (s.back === 'nailed' ? 3 : 0) + (plan.doors ? s.T : 0);
  const parts = plan.cut.reduce((a, c) => a + c.qty, 0);
  const dec = (v: number, digits: number) =>
    decimalComma(lang)
      ? v.toFixed(digits).replace('.', ',')
      : v.toFixed(digits);
  return (
    <section class="sheet">
      <div class="sheet-head">
        <h2>{m.overview.title}</h2>
        <span class="meta">
          {m.overview.outside(`${n(s.W)} × ${n(s.H)} × ${n(depthOut)}`)}
        </span>
      </div>
      <div class="overview-views">
        <figure>
          <OverviewDrawing plan={plan} />
          <figcaption class="hint caption">
            {m.overview.caption}
            {plan.doors && ' ' + m.overview.doorsCaption}
          </figcaption>
        </figure>
        <figure>
          <ThreeDView plan={plan} />
          <figcaption class="hint caption">{m.overview.caption3d}</figcaption>
        </figure>
      </div>
      <div class="overview">
        <div class="overview-side">
          <div class="stats">
            <div class="stat">
              <b>{parts}</b>
              <span>{m.overview.parts}</span>
            </div>
            <div class="stat">
              <b>{plan.holeCount}</b>
              <span>{m.overview.holes}</span>
            </div>
            <div class="stat">
              <b>{dec(plan.boardArea, 2)} m²</b>
              <span>{m.overview.board(n(s.T))}</span>
            </div>
            <div class="stat">
              <b>{dec(plan.bandLen, 1)} m</b>
              <span>{m.overview.banding}</span>
            </div>
          </div>
          {plan.warn.length ? (
            <ul class="warnings">
              {plan.warn.map((w) => (
                <li key={w.code}>{warningText(i18n, w)}</li>
              ))}
            </ul>
          ) : (
            <p class="ok">{m.overview.ok}</p>
          )}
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
    try {
      ok = document.execCommand('copy');
    } catch {
      /* ignore */
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export function CutList({ plan }: { plan: Plan }) {
  const i18n = useI18n();
  const { m, n } = i18n;
  const [status, setStatus] = useState<'' | 'copied' | 'blocked'>('');
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    const ok = await copyText(cutListTsv(i18n, plan.cut));
    setStatus(ok ? 'copied' : 'blocked');
    window.clearTimeout(timer.current);
    if (ok) timer.current = window.setTimeout(() => setStatus(''), 2500);
  };

  const c = m.cut.cols;
  return (
    <section class="sheet" data-sheet="cut">
      <div class="sheet-head">
        <h2>{m.cut.title}</h2>
        <div class="row-actions no-print">
          <span class="copy-status" aria-live="polite">
            {status === 'copied'
              ? m.cut.copied
              : status === 'blocked'
                ? m.cut.copyBlocked
                : ''}
          </span>
          <button
            type="button"
            class="icon"
            onClick={onCopy}
            aria-label={m.cut.copy}
            title={m.cut.copy}
          >
            <Copy size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            class="icon"
            onClick={() => printPlan('cut')}
            aria-label={m.cut.printSheet}
            title={m.cut.printSheet}
          >
            <Printer size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{c.part}</th>
              <th>{c.qty}</th>
              <th>{c.length}</th>
              <th>{c.width}</th>
              <th>{c.thick}</th>
              <th>{c.band}</th>
            </tr>
          </thead>
          <tbody>
            {plan.cut.map((r) => (
              <tr key={r.part}>
                <td>{m.cut.parts[r.part]}</td>
                <td class="num">{r.qty}</td>
                <td class="num">{n(r.a)}</td>
                <td class="num">{n(r.b)}</td>
                <td class="num">{n(r.t)}</td>
                <td>{bandText(i18n, r.band)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="hint">
        {m.cut.hint(n(plan.s.D - plan.adjD), plan.s.back === 'groove')}
      </p>
    </section>
  );
}

export function Legend({ plan }: { plan: Plan }) {
  const { m } = useI18n();
  const { jp, s } = plan;
  const l = m.legend;
  return (
    <div class="legend" aria-label={l.label}>
      {jp.cams.length > 0 && (
        <span>
          <svg class="sw-cam" viewBox="-12 -12 24 24" aria-hidden="true">
            <CamHousing cx={0} cy={0} r={7.5} dir={-1} />
          </svg>
          {l.cam}
        </span>
      )}
      {jp.dowels.length > 0 && (
        <span>
          <i class="sw dowel" />
          {l.dowel}
        </span>
      )}
      {jp.screws.length > 0 && (
        <span>
          <i class="sw screw" />
          {l.screw}
        </span>
      )}
      {s.pins && (
        <span>
          <i class="sw pin" />
          {l.pin}
        </span>
      )}
      {plan.doors && (
        <span>
          <i class="sw hinge" />
          {l.hinge}
        </span>
      )}
      {s.P > 0 && (
        <span>
          <i class="sw other" />
          {l.otherFace}
        </span>
      )}
      {s.back === 'groove' && (
        <span>
          <i class="sw groove" />
          {l.groove}
        </span>
      )}
      <span>
        <i class="sw bore" />
        {l.bore}
      </span>
      <span>{l.enlarged}</span>
    </div>
  );
}

export function Hardware({ plan }: { plan: Plan }) {
  const { m } = useI18n();
  return (
    <section class="sheet">
      <h2>{m.hardware.title}</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{m.hardware.cols.item}</th>
              <th>{m.hardware.cols.qty}</th>
            </tr>
          </thead>
          <tbody>
            {plan.hw.map(([item, qty]) => (
              <tr key={item}>
                <td>{m.hardware.items[item]}</td>
                <td class="num">{qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="hint">{m.hardware.hint}</p>
    </section>
  );
}

export function Tips({ plan }: { plan: Plan }) {
  const { m, n } = useI18n();
  const { s, sp } = plan;
  const t = m.tips;
  const pinDepth = typeof sp.pin.depth === 'number' ? sp.pin.depth : 0;
  return (
    <section class="sheet">
      <h2>{t.title}</h2>
      <div class="notes">
        <div>
          <h4>{t.referenceTitle}</h4>
          <p>{t.reference}</p>
        </div>
        <div>
          <h4>{t.depthTitle}</h4>
          <p>{t.depth(n(s.T), n(s.T - pinDepth + 1))}</p>
        </div>
        <div>
          <h4>{t.jigTitle}</h4>
          <p>{t.jig}</p>
        </div>
        <div>
          <h4>{t.fittingsTitle}</h4>
          <p>{t.fittings(n(s.B))}</p>
        </div>
        <div>
          <h4>{t.forstnerTitle}</h4>
          <p>{t.forstner}</p>
        </div>
        {s.back === 'groove' && (
          <div>
            <h4>{t.grooveTitle}</h4>
            <p>{t.groove(n(BACK.grooveWidth), n(BACK.grooveInset))}</p>
          </div>
        )}
        {plan.doors && (
          <div>
            <h4>{t.hingesTitle}</h4>
            <p>{t.hinges(n(DOOR.cupFromEdge))}</p>
          </div>
        )}
        <div>
          <h4>{t.testTitle}</h4>
          <p>{t.test}</p>
        </div>
      </div>
    </section>
  );
}
