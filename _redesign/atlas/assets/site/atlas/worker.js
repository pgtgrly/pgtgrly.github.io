/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { sheet, Block, spell, fbm, noise, clamp, mix, smooth, rng } from './land.js';
let P, c, G;
const send = (m, t = []) => postMessage(m, t),
  give = (id, b, last) => {
    const o = b.out(last);
    send({ id, ...o, last: last !== false, age: b.age }, [o.data.buffer, ...o.rivers.map((r) => r.buffer)]);
  },
  rest = (ms) => new Promise((r) => setTimeout(r, ms));
const box = (r, k) => {
  const x0 = clamp(Math.floor(r[0] / c), 0, G.w),
    y0 = clamp(Math.floor(r[1] / c), 0, G.d),
    x1 = clamp(Math.ceil(r[2] / c), 0, G.w),
    y1 = clamp(Math.ceil(r[3] / c), 0, G.d);
  return [x0, y0, ((x1 - x0) >> k) << k, ((y1 - y0) >> k) << k];
};
// how much land there should be at a place: the coast wanders
const coast = (x, y, s = 1) => fbm(x * 0.0052 * s, y * 0.0052 * s, 4.2, 5);
const place = (px, py, a, b) => {
  const q = Math.hypot((px - a[0]) / a[2], (py - a[1]) / a[3]);
  return smooth(1.12, 0.72, q + b * 0.35);
};
function name() {
  // the first view: ten massifs on a low country, with a bay for the words
  const z = P.name,
    [x0, y0, w, d] = box(z.box, 1),
    up = z.lines.map((l) => spell(l.t, l.x, l.y, l.h, l.half, { sx: l.sx, gap: l.gap })),
    big = P.small ? 1.35 : 1;
  const b = new Block(
    x0,
    y0,
    w,
    d,
    (X, Y) => {
      const x = (X + x0 + 0.5) * c,
        y = (Y + y0 + 0.5) * c,
        n = coast(x, y);
      let l = 0;
      for (const s of up) l = Math.max(l, s.f(x, y));
      let land = 1;
      for (const s of z.sea) land = Math.min(land, 1 - place(x, y, s, n));
      const hills = z.hills.reduce((a, q) => Math.max(a, place(x, y, q, n)), 0);
      land = Math.max(land, smooth(0, 0.3, l));
      return (
        land * (0.17 + 0.11 * n) +
        Math.pow(l, 0.55) * (1 + 0.32 * noise(x * 0.012, y * 0.012, 9)) * big +
        hills * (0.34 + 0.5 * Math.max(0, n)) * land -
        (1 - land) * 0.02
      );
    },
    { K: 0.27 },
  );
  b.need = P.small ? 46 : 58;
  for (let i = 0; i < w * d; i++) {
    const x = ((i % w) + x0 + 0.5) * c,
      y = (Math.floor(i / w) + y0 + 0.5) * c;
    let l = 0;
    for (const s of up) l = Math.max(l, s.f(x, y));
    b.keep[i] = 1 - 0.36 * Math.sqrt(l);
  }
  return b;
}
function country() {
  // lakes, towns, hamlets and the railway
  const z = P.land,
    [x0, y0, w, d] = box(z.box, 1);
  const b = new Block(
    x0,
    y0,
    w,
    d,
    (X, Y) => {
      const x = (X + x0 + 0.5) * c,
        y = (Y + y0 + 0.5) * c,
        n = coast(x, y, 0.9);
      let land = 1;
      for (const s of z.sea) land = Math.min(land, 1 - place(x, y, s, n));
      let m = 0;
      for (const q of z.hills) m = Math.max(m, place(x, y, q, n) * q[4]);
      for (const t of z.flat) m *= 1 - 0.93 * smooth(1.25, 0.45, Math.hypot(x - t[0], y - t[1]) / t[2]);
      const ridge = Math.pow(1 - Math.abs(fbm(x * 0.0036, y * 0.0036, 17, 4)) * 2, 3);
      return land * (0.13 + 0.07 * n) + land * m * (0.35 + 0.95 * Math.max(0, ridge)) - (1 - land) * 0.02;
    },
    { K: 0.27 },
  );
  b.need = 74;
  return b;
}
let word = null,
  isle = null;
const bed = (x, y) => -(2.6 + 2.2 * fbm(x * 0.003, y * 0.003, 8, 4) + 0.5 * fbm(x * 0.02, y * 0.02, 1, 2));
// the outlines an eruption can leave: a line that is far or near, turned into a ridge
const seg = (x, y, a, b, c2, d) => {
  const u = c2 - a,
    v = d - b,
    t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1));
  return Math.hypot(x - a - u * t, y - b - v * t);
};
const shape = (kind, r, turn) => {
  const s = Math.sin(turn),
    k = Math.cos(turn),
    half = r * 0.24;
  const far = [
    (x, y) =>
      Math.min(
        ...[0, 1, 2].map((i) => {
          const a = (i * Math.PI) / 3 + 0.52,
            X = Math.cos(a) * r * 0.8,
            Y = Math.sin(a) * r * 0.8;
          return seg(x, y, -X, -Y, X, Y);
        }),
      ), // the asterisk
    (x, y) => Math.abs(Math.hypot(x, y) - r * 0.68), // a ring with a lagoon
    (x, y) => {
      let m = 1e9,
        p = null;
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * 10.5,
          q = [Math.cos(a) * r * (0.06 + a * 0.078), Math.sin(a) * r * (0.06 + a * 0.078)];
        if (p) m = Math.min(m, seg(x, y, ...p, ...q));
        p = q;
      }
      return m;
    }, // a snail
    (x, y) => {
      const a = Math.hypot(x + r * 0.32, y + r * 0.42) * 0.9,
        b = Math.hypot(x - r * 0.32, y + r * 0.42) * 0.9;
      let m = Math.min(a, b),
        p = null;
      for (let i = 0; i <= 12; i++) {
        const t = 0.35 + (i / 12) * (Math.PI - 0.7),
          q = [Math.cos(t) * r * 0.82, Math.sin(t) * r * 0.78 - r * 0.02];
        if (p) m = Math.min(m, seg(x, y, ...p, ...q));
        p = q;
      }
      return m;
    }, // a face
    (x, y) =>
      Math.min(
        Math.abs(Math.hypot(x, y + r * 0.36) - r * 0.4) + (x < -r * 0.1 && y > -r * 0.36 ? r : 0),
        seg(x, y, 0, r * 0.04, 0, r * 0.3),
        Math.hypot(x, y - r * 0.74) * 1.1,
      ), // a question
    (x, y) => {
      let m = 1e9,
        p = null;
      for (let i = 0; i <= 30; i++) {
        const t = (i / 30) * Math.PI * 2,
          q = [
            r * 0.052 * 16 * Math.sin(t) ** 3,
            -r * 0.052 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
          ];
        if (p) m = Math.min(m, seg(x, y, ...p, ...q));
        p = q;
      }
      return m;
    },
  ][kind % 6];
  const w = kind % 6 === 2 ? half * 0.62 : half;
  return (x, y) => {
    const X = x * k + y * s,
      Y = -x * s + y * k,
      q = far(X, Y) / (w * (1 + 0.3 * noise(x * 0.05, y * 0.05, kind)));
    return q > 1 ? 0 : 1 - q * q;
  };
};
async function raise(
  b,
  id,
  { steps = 40, show = 0, fine = 0, pause = 0, dig = null, dry = null, more = null, dt = 1 },
) {
  for (let i = 1; i <= steps; i++) {
    if (b.dead) return;
    b.step(dt);
    if (b.greens) b.greens(i / steps);
    if (show && i % show === 0 && i < steps) {
      give(id, b, false);
      await rest(pause);
    }
  }
  if (dig) b.dig(dig);
  if (dry) b.dry(dry);
  give(id, b);
  if (more) more(b);
}
const wood = (b, amount) => {
  const { w, d, h, veg } = b;
  for (let i = 0; i < w * d; i++) {
    veg[i] = h[i] > 0.1 ? clamp(amount) : 0;
  }
};
onmessage = async ({ data: m }) => {
  if (m.do === 'begin') {
    P = m.P;
    c = P.cell;
    G = sheet(P.gw, P.gh, (x, y) => bed((x + 0.5) * c, (y + 0.5) * c));
    if (P.hello) {
      const s = spell(P.hello.t, P.hello.x, P.hello.y, P.hello.h, P.hello.h * 0.13, {}),
        [x0, y0, w, d] = box(
          [P.hello.x - s.box.w, P.hello.y - s.box.h, P.hello.x + s.box.w, P.hello.y + s.box.h],
          0,
        );
      for (let y = y0; y < y0 + d; y++)
        for (let x = x0; x < x0 + w; x++) {
          const v = s.f((x + 0.5) * c, (y + 0.5) * c);
          if (v > 0) G.h[x + y * G.w] = mix(G.h[x + y * G.w], -0.7, Math.min(1, Math.sqrt(v) * 1.5));
        }
    }
    const all = new Float32Array(G.w * G.d * 4);
    for (let i = 0; i < G.h.length; i++) all[i * 4] = G.h[i];
    send({ id: 'sea', x0: 0, y0: 0, w: G.w, d: G.d, data: all, rivers: [] }, [all.buffer]);
    const n = name();
    wood(n, 0);
    const peaks = raise(n, 'name', {
      steps: P.quick ? 34 : 44,
      show: P.quick ? 0 : 3,
      pause: P.quick ? 0 : 26,
      more: (b) => {
        wood(b, 1);
        give('name', b);
      },
    });
    // The first contours of the name have been sent. Lay down dry
    // ground under the towns while the high peaks are still growing.
    const l = country();
    give('land', l, false);
    await raise(l, 'land', {
      steps: 36,
      show: 9,
      dig: P.land.lakes.map(([x, y, r, z]) => [x / c - l.x0, y / c - l.y0, r / c, z]),
      dry: P.land.towns.map(([x, y, r]) => [x / c - l.x0, y / c - l.y0, r / c]),
      more: (b) => {
        wood(b, 1);
        give('land', b);
        const at = (p) => [clamp(p[0] / c - b.x0, 2, b.w - 3), clamp(p[1] / c - b.y0, 2, b.d - 3)];
        const roads = P.land.roads.map(([p, q]) => b.way(at(p), at(q))).filter(Boolean);
        send({ id: 'roads', roads });
      },
    });
    await peaks;
    send({ id: 'done' });
  } else if (m.do === 'word') {
    // a new word comes up where the sea is open, and the one before it goes under
    if (word) word.dead = true;
    const z = P.word,
      old = word,
      [x0, y0, w, d] = box(z.box, 0),
      s = spell(m.t, z.x, z.y, m.h, m.half, { gap: m.gap, sx: m.sx, lead: m.lead });
    const b = (word = new Block(x0, y0, w, d, () => 0, { K: 0.27 }));
    b.need = 40;
    const sea = new Float32Array(w * d);
    for (let i = 0; i < w * d; i++) {
      const x = ((i % w) + x0 + 0.5) * c,
        y = (Math.floor(i / w) + y0 + 0.5) * c;
      sea[i] = bed(x, y);
    }
    if (old)
      for (let k = 0; k < 14 && !b.dead; k++) {
        for (let i = 0; i < w * d; i++) b.h[i] = mix(b.h[i], sea[i], 0.3);
        give('word', b, false);
        await rest(30);
      }
    if (b.dead) return;
    for (let i = 0; i < w * d; i++) {
      const x = ((i % w) + x0 + 0.5) * c,
        y = (Math.floor(i / w) + y0 + 0.5) * c,
        l = s.f(x, y),
        n = coast(x, y, 1.6),
        e = Math.min(x / c - x0, y / c - y0, x0 + w - x / c, y0 + d - y / c),
        near = m.pad
          ? smooth(
              1.15,
              0.8,
              Math.hypot(
                (x - z.x) / (s.box.w * 0.5 + m.half * 2.6),
                (y - z.y) / (s.box.h * 0.5 + m.half * 2.4),
              ) +
                n * 0.3,
            )
          : 0;
      b.h[i] = sea[i];
      b.U[i] =
        Math.pow(l, 0.55) * (1 + 0.3 * noise(x * 0.013, y * 0.013, m.seed || 1)) +
        near * (0.24 + 0.1 * n) * smooth(2, 9, e);
      b.keep[i] = 1 - 0.3 * Math.sqrt(l);
    }
    b.greens = (t) => wood(b, smooth(0.62, 1, t));
    send({ id: 'rising', t: m.t });
    await raise(b, 'word', {
      steps: 46,
      show: m.quick ? 0 : 1,
      pause: m.quick ? 0 : 34,
      more: (b) => {
        let best = null,
          two = null;
        const { h } = b,
          o = rng(7);
        for (let k = 0; k < 900; k++) {
          const x = 4 + Math.floor(o() * (w - 8)),
            y = 4 + Math.floor(o() * (d - 8)),
            i = x + y * w;
          if (h[i] < 0.15 || h[i] > 2.4) continue;
          const f = -Math.abs(h[i + 2] - h[i - 2]) - Math.abs(h[i + 2 * w] - h[i - 2 * w]);
          if (!best || f > best[2]) best = [x, y, f];
        }
        if (best)
          for (let k = 0; k < 900; k++) {
            const x = 4 + Math.floor(o() * (w - 8)),
              y = 4 + Math.floor(o() * (d - 8)),
              i = x + y * w;
            if (h[i] < 0.15 || h[i] > 2.4 || Math.hypot(x - best[0], y - best[1]) < w * 0.3) continue;
            const f = -Math.abs(h[i + 2] - h[i - 2]) - Math.abs(h[i + 2 * w] - h[i - 2 * w]);
            if (!two || f > two[2]) two = [x, y, f];
          }
        const r = best && two && b.way(best, two);
        send({
          id: 'settled',
          t: m.t,
          towns: [best, two].filter(Boolean).map((q) => [(q[0] + x0) * c, (q[1] + y0) * c]),
          roads: r ? [r] : [],
        });
      },
    });
  } else if (m.do === 'isle') {
    // what the volcano throws up: never the same island twice
    if (isle) isle.dead = true;
    const z = P.isle,
      old = isle,
      [x0, y0, w, d] = box(z.box, 0),
      b = (isle = new Block(x0, y0, w, d, () => 0, { K: 0.25 }));
    b.need = 30;
    const sea = new Float32Array(w * d),
      f = shape(m.kind, z.r, m.turn);
    for (let i = 0; i < w * d; i++) {
      const x = ((i % w) + x0 + 0.5) * c,
        y = (Math.floor(i / w) + y0 + 0.5) * c;
      sea[i] = bed(x, y);
    }
    if (old)
      for (let k = 0; k < 8 && !b.dead; k++) {
        for (let i = 0; i < w * d; i++) b.h[i] = mix(b.h[i], sea[i], 0.4);
        give('isle', b, false);
        await rest(m.quick ? 0 : 30);
      }
    if (b.dead) return;
    for (let i = 0; i < w * d; i++) {
      const x = ((i % w) + x0 + 0.5) * c - z.x,
        y = (Math.floor(i / w) + y0 + 0.5) * c - z.y,
        l = f(x, y),
        n = fbm(x * 0.02 + m.kind, y * 0.02, m.seed, 4),
        edge = Math.min(i % w, w - 1 - (i % w), Math.floor(i / w), d - 1 - Math.floor(i / w));
      b.h[i] = sea[i];
      b.U[i] = (Math.pow(l, 0.6) * (0.95 + 0.6 * n) + (l > 0 ? 0.16 : 0)) * smooth(1, 5, edge);
    }
    b.greens = (t) => wood(b, smooth(0.7, 1, t));
    await raise(b, 'isle', { steps: 40, show: m.quick ? 0 : 1, pause: m.quick ? 0 : 30 });
    send({ id: 'risen', kind: m.kind });
  }
};
