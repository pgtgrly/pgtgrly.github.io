/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What becomes of a koi that gets up the last fall. It leaps at whoever looks down, past the glass, and its body goes on and on.
// Then night has come, and out of the dark a dragon lies down along the letters of the name, all of them with one body.
//
// Lengths along a body are counted in its own thickness there (`b`), so scales keep their shape wherever it gets thicker.
//
//   const d = yield* dragon(shop, fish, full);
//   d.size(lines, z, high)         the strokes on the river, how high the letters are
//   d.step(dt, u, speed);  d.set(u)
//   d.put(s, eye, mid, t)          each picture, before the sun looks
//   d.koi                          0 the koi is where it always is, above 0 it is on its way up: how far, 0 to 1
//   d.shown                        'none', 'pass' or 'lies'
import { gather, ball, tube, pill, lathe, bent, at, on, scaled, spin, unit, cross, LACQUER, METAL, LAMP, CLOTH, Z } from './solids.js'; // prettier-ignore
import { DRAGON, JOINTS } from './fish.js';
import { long as lengthOf } from './letters.js';
import { sin, cos, PI, hypot, max, min, mix, clip, ease } from './paintbox.js';

export const FROM = 3.5; // here it leaps
const LEAP = 0.95, // seconds until it is at the glass
  PASS = 2.3, // and so long there is nothing but scales
  WHIP = 0.8, // the end of the tail
  LAY = 2.7, // and the name
  ON = 3.8, // before the page is here the scales go on
  BODY = 1 / 0.098; // how long the koi is, in its own thickness
const TIMES = [LEAP, LEAP + PASS, LEAP + PASS + WHIP, LEAP + PASS + WHIP + LAY];

// a smooth line through points, sampled finely: [x, y, z, r]
function through(points, each) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [
      points[max(0, i - 1)],
      points[i],
      points[i + 1],
      points[min(points.length - 1, i + 2)],
    ];
    for (let k = 0; k < each; k++) {
      const t = k / each;
      out.push(b.map((_, j) => 0.5 * (2 * b[j] + t * (c[j] - a[j] + t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j] + t * (3 * b[j] - a[j] - 3 * c[j] + d[j])))))); // prettier-ignore
    }
  }
  out.push(points.at(-1));
  return out;
}
// how far along each point is, in the thickness there
function measured(p) {
  const b = [0];
  for (let i = 1; i < p.length; i++)
    b.push(b[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]) / ((p[i][3] + p[i - 1][3]) / 2)); // prettier-ignore
  return { p, b, all: b.at(-1) };
}
function spot(line, b, from = 0) {
  let i = from;
  while (i < line.b.length - 2 && line.b[i + 1] < b) i++;
  while (i > 0 && line.b[i] > b) i--;
  const t = clip((b - line.b[i]) / (line.b[i + 1] - line.b[i] || 1));
  spot.i = i;
  return line.p[i].map((v, j) => mix(v, line.p[i + 1][j], t));
}

export function* dragon(shop, fish, full) {
  /* ---- its head, one unit from the neck to between the eyes. It looks to -z ---- */
  const gold = { dye: [0.98, 0.72, 0.28], kind: METAL, gloss: 0.8 },
    skin = { dye: [0.97, 0.9, 0.8], kind: LACQUER, gloss: 0.85 },
    deep = { dye: [0.9, 0.5, 0.18], kind: LACQUER, gloss: 0.8 },
    red = { dye: [0.92, 0.13, 0.06], kind: CLOTH, gloss: 0.4 };
  const make = function* (build) {
    const g = gather();
    build(g);
    yield;
    return yield* shop.build(g);
  };
  const flame = (long, r, side, up, back) =>
    tube(Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return [side * t * long + 0.14 * sin(t * 5) * t, up * t * long + 0.1 * sin(t * 6), back * t * long];
    }), (t) => r * (1 - t) ** 0.8 * (0.75 + 0.5 * sin(PI * min(1, t * 1.6))), 7, { flat: 0.55 }); // prettier-ignore
  const skull = yield* make((g) => {
    const n = full ? 26 : 16;
    // brow and cheeks, then a long nose with a step in it
    g.put(
      bent(ball(1, n, n * 0.6), (x, y, z) => [
        x * (0.98 + 0.12 * z),
        y * 0.72 + 0.12 * (1 - z * z),
        z * 1.12,
      ]),
      at(0, 0.05, 0.1),
      skin,
    );
    g.put(bent(ball(1, n, n * 0.6), (x, y, z) => [x * (0.62 - 0.1 * z + 0.12 * z * z), y * 0.42 + 0.16 * z * z, z * 1.25]), at(0, 0.06, -1.35), skin); // prettier-ignore
    g.put(ball(0.42, 14, 10), on(at(0, 0.34, -2.3), scaled(1.35, 0.72, 0.8)), deep);
    for (const s of [-1, 1]) {
      g.put(ball(0.17, 10, 8), at(s * 0.4, 0.42, -2.5), gold);
      // brows like waves, horns like a stag's
      g.put(flame(0.95, 0.26, s * 0.9, 0.42, 0.6), at(s * 0.36, 0.55, -0.62), gold);
      const horn = Array.from({ length: 12 }, (_, i) => [s * (0.42 + 0.75 * (i / 11) + 0.16 * sin(i * 0.8)), 0.62 + 1.5 * (i / 11) ** 0.85, 0.45 + 1.55 * (i / 11)]); // prettier-ignore
      g.put(
        tube(horn, (t) => 0.19 * (1 - t * 0.78), 9),
        at(0, 0, 0),
        gold,
      );
      g.put(tube([horn[5], [horn[5][0] + s * 0.45, horn[5][1] + 0.42, horn[5][2] - 0.18], [horn[5][0] + s * 0.62, horn[5][1] + 0.85, horn[5][2] - 0.1]], (t) => 0.12 * (1 - t * 0.7), 8), at(0, 0, 0), gold); // prettier-ignore
      // ears, cheeks and a beard of fire
      g.put(flame(1.25, 0.3, s * 1.0, 0.1, 0.75), at(s * 0.86, 0.12, 0.35), red);
      g.put(flame(1.4, 0.32, s * 0.72, -0.12, 1.1), at(s * 0.72, -0.24, 0.5), red);
      g.put(flame(1.5, 0.34, s * 0.35, 0.36, 1.25), at(s * 0.34, 0.6, 0.62), red);
      g.put(flame(0.9, 0.2, s * 0.3, -0.4, 0.45), at(s * 0.35, -0.5, -1.0), red);
      // teeth that show even when it is in a good mood
      g.put(lathe([[0, 0], [0.09, 0.02], [0, 0.36]].reverse(), 7), on(at(s * 0.48, -0.42, -2.1), spin(PI, 0, 0)), { dye: [1, 0.98, 0.92], gloss: 0.8, kind: LACQUER }); // prettier-ignore
    }
    g.put(flame(1.7, 0.36, 0, 0.5, 1.3), at(0, 0.7, 0.55), red);
    // it keeps the spot that it had when it was small
    g.put(bent(ball(1, 18, 10), (x, y, z) => [x * 0.5, y * 0.16 + 0.86 - 0.32 * z * z * 0.5, z * 0.52 - 0.22]), at(0, 0, 0), { dye: [0.93, 0.08, 0.04], kind: LACQUER, gloss: 0.9 }); // prettier-ignore
  });
  const jaw = yield* make((g) => {
    g.put(
      bent(ball(1, 16, 10), (x, y, z) => [x * (0.55 - 0.08 * z), y * 0.2 - 0.05, z * 1.35]),
      at(0, -0.1, -1.1),
      deep,
    );
    g.put(ball(0.3, 12, 8), on(at(0, 0.02, -1.2), scaled(1, 0.4, 2.4)), {
      dye: [0.9, 0.25, 0.22],
      kind: CLOTH,
    });
    g.put(flame(1.1, 0.24, 0, -0.5, 0.6), at(0, -0.24, -1.9), red);
  });
  const eye = yield* make((g) => {
      g.put(ball(0.25, 14, 10), at(0, 0, 0), { dye: [1, 0.86, 0.42], kind: LAMP });
      g.put(ball(0.13, 10, 8), on(at(0, 0.16, -0.08), scaled(0.6, 1, 1.4)), { dye: [0.05, 0.03, 0.03], kind: LACQUER, gloss: 1 }); // prettier-ignore
    }),
    whisker = yield* make((g) => {
      const p = Array.from({ length: 22 }, (_, i) => {
        const t = i / 21;
        return [0.55 * sin(t * 2.3) + 1.25 * t, 0.2 * sin(t * 6), 3.6 * t ** 1.35 - 0.5 * t];
      });
      g.put(
        tube(p, (t) => 0.075 * (1 - t * 0.85), 6),
        at(0, 0, 0),
        gold,
      );
    }),
    claw = yield* make((g) => {
      g.put(pill(0.34, 0.95, 12, 0.24), on(at(0, 0, 0), spin(0, 0, -PI / 2)), deep);
      for (const a of [-0.75, -0.25, 0.25, 0.75]) {
        const p = Array.from({ length: 8 }, (_, i) => [0.95 + 0.85 * (i / 7) * cos(a), 0.1 + 0.26 * sin((i / 7) * PI) - 0.1 * (i / 7), 0.85 * (i / 7) * sin(a)]); // prettier-ignore
        g.put(
          tube(p, (t) => 0.17 * (1 - t * 0.88), 8),
          at(0, 0, 0),
          gold,
        );
      }
      g.put(flame(0.8, 0.2, -0.3, 0.1, 0.8), at(0.1, 0.1, 0.1), red);
    });

  const joints = new Float32Array(JOINTS * 8);
  let name = null, // the way along the letters
    thick = 0.16,
    here = 0; // which z the letters are at
  const d = {
    time: 0,
    b: 0, // how far the scales have gone by
    koi: 0,
    shown: 'none',
    many: 0,
    whole: 0,
    head: null,
    bite: null, // something to eat fell there: { x, z, t }
    size(lines, z, high, up) {
      here = z;
      thick = high * 0.083;
      const y = thick * 0.25;
      const points = [];
      lines.forEach((line, i) => {
        const steps = max(5, Math.round(lengthOf(line) / (thick * 1.6)));
        let k = 1,
          done = 0;
        const all = lengthOf(line);
        for (let n = 0; n <= steps; n++) {
          const want = (n / steps) * all;
          while (
            k < line.length - 1 &&
            done + hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]) < want
          ) {
            done += hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
            k++;
          }
          const [a, b] = [line[k - 1], line[k]],
            t = clip((want - done) / (hypot(b[0] - a[0], b[1] - a[1]) || 1));
          points.push([mix(a[0], b[0], t), y, mix(a[1], b[1], t) - z, thick]);
        }
        const next = lines[i + 1];
        if (!next) return;
        // under the water to where the next stroke begins
        const [a, b] = [line.at(-1), next[0]],
          far = hypot(b[0] - a[0], b[1] - a[1]),
          n = max(2, Math.round(far / (thick * 3)));
        for (let q = 1; q <= n; q++) {
          const t = q / (n + 1);
          points.push([
            mix(a[0], b[0], t),
            -thick * 6.2 * sin(PI * t) ** 0.55,
            mix(a[1], b[1], t) - z,
            thick,
          ]);
        }
      });
      const end = points.at(-1),
        first = points[0];
      // it comes down out of the dark, and after the last stroke it lifts its head and looks at you
      const come = [[first[0] + 5.5, 13.5, first[2] + 3.5, thick * 2.3], [first[0] + 4.6, 10, first[2] - 1.5, thick * 2], [first[0] + 1.6, 6, first[2] - 1, thick * 1.6], [first[0] - 0.7, 2.6, first[2] + 1.6, thick * 1.2], [first[0] - 0.35, 0.5, first[2] + 1.1, thick]]; // prettier-ignore
      // `up`: how high the eye is. What rises moves away from the middle of the picture, and the head is to stay inside its letter
      const over = (x, y, down) => [
        (end[0] + x * high) * (1 - (thick * y) / up),
        thick * y,
        end[2] + down * high,
        thick,
      ];
      const look = [over(-0.2, 1.6, 0.02), over(-0.22, 4.5, 0.12), over(-0.08, 7, 0.3)];
      name = measured(through([...come, ...points, ...look], 5));
      name.come = measured(through([...come, first], 5)).all;
    },
    set(u) {
      d.time = u < FROM ? 0 : u < 3.55 ? ((u - FROM) / 0.05) * TIMES[0] : u < ON ? mix(TIMES[0], TIMES[1], (u - 3.55) / (ON - 3.55)) : u < 3.84 ? mix(TIMES[1], TIMES[2], (u - ON) / 0.04) : u < 3.97 ? mix(TIMES[2], TIMES[3], (u - 3.84) / 0.13) : TIMES[3]; // prettier-ignore
      d.b = 20 + max(0, d.time - TIMES[0]) * 4;
    },
    // something fell into the water: it stretches its neck as far as that goes
    comes(x, z) {
      const [X, Z] = [d.head[3], d.head[11]],
        far = min(1, 3.2 / (hypot(x - X, z - Z) || 1));
      d.bite ??= { x: mix(X, x, far), z: mix(Z, z, far), t: 0 };
    },
    eat(dt) {
      if (d.bite && (d.bite.t += dt) > 1.5) d.bite = null;
    },
    step(dt, u, speed) {
      if (u < FROM) d.time = min(d.time, TIMES[3]) - dt * (d.time > TIMES[2] ? 9 : 4);
      else {
        const quick = 1 + min(0.6, speed * 0.3);
        d.time += dt * quick;
        // there is more of it as long as the page is not there yet
        if (u < ON) d.time = min(d.time, TIMES[1]);
      }
      d.time = min(TIMES[3], max(0, d.time));
      const at = d.time;
      d.b +=
        dt *
        (at < TIMES[0]
          ? 26
          : at < TIMES[1]
            ? mix(9, 3.6, ease((at - TIMES[0]) / 0.5)) + 6 * ease((at - TIMES[1] + 0.5) / 0.5)
            : 30);
      if (at <= 0) d.b = 0;
    },
    get lies() {
      return clip((d.time - TIMES[2]) / LAY);
    },
    // a place on its back: x, y, z, how thick
    back: (i) => joints.subarray(i * 4, i * 4 + 4),
    // how much of the window is scales just now
    get over() {
      return clip((d.time - 0.6) / 0.3) * clip((TIMES[2] - d.time) / 0.5);
    },
    get passing() {
      return d.time > 0 && d.time < TIMES[2];
    },
    get arrived() {
      return d.time >= TIMES[3];
    },
    // the way past the glass, for this window. from: where the koi is, and how long. It begins at its tail
    track({ W, H }, eye, from) {
      const lens = eye.each * W * 0.5,
        side = lens * 1.9, // so thick that it fills the window when it is close
        p = (x, y, far, r) => [...eye.point(x * W, y * H, far), r];
      const r = clip(0.42 + side * 0.42),
        [x, y, z, long] = from,
        lie = (t) => [x, y, z + t * long, long * 0.098];
      return measured(
        through(
          [lie(-0.58), lie(-0.2), lie(0.42), p(0.47, 0.5, 12, 0.21), p(0.34, 0.6, 7.5, 0.27), p(0.26, 0.74, 3.9, r * 0.66), p(0.4, 0.66, 1.9, r), p(0.62, 0.44, 1.25, r), p(1.0, 0.0, 1.0, r), p(1.8, -1.2, 0.9, r)], // prettier-ignore
          10,
        ),
      );
    },
    put(s, eye, mid, t, from) {
      const time = d.time;
      d.shown = 'none';
      d.koi = 0;
      if (!name) return;
      if (time > 0 && time < TIMES[2]) {
        const line = d.track(s, eye, from);
        // where on this way the nose is, and where the end
        const nose = time < TIMES[0] ? mix(BODY, line.all * 0.985, (time / TIMES[0]) ** 1.5) : 1e9,
          end = time > TIMES[1] ? line.all * ((time - TIMES[1]) / WHIP) ** 1.4 : 0;
        // it is the koi until it is past the glass: a body without a face must never be seen
        if (time < TIMES[0]) {
          d.koi = time / TIMES[0];
          d.way = { line, nose };
          return;
        }
        d.shown = 'pass';
        d.whole = time > TIMES[1] ? d.b + (min(nose, line.all) - end) : 1e4;
        const n = (d.many = 200),
          first = min(nose, line.all);
        for (let i = 0; i < n; i++) {
          const b = first - ((first - end) * i) / (n - 1);
          joint(i, n, spot(line, b, spot.i ?? 0), eye.at, (nose > line.all ? d.b : 0) + first - b);
        }
        send(n);
        d.look = { n, t, koi: nose < 1e8 ? 1 : 0, gold: clip((time - TIMES[0] * 0.8) / 1.2), ember: 0.12 + 0.35 * clip((time - TIMES[0]) / 1.5), whole: d.whole, fin: [s.W > s.H ? 28 : 18, 0, 1, 1] }; // prettier-ignore
        return;
      }
      if (time < TIMES[2]) return;
      // along the letters
      const p = d.lies,
        body = name.all - name.come + 1.2,
        nose = max(0.01, name.all * (p < 1 ? ease(p * 0.5 + 0.5 * p * p) * 0.35 + 0.65 * p : 1)),
        n = (d.many = full ? JOINTS : 420),
        end = max(0, nose - body);
      d.shown = 'lies';
      spot.i = 0;
      let last = 0;
      for (let i = 0; i < n; i++) {
        const b = nose - ((nose - end) * i) / (n - 1),
          q = spot(name, b, last);
        last = spot.i;
        // it breathes
        const calm = clip((b - name.come) / 10);
        q[1] += calm * thick * 0.22 * sin(b * 0.16 - t * 1.4) * (q[1] > -0.02 ? 1 : 0);
        q[2] += here;
        // it leans over to what fell into the water
        if (d.bite && i < 26) {
          const w = sin(PI * clip(d.bite.t / 1.5)) ** 0.8 * ease(1 - i / 26);
          [q[0], q[1], q[2]] = [mix(q[0], d.bite.x, w), mix(q[1], thick * 2.2, w), mix(q[2], d.bite.z, w)];
        }
        if (i === 0) d.head = head(q, spot(name, max(0, nose - 1.2), last), t, p);
        joint(i, n, q, [q[0], q[1] + 9, q[2] + 3.4], nose - b);
      }
      send(n);
      d.look = { n, t, koi: 0, gold: 1, ember: 0.36 + 0.06 * sin(t * 1.3), whole: body, fin: [8, 0, 1, 1] };
      face(t, p);
    },
    // the koi itself, on the first part of that way
    lay(koi) {
      const { line, nose } = d.way,
        { joints: j, N } = koi;
      let last = 0;
      for (let i = 0; i < N; i++) {
        const q = spot(line, max(0, nose - (i / (N - 1)) * BODY), last);
        last = spot.i;
        const wave = 0.5 * sin(koi.beat - (i / (N - 1)) * 5) * (i / N) * q[3];
        j.set([q[0] + wave, q[1], q[2], q[3] / 0.098], i * 4);
        const up = unit([d.eye[0] - q[0], d.eye[1] - q[1], d.eye[2] - q[2]]);
        j.set([...up, i / (N - 1)], N * 4 + i * 4);
      }
    },
    draw(values, sun = 0) {
      if (d.shown !== 'none') fish.draw(values, DRAGON, { ...d.look, sun });
    },
  };
  function joint(i, n, [x, y, z, r], to, b) {
    const o = i * 4,
      u = n * 4 + o,
      a = [to[0] - x, to[1] - y, to[2] - z],
      l = hypot(...a) || 1;
    joints[o] = x;
    joints[o + 1] = y;
    joints[o + 2] = z;
    joints[o + 3] = r;
    joints[u] = a[0] / l;
    joints[u + 1] = a[1] / l;
    joints[u + 2] = a[2] / l;
    joints[u + 3] = b;
  }
  const send = (n) => fish.spine(DRAGON, joints, n);
  // where the head sits and looks: `back` is a point of the neck
  function head(q, back, t, p) {
    back[2] += here;
    const front = unit([q[0] - back[0], q[1] - back[1], q[2] - back[2]]);
    // at the end it turns to whoever is there
    const calm = ease((p - 0.93) / 0.07),
      to = unit([0.12 * sin(t * 0.5), 0.35 + 0.05 * sin(t * 0.9), 1]);
    const way = unit(front.map((v, i) => mix(v, to[i], calm))),
      z = way.map((v) => -v),
      x = unit(cross([0, 1, 0.001], z)),
      y = cross(z, x),
      k = q[3] * 1.6;
    return [
      x[0] * k,
      y[0] * k,
      z[0] * k,
      q[0],
      x[1] * k,
      y[1] * k,
      z[1] * k,
      q[1],
      x[2] * k,
      y[2] * k,
      z[2] * k,
      q[2],
    ];
  }
  function face(t, p) {
    const m = d.head;
    if (!m) return;
    const look = { glow: 0.12 };
    shop.put(skull, m, look);
    shop.put(jaw, on(m, at(0, -0.28, -0.2), spin(-0.22 - 0.08 * sin(t * 1.4), 0, 0)), look);
    for (const s of [-1, 1]) {
      shop.put(eye, on(m, at(s * 0.56, 0.46, -0.62), spin(-0.5, 0, -s * 0.55)), { glow: 0.5, dim: false });
      shop.put(whisker, on(m, at(s * 0.45, 0.2, -2.45), spin(0.15 * sin(t * 0.9 + s), s * (0.2 + 0.14 * sin(t * 0.7 + s)), 0), scaled(s, 1, 1)), look); // prettier-ignore
    }
    // and its feet, two pairs, where there is room beside a letter
    const n = d.many;
    for (const part of [0.045, 0.1]) {
      const i = Math.floor(part * n),
        a = joints.subarray(i * 4, i * 4 + 4),
        b = joints.subarray(i * 4 + 4, i * 4 + 7),
        w = unit([b[0] - a[0], 0, b[2] - a[2]]);
      if (a[1] < -0.05) continue;
      const k = a[3] * 1.15;
      for (const s of [-1, 1]) {
        const x = [-w[2] * s, 0, w[0] * s];
        shop.put(claw, [x[0] * k, 0, w[0] * k, a[0] + x[0] * k * 0.8, 0, k, 0, a[1], x[2] * k, 0, w[2] * k, a[2] + x[2] * k * 0.8], look); // prettier-ignore
      }
    }
    void p;
  }
  return d;
}
void Z;
