/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens at each place along the way. Everything is put where it should fall on the page when you stand at its stop; the projection does the rest.
import { rng, clamp, smooth, mix, TAU } from './pen.js';
import { Stone, castle, gate, mill, bridge, works, desk, shelf } from './places.js';
import { PLANTS } from './plants.js';
import { notes } from './margin.js';
import { letters, hang, court } from './heraldry.js';
import { before, tiles } from './speller.js';
const { sin, cos, abs, floor, min, PI } = Math,
  fr = (x) => x - floor(x);
export const WAY = [0, 10, 20, 30, 40, 52],
  END = 48.9;
export const road = (L, s) => L.sway * sin(s * 0.31) * smooth(9, 13, s);
// at stop j, distance w: x from the middle of the frame, -1 to 1, and how many units make a pixel
export const spot = (L, j) => {
  const cx = road(L, WAY[j] + 7.6);
  return {
    cx,
    x: (fx, w) => cx + (((fx * L.fw) / 2) * w) / L.f,
    s: (w) => WAY[j] + L.D - w,
    u: (px, w) => (px * w) / L.f,
  };
};

export function terrain(L) {
  const tall = L.tall,
    S = new Stone(),
    W = new Stone(),
    items = [],
    r = rng(3),
    z = tall ? 0.78 : 1,
    half = (L.fw / 2 / L.f) * 2.2,
    put = (name, x, s, k, o = {}) =>
      items.push({
        name,
        x,
        y: 0,
        s,
        k,
        rot: 0,
        flip: 0,
        free: 0,
        a: 1,
        px: 0.5,
        py: 0,
        seed: r() * 50,
        ...o,
      }),
    R = (s) => road(L, s),
    side = (f, s) => R(s) + f * half;
  // by the name
  const o0 = spot(L, 0);
  castle(S, o0.x(tall ? 0.66 : 0.74, tall ? 5.0 : 4.65), o0.s(tall ? 5.0 : 4.65), tall ? 0.74 : 0.92, {
    free: 1,
  });
  for (const [f, w, px] of tall
    ? [
        [-0.93, 2.95, 128],
        [0.95, 2.95, 128],
        [-0.95, 3.9, 96],
      ]
    : [
        [-0.67, 2.85, 185],
        [0.68, 2.85, 185],
        [-0.55, 3.55, 150],
        [0.88, 3.3, 170],
      ])
    put(f < 0 ? 'oak' : 'may', o0.x(f, w), o0.s(w), o0.u((px * L.fh) / (tall ? 560 : 552), w) / 430, {
      free: 1,
    });
  // on the way: something big over the hill, something in the middle, always
  for (const [s, f, n, k] of [
    [9.3, -0.86, 'oak', 1.5],
    [9.5, 0.88, 'may', 1.4],
    [11.8, 0.84, 'oak', 1.6],
    [13.6, -0.92, 'may', 1.4],
    [14.4, -0.7, 'oak', 1.1],
    [17.6, 0.96, 'may', 1.5],
    [17.4, -0.97, 'oak', 1.5],
    [19.6, 0.8, 'oak', 1.6],
    [22.4, 0.74, 'may', 1.4],
    [24.9, -0.98, 'oak', 1.5],
    [29.4, -0.84, 'may', 1.5],
    [32.2, 0.82, 'oak', 1.6],
    [38.9, 0.98, 'oak', 1.5],
    [42.2, -0.84, 'may', 1.6],
    [44.3, -0.98, 'oak', 1.3],
  ])
    put(n, side(f, s), s, (k * z) / 430);
  gate(S, R(10.7), 10.7, L.road * 1.12, z, { roof: 'red', beam: 'lapis' });
  mill(S, side(-0.8, 12.5), 12.5, z * 1.05);
  gate(S, R(20.4), 20.4, L.road * 1.12, z * 0.95, { roof: 'lapis', beam: 'red', wall: 'blush' });
  bridge(S, R(23.6), 23.0, L.road * 1.08, 1.5);
  castle(S, side(-0.7, 22.0), 22.0, z * 1.1, { roof: 'green', keep: 'stone', wall: 'blush', top: 'lapis' });
  mill(S, side(0.8, 32.7), 32.7, z * 1.05);
  gate(S, R(40.5), 40.5, L.road * 1.12, z, { roof: 'green', beam: 'red' });
  castle(S, side(0.74, 43.0), 43.0, z * 1.15, { roof: 'red', keep: 'stone', top: 'green' });
  // work: the castle, as far as it has got
  const a = spot(L, 1),
    wk = tall ? 2.35 : 2.75,
    kk = Math.min(a.u(L.fw * (tall ? 0.92 : 0.74), wk) / 3.6, a.u(L.fh * (tall ? 0.37 : 0.58), wk) / 2.15);
  L.work = { x: a.x(tall ? 0.0 : 0.06, wk), s: a.s(wk), k: kk };
  works(W, L.work.x, L.work.s, kk);
  // the studio: one long room, five bays, and desks that open towards the hill
  const b = spot(L, 2),
    wa = tall ? 2.3 : 2.5,
    aw = b.u(Math.min(L.fw * (tall ? 0.97 : 0.82), L.fh * 1.55), wa);
  L.room = { x: b.x(0, wa), s: b.s(wa), w: aw, k: aw / 900, up: tall ? 1.35 : 1 };
  S.box(L.room.x, 0, L.room.s, aw * 0.985, ((282 * aw) / 900) * L.room.up, 0.4, 0, 'blush', {
    topK: 1,
    top: 'lapis',
  });
  put('arcade', L.room.x, L.room.s - 0.006, L.room.k * L.room.up, { kx: 1 / L.room.up });
  L.desks = (
    tall
      ? [
          [-0.6, 4.2, 92],
          [0.58, 4.2, 92],
          [-0.03, 5.5, 92],
        ]
      : [
          [-0.72, 3.7, 150],
          [0.7, 3.7, 150],
          [0.05, 4.5, 146],
        ]
  ).map(([f, w, px]) => {
    const x = b.x(f, w),
      s = b.s(w),
      W = b.u(px * (tall ? L.fh / 505 : min(L.fh / 552, L.fw / 760)), w);
    desk(S, x, s, W, W * 0.36, W * 0.46);
    return { x, s, w: W, h: W * 0.36, d: W * 0.46, at: w };
  });
  // the talks: a line between two tents, three great cloths on it
  const c = spot(L, 3),
    heap = tall || L.short,
    wc = heap ? 3.05 : 2.15,
    sq = min(1, (L.fh * 0.6) / (L.fw * 0.298));
  L.stack = heap;
  L.lineW = wc;
  L.cloths = heap
    ? [0, 1, 2].map((i) => {
        const k = c.u(L.fh * 0.222, wc) / 230;
        return {
          x: c.x(0, wc),
          y: ((2 - i) * 0.203 + 0.008) * c.u(L.fh, wc),
          s: c.s(wc) + 0.001 * i,
          k,
          kx: c.u(L.fw * 0.84, wc) / 420 / k,
        };
      })
    : [0, 1, 2].map((i) => ({
        x: c.x((i - 1) * 0.615 * sq, wc),
        y: c.u(L.fh * 0.085, wc),
        s: c.s(wc),
        k: c.u(L.fw * 0.298 * sq, wc) / 420,
      }));
  {
    const top = L.cloths[0].y + 226 * L.cloths[0].k * (heap ? 0.99 : 1);
    for (const f of heap ? [-0.88, 0.88] : [-0.93 * sq, -0.3075 * sq, 0.3075 * sq, 0.93 * sq]) {
      const h = top + c.u(14, wc);
      put('pole', c.x(f, wc), c.s(wc) + (heap ? 0.01 : -0.004), h / 292, { kx: heap ? 0.9 : 0.8 });
    }
    L.line = { top, s: c.s(wc), x: c.cx };
  }
  for (const [f, w, k] of tall
    ? [
        [-0.8, 3.35, 0.66],
        [0.84, 3.5, 0.62],
      ]
    : [
        [-0.9, 2.75, 0.92],
        [0.9, 2.9, 0.86],
      ])
    put('tent', c.x(f, w), c.s(w), ((k * (tall ? 0.9 : 1)) / 300) * 1.0);
  {
    const w = heap ? 4.25 : 3.35,
      n = tall ? 4 : 6,
      wd = c.u(L.fw * (tall ? 0.9 : 0.8), w) / n;
    for (let i = 0; i < n; i++)
      put('rail', c.x(0, w) + (i - (n - 1) / 2) * wd, c.s(w), wd / 200, { seed: 3 });
    L.tilt = { w, s: c.s(w), x: c.cx, half: (wd * n) / 2 };
  }
  // the writing: shelves that open away from you, and five books on them
  const e = spot(L, 4),
    ws = tall ? 4.15 : 3.3,
    wide = L.fw * (tall ? 0.445 : L.short ? 0.305 : 0.222),
    flat = min(wide, L.fh * (tall ? 0.32 : 0.405)),
    bw = e.u(tall ? wide : flat, ws),
    bh = (e.u(flat, ws) * 190) / 270,
    kx = ((bw / bh) * 190) / 270,
    lift = e.u(L.fh * (tall ? 0.02 : 0.035), ws),
    rowh = bh * (tall ? 1.15 : 1.17);
  const fit = min(1, (L.fh * 2.05) / L.fw);
  L.fit = fit;
  L.books = tall
    ? [
        [-0.255, 2],
        [0.255, 2],
        [-0.255, 1],
        [0.255, 1],
        [-0.255, 0],
      ].map(([f, r]) => ({ x: e.x(f * 1.92, ws), y: lift + r * rowh, s: e.s(ws), k: bh / 190, kx }))
    : (L.short
        ? [
            [-0.63, 1],
            [0, 1],
            [0.63, 1],
            [-0.315, 0],
            [0.315, 0],
          ]
        : [
            [-0.235, 1],
            [0.225, 1],
            [0.685, 1],
            [-0.01, 0],
            [0.455, 0],
          ]
      ).map(([f, r]) => ({ x: e.x(f * fit, ws), y: lift + r * rowh, s: e.s(ws), k: bw / 270 }));
  for (const [f, r, n] of tall
    ? [
        [0, 2, 2.12],
        [0, 1, 2.12],
        [0, 0, 2.12],
      ]
    : [
        [L.short ? 0 : 0.225, 1, 3.3],
        [L.short ? 0 : 0.225, 0, 3.3],
      ]) {
    const x = e.x(f * fit, ws),
      y = lift + r * rowh,
      w = bw * n;
    shelf(S, x, y, e.s(ws) - 0.02, w, 0.4);
    for (const q of [-1, 1])
      S.box(
        x + (q * w) / 2,
        tall || r ? (r ? y - rowh : 0) : 0,
        e.s(ws) + 0.02,
        0.07,
        (r ? rowh : lift) + (r === (tall ? 2 : 1) ? 0.08 : 0),
        0.34,
        6,
        'brown',
        { topK: 6, top: 'ochre' },
      );
  }
  L.books.forEach((q, i) =>
    S.box(q.x, q.y, q.s, bw * 0.965, bh * 0.965, 0.17, 3, 'straw', { top: 'white', topK: 3 }),
  );
  ['tomeR', 'tomeB', 'tomeG', 'tomeP', 'tomeO'].forEach((n, i) =>
    items.push({
      name: n,
      x: L.books[i].x,
      y: L.books[i].y - 0.004,
      s: L.books[i].s - 0.006,
      k: L.books[i].k,
      kx: L.books[i].kx || 1,
      rot: 0,
      flip: 0,
      free: 0,
      a: 1,
      px: 0.5,
      py: 0,
      seed: i,
    }),
  );
  L.shelfW = ws;
  // flowers: thick along the road, thinner up the banks, none on the water
  const kinds = Object.keys(PLANTS),
    river = (s) => abs(s - L.river[0]) < L.river[1] + 0.55;
  for (let s = -6; s < END - 0.3; s += 0.125)
    for (const q of [-1, 1]) {
      if (r() < 0.12) continue;
      const Z = s + r() * 0.2,
        X = R(Z) + q * (L.road * 1.12 + 0.05 + 0.42 * r() * r()),
        n = r() < 0.42 ? 'tuft' : kinds[floor(r() * 5)];
      if (!river(Z)) put(n, X, Z, (0.24 + 0.13 * r()) / 100, { grows: 1, flip: r() < 0.5 ? 1 : 0 });
    }
  for (let s = -6; s < END - 0.3; s += 0.27)
    for (let x = -7.6; x < 7.6; x += 0.27) {
      const X = x + r() * 0.3,
        Z = s + r() * 0.3,
        d = abs(X - R(Z));
      if (d < L.road * 1.35 || r() < 0.4 + d * 0.05 + (Z > 9 ? 0.14 : 0) || river(Z)) continue;
      const k = floor(Z / 1.15),
        clump = sin(X * 1.9 + k * 2.1) > -0.1;
      if (!clump && r() < 0.8) continue;
      const n =
        r() < 0.3
          ? 'tuft'
          : r() < 0.1
            ? 'fern'
            : kinds[(floor(X * 0.8 + 20) + k * 3 + (r() < 0.3 ? 1 : 0)) % 5];
      put(n, X, Z, (0.25 + 0.13 * r()) / 100, { grows: 1, flip: r() < 0.5 ? 1 : 0 });
    }
  for (let s = -5; s < END - 0.5; s += 0.55) {
    const q = r() < 0.5 ? -1 : 1,
      Z = s + r() * 0.5,
      X = R(Z) + q * L.road * (r() < 0.5 ? 0.97 : 0.12 + 0.2 * r());
    if (!river(Z) && r() < 0.8)
      put(r() < 0.5 ? 'stone1' : 'stone2', X, Z, (0.13 + 0.16 * r()) / 80, {
        grows: 1,
        flip: r() < 0.5 ? 1 : 0,
      });
  }
  items.sort((a, b) => b.s - a.s);
  return { S, W, items };
}

// everybody, at this moment
export function play(G, S) {
  const { L, t, V } = G,
    tall = L.tall,
    u = S.u,
    calm = S.calm,
    cam = V.cam,
    near = (j, d = 1.5) => abs(u - j) < d,
    zz = tall ? 0.78 : 1,
    half = (L.fw / 2 / L.f) * 2.2,
    R = (s) => road(L, s);
  // the opening company keeps its places round the name, however small it gets
  {
    const o = spot(L, 0),
      far = (w0) => (w0 * (L.w1 + cam)) / L.w1,
      P = (kind, fx, w0, px, o2 = {}) => {
        const x = o.x(fx, w0),
          s = L.D + cam - far(w0),
          k =
            o.u((px * L.fh) / (tall ? 560 : 552), w0) /
            {
              knight: 330,
              snail: 200,
              cat: 330,
              hedgehog: 150,
              hare: 330,
              goose: 320,
              gosling: 100,
              mog: 200,
              jay: 110,
              moth: 80,
            }[kind];
        G.beast(kind, x, o2.y ? o.u(o2.y * L.fh, w0) : 0, s, k, { id: kind + fx, free: 1, ...o2 });
        return { x, s, k };
      };
    const c = calm ? 0.2 : fr(t / 9),
      run = smooth(0.1, 0.42, c),
      stop = smooth(0.42, 0.46, c),
      back = smooth(0.6, 0.92, c),
      adv = run * (1 - back),
      moving = (c > 0.1 && c < 0.42) || (c > 0.6 && c < 0.92),
      J = tall
        ? { a: -0.8, b: -0.36, s: 0.22, w: 6.3, h: 118, sh: 76 }
        : { a: -0.9, b: -0.71, s: -0.43, w: 5.5, h: 138, sh: 86 };
    const lean = moving ? (back > 0 && back < 1 ? 0.12 : -0.1) : stop * (1 - back) * 0.16,
      q = P('knight', mix(J.a, J.b, adv), J.w, J.h, {
        id: 'knight',
        go: moving && !calm ? t * 2.2 : undefined,
        lean,
        flip: 0,
        fly: stop * (1 - back) * 0.5,
        armF: 0.1,
        seed: 2,
      });
    const hop = G.hop('knight').up * 330 * 0.35 * q.k;
    G.held('lance', 'knight', [172, 196], q.x, hop, q.s, q.k * 0.98, {
      px: 0.2,
      py: 0.5,
      rot: 0.03 + 0.03 * sin(t * 6) * (moving ? 1 : 0.2) - stop * (1 - back) * 0.35,
    });
    G.held('shield', 'knight', [120, 246], q.x, hop, q.s, q.k * 0.74, { py: 0, rot: 0.05 * sin(t * 5) });
    P('snail', J.s, J.w * 0.99, J.sh, { id: 'champion', fierce: run, seed: 4 });
    const m = P('cat', tall ? 0.52 : 0.48, tall ? 7.2 : 6.3, tall ? 120 : 138, { id: 'piper' });
    notes(G, m.x - 60 * m.k, 330 * m.k, m.s, m.k, t);
    P('hare', tall ? 0.8 : 0.66, tall ? 7.0 : 6.0, tall ? 84 : 100, {
      id: 'deaf',
      cover: 1,
      flip: 1,
      seed: 5,
    });
    if (!tall) P('hare', 0.28, 7.4, 84, { id: 'deaf2', cover: 1, seed: 8 });
    const h = calm ? 0.3 : fr(t / 22);
    P('hedgehog', tall ? -0.06 : -0.16 + 0.1 * sin(h * TAU), tall ? 8.6 : 7.6, tall ? 58 : 60, {
      id: 'hog',
      flip: cos(h * TAU) < 0 ? 1 : 0,
      go: calm ? 0 : t * 1.4,
    });
    if (!tall) {
      P('goose', 0.735, 7.6, 104, { id: 'goose0', flip: 1, seed: 3 });
      [0, 1, 2].forEach((i) =>
        P('gosling', 0.845 + i * 0.062, 8.2 + i * 0.1, 34, { id: 'g' + i, flip: 1, seed: i }),
      );
    }
    P('jay', tall ? 0.52 : 0.335, tall ? 1.95 : 1.96, tall ? 34 : 44, {
      id: 'jayN',
      sit: 1,
      y: tall ? 0.515 : 0.915,
      seed: 2,
    });
    if (tall && !calm)
      for (let i = 0; i < 2; i++) {
        const a = t * 0.55 + i * 2.4;
        P('jay', 0.62 * cos(a), 1.9, 40, {
          id: 'jayT' + i,
          free: 0,
          y: 0.56 + 0.035 * sin(a * 2) + i * 0.02,
          flip: sin(a) > 0 ? 1 : 0,
          seed: i,
        });
      }
  }
  // the mouse. It starts small and in front of you, and keeps running away, which is how it gets so big
  {
    const a = smooth(0.0, 0.34, cam / 10),
      w = mix(tall ? 7.6 : 7.0, 1.92, a),
      s = min(cam + L.D - w, END - 0.55),
      fx = mix(0.1, !tall && cam > 36 && cam < 44 ? 0.9 : floor((cam + 4) / 10) % 2 ? 0.72 : -0.74, a),
      go = calm ? undefined : cam * 2.6 + t * (S.speed > 0.02 ? 1.4 : 0),
      x = R(s) + mix(0.12, (((fx * L.fw) / 2) * 1.92) / L.f, a),
      k = (tall ? 0.0092 : 0.0088) * mix(0.72, 1, a);
    L.mouse = { x, s, k };
    G.beast(
      'mouse',
      (S.mouseX = S.mouseX === undefined || calm ? x : S.mouseX + (x - S.mouseX) * min(1, S.dt * 2.2)),
      0,
      s,
      k,
      {
        id: 'mouse',
        go: S.speed > 0.02 || abs(x - S.mouseX) > 0.05 ? go : undefined,
        flip: S.mouseX > x + 0.05 ? 1 : S.mouseX < x - 0.05 ? 0 : fx > 0 ? 1 : 0,
        seed: 1,
      },
    );
  }
  // turning sails, a snail that carries a tower, and other traffic
  const turn = calm ? 0.4 : t * 0.35;
  for (const [f, s, k] of [
    [-0.8, 12.5, 1.05],
    [0.8, 32.7, 1.05],
  ]) {
    const X = R(s) + f * half,
      z = zz * k;
    if (cam + L.D - s > 0.8)
      for (let i = 0; i < 4; i++)
        G.put('sail', X, 1.52 * z, s - 0.46 * z, z * 0.0034, {
          rot: turn + (i * PI) / 2,
          px: 22 / 110,
          py: 0.02,
          seed: i,
        });
  }
  if ((cam > 3 && cam < 30) || cam > 44) {
    const s = tall ? 13.5 : 14.3,
      X = R(s) + (tall ? 0.4 : 0.7) * half - (calm ? 0 : 0.1 * sin(t * 0.13)),
      k = zz * 0.0072;
    G.beast('snail', X, 0, s, k, { id: 'house', go: t * 0.12, seed: 3 });
    G.put('flagR', X + 0.1 * zz, 1.36 * zz, s + 0.01, 0.0044 * zz, { px: 0, wave: 0.1 });
    G.put('pole', X + 0.1 * zz, 1.18 * zz, s + 0.011, 0.0016 * zz);
  }
  for (const [s, n] of [
    [10.7, 'flagB'],
    [20.4, 'flagR'],
    [40.5, 'flagG'],
  ])
    if (cam + L.D - s > 0.8)
      for (const q of [-1, 1]) {
        const z = zz * (s === 20.4 ? 0.95 : 1),
          X = R(s) + q * (L.road * 1.12 + 0.3 * z);
        G.put('pole', X, 2.05 * z, s + 0.29 * z, z * 0.00125, {});
        G.put(n, X, 2.24 * z, s + 0.28 * z, z * 0.0032, { px: 0, wave: 0.12, seed: q });
      }
  if (cam + L.D - 10.7 > 0.8 && cam < 26)
    G.beast('mog', R(10.7) + 0.1, 1.68 * zz, 10.7 + 0.2, zz * 0.0026, { id: 'gatecat', seed: 2 });
  if (cam > 11 && cam < 34) {
    const wet = smooth(1.7, 2.1, cam + L.D - 23.7),
      go = wet < 0.9 && !calm ? t * 1.2 : 0;
    [0, 1, 2, 3].forEach((i) =>
      G.beast(
        'gosling',
        R(23.7) + (0.5 + i * 0.13) * half * (tall ? 1.2 : 1) + (calm ? 0 : 0.12 * sin(t * 0.2)),
        wet * (-0.03 + 0.012 * sin(t * 1.7 + i)),
        23.55 + i * 0.06,
        zz * 0.003,
        { id: 'sw' + i, flip: 1, seed: i, go },
      ),
    );
    G.beast(
      'goose',
      R(23.7) + 0.4 * half * (tall ? 1.1 : 1),
      wet * (-0.17 * zz + 0.015 * sin(t * 1.5)),
      23.7,
      zz * 0.0034,
      { id: 'sw', flip: 1, seed: 2, go },
    );
  }
  if (cam > 11 && cam < 40)
    for (let i = 0; i < 3; i++) {
      const a = t * 0.5 + i * 2.1;
      G.beast(
        'jay',
        R(22) - 0.7 * half + cos(a) * 1.0 * zz,
        (1.75 + 0.22 * sin(a * 1.7)) * zz,
        22 + sin(a) * 0.6,
        zz * 0.0024,
        { id: 'j' + i, flip: sin(a) > 0 ? 1 : 0, seed: i },
      );
    }
  if (cam > 21 && cam < 50) {
    const s = 30.9,
      X = R(s) - 0.66 * half,
      k = zz * 0.0052;
    G.beast('cat', X, 0, s, k, { id: 'big cat', seed: 2 });
    notes(G, X - 60 * k, 330 * k, s, k, t);
    G.beast('hare', X + 0.52 * half, 0, 30.2, zz * 0.0024, { id: 'poor', cover: 1, flip: 1, seed: 4 });
  }
  if (cam > 31 && cam < 52)
    for (const [f, s, a] of [
      [-0.42, 42.0, 0.3],
      [-0.8, 42.02, -0.1],
    ])
      G.put('quill', R(s) + f * half, 0, s, zz * 0.0135, { px: 0.08, py: 0.02, rot: a });

  if (u > 4.5)
    for (let i = 0; i < 4; i++) {
      const a = t * 0.45 + i * 1.571,
        s = 47.6;
      G.beast(
        'jay',
        R(s) + cos(a) * L.isle * (1.02 + 0.12 * sin(i * 3)),
        (1.9 + 0.55 * sin(a * 1.3 + i)) * zz,
        s + sin(a) * 1.5,
        zz * 0.0032,
        { id: 'e' + i, flip: sin(a) > 0 ? 1 : 0, seed: i },
      );
    }
  if (near(1) || u > 4.2) building(G, S);
  if (near(2) || u > 4.2) scriptorium(G, S);
  if (near(3) || u > 4.2) lists(G, S);
  if (near(4) || u > 4.2) library(G, S);
}

// Work. The paint goes on from the bottom, and there are always stones still to come
// how far the words of a stop are written in. Where they are not, the page has only scribble
export const reads = (S, j) => (S.mute ? 0 : clamp((0.5 - abs(S.u - j)) * 9));
export const height = (S) => {
  const u = S.u;
  return u > 1.32
    ? mix(1.5, 4, smooth(1.32, 1.6, u))
    : mix(0.1, 0.86, smooth(0.45, 0.98, u)) + 0.62 * (S.calm ? 0.55 : smooth(0, 26, S.stay[1]));
};
function building(G, S) {
  const { L, t } = G,
    { x, s, k } = L.work,
    calm = S.calm,
    done = S.u > 1.5,
    B = (kind, dx, y, ds, h, o) =>
      G.beast(
        kind,
        x + dx * k,
        y * k,
        s + ds * k,
        (h * k) / { mason: 330, hare: 330, snail: 200, mouse: 80, jay: 110, hedgehog: 150, mog: 200 }[kind],
        o,
      );
  // a crane on the keep, walked round by whoever is in the wheel
  const h = calm ? 0.45 : fr(t / 9 + (S.hoist || 0)),
    up = smooth(0.08, 0.55, h),
    jx = x + 0.38 * k,
    jy = 1.5 * k;
  G.put('jib', jx, jy, s + 0.52 * k, k * 0.003, { px: 40 / 260, flip: 0 });
  const tip = [jx + 192 * 0.003 * k, jy + 200 * 0.003 * k],
    yb = mix(0.12, 1.18, up) * k,
    sw = calm ? 0 : 0.05 * sin(t * 1.9) * k * 0.6;
  G.put('rope', tip[0] + sw * 0.5, yb + 0.1 * k, s + 0.515 * k, (tip[1] - yb - 0.1 * k) / 120, {
    rot: sw * 0.4,
    kx: ((k * 0.003 * 120) / (tip[1] - yb)) * 1.1,
    py: 0,
  });
  G.put('block', tip[0] + sw, yb, s + 0.51 * k, k * 0.003, { rot: sw * 0.5 });
  const wx = x - 1.02 * k,
    ws = s - 0.55 * k,
    wr = k * 0.0047,
    spin = -(calm ? 0.2 : (fr(t / 9) < 0.55 ? t : floor(t / 9) * 9 + 0.55 * 9) * 1.1 + (S.hoist || 0) * 6);
  G.put('wheel', wx, 80 * wr, ws, wr, { rot: spin, py: 0.5 });
  G.beast('mouse', wx, 0.1 * 80 * wr, ws - 0.004, wr * 0.72, {
    id: 'walker',
    go: calm ? undefined : t * 2.4,
    seed: 5,
  });
  // masons
  G.put('ladder', x - 0.62 * k, 0, s - 0.06 * k, k * 0.002, { rot: -0.13, py: 0 });
  const cl = calm ? 0.5 : abs(fr(t / 11) * 2 - 1);
  B('hare', -0.7 + 0.08 * cl, 0.08 + cl * 0.4, -0.065, 0.34, {
    id: 'climber',
    flip: 0,
    go: calm ? undefined : t * 1.6,
    armF: 0.9 + 0.3 * sin(t * 6),
    armB: 1.0 - 0.3 * sin(t * 6),
    seed: 3,
  });
  const hit = calm ? 0.4 : abs(sin(t * 4.2));
  B('mason', 0.92, 0.48, 0.1, 0.36, {
    id: 'mason1',
    flip: 1,
    armF: 0.1 + hit * 1.0,
    nod: -hit * 0.08,
    seed: 2,
  });
  B('mason', -1.3, 0.48, 0.08, 0.36, { id: 'mason2', armF: 0.1 + abs(sin(t * 3.7 + 1)) * 1.0, seed: 6 });
  B('snail', 0.86 - (calm ? 0.2 : 0.55 * fr(t / 40)), 0, -0.75, 0.26, { id: 'carter', go: t * 0.5, seed: 2 });
  {
    const X = x + (0.86 - (calm ? 0.2 : 0.55 * fr(t / 40))) * k;
    for (const [dx, dy] of [
      [0, 0.245],
      [0.1, 0.245],
      [0.05, 0.295],
    ])
      G.put('block', X + (dx - 0.02) * k, dy * k, s - 0.752 * k, k * 0.00115, {});
  }
  B('hare', 1.42, -0.0, -0.42, 0.33, { id: 'sleeper', shut: 1, rot: -1.45, seed: 9 });
  B('jay', -0.2 + 0.55 * sin(t * 0.4), 2.0 + 0.06 * sin(t * 2.3), 0.3, 0.16, {
    id: 'jayW',
    flip: cos(t * 0.4) < 0 ? 1 : 0,
  });
  if (done || S.u > 1.3)
    for (const [dx, y, n] of [
      [-0.32, 2.36, 'flagR'],
      [0.72, 2.2, 'flagB'],
    ]) {
      G.put('pole', x + dx * k, (y - 0.1) * k, s + 0.45 * k, k * 0.0009, {});
      G.put(n, x + dx * k, y * k + 0.06 * k, s + 0.449 * k, k * 0.0022, { px: 0, wave: 0.12 });
    }
}

// The studio. Three letters are painted; two have only been ruled, and are waiting for gold
// where each letter hangs: five at full size, or more of them smaller
const FEW = Math.min(1, 5 / Math.max(1, tiles.length));
export const bay = (L, i) => ({
  x: L.room.x + (i - (tiles.length - 1) / 2) * 168 * FEW * L.room.k,
  y: (L.tall ? 176 : 112) * L.room.k,
  s: L.room.s - 0.012,
  k: L.room.k * 0.9 * FEW,
});
function scriptorium(G, S) {
  const { L, t } = G,
    k = L.room.k,
    tall = L.tall,
    scare = S.scare || 0,
    joy = S.joy || 0;
  const word = letters(),
    animal = court();
  if (!word) hang(G, S);
  else
    tiles.forEach(({ letter: c, i, late: wait }) => {
      const q = bay(L, i),
        sw = 0.02 * sin(t * 1.1 + i) + (S.jolt || 0) * 0.1 * sin(t * 31 + i),
        o = { rot: sw, py: 1 };
      q.y += 130 * q.k;
      G.put('rope', q.x - 30 * q.k, q.y - 6 * q.k, q.s + 0.004, k * 0.3, { py: 0 });
      G.put('rope', q.x + 30 * q.k, q.y - 6 * q.k, q.s + 0.004, k * 0.3, { py: 0 });
      G.put((wait ? 'rule' : 'tile') + c, q.x, q.y, q.s, q.k, o);
      if (wait && S.gilt[i - before.length] > 0)
        G.put('tile' + c, q.x, q.y, q.s - 0.001, q.k, { ...o, a: clamp(S.gilt[i - before.length]) });
    });
  // three of them are at the wall: one paints, one holds the paint, one measures, for ever
  const P = (kind, dx, h, o, ds = -0.1) =>
    G.beast(
      word ? kind : animal.kind,
      L.room.x + dx * k,
      0,
      L.room.s + ds,
      (h * k) / (word ? 240 : animal.h),
      word ? o : { ...o, flip: dx < 0 ? 1 : 0 },
    );
  P('scribe', -6, 122, {
    id: 'painter',
    flipB: 0.9 + 0.35 * sin(t * 2.6),
    seed: 2,
    duck: scare,
    jump: 1.2,
    nod: 0.06,
  });
  if (scare < 0.3)
    G.put('brush', L.room.x + 44 * k, 96 * k + 8 * k * sin(t * 2.6), L.room.s - 0.11, k * 0.42, {
      rot: -0.5 + 0.25 * sin(t * 2.6),
      py: 0.1,
    });
  G.put('pots', L.room.x - 104 * k, 0, L.room.s - 0.12, k * 0.46, {});
  P('scribe', 120, 104, { id: 'ruler', flipB: 0.5 + 0.12 * sin(t * 1.2), seed: 5, duck: scare, nod: 0.1 });
  P('scribe', 292, 116, {
    id: 'waiter',
    seed: 7,
    duck: scare,
    flipF: joy ? -2 - 0.4 * sin(t * 14) : undefined,
    flipB: joy ? 2 + 0.4 * sin(t * 14 + 1) : undefined,
  });
  P('scribe', -286, 110, {
    id: 'admirer',
    seed: 9,
    duck: scare,
    flipF: joy ? -2 - 0.4 * sin(t * 13) : undefined,
    flipB: joy ? 2 + 0.4 * sin(t * 13) : undefined,
  });
  // and three are at their desks
  L.desks.forEach((d, i) => {
    const w = d.w,
      g = scare > 0.2 ? 0 : 1,
      o = {
        id: 'desk' + i,
        seed: i * 3 + 1,
        duck: scare,
        nod: g * (0.1 + 0.04 * sin(t * 1.3 + i)),
        flipB: joy ? 2.1 + 0.4 * sin(t * 12 + i) : g ? 0.35 + 0.1 * sin(t * 5.5 + i * 2) : undefined,
        flipF: joy ? -2.1 - 0.4 * sin(t * 12 + i) : undefined,
      };
    G.beast(
      word ? 'scribe' : animal.kind,
      d.x + w * 0.02,
      (word ? 0 : d.h * 0.66) - scare * 0.1 * w,
      d.s + d.d + 0.05,
      word ? (w * 0.92) / 240 : (w * 0.55) / animal.h,
      word ? o : { ...o, flip: i === 0 ? 1 : 0 },
    );
    const X = d.x + w * (0.13 + 0.03 * sin(t * 5.5 + i * 2));
    if (g)
      G.put('quill', X, d.h, d.s + d.d * 0.62, (w * 0.36) / 120, {
        px: 0.08,
        py: 0.02,
        rot: 0.1 + 0.12 * sin(t * 5.5 + i * 2),
      });
    G.put('pots', d.x + w * 0.33, d.h, d.s + d.d * 0.5, (w * 0.26) / 150, {});
  });
  if (!tall)
    G.beast('mog', spot(L, 2).x(-0.3, 4.6), 0, spot(L, 2).s(4.6), spot(L, 2).u(52, 4.6) / 200, {
      id: 'mog2',
      seed: 2,
    });
}

// The talks, and a joust in front of them. The snail always wins
export const JOUST = 9;
function lists(G, S) {
  const { L, t } = G,
    calm = S.calm,
    tall = L.tall,
    c = spot(L, 3),
    q = L.tilt,
    z = L.fh / (tall ? 560 : 552),
    W = q.w + 0.25,
    s = c.s(W),
    kn = c.u((tall ? 104 : 164) * z, W) / 330,
    sn = c.u((tall ? 70 : 108) * z, W) / 200,
    X = (f) => c.x(f, W);
  G.list.push(
    ...L.cloths.map((o) => ({
      name: 'cloth',
      x: o.x,
      y: o.y,
      s: o.s - 0.008,
      k: o.k,
      kx: o.kx || 1,
      rot: 0,
      flip: 0,
      free: 0,
      a: 1,
      px: 0.5,
      py: 0,
      seed: o.y,
      wave: 0,
    })),
  );
  {
    const a = 1 - reads(S, 3);
    if (a > 0.02)
      L.cloths.forEach((o, i) =>
        G.put('scrawl', o.x, o.y + 62 * o.k, o.s - 0.01, o.k * 1.15, { a, kx: o.kx || 1, flip: i % 2 }),
      );
  }
  const b = calm ? 2.6 : (S.stay[3] + 7.2) % JOUST,
    run = smooth(0, 3, b) ** 1.6,
    hit = b - 3,
    back = smooth(6.6, 8.6, b),
    fly = clamp(hit / 1.15),
    air = hit > 0 && hit < 1.15,
    down = hit >= 1.15 && b < 6.6,
    kx = hit < 0 ? mix(-0.78, -0.13, run) : b < 6.6 ? mix(-0.13, -0.62, fly) : mix(-0.62, -0.78, back),
    sx = mix(0.52, 0.22, run) + (hit > 0 ? 0.3 * back : 0),
    y = air ? sin(fly * PI) * c.u((tall ? 120 : 150) * z, W) : 0,
    spin = air ? fly * TAU * 1 : down ? 0 : 0;
  G.beast('snail', X(sx), 0, s, sn, {
    id: 'champ',
    fierce: hit < 0.3 ? 1 : 0,
    go: hit < 0 || back > 0 ? t * 1.1 : undefined,
    seed: 1,
  });
  G.held('lance2', 'snail', [70, 120], X(sx), 0, s - 0.004, sn * 1.15, {
    flip: 1,
    px: 0.8,
    py: 0.5,
    rot: hit > 0.3 && back < 0.5 ? (L.stack ? -0.45 : -1.0) : -0.02,
  });
  if (hit > 0.3 && back < 0.4)
    G.put('flagB', X(sx) - (L.stack ? 186 : 70) * sn, (L.stack ? 236 : 330) * sn, s - 0.003, sn * 1.0, {
      px: 0,
      wave: 0.12,
      rot: 0.1,
    });
  G.beast('knight', X(kx), y + (down ? 0 : 0), s, kn, {
    id: 'charger',
    go: hit < 0 || (back > 0 && back < 1) ? t * 2.3 : undefined,
    lean: hit < 0 ? -0.12 : 0,
    rot: spin + (down ? 1.35 * (1 - smooth(5.6, 6.4, b)) : 0),
    shut: down && b < 5.6,
    fly: air ? 1 : 0,
    armF: air ? 1.5 : 0.1,
    armB: air ? 1.7 : undefined,
    seed: 2,
  });
  if (hit < 0 || back > 0.2) {
    G.held('lance', 'knight', [172, 196], X(kx), 0, s - 0.004, kn, {
      px: 0.2,
      py: 0.5,
      rot: 0.02 + 0.03 * sin(t * 9),
    });
  } else G.put('lance', X(kx) + 0.2, 0.03, s - 0.02, kn, { rot: 0.04, py: 0.5 });
  if (!(hit >= 0) || b > 6.6)
    G.held('shield', 'knight', [120, 246], X(kx), 0, s - 0.005, kn * 0.74, { py: 0 });
  if (down && b < 5.8)
    for (let i = 0; i < 4; i++)
      G.put(
        'dizzy',
        X(kx) - 200 * kn + cos(t * 4 + i * 1.571) * 60 * kn,
        175 * kn + sin(t * 4 + i * 1.571) * 18 * kn,
        s - 0.01,
        kn * 0.9,
        { py: 0.5, rot: t },
      );
  const cheer = hit > 0 && b < 6 ? 1 : 0;
  for (const [f, w, kind, h, sd] of tall
    ? [
        [-0.74, 5.9, 'hare', 74, 1],
        [-0.42, 6.3, 'mog', 50, 2],
        [0.36, 6.2, 'mason', 72, 3],
        [0.68, 6.5, 'hedgehog', 46, 4],
      ]
    : [
        [-0.9, 4.9, 'hare', 104, 1],
        [-0.7, 5.3, 'mason', 100, 2],
        [-0.5, 5.0, 'mog', 72, 3],
        [-0.33, 5.6, 'hedgehog', 60, 4],
        [0.33, 5.2, 'hare', 98, 5],
        [0.47, 5.7, 'mog', 66, 6],
        [0.9, 4.9, 'mason', 104, 7],
      ]) {
    const k = c.u(h * z, w) / { hare: 330, mason: 330, mog: 200, hedgehog: 150 }[kind],
      x = c.x(f, w),
      hop = cheer * abs(sin(t * 7 + sd)) * 50 * k;
    G.beast(kind, x, hop, c.s(w), k, {
      id: 'fan' + sd,
      seed: sd,
      flip: sd % 2,
      ...(kind === 'hare' || kind === 'mason'
        ? {
            armF: cheer ? 1.5 + 0.4 * sin(t * 13 + sd) : undefined,
            armB: cheer ? 1.8 - 0.4 * sin(t * 13 + sd) : undefined,
          }
        : {}),
    });
    if (sd % 3 === 1) {
      const h0 = (kind === 'hedgehog' ? 130 : 250) * k + hop,
        r = 0.12 * sin(t * (cheer ? 9 : 1.6) + sd);
      G.put('pole', x + 60 * k, h0 * 0.4, c.s(w) - 0.004, k * 0.72, { rot: r });
      G.put(
        sd % 2 ? 'flagB' : 'flagR',
        x + 60 * k - sin(r) * 210 * k,
        h0 * 0.4 + 205 * k,
        c.s(w) - 0.005,
        k * 0.78,
        { px: 0, wave: 0.12, seed: sd },
      );
    }
  }
  const m = [tall ? 0.8 : 0.69, tall ? 5.3 : 4.7];
  {
    const k = c.u((tall ? 96 : 140) * z, m[1]) / 330;
    G.beast('cat', c.x(...m), 0, c.s(m[1]), k, { id: 'band', seed: 3 });
    notes(G, c.x(...m) - 60 * k, 330 * k, c.s(m[1]), k, t);
  }
  {
    const top = L.line.top,
      fl = tall ? [-0.88, 0.88] : [-0.93, -0.3075, 0.3075, 0.93];
    fl.forEach((f, i) =>
      G.put(
        i % 2 ? 'flagR' : 'flagG',
        c.x(f, 2.15),
        top + c.u(26, 2.15),
        L.line.s - 0.005,
        c.u(tall ? 44 : 84, 2.15) / 200,
        { px: 0, wave: 0.11, seed: i, flip: 0 },
      ),
    );
  }
}

// The writing. The goose is the only one here who can read, and reads whichever book you point at
function library(G, S) {
  const { L, t } = G,
    tall = L.tall,
    e = spot(L, 4),
    blank = 1 - reads(S, 4);
  if (blank > 0.02)
    L.books.forEach((o, i) =>
      G.put('scrawl', o.x, o.y + 50 * o.k, o.s - 0.01, o.k * 0.7, { a: blank, kx: o.kx || 1, flip: i % 2 }),
    );
  const z = L.fh / (tall ? 560 : 552),
    w = tall ? 4.0 : L.short ? 5.2 : 3.1,
    x = e.x(tall ? 0.5 : L.short ? -0.78 : -0.71 * L.fit, w),
    s = e.s(w),
    k = e.u((tall ? 138 : L.short ? 190 : 318) * z, w) / 320,
    at = S.read >= 0 ? L.books[S.read] : null,
    tx = at ? at.x - x : tall ? -1 : 1,
    ty = at ? at.y + 0.3 - 230 * k : 0,
    a = at ? clamp(Math.atan2(ty, abs(tx)), -0.6, 0.8) : -0.25 + 0.1 * sin(t * 0.5),
    flip = tall ? 1 : 0;
  S.crane = S.crane === undefined || S.calm ? a : S.crane + (a - S.crane) * min(1, S.dt * 4);
  G.beast('goose', x, 0, s, k, {
    id: 'reader',
    flip,
    neck: -0.16 + S.crane * -0.22,
    look: -0.1 + S.crane * 0.7,
    seed: 1,
  });
  if (!tall) {
    const kb = k * 0.62;
    G.put('codexB', x + 128 * k, 60 * k, s - 0.02, kb, { rot: -0.1 + 0.015 * sin(t), py: 0 });
  }
  for (const [f, w2, h, sd] of tall
    ? [
        [0.24, 5.0, 48, 1],
        [0.74, 5.1, 48, 2],
      ]
    : [
        [-0.4, 4.0, 62, 1],
        [-0.3, 4.4, 60, 2],
        [-0.52, 4.6, 58, 3],
      ])
    G.beast('gosling', e.x(f, w2), 0, e.s(w2), e.u(h * z, w2) / 100, {
      id: 'pupil' + sd,
      seed: sd,
      flip: tall ? 0 : 1,
      go: 0,
    });
  if (!tall) {
    G.beast('hedgehog', e.x(0.66, 4.5), 0, e.s(4.5), e.u(66 * z, 4.5) / 150, {
      id: 'hog4',
      flip: 1,
      seed: 5,
    });
    G.beast('mog', e.x(0.28, 4.9), 0, e.s(4.9), e.u(70 * z, 4.9) / 200, { id: 'mog4', seed: 6 });
  }
}
