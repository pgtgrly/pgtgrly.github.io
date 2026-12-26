/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which way to look. Some stops face whichever engraved figure hangs best at that hour, whole and clear of the words; the others say it themselves.
// The ground takes the foot of the picture, so a view reaches from a little under the horizon to just over the figure.
import { smooth } from './kit/shape.js';
import { rad, mod } from './sky.js';
import { mul, turned, dot, local, looking, cs } from './turns.js';
import { when, skyAt } from './when.js';
import { band, canvas, stops, pic, tall, fovAt } from './stage.js';
import { F, hang } from './figs.js';
import { S, fronts, city } from './views.js';

const NOWHERE = [-0.5, 0, 0.4, 0.4], // where the words are, as long as nobody has measured them
  STEP = 16, // minutes between two moments that are tried
  TRIES = 3; // moments looked at more closely for each figure

let w = 1; // how wide the picture is for its height
const apart = (a, b) => Math.abs(mod(a - b + 180, 360) - 180);
const free = (si) => stops[si].dataset.at.startsWith('now'); // may choose its own minute
const span = (s, lo, hi) => {
  s.alt = (lo + hi) / 2;
  s.fov = hi - lo;
};
const lowest = (f, L) => Math.min(...f.dirs.map((d) => turned(L, d)[2]));

// turn sideways until direction v stands at gx on the sheet
function centre(s, v, gx) {
  s.az = mod(Math.atan2(v[0], v[1]) / rad, 360);
  for (let i = 0; i < 14; i++) {
    const q = turned(looking(s.az, s.alt), v),
      z = 2 / (1 + q[2]);
    s.az = mod(s.az + (((q[0] * z - gx) / rad) * 0.6) / Math.max(0.3, cs(s.alt)), 360);
  }
}
// how much of the picture the directions D take: left, right, low, high
function extent(s, D, K) {
  const C = looking(s.az, s.alt);
  const o = [9, -9, 9, -9];
  for (const d of D) {
    const c = turned(C, d),
      z = 2 / Math.max(0.1, 1 + c[2]),
      x = (c[0] * z) / K / w,
      y = (c[1] * z) / K;
    o[0] = Math.min(o[0], x);
    o[1] = Math.max(o[1], x);
    o[2] = Math.min(o[2], y);
    o[3] = Math.max(o[3], y);
  }
  return o;
}
// a figure is shown whole: beside the words on a wide screen, above them on a tall one. The first view it fits in is the closest one
function frame(s, box) {
  const up = tall(),
    D = s.fig.dirs.map((d) => turned(local(s.lst, s.lat), d)),
    x0 = up ? -0.95 : Math.min(0.05, box[0] + box[2] / 0.92 + 0.05),
    x1 = up ? 0.95 : Math.min(0.965, Math.max(x0 + 0.5, (0.965 * 1.75) / w)),
    y1 = up ? 0.87 : 0.88,
    y0 = up ? Math.min(0.42, box[1] + box[3] / 0.8 + 0.13) : -0.6;
  let best = null;
  tries: for (let fov = up ? 72 : 62; fov <= (up ? 125 : 116); fov += 3)
    for (const lo of up ? [-25, -28] : [-15, -18]) {
      span(s, lo, lo + fov);
      const K = fovAt(fov);
      centre(s, s.best.v, ((x0 + x1) / 2) * K * w);
      let e;
      for (let i = 0; i < 6; i++) {
        e = extent(s, D, K);
        s.az = mod(
          s.az + ((((e[0] + e[1] - (x0 + x1)) / 2) * K * w) / rad / Math.max(0.3, cs(s.alt))) * 0.8,
          360,
        );
      }
      const over =
        Math.max(0, e[1] - e[0] - (x1 - x0)) +
        Math.max(0, e[3] - y1) +
        Math.max(0, y0 - e[2]) * (up ? 1 : 0.3);
      if (!best || over < best.over - 0.01) best = { over, az: s.az, alt: s.alt, fov: s.fov };
      if (over < 0.012) break tries;
    }
  Object.assign(s, { az: best.az, alt: best.alt, fov: best.fov });
  return best.over;
}
// moments of the night at which a figure hangs well, the likeliest first
function moments(s, si) {
  const e = stops[si].dataset,
    far = free(si) ? +e.find || 96 : 0,
    up = tall(),
    list = [];
  for (let m = -far; m <= far; m += STEP) {
    const q = free(si) ? skyAt('@' + (when(e.at)[0] / 1000 + m * 60), s.lat, s.lon) : s,
      M = local(q.lst, q.lat);
    for (const f of F) {
      if (!f.fig || (e.figure && e.figure !== f.id)) continue;
      const v = turned(M, f.mid),
        alt = Math.asin(v[2]) / rad;
      if (alt < 24 || alt > 72 || lowest(f, M) < 0.06) continue;
      const az = Math.atan2(v[0], v[1]) / rad - 27;
      let k =
        hang(f, mul(looking(az + (up ? 27 : 0), 24), M)) * 2.6 -
        (up ? Math.max(0, alt - 60, 52 - alt) / 12 : Math.max(0, alt - 46, 34 - alt) / 14) +
        Math.min(0, 0.75 - dot(v, q.moon.v)) * 4 * q.moon.lit;
      if (s.land === 'hill') for (const a of [160, 160, 336]) k -= smooth(82, 40, apart(az, a)) * 1.6;
      list.push([k, { ...q, fig: f, v }]);
    }
  }
  return list.sort((a, b) => b[0] - a[0]);
}
// the likeliest few are tried in the picture itself: whole, large and well hung wins
function pick(s, si, used) {
  const tries = [],
    seen = new Map(),
    up = tall(),
    hill = s.land === 'hill',
    q = pic.boxes[si] || [-9, 0, 0, 0];
  for (const [k, b] of moments(s, si)) {
    const n = seen.get(b.fig) || 0;
    if (n >= TRIES) continue;
    seen.set(b.fig, n + 1);
    Object.assign(s, { lst: b.lst, fig: b.fig, best: b });
    const over = frame(s, pic.boxes[si] || NOWHERE),
      C = looking(s.az, s.alt),
      hangs = hang(b.fig, mul(C, local(b.lst, b.lat))),
      // the lit pavilion under the pole should not stand behind the words
      p = turned(C, [0, 0.998, 0.06]),
      z = 2 / Math.max(0.1, 1 + p[2]) / fovAt(s.fov),
      behind = Math.abs((p[0] * z) / w - q[0]) < q[2] + 0.08 && Math.abs(p[1] * z - q[1]) < q[3] + 0.08,
      // nor should this be the view of the first stop again
      again =
        hill && !s.beam
          ? 5 * smooth(up ? 68 : 84, up ? 54 : 70, apart(s.az + (up ? 5 : 8), up ? 168 : 162))
          : 0;
    tries.push({
      g:
        hangs * 3 -
        Math.max(0, 0.72 - hangs) * 4 -
        (hill && behind ? 0.9 : 0) -
        again -
        over * (up ? 16 : 9) -
        Math.max(0, s.fov - 82) / 16 -
        (used.includes(b.fig) ? 2.2 : 0) +
        k * 0.12,
      b,
      at: s.az + (s.beam ? 10 : 8),
    });
  }
  return tries;
}
// two stops in one place are chosen together: two different figures, and the lamp's boulder well away from the reading tree
function pair(a, b, used) {
  const A = pick(S[a], a, used),
    B = b < 0 ? [null] : pick(S[b], b, used);
  let most = -99,
    got = [A[0], B[0]];
  for (const x of A)
    for (const y of B) {
      const g = y
        ? x.g +
          y.g -
          (x.b.fig === y.b.fig ? 2.2 : 0) -
          5 * smooth(tall() ? 40 : 58, tall() ? 30 : 42, apart(x.at, y.at))
        : x.g;
      if (g > most) {
        most = g;
        got = [x, y];
      }
    }
  [a, b].forEach((si, i) => {
    if (!got[i]) return;
    S[si].best = got[i].b;
    used.push(got[i].b.fig);
  });
}
// look so far up that direction v is in the picture
function lookAt(s, v) {
  const up = tall();
  for (let more = up ? 18 : 15; more < 70; more += 5) {
    span(s, up ? -25 : -15, Math.asin(v[2]) / rad + more);
    const K = fovAt(s.fov);
    centre(s, v, up ? 0 : 0.46 * K * Math.min(w, 1.7));
    const c = turned(looking(s.az, s.alt), v);
    if (up || (c[1] * 2) / (1 + c[2]) / K < 0.74) break;
  }
}
export function settle() {
  w = canvas.clientWidth / (canvas.clientHeight || 1);
  if (band) return;
  const used = [];
  S.forEach((s, i) => (s.i = i));
  // the evenings that are fixed first, then those that can still make way
  for (const s of [...S].sort((a, b) => free(a.i) - free(b.i))) {
    if (!s.find) {
      [s.az, s.alt, s.fov] = tall() ? s.tall : s.wide;
      continue;
    }
    if (!s.best && stops[s.i].dataset.find === 'sun') s.best = { v: s.sun };
    if (!s.best) {
      const other = S.findIndex((q, i) => i > s.i && q.find && !q.best && q.land === s.land);
      pair(s.i, other, used);
    } else if (s.best.fig) used.push(s.best.fig);
    if (!s.best) continue;
    if (!s.best.fig) {
      lookAt(s, s.best.v);
      continue;
    }
    for (const k of ['ms', 'zone', 'lst', 'all', 'sun', 'moon', 'fig']) s[k] = s.best[k];
    frame(s, pic.boxes[s.i] || NOWHERE);
  }
  const by = (k) => S.find((s) => s.land === k);
  if (!by('hill')) return;
  fronts.hill ??= tall() ? by('hill').az + 11 : by('hill').az;
  for (const k of ['bay', 'canal', 'basin'])
    if (by(k)) fronts[k] = by(k).az - (k === 'canal' && !tall() ? 13 : 0);
  if (by('basin')) {
    const a = by('basin').az * rad;
    city.basin = [Math.sin(a), Math.cos(a), 0.15];
  }
}

// where on the hill the person with the lamp stands, the one who writes, and Botch and Fetch, so that each is in the picture when their stop comes
const TAKEN = [
  [193, 15, 5, 1],
  [174, 15, 5, 1],
  [158, 9, 3, 0.8],
]; // where on the hill something stands already: which way, how wide, how much it matters
const clear = (az, tryAt) => {
  const hit = (o) => TAKEN.reduce((n, [at, a, b, k]) => n + k * smooth(a, b, apart(az + o, at)), 0);
  return tryAt.reduce((a, b) => (hit(b) < hit(a) - 0.15 ? b : a));
};
export function seats() {
  const lamp = S.find((s) => s.beam),
    desk = S.find((s) => s.desk),
    up = tall(),
    from = (az) => mod(az - fronts.hill + 180, 360) - 180;
  return {
    lampFar: up ? 17 : 9.4,
    penTall: up ? 5.3 : 6.8,
    lampAt: from(lamp ? lamp.az + clear(lamp.az, up ? [10, 22, 0, -8] : [9, -9, 14, 4, -13]) : 260),
    penAt: from(desk ? desk.az + (up ? 8 : 5) : 60),
    north: -fronts.hill,
    crewAt: up ? -12 : 32,
    crewFar: up ? 2.4 : 2.9,
    crewUp: up ? 0.06 : 0.2,
    crewSize: up ? 0.95 : 1.05,
  };
}
