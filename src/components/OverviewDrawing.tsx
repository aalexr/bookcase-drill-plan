import { adjustableShelfPositions } from '../geometry/plan';
import { useI18n } from '../i18n/context';
import type { Plan } from '../geometry/types';

/** Front view of the assembled case, to scale. */
export function OverviewDrawing({ plan }: { plan: Plan }) {
  const { m, n } = useI18n();
  const { s, hz, comps } = plan;
  const { W, H, T } = s;
  const u = Math.max(W, H) / 380;
  const fs = 11 * u;
  const padL = 46 * u,
    padR = 74 * u,
    padT = 14 * u,
    padB = 40 * u;
  const Y = (y: number) => H - y;
  const yb = H + 18 * u;
  const xl = -18 * u;
  const xr = W + 14 * u;

  return (
    <svg
      viewBox={`${-padL} ${-padT} ${W + padL + padR} ${H + padT + padB}`}
      role="img"
      aria-label={m.overview.drawingLabel}
    >
      <rect class="pnl" x={0} y={0} width={T} height={H} />
      <rect class="pnl" x={W - T} y={0} width={T} height={H} />
      {hz.map((h) => (
        <rect
          key={h.kind + (h.k ?? '')}
          class="pnl"
          x={T}
          y={Y(h.yc + T / 2)}
          width={W - 2 * T}
          height={T}
        />
      ))}
      {s.P > 0 && (
        <rect
          class="pnl plinth"
          x={T}
          y={Y(s.P)}
          width={W - 2 * T}
          height={s.P}
        />
      )}
      {adjustableShelfPositions(plan).map((y0, i) => (
        <rect
          key={i}
          class="adj"
          x={T + 1}
          y={Y(y0 + T)}
          width={W - 2 * T - 2}
          height={T}
        />
      ))}

      {plan.doors &&
        plan.doors.xs.map((x, i) => {
          const d = plan.doors!;
          // Hinges on the outer edge of each door (a single door is shown hinged on the left).
          const hingeX = i === 0 ? x : x + d.width;
          return (
            <g key={'door' + i}>
              <rect
                class="door"
                x={x}
                y={Y(d.top)}
                width={d.width}
                height={d.height}
              />
              {d.hinges.map((h) => (
                <rect
                  key={h}
                  class="hinge-mark"
                  x={hingeX - 3 * u * (i === 0 ? 0 : 1)}
                  y={Y(h) - 12 * u}
                  width={3 * u}
                  height={24 * u}
                />
              ))}
            </g>
          );
        })}

      {/* width */}
      <path
        class="dimline"
        d={`M0 ${H + 6 * u}V${yb + 5 * u}M${W} ${H + 6 * u}V${yb + 5 * u}M0 ${yb}H${W}`}
      />
      <text x={W / 2} y={yb + 15 * u} font-size={fs} text-anchor="middle">
        {n(W)}
      </text>

      {/* height */}
      <path
        class="dimline"
        d={`M${-6 * u} 0H${xl - 5 * u}M${-6 * u} ${H}H${xl - 5 * u}M${xl} 0V${H}`}
      />
      <text
        x={xl - 6 * u}
        y={H / 2}
        font-size={fs}
        text-anchor="middle"
        transform={`rotate(-90 ${xl - 6 * u} ${H / 2})`}
      >
        {n(H)}
      </text>

      {/* clear height of each compartment */}
      {comps.map((cp, i) => (
        <g key={i}>
          <path
            class="dimline"
            d={`M${W + 6 * u} ${Y(cp.lo)}H${xr + 5 * u}M${W + 6 * u} ${Y(cp.hi)}H${xr + 5 * u}M${xr} ${Y(cp.lo)}V${Y(cp.hi)}`}
          />
          <text
            x={xr + 8 * u}
            y={Y((cp.lo + cp.hi) / 2) + fs * 0.35}
            font-size={fs}
          >
            {n(cp.hi - cp.lo)}
          </text>
        </g>
      ))}
    </svg>
  );
}
