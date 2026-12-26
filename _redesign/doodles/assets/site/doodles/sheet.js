/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheet: how big it is, which doodle sits in which square, and where the pictures are. The same sums are done here and on the graphics card (shade.js), so a count made here is a count of what is drawn.
import { clamp, mix } from '../kit/shape.js';
export const SLOTS = 512,
  MAIN = 480,
  SMALL = 16,
  OWN = 511; // drawings; little fillers; the visitor's own
export let SW = 3328,
  SH = 2048,
  CX = 1900,
  CY = 0; // squares across and down, and where the cat sits
export function turn(tall, k) {
  const r = (v, a, b) => Math.min(b, Math.max(a, Math.round(v / 64) * 64));
  if (tall) {
    SW = 2112;
    SH = r(SW * k * 0.95, 2688, 4352);
    CX = SW / 2;
    CY = SH - 2688 + 260 - Math.round((SH - 2688) * 0.18);
  } else {
    SH = 2048;
    SW = r(SH / k, 2944, 4224);
    CX = Math.round(SW * 0.57);
    CY = 0;
  }
} // k: how tall the window is for its width

// three mixed-up numbers from three whole numbers
const o = new Uint32Array(3),
  M = Math.imul;
export function mixed(a, b, c) {
  let x = (M(a, 1664525) + 1013904223) | 0,
    y = (M(b, 1664525) + 1013904223) | 0,
    z = (M(c, 1664525) + 1013904223) | 0;
  x = (x + M(y, z)) | 0;
  y = (y + M(z, x)) | 0;
  z = (z + M(x, y)) | 0;
  x ^= x >>> 16;
  y ^= y >>> 16;
  z ^= z >>> 16;
  x = (x + M(y, z)) | 0;
  y = (y + M(z, x)) | 0;
  z = (z + M(x, y)) | 0;
  o[0] = x;
  o[1] = y;
  o[2] = z;
  return o;
}

// the doodle covering square x, y: [first square across, down, how many squares wide, which drawing]
export function at(x, y) {
  const a = (x >> 2) << 2,
    b = (y >> 2) << 2,
    c = (x >> 1) << 1,
    d = (y >> 1) << 1;
  if ((mixed(a, b, 4)[0] >>> 8) % 100 < 5) return [a, b, 4, mixed(a, b, 12)[0] % MAIN];
  if ((mixed(c, d, 2)[0] >>> 8) % 100 < 34) return [c, d, 2, mixed(c, d, 10)[0] % MAIN];
  return [x, y, 1, mixed(x, y, 9)[0] % MAIN];
}
// every doodle in rows b to b + 4, one after another
export function band(b, f) {
  for (let a = 0; a < SW; a += 4) {
    if ((mixed(a, b, 4)[0] >>> 8) % 100 < 5) {
      f(a, b, 4);
      continue;
    }
    for (let d = b; d < b + 4; d += 2)
      for (let c = a; c < a + 4; c += 2) {
        if ((mixed(c, d, 2)[0] >>> 8) % 100 < 34) {
          f(c, d, 2);
          continue;
        }
        f(c, d, 1);
        f(c + 1, d, 1);
        f(c, d + 1, 1);
        f(c + 1, d + 1, 1);
      }
  }
}

// work that is done a little at a time, so nothing stutters
let jobs = [];
const chan = new MessageChannel();
chan.port1.onmessage = () => {
  const t = performance.now();
  while (jobs.length && performance.now() - t < 9) if (jobs[0]()) jobs.shift();
  if (jobs.length) setTimeout(() => chan.port2.postMessage(0), 4);
};
const work = (f) => {
  jobs.push(f);
  if (jobs.length === 1) chan.port2.postMessage(0);
};
export const forget = () => {
  jobs = [];
};

// how many there are, really counted, and how many of each drawing
export function count() {
  return new Promise((done) => {
    const each = new Uint32Array(MAIN),
      rows = new Uint32Array(SH / 4 + 1);
    let b = 0,
      n = 0;
    work(() => {
      rows[b / 4] = n;
      band(b, (x, y, s) => {
        n++;
        each[mixed(x, y, 8 + s)[0] % MAIN]++;
      });
      b += 4;
      if (b < SH) return false;
      rows[SH / 4] = n;
      done({ n, each, rows });
      return true;
    });
  });
}
// which one it is, counting along the rows of fours from the top left
export function number(c, x, y) {
  const b = (y >> 2) << 2;
  let n = c.rows[b / 4],
    got = 0;
  const [ox, oy] = at(x, y);
  band(b, (u, v) => {
    if (!got) {
      n++;
      if (u === ox && v === oy) got = n;
    }
  });
  return got;
}
// the nearest doodle whose drawing is wanted[drawing], at least near squares away and inside the box
export function nearest(want, x, y, near, box) {
  let best = null,
    m = 1e9;
  for (let r = 0; r < 400 && r * r < m * 1.3; r += 4) {
    const X = (x >> 2) << 2,
      Y = (y >> 2) << 2,
      go = (a, b) => {
        if (a < box[0] || b < box[1] || a >= box[2] || b >= box[3]) return;
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const q = at(a + i, b + j);
            if (q[0] !== a + i || q[1] !== b + j || !want[q[3]]) continue;
            const d = Math.hypot(q[0] + q[2] / 2 - x, q[1] + q[2] / 2 - y);
            if (d >= near && d * d < m) {
              m = d * d;
              best = q;
            }
          }
      };
    if (!r) go(X, Y);
    else
      for (let k = -r; k <= r; k += 4) {
        go(X + k, Y - r);
        go(X + k, Y + r);
        if (k > -r && k < r) {
          go(X - r, Y + k);
          go(X + r, Y + k);
        }
      }
  }
  return best;
}

// flying from one view to another the way the eye likes it: out, across and in. a and b are [x, y, squares across]
export function flight(a, b) {
  const R = 1.32,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.hypot(dx, dy);
  if (d < 1e-3) {
    const S = Math.log(b[2] / a[2]) / R;
    return Object.assign((t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), a[2] * Math.exp(R * t * S)], {
      far: Math.abs(S),
    });
  }
  const w0 = a[2],
    w1 = b[2],
    k = (s, w) => {
      const q = (w1 * w1 - w0 * w0 + s * R ** 4 * d * d) / (2 * w * R * R * d);
      return Math.log(Math.sqrt(q * q + 1) - q);
    },
    r0 = k(1, w0),
    r1 = k(-1, w1),
    S = (r1 - r0) / R;
  return Object.assign(
    (t) => {
      const s = clamp(t) * S,
        c = (w0 / (R * R * d)) * (Math.cosh(r0) * Math.tanh(R * s + r0) - Math.sinh(r0));
      return [a[0] + c * dx, a[1] + c * dy, (w0 * Math.cosh(r0)) / Math.cosh(R * s + r0)];
    },
    { far: S },
  );
}
