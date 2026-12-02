import type { JSX } from 'preact';
import { adjustableShelfPositions, EDGE, STEP } from '../geometry/plan';
import { backZone } from '../geometry/back';
import { PLINTH } from '../geometry/plinth';
import type { Plan } from '../geometry/types';
import { useI18n } from '../i18n/context';

/**
 * Oblique (cabinet) projection of the empty case, like the line drawings on IKEA product pages:
 * the front face at true scale, depth receding up and to the right at half scale. You see the
 * top, the outside of the right side panel and, through the open front, the inside of the left
 * side panel with its shelf-pin rows. Doors are left out so the inside stays visible.
 *
 * Coordinates are in mm: x across the width from the left, y up from the floor, z back from the front.
 */
const CX = 0.42;
const CY = 0.26;
type P3 = [x: number, y: number, z: number];
const proj = ([x, y, z]: P3): [number, number] => [x + z * CX, -(y + z * CY)];
const pts = (...ps: P3[]) => ps.map((p) => proj(p).join(',')).join(' ');

/** A rectangle lying in one of the three axis planes, given by two opposite corners. */
function quad(a: P3, b: P3): string {
  const [x0, y0, z0] = a,
    [x1, y1, z1] = b;
  if (x0 === x1)
    return pts([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  if (y0 === y1)
    return pts([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  return pts([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]);
}

export function ThreeDView({ plan }: { plan: Plan }) {
  const { m, n } = useI18n();
  const { s, hz, sp } = plan;
  const { W, H, D, T, P } = s;
  const inD = D - backZone(s); // inside depth, up to the back panel
  const inH = H - P - 2 * T; // between bottom and top panel
  const inW = W - 2 * T;
  // Scale text to the whole drawing (the depth adds width and height on screen).
  const corners: P3[] = [
    [0, 0, 0],
    [W, 0, 0],
    [0, H, 0],
    [W, H, D],
    [W, 0, D],
    [0, H, D],
  ];
  const xs = corners.map((c) => proj(c)[0]),
    ys = corners.map((c) => proj(c)[1]);
  const u =
    Math.max(
      Math.max(...xs) - Math.min(...xs),
      Math.max(...ys) - Math.min(...ys),
    ) / 380;
  const fs = 12 * u;
  const off = 16 * u;

  // Dimension line between two 3D points, pushed sideways by a screen offset.
  const dim = (
    a: P3,
    b: P3,
    dx: number,
    dy: number,
    text: string,
    opts: {
      rotate?: boolean;
      textGap?: number;
      textShift?: [number, number];
    } = {},
  ) => {
    const [ax, ay] = proj(a),
      [bx, by] = proj(b);
    const A = [ax + dx, ay + dy],
      B = [bx + dx, by + dy];
    const len = Math.hypot(dx, dy) || 1;
    const gap = opts.textGap ?? 9 * u;
    const [sx, sy] = opts.textShift ?? [0, 0];
    const mx = (A[0] + B[0]) / 2 + (dx / len) * gap + sx,
      my = (A[1] + B[1]) / 2 + (dy / len) * gap + sy;
    return (
      <g>
        {dx || dy ? (
          <path
            class="dimline"
            d={`M${ax} ${ay}L${A[0]} ${A[1]}M${bx} ${by}L${B[0]} ${B[1]}`}
          />
        ) : null}
        <path class="dim3d-line" d={`M${A[0]} ${A[1]}L${B[0]} ${B[1]}`} />
        <circle class="dim3d-end" cx={A[0]} cy={A[1]} r={1.6 * u} />
        <circle class="dim3d-end" cx={B[0]} cy={B[1]} r={1.6 * u} />
        <text
          class="dim3d"
          x={mx}
          y={my + fs * 0.35}
          font-size={fs}
          text-anchor="middle"
          transform={opts.rotate ? `rotate(-90 ${mx} ${my})` : undefined}
        >
          {text}
        </text>
      </g>
    );
  };

  // Shelf-pin holes on the inside of the left side panel.
  const pins: JSX.Element[] = [];
  const side = plan.panels.find((p) => p.key === 'side')!;
  for (const g of side.pinGroups) {
    for (let r = 0; r < g.rows; r++) {
      for (const z of [EDGE, D - EDGE]) {
        const [x, y] = proj([T, g.start + r * STEP, z]);
        pins.push(
          <circle
            key={`${g.comp}-${r}-${z}`}
            class="pin3d"
            cx={x}
            cy={y}
            r={Math.max(sp.pin.dia / 2, 2.2 * u)}
          />,
        );
      }
    }
  }

  const bottom = hz[0],
    top = hz[hz.length - 1];
  const fixed = hz.filter((h) => h.kind === 'fixed');
  const fixedDepth = D - backZone(s);
  const topComp = plan.comps[plan.comps.length - 1];

  // Bounding box of everything drawn, plus room for the dimensions.
  const minX = Math.min(...xs) - 3 * off,
    maxX = Math.max(...xs) + 3 * off;
  const minY = Math.min(...ys) - 3 * off,
    maxY = Math.max(...ys) + off;

  return (
    <svg
      viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
      role="img"
      aria-label={m.overview.view3dLabel}
    >
      {/* Back panel, seen through the open front */}
      {s.back !== 'none' && (
        <polygon
          class="back3d"
          points={quad([T, P + T, inD], [W - T, H - T, inD])}
        />
      )}
      {/* Inside of the left side panel, with the pin rows */}
      <polygon class="inner3d" points={quad([T, P + T, 0], [T, H - T, inD])} />
      {pins}
      {/* Bottom panel: top face and front edge */}
      <polygon
        class="face3d"
        points={quad(
          [T, bottom.yc + T / 2, 0],
          [W - T, bottom.yc + T / 2, inD],
        )}
      />
      <polygon
        class="edge3d"
        points={quad([T, bottom.yc - T / 2, 0], [W - T, bottom.yc + T / 2, 0])}
      />
      {/* Adjustable shelves (dashed), then fixed shelves, bottom to top */}
      {adjustableShelfPositions(plan).map((y0, i) => (
        <g key={'a' + i}>
          <polygon
            class="adj3d"
            points={quad(
              [T + 1, y0 + T, 10],
              [W - T - 1, y0 + T, 10 + plan.adjD],
            )}
          />
          <polygon
            class="adj3d"
            points={quad([T + 1, y0, 10], [W - T - 1, y0 + T, 10])}
          />
        </g>
      ))}
      {fixed.map((h) => (
        <g key={'f' + h.k}>
          <polygon
            class="face3d"
            points={quad(
              [T, h.yc + T / 2, 0],
              [W - T, h.yc + T / 2, fixedDepth],
            )}
          />
          <polygon
            class="edge3d"
            points={quad([T, h.yc - T / 2, 0], [W - T, h.yc + T / 2, 0])}
          />
        </g>
      ))}
      {/* Plinth rail, set back from the front */}
      {P > 0 && (
        <polygon
          class="edge3d"
          points={quad([T, 0, PLINTH.setback], [W - T, P, PLINTH.setback])}
        />
      )}
      {/* Left side panel's front edge */}
      <polygon class="edge3d" points={quad([0, 0, 0], [T, H, 0])} />
      {/* Top panel and the top edges of both sides */}
      <polygon class="face3d" points={quad([0, H, 0], [W, H, D])} />
      <polygon
        class="edge3d"
        points={quad([T, top.yc - T / 2, 0], [W - T, H, 0])}
      />
      {/* Right side panel: front edge and outside face */}
      <polygon class="side3d" points={quad([W, 0, 0], [W, H, D])} />
      <polygon class="edge3d" points={quad([W - T, 0, 0], [W, H, 0])} />

      {/* Outside dimensions */}
      {dim([0, H, D], [W, H, D], 0, -off * 1.4, n(W))}
      {/* Depth: offset at right angles to the receding edge, up and to the left */}
      {dim(
        [0, H, 0],
        [0, H, D],
        (-CY / Math.hypot(CX, CY)) * off * 1.3,
        (-CX / Math.hypot(CX, CY)) * off * 1.3,
        n(D),
      )}
      {dim([W, 0, D], [W, H, D], off * 1.6, 0, n(H), { rotate: true })}
      {/* Inside dimensions */}
      {dim(
        [T, (topComp.lo + topComp.hi) / 2, 0],
        [W - T, (topComp.lo + topComp.hi) / 2, 0],
        0,
        0,
        n(inW),
        { textGap: 0 },
      )}
      {dim(
        [W - T - 12 * u, P + T, 0],
        [W - T - 12 * u, H - T, 0],
        0,
        0,
        n(inH),
        { rotate: true, textGap: 0 },
      )}
      {dim(
        [W - T - 60 * u, P + T, 0],
        [W - T - 60 * u, P + T, inD],
        0,
        0,
        n(inD),
        { textGap: 0, textShift: [-16 * u, -6 * u] },
      )}
    </svg>
  );
}
