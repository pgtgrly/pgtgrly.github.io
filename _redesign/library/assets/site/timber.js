/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the building is made of: walnut, brass, and bays of shelves.
import * as T from './kit/three.min.js';
import { V, at, join, paint, box, ball, can, turn, pipe, geo } from './kit/geo.js';
import { hall, BAY, ROWS, RH, Y0, Y1, UP0, UPROWS, UP1, TOP, TALL, YT } from './light.js';

export const WOOD = '#4b2412',
  DARK = '#2c140a',
  BRASS = '#d79a45',
  p = (g, c, rough = 0.5, metal = 0, kind = 0) => paint(g, c, rough, metal, kind); // kind: 0 grain runs across, 1 grain runs up, 2 it glows, 3 plain
export const slab = (w, h, d, x, y, z, c = WOOD, r = 0.42, k = 0, m = 0, e = 0.012) =>
  p(at(box(w, h, d, e, 1), x + w / 2, y + h / 2, z + d / 2), c, r, m, k);
export const solid = (o = {}) =>
  hall({
    colours: true,
    mode: o.mode,
    key: 'solid' + (o.key || ''),
    vhead: 'attribute vec3 aM;varying vec3 vM;' + (o.vhead || ''),
    vert: 'vM=aM;' + (o.vert || ''),
    uniforms: o.uniforms,
    side: o.side,
    fhead: 'varying vec3 vM;' + (o.fhead || ''),
    frag: `r=vM.x;m=vM.y;float k=vM.z;if(m<.5&&k<1.5){vec3 q=k<.5?vec3(W.x*1.6,W.y*30.,W.z*30.):vec3(W.x*30.,W.y*1.6,W.z*30.);float g=vn(q)*.6+vn(q*vec3(2.3))*.4;c*=.62+.72*g;r=clamp(r+.18*(g-.5),.2,.9);}else if(m>.5){float g=vn(W*vec3(30.,30.,30.));c*=.75+.35*g;r=clamp(r+.2*(g-.5),.12,.7);}if(k>1.5&&k<2.5){e=c*9.*uDim;}${o.frag || ''}`,
  });

export function side(low = true, high = true, cut = 0, foot = Y0) {
  // one bay of the wall, from x = 0 to BAY, facing +z
  const L = [],
    w = BAY; // plinth with its drawers
  if (low && !cut) {
    L.push(
      slab(w, 0.5, 0.5, 0, 0, -0.28, DARK, 0.4),
      slab(w, 0.035, 0.56, 0, 0.5, -0.28, WOOD, 0.3),
      slab(w, 0.07, 0.54, 0, 0, -0.28, DARK),
    );
    for (let i = 0; i < 3; i++) {
      const x = 0.1 + (i * (w - 0.2)) / 3;
      L.push(
        slab((w - 0.2) / 3 - 0.05, 0.33, 0.02, x + 0.025, 0.11, 0.215, WOOD, 0.36),
        slab((w - 0.2) / 3 - 0.13, 0.25, 0.014, x + 0.065, 0.15, 0.23, '#5b2c16', 0.33),
        p(at(ball(0.018, 10, 8), x + (w - 0.2) / 6, 0.24, 0.262), BRASS, 0.24, 1, 3),
        slab(0.13, 0.05, 0.008, x + (w - 0.2) / 6 - 0.065, 0.305, 0.243, BRASS, 0.3, 3, 1, 0),
      );
    }
  }
  for (const [y0, n] of [
    [Y0, ROWS],
    [UP0, UPROWS],
  ]) {
    if (y0 === Y0 ? !low : !high) continue;
    const c0 = y0 === Y0 ? cut : 0,
      f0 = y0 === Y0 ? foot : y0;
    for (let i = c0; i <= n; i++)
      L.push(slab(w, 0.022, 0.25, 0, y0 + i * RH - 0.022, -0.25, '#5a2c16', 0.38, 0, 0, 0));
    L.push(slab(w, (n - c0) * RH, 0.01, 0, y0 + c0 * RH, -0.26, '#120805', 0.8, 1, 0, 0));
    const H = y0 + n * RH - f0;
    L.push(
      slab(0.15, H, 0.3, -0.075, f0, -0.25, WOOD, 0.36, 1),
      slab(0.095, H - 0.1, 0.022, -0.0475, f0 + 0.05, 0.045, '#5e2f18', 0.34, 1),
      slab(0.05, H - 0.2, 0.014, -0.025, f0 + 0.1, 0.064, WOOD, 0.3, 1),
    );
    if (f0 > y0) L.push(slab(0.22, 0.05, 0.33, -0.11, f0 - 0.036, -0.25, '#5e2f18', 0.3, 0));
  }
  const cap = (y, k) => {
    L.push(
      slab(w, 0.07, 0.12, 0, y, -0.05, WOOD, 0.34),
      slab(w, 0.05, 0.2, 0, y + 0.07, -0.05, '#5e2f18', 0.32),
      slab(0.2, 0.16, 0.1, -0.1, y - 0.1, 0.03, '#5e2f18', 0.33, 1),
    );
  };
  if (!high) return L;
  cap(Y1, 0);
  cap(UP1, 1);
  L.push(
    slab(w, 0.12, 0.34, 0, UP1 + 0.12, -0.05, WOOD, 0.3),
    slab(w, 0.16, 0.5, 0, UP1 + 0.24, -0.05, '#5e2f18', 0.32),
  );
  // the gallery floor, on brackets, with a brass rail
  const g = Y1 + 0.2;
  L.push(
    slab(w, 0.06, 1.3, 0, g, -0.1, DARK, 0.4),
    slab(w, 0.16, 0.07, 0, g - 0.03, 1.13, '#5e2f18', 0.3),
    slab(w, 0.03, 0.1, 0, g + 0.13, 1.12, WOOD, 0.28),
    slab(w, 0.02, 0.02, 0, g + 0.02, 1.205, BRASS, 0.25, 3, 1, 0),
  );
  {
    const s = [];
    for (let i = 0; i <= 8; i++) {
      const a = ((i / 8) * Math.PI) / 2;
      s.push([0.1 + Math.sin(a) * 0.9 * 0.0 + (1 - Math.cos(a)) * 0.95, g - 0.62 + Math.sin(a) * 0.6]);
    }
    L.push(
      p(
        pipe(
          s.map((q) => V(0, q[1], q[0])),
          (t) => 0.05 - 0.015 * t,
          6,
          14,
        ),
        '#5e2f18',
        0.35,
        0,
        1,
      ),
    );
  }
  for (let i = 0; i < 12; i++)
    L.push(
      p(
        at(
          turn(
            [
              [0.016, 0],
              [0.016, 0.05],
              [0.007, 0.1],
              [0.012, 0.3],
              [0.017, 0.42],
              [0.012, 0.54],
              [0.007, 0.74],
              [0.016, 0.8],
              [0.016, 0.84],
            ],
            7,
          ),
          ((i + 0.5) * w) / 12,
          g + 0.16,
          1.16,
        ),
        BRASS,
        0.26,
        1,
        3,
      ),
    );
  L.push(p(at(box(w, 0.05, 0.09, 0.02, 1), w / 2, g + 1.03, 1.16), '#5e2f18', 0.22, 0, 0));
  L.push(
    p(at(ball(0.07, 14, 10), 0, g + 1.13, 1.16), BRASS, 0.2, 1, 3),
    slab(0.07, 0.95, 0.07, -0.035, g + 0.1, 1.125, WOOD, 0.3, 1),
  );
  // two lamps on swan necks
  for (const [y, z0] of [
    [Y1 + 0.3, 1.2],
    [TOP - 0.02, 0.45],
  ]) {
    const Y = y < 8 ? Y1 + 0.03 : UP1 + 0.12,
      c = w / 2;
    L.push(
      p(
        pipe(
          [
            V(c, y, z0 - 0.03),
            V(c, y + 0.05, z0 + 0.13),
            V(c, y - 0.06, z0 + 0.2 - (z0 > 1 ? 0.1 : -0.25)),
            V(c, Y + 0.16, 0.97),
          ],
          0.012,
          7,
          22,
        ),
        BRASS,
        0.22,
        1,
        3,
      ),
      p(at(can(0.035, 0.035, 0.06, 12), c, Y + 0.14, 0.96), BRASS, 0.22, 1, 3),
    );
    const s = turn(
      [
        [0.03, 0.13],
        [0.05, 0.11],
        [0.1, 0.05],
        [0.135, -0.03],
        [0.128, -0.03],
        [0.094, 0.04],
        [0.03, 0.1],
      ],
      24,
    );
    L.push(
      p(at(s, c, Y, 0.95, 0.38), BRASS, 0.2, 1, 3),
      p(at(ball(0.045, 14, 10), c, Y + 0.0, 0.94), '#ffb765', 0.5, 0, 2),
    );
  }
  return L;
}
// a shelf board as cheap as it can be and still catch the light along its front edge
function plank(w, x, y, z = 0, d = 0.25, h = 0.022, b = 0.006, c = '#5a2c16') {
  const P = [],
    N = [],
    I = [],
    q = (a, n) => {
      const k = P.length / 3;
      for (const v of a) {
        P.push(...v);
        N.push(...n);
      }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    x1 = x + w,
    y1 = y + h,
    k = Math.SQRT1_2;
  q(
    [
      [x, y + b, z],
      [x1, y + b, z],
      [x1, y1 - b, z],
      [x, y1 - b, z],
    ],
    [0, 0, 1],
  );
  q(
    [
      [x, y1 - b, z],
      [x1, y1 - b, z],
      [x1, y1, z - b],
      [x, y1, z - b],
    ],
    [0, k, k],
  );
  q(
    [
      [x, y, z - b],
      [x1, y, z - b],
      [x1, y + b, z],
      [x, y + b, z],
    ],
    [0, -k, k],
  );
  q(
    [
      [x, y1, z - b],
      [x1, y1, z - b],
      [x1, y1, z - d],
      [x, y1, z - d],
    ],
    [0, 1, 0],
  );
  q(
    [
      [x, y, z - d],
      [x1, y, z - d],
      [x1, y, z - b],
      [x, y, z - b],
    ],
    [0, -1, 0],
  );
  return p(geo(P, N, I), c, 0.36, 0, 0);
}
// one bay of a wall with no gallery: shelves from the plinth to the cornice, or some of them
export function tall({
  from = 0,
  to = TALL,
  plinth = from === 0,
  crown = to === TALL,
  lamp = crown,
  post = true,
} = {}) {
  const L = [],
    w = BAY,
    y0 = Y0 + from * RH,
    y1 = Y0 + to * RH,
    H = y1 - y0;
  for (let i = from; i <= to; i++) L.push(plank(w, 0, Y0 + i * RH - 0.022));
  L.push(p(new T.PlaneGeometry(w, H).translate(w / 2, y0 + H / 2, -0.25), '#1a0b05', 0.85, 0, 1));
  if (post) {
    const f = from ? y0 : Y0;
    L.push(
      slab(0.15, H, 0.3, -0.075, f, -0.25, WOOD, 0.36, 1),
      slab(0.095, H - 0.1, 0.022, -0.0475, f + 0.05, 0.045, '#5e2f18', 0.34, 1),
      slab(0.05, H - 0.2, 0.014, -0.025, f + 0.1, 0.064, WOOD, 0.3, 1),
    );
  }
  if (plinth) {
    L.push(
      slab(w, 0.5, 0.5, 0, 0, -0.28, DARK, 0.4),
      slab(w, 0.035, 0.56, 0, 0.5, -0.28, WOOD, 0.3),
      slab(w, 0.07, 0.54, 0, 0, -0.28, DARK),
    );
    for (let i = 0; i < 3; i++) {
      const x = 0.1 + (i * (w - 0.2)) / 3;
      L.push(
        slab((w - 0.2) / 3 - 0.05, 0.33, 0.02, x + 0.025, 0.11, 0.215, WOOD, 0.36),
        slab((w - 0.2) / 3 - 0.13, 0.25, 0.014, x + 0.065, 0.15, 0.23, '#5b2c16', 0.33),
        p(at(ball(0.018, 10, 8), x + (w - 0.2) / 6, 0.24, 0.262), BRASS, 0.24, 1, 3),
      );
    }
  }
  if (crown)
    L.push(
      slab(w, 0.07, 0.12, 0, y1, -0.05, WOOD, 0.34),
      slab(w, 0.05, 0.2, 0, y1 + 0.07, -0.05, '#5e2f18', 0.32),
      slab(0.2, 0.16, 0.1, -0.1, y1 - 0.1, 0.03, '#5e2f18', 0.33, 1),
      slab(w, 0.12, 0.34, 0, y1 + 0.12, -0.05, WOOD, 0.3),
      slab(w, 0.3, 0.5, 0, y1 + 0.24, -0.05, '#5e2f18', 0.32),
    );
  if (lamp) {
    const c = w / 2,
      Y = YT + 0.06;
    L.push(
      p(
        pipe(
          [V(c, y1 + 0.4, 0.42), V(c, y1 + 0.48, 0.6), V(c, y1 + 0.38, 0.86), V(c, Y + 0.16, 0.97)],
          0.012,
          7,
          22,
        ),
        BRASS,
        0.22,
        1,
        3,
      ),
      p(at(can(0.035, 0.035, 0.06, 12), c, Y + 0.14, 0.96), BRASS, 0.22, 1, 3),
    );
    const s = turn(
      [
        [0.03, 0.13],
        [0.05, 0.11],
        [0.1, 0.05],
        [0.135, -0.03],
        [0.128, -0.03],
        [0.094, 0.04],
        [0.03, 0.1],
      ],
      24,
    );
    L.push(
      p(at(s, c, Y, 0.95, 0.38), BRASS, 0.2, 1, 3),
      p(at(ball(0.045, 14, 10), c, Y, 0.94), '#ffb765', 0.5, 0, 2),
    );
  }
  return L;
}
// a ladder as tall as you like, leaning on its rail
// `from`: how high it starts. One that stands on the floor has wheels, one that starts higher hangs from the rail
export function ladder(h, run, rail, from = 0) {
  const d = [],
    x0 = 0.26,
    a = Math.atan(run / h),
    len = Math.hypot(run, h);
  for (const x of [-x0, x0])
    d.push(
      p(
        at(
          box(0.05, len * (1 - from / h), 0.075, 0.012, 1),
          x,
          (h + from) / 2 - 0.02,
          0.2 + (run / 2) * (1 - from / h),
          -a,
        ),
        '#6a3418',
        0.3,
        0,
        1,
      ),
      p(
        pipe(
          [
            V(x, rail + 0.03, 0.2 + run * (1 - rail / h) + 0.04),
            V(x, rail + 0.12, 0.2),
            V(x, rail + 0.02, 0.15),
          ],
          0.012,
          6,
          10,
        ),
        BRASS,
        0.2,
        1,
        3,
      ),
    );
  if (!from)
    for (const x of [-x0, x0])
      d.push(
        p(at(can(0.07, 0.07, 0.035, 20), x, 0.07, run + 0.21, 0, 0, Math.PI / 2), '#17100c', 0.5, 0, 3),
        p(at(can(0.02, 0.02, 0.06, 10), x, 0.07, run + 0.21, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
      );
  for (let i = 1; from + i * 0.305 < h; i++) {
    const y = from + i * 0.305;
    d.push(p(at(box(x0 * 2, 0.03, 0.085, 0.008, 1), 0, y, 0.2 + run * (1 - y / h)), '#5a2b15', 0.28, 0, 0));
  }
  return join(d);
}
