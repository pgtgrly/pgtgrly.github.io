/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The constellations: which stars belong to each, how it hangs in the sky, its lines, its name, and the engraved figure that comes out of its stars.
import { clamp, mix } from './kit/shape.js';
import { rad, unit, STARS, FIGS, NAMES, CONS } from './sky.js';
import { FIGURES } from './figures.js';
import { mul, turned, flip, unitv, dot, local, about, toDir, EPS } from './turns.js';
import { gl, quad, make, use, show, smoothTex } from './gl.js';
import { QUAD, PLATE } from './light.js';
import { Lines, GR, GOLD, put, word, strength } from './lines.js';
import { U3 } from './stars.js';
import { pinned, still, pic, tall, fovAt, onSheet } from './stage.js';
import { S } from './views.js';
import { live, calm } from './moment.js';

const BRIGHT = 700, // how many stars can show through an engraving
  REST = 7, // seconds until the next constellation draws itself
  NEAR = 0.012, // how close to a star the pointer has to be
  WATCH = 5; // seconds a pointer that lies still counts as pointing

const segs = [];
export const F = FIGS.map(([id, runs], g) => {
  const c = CONS.find((c) => c[0] === id),
    all = [...new Set(runs.flat())],
    mid = unitv(all.reduce((s, i) => s.map((v, k) => v + U3[i][k]), [0, 0, 0])),
    total = runs.reduce((n, r) => n + r.length - 1, 0);
  let n = 0;
  for (const r of runs)
    for (let i = 1; i < r.length; i++) {
      const a = U3[r[i - 1]],
        b = U3[r[i]],
        cut = (p, q) => {
          const l = Math.acos(clamp(dot(p, q), -1, 1)),
            t = Math.min(0.3, 0.011 / l);
          return unitv(p.map((v, k) => mix(v, q[k], t)));
        };
      put(segs, cut(a, b), cut(b, a), [0, 0, 0, 0], g, (n++ / total) * 0.8, 1.15);
    }
  const at = c ? unit(c[2], c[3]) : mid;
  if (c && !FIGURES[id]) word(segs, c[1], at, g, 1.25, { gap: 9 });
  return {
    id,
    runs,
    mid,
    at,
    name: c?.[1],
    g,
    a: 0, // how strong its lines are
    p: 0, // how far they are drawn
    b: 0, // how strong its engraving is
    q: 0, // and how far that has come out of its stars
    all,
    fig: FIGURES[id],
    size: Math.max(...all.map((i) => Math.acos(clamp(dot(mid, U3[i]), -1, 1)))),
  };
});
// how well a figure hangs in a view (equator -> right, up, forward): on its feet or with its head up is good, on its back is not
export const hang = (f, M) => {
  const c = turned(M, f.mid),
    on = (v) => {
      const t = turned(M, v),
        k = t[2] / (1 + c[2]),
        x = t[0] - c[0] * k,
        y = t[1] - c[1] * k;
      return (y / (Math.hypot(x, y) || 1)) * f.fig.turn;
    },
    up = on(f.up),
    side = on(f.rt);
  if (f.fig.free) return 0.75 + 0.25 * up;
  const [a, b] = f.fig.head;
  return Math.max(up, 0.92 * (side * a + up * b)) - Math.max(0, -0.15 - up) * 2;
};
// each engraved figure: right and up where it stands, its outline as directions, and the stars that show through it
for (const f of F) {
  if (!f.fig) continue;
  const c = f.mid,
    ra = Math.atan2(c[1], c[0]),
    de = Math.asin(c[2]);
  f.rt = [Math.sin(ra), -Math.cos(ra), 0];
  f.up = [-Math.sin(de) * Math.cos(ra), -Math.sin(de) * Math.sin(ra), Math.cos(de)];
  f.dirs = f.fig.edge.map(([x, y]) => {
    const [a, b, z] = toDir(x * rad, y * rad);
    return c.map((v, k) => v * z + f.rt[k] * a + f.up[k] * b);
  });
  f.far = Math.min(...f.dirs.map((d) => dot(d, c)));
  f.flat = U3.slice(0, BRIGHT)
    .filter((d) => dot(d, c) > 0.85)
    .map((d) => {
      const z = 2 / (1 + dot(d, c)) / rad;
      return [dot(d, f.rt) * z, dot(d, f.up) * z];
    })
    .filter(([x, y]) => {
      const b = f.fig.box;
      x *= f.fig.turn;
      y *= f.fig.turn;
      return x > b[0] && x < b[2] && y > b[1] && y < b[3];
    });
}
for (const i in NAMES) {
  const f = F.find((f) => f.all.includes(+i));
  if (f && STARS[i][2] < 2.1 && !Object.keys(NAMES).some((j) => +j < +i && dot(U3[i], U3[j]) > 0.9965))
    word(segs, NAMES[i], U3[i], f.g, 0.92, { dx: 1.05, dy: -0.35, gap: 3.4, mid: false, w: 0.85, o0: 0.5 });
}
// the way the pole takes in 26,000 years, a circle round the pole of the Earth's path
{
  const step = about(unit(270, 90 - EPS), 5);
  let p = unit(0, 90);
  for (let i = 0; i < 72; i++) {
    const q = turned(step, p);
    put(segs, p, q, [0, 0, 0, 0], GR.pole, 0, 1);
    p = q;
  }
}

let plate;
let chart;
let tag;
let plates = null;
export function begin() {
  plate = make(QUAD, PLATE, ['p']);
  chart = new Lines(segs);
  tag = new Lines();
}

/* ---------- which one draws itself: the one at the pointer, the one a stop is about, or one now and then ---------- */
export const seen = { focus: null, wait: -9, tagged: null, next: 0 };
const pointing = () => live.pt.on > 0 && live.t - live.pt.at < WATCH;
const atPointer = (m, L) => {
  const p = toDir(...onSheet(live.pt.x, live.pt.y, fovAt(m.fov)));
  let best = null,
    least = NEAR;
  for (const f of F) {
    if (dot(turned(L, f.mid), p) < 0.7) continue;
    for (const i of f.all) {
      const d = 1 - dot(turned(L, U3[i]), p);
      if (d < least) {
        least = d;
        best = f;
      }
    }
  }
  return best;
};
const byItself = (m, L) => {
  const up = local(m.lst, m.lat),
    inView = (v) =>
      (tall() ? Math.abs(v[0]) < 0.3 : v[0] > 0.16 && v[0] < 0.5 * pic.asp) && Math.abs(v[1] - 0.18) < 0.3,
    good = ([f, v]) =>
      f.size * 2.4 - Math.abs(v[0]) * 0.7 - Math.abs(v[1] - 0.15) + (f === seen.focus ? -9 : 0);
  return (
    F.filter((f) => f.fig && turned(up, turned(m.P, f.mid))[2] > 0.3 && hang(f, L) > 0.45)
      .map((f) => [f, turned(L, f.mid)])
      .filter(([, v]) => inView(v))
      .sort((a, b) => good(b) - good(a))[0]?.[0] || null
  );
};
// near: the stop we are at. busy: how much of a picture stands in the sky already
export function choose(m, dt, near, busy) {
  if ((seen.wait -= dt) >= 0) return;
  seen.wait = 0.15;
  const L = mul(m.cam, mul(local(m.lst, m.lat), m.P));
  let best = seen.focus;
  if (pointing()) best = atPointer(m, L);
  else {
    if (busy < 0.3 && (still ? !seen.focus : live.t > seen.next)) {
      seen.next = live.t + REST;
      best = byItself(m, L);
    }
    if (near.fig && Math.abs(m.k - 0.5) > 0.3) best = near.fig;
  }
  seen.focus = best;
  if (seen.focus === seen.tagged) return;
  seen.tagged = seen.focus;
  tag.set(best?.fig ? named(best, m) : []);
}
// the name of a drawn figure stands under it, as it hangs just now
function named(f, m) {
  const o = [],
    L = local(m.lst, m.lat),
    K = fovAt(m.fov),
    P = f.dirs.map((d) => {
      const c = turned(m.cam, turned(L, turned(m.P, d))),
        z = 2 / Math.max(0.1, 1 + c[2]);
      return [c[0] * z, c[1] * z];
    }),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    q = calm(m),
    foot = Math.min(...ys) - (0.04 * K) / 0.77,
    inWords = tall() && foot / K < q[1] + q[3] / 0.8 + 0.05,
    y = inWords ? Math.min(0.955 * K, Math.max(...ys) + (0.034 * K) / 0.77) : foot,
    middle = toDir((Math.min(...xs) + Math.max(...xs)) / 2, y),
    at = turned(flip(m.P), turned(flip(L), turned(flip(m.cam), middle)));
  word(o, f.name, at, f.g, 1.6, { gap: 8, w: 1.1 });
  return o;
}

/* ---------- how strong each one is ---------- */
// seeing: how dark it is. busy: how much of a picture stands in the sky. all: how strong every figure is at the stop with all of them
export function step(m, dt, seeing, busy) {
  const atOnce = pinned || still,
    all = m.lines * seeing * (1 - busy * 0.6) * clamp(1 - Math.abs(m.long) / 6) * m.fade;
  for (const f of F) {
    const on = f === seen.focus && busy < 0.6 && !m.long ? seeing : 0,
      to = Math.max(on, all * 0.1);
    f.a += (to - f.a) * (atOnce ? 1 : 1 - Math.exp(-dt * (to > f.a ? 3 : 2)));
    f.p = f.a < 0.02 ? 0 : atOnce ? 1 : Math.min(1, f.p + dt * 0.75);
    strength(f.g, f.a * 0.74 * (f.fig ? 1 - 0.62 * f.b : 1), f.p, GOLD);
    if (!f.fig) continue;
    f.b += ((on ? 1 : 0) - f.b) * (atOnce ? 1 : 1 - Math.exp(-dt * 2.4));
    f.q = f.b < 0.02 ? 0 : atOnce ? 1 : Math.min(1, f.q + dt * 0.34);
  }
}

/* ---------- the engravings ---------- */
// They are drawn by plates.js in a file of their own, one after another, while the page is already moving
export async function engrave() {
  plates = await import('./plates.js');
  return [...new Set(S.map((s) => s.fig).filter(Boolean))];
}
export function inkOf(f) {
  const stop = S.find((s) => s.fig === f) || S[0],
    size = clamp(((rad * pic.H) / 2 / fovAt(stop.fov)) * 1.3, 10, 34); // small pixels to a degree
  if (!plates || (f.ink && Math.abs(f.ink.size / size - 1) < 0.3)) return f.ink;
  const got = plates.print(f.id, f.fig, f.flat, size),
    { TEXTURE_2D, RGBA, RGBA8, RED, R8, UNSIGNED_BYTE } = gl;
  return (f.ink = {
    size,
    lines: smoothTex(2, f.ink?.lines, () => gl.texImage2D(TEXTURE_2D, 0, R8, RED, UNSIGNED_BYTE, got.ink)),
    wash: smoothTex(3, f.ink?.wash, () =>
      gl.texImage2D(TEXTURE_2D, 0, RGBA8, got.w, got.h, 0, RGBA, UNSIGNED_BYTE, got.wash),
    ),
  });
}
export function drawPlates(m, M, all) {
  const { W, H, asp } = pic,
    K = all.uK;
  for (const f of F) {
    if (!f.fig || f.b < 0.02 || !plates) continue;
    const c = turned(M, f.mid);
    if (c[2] < 0.1) continue;
    // only the part of the picture it stands in is touched
    const z = 2 / (1 + c[2]),
      cx = (((c[0] * z) / K / asp) * 0.5 + 0.5) * W,
      cy = (((c[1] * z) / K) * 0.5 + 0.5) * H,
      R = (((Math.acos(f.far) + 0.03) * z * 1.3) / K) * 0.5 * H,
      x0 = clamp(cx - R, 0, W) | 0,
      x1 = clamp(cx + R, 0, W) | 0,
      y0 = clamp(cy - R, 0, H) | 0,
      y1 = clamp(cy + R, 0, H) | 0;
    if (x1 <= x0 || y1 <= y0) continue;
    const ink = inkOf(f);
    show(2, ink.lines);
    show(3, ink.wash);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.bindVertexArray(quad);
    use(plate, {
      ...all,
      uInk: 2,
      uWash: 3,
      uOnto: [...turned(M, f.rt), ...turned(M, f.up), ...c],
      uBox: f.fig.box,
      uTurn: f.fig.turn,
      uTint: f.fig.tint,
      uAlpha: f.b,
      uGrow: f.q,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
  }
}
export function drawLines() {
  chart.draw();
  tag.draw();
}
