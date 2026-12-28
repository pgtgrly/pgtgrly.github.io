/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The machine's plan: the name first, then down the wall, one stretch of track for each stop, and the lift back up.
import { mix, TAU } from '../kit/shape.js';
import { LETTER } from './letters.js';
import { Track, norm, R, STEP, GAP } from './track.js';

export const BACK = -1.5; // where the plates hang, and where the wire hides
export const WALL = -3.6;

export function plan(narrow) {
  const H = narrow ? 11 : 8,
    xs = narrow ? 5.7 : 7.7,
    gap = narrow ? 1.5 : 2.15,
    lead = H + (narrow ? 3 : 2.7),
    tr = new Track(),
    widths = (w) => [...w].reduce((a, c) => a + LETTER[c][0] * xs + gap, -gap),
    W = widths('PRANAV'),
    left = -W / 2,
    liftX = left - (narrow ? 1.5 : 2.6),
    M = { H, W, left, liftX, narrow };
  const word = (w, x, y) => {
    const out = [];
    for (const c of w) {
      const [wd, pts] = LETTER[c];
      for (const p of pts) out.push([x + p[0] * xs, y + p[1] * H, p[2] * -BACK]);
      x += wd * xs + gap;
    }
    return out;
  };
  const y1 = 0,
    y2 = -lead,
    gx = left + W - widths('GARG'),
    top = y1 + H + 1.5;
  M.top = top;
  M.bottom = y2;
  /* the name */
  tr.v = 5;
  tr.mark('name');
  const first = word('PRANAV', left, y1),
    second = word('GARG', gx, y2);
  tr.rail(
    [
      [liftX, top, -0.9],
      [liftX + 0.8, top - 0.1, -0.9],
      [left - 0.1, y1 + H + 0.55, -0.5],
      ...first,
      [left + W + 0.9, y1 + H - 0.8, BACK],
      [left + W + 0.9, y1 - 0.5, BACK - 0.3],
      [left + W - 1, y1 - 1.0, BACK - 0.3],
      [gx + 5.5 * (narrow ? 0.9 : 1), y1 - 1.35, BACK - 0.3],
      [gx + LETTER.G[0] * xs + 0.2, second[0][1] - 0.2, BACK],
      ...second,
    ],
    { r: 0.62, face: true, vmin: 4.2, drag: 0.004, style: 1 },
  );
  tr.mark('named');
  /* where each stop is, down the wall */
  const wide = !narrow,
    C = (i) => {
      const P = narrow ? 29 : 18.5;
      return [
        wide ? (i % 2 ? -1 : 1) * (i === 4 ? 5.1 : 6.6) : 0,
        y2 - (narrow ? 32 : 13.5) - (i - 1) * P - (narrow ? [0, 0, 0, 15.9, 26.4, 23.9][i] : 0),
      ];
    };
  M.C = [null, 1, 2, 3, 4, 5].map((i) => i && C(i));
  const run = { tr, M, narrow, wide, ex: narrow ? 0.55 : 0 }; // ex: a phone's track keeps this much closer to the edges
  post(run, second.at(-1), y2);
  studio(run);
  wheel(run);
  beams(run);
  funnel(run, liftX);
  lift(run, liftX, top);
  tr.freeze();
  M.count = Math.round(tr.T / GAP);
  M.track = tr;
  return M;
}

// 1: round and round a walnut post
function post({ tr, M, narrow, wide }, end, y2) {
  // on a phone the wire goes round the outside of the picture to get there
  const down = narrow
    ? [
        [15.2, y2 - 2.6, BACK],
        [15.2, M.C[1][1] + 12, -1],
      ]
    : [];
  const [x, y] = M.C[1],
    rad = 3.1,
    turns = 5,
    h = 11.2,
    z = 0.1,
    pts = [];
  for (let i = 0; i <= turns * 16; i++) {
    const k = i / (turns * 16),
      t = k * turns * TAU + Math.PI;
    pts.push([x + Math.cos(t) * rad, y + 6.2 - h * k, z + Math.sin(t) * rad]);
  }
  M.post = { x, y, z, rad, h };
  tr.rail(
    [
      [end[0], end[1], end[2]],
      [end[0] - 0.2, end[1] - (narrow ? 1.2 : 2.4), BACK],
      ...down,
      [x - rad - (wide ? 3.4 : 1.5), y + 7.9, -0.6],
      [x - rad - 0.3, y + 7.1, z - 1.4],
      ...pts,
    ],
    { r: 1.1, vmin: 3.4, drag: 0.05, vmax: 9 },
  );
  tr.mark('halfpost');
  tr.marks.post = tr.t - 3.2;
}

// 2: the studio. A loop round the place where the bomb hangs, then under the shelf with the letters, and over the bells
function studio({ tr, M, wide, ex }) {
  const [x, y] = M.C[2],
    r = 3.3,
    l = [],
    p1 = tr.last,
    cy = y + (wide ? 4.2 : 6);
  for (let i = 0; i <= 26; i++) {
    const t = -Math.PI / 2 + (i / 26) * TAU;
    l.push([
      x + 1.2 * (wide ? -1 : 1) + (wide ? -1 : 1) * Math.cos(t) * r,
      cy + Math.sin(t) * r,
      -0.95 + (1.5 * i) / 26,
    ]);
  }
  const s = wide ? -1 : 1;
  tr.mark('loop0');
  const o = tr.rail(
    [
      p1,
      ...(wide
        ? [[p1[0] + 1.6, p1[1] - 1.1, 1]]
        : [
            [p1[0] - 0.3, p1[1] - 0.5, -1.3],
            [-6.9, p1[1] - 2.2, -1.4],
          ]),
      [x - s * (6.4 + ex), y + 10.4, -0.6],
      [x - s * (6.6 + ex), y + 7.6, -0.9],
      [x - s * 5.2, cy - r + 0.5, -0.95],
      [x - s * 2.4, cy - r, -0.95],
      ...l,
      [x + s * 5.5, cy - r + 0.1, 0.4],
      [x + s * (6.3 + ex), cy - r - 1, 0],
      [x + s * (6.3 + ex * 1.2), cy - 9, -0.4],
    ],
    { r: 1.4, vmin: 5, vmax: 15, drag: 0.004 },
  );
  M.loop = { x: x + 1.2 * s, y: cy, r, s };
  tr.marks.studio = mix(o.t0, o.t1, 0.55);
  const q = tr.last,
    yb = q[1] - 0.9;
  tr.marks.bells = tr.t;
  tr.rail(
    [
      q,
      [q[0], yb + 0.3, -0.5],
      [x + s * 5.2, yb, -0.6],
      [x - s * 5.4, yb - 0.95, -0.6],
      [x - s * (6.5 + ex), yb - 1.5, -0.5],
      [x - s * (6.6 + ex), yb - 3, -0.5],
    ],
    { r: 1.1, vmin: 3.4, vmax: 9, drag: 0.05 },
  );
  M.tiles = { x: x - s * (wide ? 0.45 : 0), y: cy - (wide ? 8.7 : 8.2), yb };
}

// 3: the wheel. It has a cup for every marble
function wheel({ tr, M }) {
  const [x, y] = M.C[3],
    rad = 4.7,
    cups = 18,
    p = tr.last,
    a0 = 2.05,
    a1 = -1.9,
    w = TAU / cups / GAP,
    s = -1,
    py = y + 1.2;
  const P = (a) => [x + Math.cos(a) * rad * -s, py + Math.sin(a) * rad, 0.25];
  const e = P(a0);
  tr.rail([p, [p[0], p[1] - 2, -0.5], [e[0] - 3.2, e[1] + 2.4, -0.2], [e[0] - 1.2, e[1] + 0.55, 0.2], e], {
    r: 1.1,
    vmin: 4,
    vmax: rad * w,
    drag: 0.03,
  });
  M.wheel = { x, y: py, rad, cups, w, a0, t0: tr.t };
  tr.along(
    (k) => {
      const a = mix(a0, a1, k);
      return [P(a), [-Math.cos(a), -Math.sin(a), 0]];
    },
    (a0 - a1) / w,
  );
  tr.v = rad * w * 0.8;
  tr.marks.job = tr.t - (0.8 * (a0 - a1)) / w;
  tr.nn = [0, 1, 0];
}

// 4: five beams, five posts
function beams({ tr, M, narrow, wide }) {
  const [x, y] = M.C[4],
    p = tr.last,
    w = narrow ? 13.9 : 14.2,
    bh = narrow ? 3.78 : 1.9,
    bars = (M.bars = []),
    pitch = narrow ? 4.65 : 2.75;
  const top = y + (narrow ? 9.4 : 6.4);
  for (let i = 0; i < 5; i++)
    bars.push({ x: x + (i % 2 ? 1 : -1) * (narrow ? 0.35 : 0.6), y: top - i * pitch, w, h: bh, d: 1.9 });
  const hit = (i) => [
    bars[i].x + (i % 2 ? 1 : -1) * w * 0.5 * (i % 2 ? 0.93 : 0.93),
    bars[i].y + bars[i].h / 2 + R,
    0.2,
  ];
  const h0 = hit(0);
  tr.rail(
    [
      p,
      ...(wide
        ? [
            [p[0] - 1.8, p[1] - 0.4, 0],
            [p[0] - 4.2, p[1] - 1.1, 0],
            [p[0] - 4.3, p[1] - 2.3, 0],
            [mix(p[0], x, 0.3), p[1] - 3.1, 0.1],
          ]
        : [
            [p[0] - 2, p[1] - 0.5, -0.2],
            [-6.95, p[1] - 1.9, -0.6],
          ]),
      [h0[0] - 0.9, h0[1] + 3.4, 0.2],
      [h0[0] - 0.55, h0[1] + 2.2, 0.2],
    ],
    { r: 1.2, vmin: 3.5, vmax: 9, drag: 0.03 },
  );
  tr.fly(h0, 0.3);
  M.hits = [tr.t];
  for (let i = 0; i < 5; i++) {
    const b = bars[i],
      s = i % 2 ? -1 : 1,
      x0 = tr.last[0],
      x1 = b.x + s * (w / 2 + 0.75),
      top2 = b.y + b.h / 2 + R;
    const mid = mix(x0, x1, 0.22);
    tr.fly([mid, top2, 0.2], 0.32);
    tr.fly([mix(x0, x1, 0.4), top2, 0.2], 0.2);
    tr.along(
      (k) => [
        [mix(mix(x0, x1, 0.4), x1, k), top2, 0.2],
        [0, 1, 0],
      ],
      (Math.abs(x1 - x0) * 0.6) / 8.5,
    );
    if (i < 4) {
      const h = hit(i + 1);
      tr.fly([h[0], h[1], 0.2], 0.36);
      M.hits.push(tr.t);
    }
  }
  tr.marks.writing = M.hits[2];
}

// 5: round a brass funnel, down the hole, and off to the lift
function funnel({ tr, M }, liftX) {
  const [x, y] = M.C[5],
    p = tr.last,
    R0 = 5.2,
    R1 = 0.62,
    fy = y + 2.6,
    prof = (q) => -1.55 * (1 / (q / R0 + 0.12) - 1 / 1.12);
  M.funnel = { x, y: fy, z: 0.6, R0, R1, prof };
  const s = p[0] < x ? -1 : 1,
    th0 = s < 0 ? Math.PI : 0;
  tr.v = 4;
  const e = [x + Math.cos(th0) * R0, fy + prof(R0) + R * 0.9, 0.6];
  tr.fly([p[0], p[1] - 1.3, 0.2], 0.3);
  tr.rail(
    [
      tr.last,
      [p[0] + 0.1 * s, p[1] - 2.4, 0.1],
      [x + s * (R0 + 1.2), fy + 3.2, -1.2],
      [x + s * (R0 + 0.5), fy + 1.6, -1.3],
      [e[0], e[1] + 0.12, e[2]],
    ],
    { r: 1.3, vmin: 4, vmax: 8, drag: 0.04 },
  );
  const time = 8.4;
  let th = th0;
  const q = (k) => R0 * Math.pow(1 - k * 0.985, 0.62) * (1 - k * 0.02) + R1 * k * 0.6;

  const n = Math.round(time / STEP);
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      rr = Math.max(R1 * 0.7, q(k)),
      v = mix(7.5, 9.5, k) * (rr < 1.6 ? 0.82 : 1);
    th += ((-s * v) / rr) * STEP;
    const slope = ((1.55 * 0.19) / Math.pow(rr / R0 + 0.12, 2)) * 0.2;
    tr.push(
      [x + Math.cos(th) * rr, fy + prof(rr) + R * 0.8, 0.6 + Math.sin(th) * rr],
      norm([-Math.cos(th) * slope * 2, 1, -Math.sin(th) * slope * 2]),
    );
  }
  tr.marks.end = tr.t - time * 0.62;
  const b = tr.last,
    low = fy + prof(R1) - 2.4;
  tr.v = 6;
  M.low = low;
  tr.nn = [0, 1, 0];
  tr.along(
    (k) => [
      [mix(b[0], x, k), mix(b[1], low + 1.2, k * k), mix(b[2], 0.6, k)],
      [0, 0, 1],
    ],
    0.35,
  );
  tr.v = 7;
  tr.rail(
    [
      [x, low + 1.2, 0.6],
      [x, low, 0.5],
      [x - 1.4, low - 0.5, 0.2],
      [liftX + 2.2, low - 1.5, -0.7],
      [liftX + 0.1, low - 1.7, -0.9],
    ],
    { r: 1, vmin: 5, vmax: 9, drag: 0.03 },
  );
}

// and back up
function lift({ tr, M }, liftX, top) {
  const p = tr.last,
    h = top - p[1],
    v0 = 12.5;
  let time = h / v0;
  const cur = tr.t + time,
    n = Math.ceil(cur / GAP);
  time += n * GAP - cur;
  M.lift = { x: liftX, z: -0.9, y0: p[1], y1: top, v: h / time, t0: tr.t, time };
  tr.marks.lift = tr.t;
  tr.along(
    (k) => [
      [liftX, p[1] + h * k, -0.9],
      [0, 0, 1],
    ],
    time,
  );
}
