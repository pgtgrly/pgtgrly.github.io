/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The herd that is the name. From the air four hundred animals run across the plain in the shape of the letters, and the plain
// slides away under them. Each knows its place, keeps to it as well as an animal does, and goes round whatever is in the way.
// By night they stand there, and what is left of them is their eyes.
import { GLYPH } from './kit/strokes.js';
import { FAR } from './wild/far.js';
import { NUMBERS } from './solid.js';
import { sin, cos, atan2, max, min, hypot, ease, clip, random } from './paintbox.js';

export const FAST = 9; // metres in a second
const RUNS = 20, // pictures of one leap
  STANDS = 8, // ways to stand about
  GAP = 0.3, // between two letters, in heights
  SPACE = 0.55;
const { floor, round } = Math;

const SHAPES = {
  ...GLYPH,
  A: [0.74, [[[0, 0], [0.37, 1], [0.74, 0]], [[0.15, 0.34], [0.59, 0.34]]]],
}; // prettier-ignore
const wideOf = (c) => (SHAPES[c] ?? SHAPES[' '])[0];
const across = (text) =>
  [...text].reduce(
    (n, c, i) => n + (c === ' ' ? SPACE : wideOf(c) + (i && text[i - 1] !== ' ' ? GAP : 0)),
    0,
  );

// Places in the window for one line of text in the rectangle [x, y, w, h], in px. `long` is an animal seen from the side.
// They stand head to tail where a stroke runs across, and closer than that where it runs down
function placesFor(text, [x, y, w, h], long, thick, dice, squash = 0.56, loose = 0.3) {
  const all = across(text),
    k = (w - thick) / all,
    H = h - thick * 0.8,
    out = [];
  let at = x + thick / 2,
    letter = 0;
  for (const [i, c] of [...text].entries()) {
    if (c === ' ') {
      at += SPACE * k;
      continue;
    }
    if (i && text[i - 1] !== ' ') at += GAP * k;
    const mine = [];
    for (const s of SHAPES[c]?.[1] ?? [])
      for (let j = 1; j < s.length; j++) {
        const [a, b] = [s[j - 1], s[j]].map(([p, q]) => [at + p * k, y + thick * 0.4 + (1 - q) * H]),
          far = hypot(b[0] - a[0], b[1] - a[1]),
          t = [(b[0] - a[0]) / far, (b[1] - a[1]) / far],
          step = 1 / hypot(t[0] / long, t[1] / (long * squash)),
          aside = 1 / hypot(t[1] / long, t[0] / (long * squash)),
          rows = max(1, round(thick / aside)),
          n = max(1, round(far / step));
        for (let r = 0; r < rows; r++)
          for (let q = 0; q <= n; q++) {
            const f = min(1, max(0, (q + (r % 2 ? 0.5 : 0)) / n)),
              o = (r - (rows - 1) / 2) * aside;
            const p = [a[0] + t[0] * far * f - t[1] * o, a[1] + t[1] * far * f + t[0] * o];
            if (!mine.some((m) => hypot((m[0] - p[0]) / long, (m[1] - p[1]) / (long * squash)) < 0.62)) mine.push(p); // prettier-ignore
          }
      }
    // nobody stands in line
    for (const p of mine) out.push([p[0] + (dice() - 0.5) * long * loose, p[1] + (dice() - 0.5) * long * loose * 0.7, letter]); // prettier-ignore
    letter++;
    at += wideOf(c) * k;
  }
  return out;
}

export function flock({ st, air, tall, full, next, noise }) {
  const { bones, solids } = st,
    dice = random(77),
    turns = new Float32Array(48),
    kinds = {};
  let free = 0;
  // the rows of bones that everybody shares, worked out once
  for (const [name, k] of Object.entries(FAR)) {
    const kind = (kinds[name] = {
      ...k,
      name,
      run: st.rows + free,
      runs: RUNS,
      mesh: null,
      list: [],
      count: 0,
    });
    kind.stand = kind.run + RUNS;
    free += RUNS + STANDS;
    for (let i = 0; i < RUNS; i++)
      bones.set(kind.run + i, k.bones, k.pose(turns, { t: i / RUNS, go: 1, run: 1 }), {});
    kind.turns = [];
    for (let i = 0; i < STANDS; i++) {
      const aside = (i - 3.5) * 0.24;
      kind.turns.push(aside * 1.1);
      bones.set(kind.stand + i, k.bones, k.pose(turns, { t: 0, go: 0, see: [aside, 0], time: i }), {});
    }
    next.add(k.model, { at: 0 }).then((m) => (kind.mesh = solids.model(m)));
  }
  st.rows += free;

  let all = [],
    lines = [],
    close = 0, // in a wide window they come together round you when they leave the name
    W = 1,
    slide = 0,
    time = 0,
    span = 40, // m from the first letter to the last
    came = 9; // s since they came into the picture
  const pokes = []; // where a finger was

  return {
    kinds,
    get slide() {
      return slide;
    },
    get lines() {
      return lines;
    },
    get W() {
      return W;
    },
    // where everybody runs: letters that read well from `eye`, whatever the ground does to them
    fit(eye, rows, { width, night = false, wide = false, calm = false } = {}) {
      close = wide && !night ? 1 : 0;
      W = width;
      const ground = (x, y, up = 0) => {
        const d = eye.ray(x, y),
          k = (up - eye.at[1]) / d[1];
        return [eye.at[0] + d[0] * k, eye.at[2] + d[2] * k, k];
      };
      // by night they stand where they like, but so that their eyes are where the letters are
      const sleep = (a) => {
        const k = kinds[a.name],
          i = floor(a.seed * STANDS),
          [b, l, r] = k.eyes,
          p = [bones.point(k.stand + i, b, l), bones.point(k.stand + i, b, r)],
          m = [0, 1, 2].map((d) => ((p[0][d] + p[1][d]) / 2) * a.size),
          [x, z] = ground(a.px, a.py, m[1]);
        // the head is turned aside already, the body by as much the other way
        a.yaw = atan2(eye.at[0] - x, eye.at[2] - z) - k.turns[i] + (a.t - 0.5) * 0.5;
        const c = cos(a.yaw),
          s = sin(a.yaw),
          near = 0.4 * a.size;
        a.x = x - (m[0] * c + m[2] * s);
        a.z = z - (m[2] * c - m[0] * s);
        const to = [eye.at[0] - x, eye.at[1] - m[1], eye.at[2] - z],
          n = hypot(...to);
        Object.assign(a, { ex: x + (to[0] / n) * near, ey: m[1] + (to[1] / n) * near, ez: z + (to[2] / n) * near }); // prettier-ignore
      };
      const old = night ? [] : all;
      all = [];
      // where the light has to go to read them
      lines = rows.map(({ box: [x, y, w, h] }) => [ground(x + w * 0.02, y + h * 0.55), ground(x + w * 0.98, y + h * 0.55)]); // prettier-ignore
      let line = -1;
      for (const { text, box, long, thick } of rows) {
        line++;
        for (const [x, y, letter] of placesFor(
          text,
          box,
          long,
          thick,
          dice,
          night ? 0.6 : 0.56,
          night ? 0.22 : 0.2,
        )) {
          const [gx, gz] = ground(x, y, 0.7),
            [qx] = ground(x + 10, y, 0.7),
            size = ((long * (qx - gx)) / 10 / 2.25) * (0.94 + 0.14 * dice()),
            r = dice(),
            name = r < 0.76 ? 'gnu' : r < 0.93 ? 'zebra' : 'impala';
          const was = old[all.length];
          all.push({
            name,
            letter,
            gx: gx - 0.15 * size,
            gz,
            size: name === 'impala' ? size * 1.15 : size,
            x: calm ? gx - 0.15 * size : (was?.x ?? gx + (dice() - 0.6) * 10),
            z: calm ? gz : (was?.z ?? gz + (dice() - 0.5) * 6),
            vx: 0,
            vz: 0,
            up: 0,
            hop: 9,
            px: x,
            py: y,
            wide: night ? ((long * (qx - gx)) / 10) * (0.7 + 0.42 * dice()) : 0,
            seed: dice(),
            t: dice(),
            tone: 0.8 + 0.5 * dice(),
          });
          all.at(-1).line = line;
          if (night) sleep(all.at(-1));
        }
      }
      const far = all.map((a) => a.gx);
      span = max(...far) - min(...far);
      for (const k of Object.values(kinds)) {
        k.list = all.filter((a) => a.name === k.name);
        k.data = new Float32Array(max(1, k.list.length) * NUMBERS);
      }
    },
    // a finger on the plain: they part there, in a cloud of dust
    poke([x, , z], far = 32) {
      const wide = max(8, far * 0.25); // as large in the window, near or far
      pokes.push({ x, z, wide, t: 0 });
      if (pokes.length > 4) pokes.shift();
      for (let i = 0; i < (full ? 26 : 14); i++) {
        const [a, k] = [dice() * 6.3, dice()];
        air.bit({ x: x + sin(a) * 2, y: 0.3, z: z + cos(a) * 2, slip: -FAST * 0.6, vx: sin(a) * 0.9 * wide * k, vy: 0.8 + dice(), vz: cos(a) * 0.9 * wide * k, size: 0.14 * wide, grow: 2.4, alpha: 0.3, life: 1.4 + dice(), ink: [1, 0.72, 0.42] }); // prettier-ignore
      }
      noise('herd');
    },
    // by night they run from a finger, turn round out there, and come back to have another look
    scare([x, , z], away = 45) {
      for (const a of all) {
        const dx = a.x - x,
          dz = a.z - z,
          d = hypot(dx, dz) + 0.01,
          wide = (0.2 + 0.05 * a.seed) * max(38, away);
        if (d > wide || a.away) continue;
        const far = (wide - d) * (0.9 + a.seed * 0.5) + 1.5,
          q = 0.7 * (a.seed - 0.5);
        a.away = { t: -d * 0.03, x: (dx / d + (q * dz) / d) * far, z: (dz / d - (q * dx) / d) * far, last: 2.3 + a.seed * 1.3, from: [a.x, a.z, a.yaw, a.t] }; // prettier-ignore
      }
      noise('herd');
    },
    // `loose` lets the letters go. `late`: nobody has seen them yet, and they are still on their way, far out on the left
    step(dt, { loose = 0, still = false, late = false } = {}) {
      time += dt;
      came = late ? 0 : came + dt;
      if (!still && !late) slide += FAST * dt; // until then the trees stand where the loader has them
      for (const p of pokes) {
        p.t += dt;
        // the ground takes it along
        if (p.t > 0.35) p.x -= FAST * min(1, (p.t - 0.35) * 1.4) * dt;
      }
      while (pokes.length && pokes[0].t > 3.2) pokes.shift();
      if (still) {
        for (const a of all) {
          const w = a.away;
          if (!w) continue;
          w.t += dt;
          const k = clip(w.t / w.last),
            // out fast, a moment of thought, back at a trot
            way = ease(k / 0.34) * (1 - ease((k - 0.5) / 0.5)),
            [x, z, yaw, was] = w.from,
            nx = x + w.x * way,
            nz = z + w.z * way,
            v = hypot(nx - a.x, nz - a.z);
          w.v = v / max(dt, 0.004);
          if (w.v > 0.4) a.yaw = atan2(nx - a.x, nz - a.z);
          a.t += v / (3.7 * a.size);
          a.x = nx;
          a.z = nz;
          if (k < 1) continue;
          Object.assign(a, { x, z, yaw, t: was, away: null });
        }
        return;
      }

      // whoever is late runs harder
      const hurry = came < 2.4 ? 2.4 : 1,
        stiff = 7 * hurry * (1 - 0.75 * loose),
        damp = 4.2 * Math.sqrt(hurry);
      for (const a of all) {
        const q = a.seed * 40;
        let gx = a.gx + (0.34 * sin(time * 0.7 + q) + 0.2 * sin(time * 1.7 + q * 2)) * a.size,
          gz = a.gz + 0.14 * sin(time * 0.9 + q * 3) * a.size;
        if (loose > 0) {
          const k = close * loose;
          gx *= 1 - 0.62 * k;
          gz += (-68 - gz) * 0.62 * k;
          gx += loose * 9 * sin(time * 0.33 + q);
          gz += loose * 7 * sin(q * 7 + time * 0.2);
        }
        // the first ones are the end of the name. The last ones have the shortest way, and still come last
        const wait = 1 - ease((came - 0.2 * a.seed) / 0.3);
        if (wait > 0) {
          gx -= span * (0.25 + 0.6 * a.seed) * wait;
          gz += 9 * sin(q * 5) * wait;
        }
        let fx = (gx - a.x) * stiff - a.vx * damp,
          fz = (gz - a.z) * stiff - a.vz * damp;
        const flee = (x, z, wide, hard, hop) => {
          const dx = a.x - x,
            dz = (a.z - z) * 1.15,
            d2 = dx * dx + dz * dz;
          if (d2 > wide * wide) return;
          const d = Math.sqrt(d2) + 0.01,
            k = (1 - d / wide) * hard;
          // rather to the side than back
          fx += (dx / d) * k * 0.7;
          fz += (dz / d) * k * 1.3 + (dz > 0 ? 0.3 : -0.3) * k;
          if (hop && a.hop > 1.2 && a.seed < 0.5) a.hop = 0;
        };
        for (const p of pokes) flee(p.x, p.z, p.wide * ease(p.t / 0.18), 21 * p.wide * (1 - ease((p.t - 1.2) / 2)), p.t < 0.3); // prettier-ignore
        const most = came < 2.4 ? 420 : 95; // nobody strolls into this picture
        fx = max(-most, min(most, fx));
        fz = max(-most, min(most, fz));
        a.vx += fx * dt;
        a.vz += fz * dt;
        a.x += a.vx * dt;
        a.z += a.vz * dt;
        a.hop += dt;
        const go = still ? 0 : min(2 * FAST, FAST + a.vx); // legs can't be faster than that
        a.t += (go * dt) / (3.7 * a.size);
      }
    },
    // `fine`: the large models, for whoever is near `eye`
    draw({ still = false, eye = null, way = null, fine = null } = {}) {
      for (const k of Object.values(kinds)) {
        if (!k.mesh || !k.list.length) continue;
        let i = 0,
          rest = 0;
        const good = eye && fine?.[k.name]?.mesh;
        if (good) {
          // those that are near and in the picture stand at the front of the list, the nearest first
          const [x, y, z] = eye;
          for (const a of k.list) {
            const [dx, dz] = [a.x - x, a.z - z],
              off = hypot(dx, y, dz);
            a.off = off + (dx * way[0] + dz * way[2] > 0.72 * off - 1.4 ? 0 : 99);
          }
          k.list.sort((a, b) => a.off - b.off);
          let q = 0;
          while (q < (full ? 26 : k.name === 'gnu' ? 11 : 6) && k.list[q]?.off < (full ? 30 : 16)) q++;
          rest = q;
        }
        for (const a of k.list) {
          const p = a.t - floor(a.t),
            h = a.hop / 0.6;
          const runs = !still || (a.away && a.away.v > 0.4);
          k.data[i] = !runs ? k.stand + floor(a.seed * STANDS) : k.run + floor((h < 1 ? 0.62 : p) * RUNS);
          k.data[i + 1] = a.seed;
          k.data[i + 2] = 0;
          k.data[i + 3] = a.size - 1;
          k.data[i + 4] = k.data[i + 5] = k.data[i + 6] = a.tone;
          k.data[i + 7] = 1;
          k.data[i + 8] = a.x;
          k.data[i + 9] = h < 1 && !still ? 4.6 * h * (1 - h) * a.size : 0;
          k.data[i + 10] = a.z;
          k.data[i + 11] = still ? a.yaw : atan2(FAST + a.vx, a.vz);
          i += NUMBERS;
        }
        // the shadows are those of the simple ones, and nobody sees them from far away
        const { length } = k.list,
          dark = good ? k.list.filter((a) => a.off < 34).length : length;
        if (rest) solids.crowd(good, k.data, rest, { shades: false });
        if (rest) solids.crowd(k.mesh, k.data, rest, { seen: false });
        if (dark > rest) solids.crowd(k.mesh, k.data.subarray(rest * NUMBERS), dark - rest);
        const from = max(rest, dark);
        solids.crowd(k.mesh, k.data.subarray(from * NUMBERS), length - from, { shades: false });
      }
    },
    // dust, from behind whoever runs
    dust(dt) {
      if (!all.length) return;
      for (let n = dt * (full ? 60 : 26); n > dice(); n--) {
        const a = all[floor(dice() * all.length)];
        air.bit({ x: a.x - 1.2 * a.size, y: 0.25, z: a.z + 0.2, slip: -FAST * 0.8, vx: 0, vy: 0.5 + dice() * 0.5, vz: 0, size: 0.6 * a.size, grow: 1.1, alpha: 0.2, life: 1.5 + dice(), ink: [0.95, 0.62, 0.34] }); // prettier-ignore
      }
    },
    // by night: where everybody's eyes are, once they stand still
    eyes() {
      return all;
    },
  };
}
