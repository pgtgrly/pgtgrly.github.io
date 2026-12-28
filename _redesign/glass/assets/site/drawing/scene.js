/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's picture: its bomb on one disc, one of its apps on the other, and letters along the foot. Every bang brings it back in
// other colours; another app brings another picture and another strip along the foot.
//
// `car.show` says what to draw: { face: how many bangs there have been, late: whether the bang has brought the rest of the letters, app }
// `car.stage` says where things came to be: { bomb: { x, y, r }, star, fuse: points, app: { x, y, r }, foot: [x, y, w, h], floor }
import { rng, TAU } from '../kit/shape.js';
import { loops } from '../marks.js';
import { game, tiles } from '../speller.js';

const SKIES = [
  ['navy', 'cobalt', 'violet'],
  ['violet', 'ruby', 'rose'],
  ['teal', 'navy', 'sky'],
  ['ruby', 'orange', 'violet'],
];
// ring, disc, body, line, spark
const BOMBS = [
  ['ivory', 'orange', 'black', 'ivory', 'straw'],
  ['ice', 'cobalt', 'black', 'straw', 'rose'],
  ['straw', 'ruby', 'navy', 'ice', 'gold'],
  ['rose', 'teal', 'violet', 'ivory', 'orange'],
];
const TILT = [0, -0.5, 0.7, Math.PI];
// ring, ground, the mark's own colours, the strip along the foot
const DISHES = [
  { ring: ['ruby', 'straw'], ground: 'teal', mark: ['gold', 'straw', 'milk'], hole: 'navy' },
  { ring: ['cobalt', 'ice'], ground: 'violet', mark: ['ice', 'straw', 'rose'], hole: 'cobalt' },
  { ring: ['violet', 'rose'], ground: 'navy', mark: ['orange', 'gold', 'ice'], hole: 'ruby' },
  { ring: ['green', 'straw'], ground: 'cobalt', mark: ['straw', 'sky', 'milk'], hole: 'teal' },
];

export function scene(car, o) {
  const [x0, y0, w, h] = o.at,
    { face, app } = car.show,
    v = (face + (car.show.at ?? 0)) % 4,
    r = rng(91 + v * 17),
    put = (p, colour, lead) => car.put(p, colour, 'studio', lead),
    count = Math.max(5, tiles.length),
    size = Math.min(w / (count + 0.35), h * 0.21),
    foot = [x0 + (w - size * count) / 2, y0 + 0.035, size * count, size],
    floor = foot[1] + size,
    R = Math.min(w * 0.22, (h - size - 0.1) * 0.35),
    high = y0 + h - R - 0.05,
    bomb = { x: x0 + w * 0.25, y: high, r: R },
    dish = { x: x0 + w * 0.75, y: high, r: R };
  car.stage = { bomb, app: dish, foot, floor };
  rays(car, o, bomb, SKIES[v], r);
  if (app === game) {
    drawBomb(car, bomb, v, r, put);
    drawFuse(car, x0 + w * 0.47);
  } else {
    // Botch still has a place at the sill when there is no wick.
    car.stage.fuse = [[x0 + w * 0.4, floor]];
    rose(car, bomb, app, put);
  }
  if (app) drawApp(car, dish, app, put);
  else rose(car, dish, null, put);
  if (app === game && tiles.length) letters(car, foot, r, put);
  else strip(car, foot, app, put);
  car.lead(car.poly(o.pts), 0.026);
}

// the sky behind the bomb flies apart from it already
function rays(car, o, { x, y, r: R }, [sky, ...bits], r) {
  car.glass(o.path, sky, 'studio');
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + r() * 0.1;
    car.line(x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 0.01);
  }
  for (let j = 1; j < 7; j++) car.lead(car.circle(x, y, R + j * 0.22 + r() * 0.05), 0.01);
  for (let i = 0; i < 60; i++) {
    const a = r() * TAU,
      d = R + r() * 1.5;
    car.glass(car.circle(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.06), bits[i & 1], 'studio');
  }
}

/* the studio's own mark, on a square of 64 with y going down: a cracked bomb whose spark is a cron job's asterisk */
const CAP = [
  [36, 15.5],
  [44, 20.4],
  [40, 26.6],
  [32.4, 21.6],
];
const CRACK = [
  [40.3, 26.2],
  [38.7, 30.6],
  [34.6, 30.2],
  [31.6, 35.2],
  [32, 34.8],
  [35.4, 31.8],
  [39.6, 32.6],
  [43, 28.2],
];
const MOUTH = [
  [17.5, 45.4],
  [21, 43],
  [24, 46.4],
  [27, 43],
  [30, 46.4],
  [33, 43],
  [36.2, 45.4],
];
const EYES = [
  [2.1, 3.3],
  [3, 3],
  [2.1, 3.3],
  [2.1, 1.1],
];
function drawBomb(car, { x, y, r: R }, v, r, put) {
  const [ring, disc, body, line, spark] = BOMBS[v],
    sc = R / 32,
    [c, s] = [Math.cos(TILT[v]), Math.sin(TILT[v])],
    at = (a, b) => {
      const p = (a - 32) * sc,
        q = (32 - b) * sc;
      return [x + p * c - q * s, y + p * s + q * c];
    },
    piece = (pts) => car.poly(pts.map((p) => at(...p))),
    from = (o, a, d) => [o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d],
    spokes = (o, n, d0, d1, loose, lead) => {
      for (let i = 0; i < n; i++) {
        const a = ((i + r() * loose) / n) * TAU;
        car.line(...from(o, a, d0), ...from(o, a, d1), lead);
      }
    };
  put(car.circle(x, y, R), ring, 0.015);
  spokes([x, y], 12 + (v % 3) * 3, R * 0.87, R, 0.3, 0.01);
  put(car.circle(x, y, R * 0.86), disc, 0.006);
  const middle = at(28.5, 36);
  spokes(middle, 9 + v * 2, 0, R * 1.2, 0.4, 0.01);
  put(piece(CAP), body, 0.009);
  // the wick is thinner than any pane, so it is a thread of glass between two leads
  const wick = new Path2D();
  wick.moveTo(...at(39.2, 17.6));
  wick.quadraticCurveTo(...at(40.6, 14.2), ...at(47, 15.6));
  car.lead(wick, 0.022 + sc * 2.4);
  car.A.strokeStyle = '#000';
  car.A.lineWidth = sc * 2.6;
  car.A.stroke(wick);
  const ball = car.circle(...middle, 16.6 * sc);
  put(ball, body);
  car.clip(ball, () => spokes(at(34, 29), 5 + v, 0, sc * 34, 0.5, 0.008));
  put(piece(CRACK), line, 0.006);
  for (const side of [0, 1]) {
    const e = new Path2D();
    e.ellipse(
      ...at(20.6 + side * 11.6, 38 - (v === 2 ? side * 2 : 0)),
      ...EYES[v].map((q) => q * sc),
      TILT[v],
      0,
      TAU,
    );
    put(e, line, 0.006);
  }
  const lip = v === 1 ? MOUTH.map(([a, b]) => [a, 89 - b]) : MOUTH;
  put(piece([...lip, ...lip.map(([a, b]) => [a, b + 2.2]).reverse()]), line, 0.006);
  const star = at(47, 15.5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TILT[v] + Math.PI / 6;
    put(
      car.poly([
        from(star, a - 0.5, 1.7 * sc),
        from(star, a - 0.17, 8 * sc),
        from(star, a + 0.17, 8 * sc),
        from(star, a + 0.5, 1.7 * sc),
      ]),
      i % 2 ? spark : line,
      0.007,
    );
  }
  put(car.circle(...star, 1.9 * sc), 'orange', 0.007);
  car.stage.star = star;
}

// a long fuse hangs from the spark down to where Botch can reach it: a lead, with beads of glass on it
function drawFuse(car, x) {
  const { star, floor, bomb } = car.stage,
    end = [x, floor + 0.17],
    out = [Math.max(star[0], bomb.x + bomb.r) + 0.05, star[1] + 0.02],
    down = [x + 0.06, floor + 0.42];
  const at = (t) => {
    const u = 1 - t;
    return [0, 1].map(
      (i) => u ** 3 * star[i] + 3 * u * u * t * out[i] + 3 * u * t * t * down[i] + t ** 3 * end[i],
    );
  };
  car.stage.fuse = Array.from({ length: 25 }, (_, i) => at(i / 24));
  car.lead(car.poly(car.stage.fuse.slice(3), false), 0.014);
  for (const i of [6, 10, 14, 18, 24])
    car.put(
      car.circle(...at(i / 24), i === 24 ? 0.026 : 0.016),
      i === 24 ? 'orange' : 'straw',
      'studio',
      0.007,
    );
}

// The roundel on Botch's side carries the movement of the game. Every
// leaf is a real separate pane, with lead round its perimeter.
function rose(car, { x, y, r }, app, put) {
  const mode = app?.motion,
    n = mode === 'attract' ? 8 : mode === 'orbit' ? 9 : 12,
    at = (a, d) => [x + Math.cos(a) * d * r, y + Math.sin(a) * d * r],
    palette = DISHES[(car.show.at ?? 0) % DISHES.length],
    foot = (a, d, width) => {
      const gap = (width * Math.PI) / n;
      const path = new Path2D();
      path.moveTo(...at(a, 0.16));
      path.quadraticCurveTo(...at(a - gap, 0.52), ...at(a, d));
      path.quadraticCurveTo(...at(a + gap, 0.68), ...at(a, 0.16));
      path.closePath();
      return path;
    };
  put(car.circle(x, y, r), palette.ring[0]);
  put(car.circle(x, y, r * 0.91), palette.ground);
  for (let i = 0; i < n; i++) {
    const a = (TAU * (i + 0.5)) / n;
    car.line(x, y, ...at(a - Math.PI / n, 1), 0.01);
    let d = 0.81,
      shade = palette.mark[i % 3];
    if (mode === 'attract') {
      d = 0.58 + 0.24 * Math.abs(Math.cos(a));
      shade = Math.cos(a) > 0 ? 'ruby' : 'ice';
    } else if (mode === 'orbit') {
      d = 0.49 + (0.36 * i) / (n - 1);
    } else if (mode === 'pour') {
      d = 0.64 - 0.17 * Math.sin(a);
      shade = i % 2 ? 'sky' : 'ice';
    }
    put(foot(a, d, 1.1), shade, 0.008);
    if (d < 0.73) put(car.circle(...at(a, 0.812), r * 0.048), palette.ring[1], 0.007);
  }
  put(car.circle(x, y, r * 0.19), 'gold');
  put(car.circle(x, y, r * 0.108), 'milk', 0.008);
}

/* an app's mark, leaded. A loop that lies inside another is a hole in it, and gets the ground's darker glass */
function drawApp(car, { x, y, r: R }, app, put) {
  const dish = DISHES[Math.max(0, car.show.at ?? 0) % DISHES.length],
    n = 16;
  put(car.circle(x, y, R), dish.ring[0], 0.015);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      b = a + TAU / n,
      wedge = car.circle(x, y, R, a, b);
    wedge.arc(x, y, R * 0.86, b, a, true);
    wedge.closePath();
    car.glass(wedge, dish.ring[i % 2], 'studio');
    car.line(
      x + Math.cos(a) * R * 0.86,
      y + Math.sin(a) * R * 0.86,
      x + Math.cos(a) * R,
      y + Math.sin(a) * R,
      0.01,
    );
  }
  const ground = car.circle(x, y, R * 0.86);
  put(ground, dish.ground, 0.006);
  car.clip(ground, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3;
      car.line(x, y, x + Math.cos(a) * R, y + Math.sin(a) * R, 0.01);
    }
  });
  const size = R * 1.44,
    outline = loops(app).map((l) => l.map(([a, b]) => [x + a * size, y + b * size])),
    ground2d = outline.map((l) => car.poly(l)),
    inside = (l, i) =>
      outline.filter((_, j) => j !== i && car.C.isPointInPath(ground2d[j], ...device(car, l[0]))).length;
  outline.forEach((l, i) => {
    const deep = inside(l, i) % 2,
      p = ground2d[i];
    put(p, deep ? dish.hole : dish.mark[i % dish.mark.length], 0.012);
    if (!deep) cuts(car, l, p);
  });
}
// where a point of the plan falls on the canvas, which is what isPointInPath asks for
const device = (car, [x, y]) => {
  const m = car.C.getTransform();
  return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
};
// a big piece of glass has to be cut into several
function cuts(car, loop, path) {
  const xs = loop.map((p) => p[0]),
    ys = loop.map((p) => p[1]),
    [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)],
    n = Math.floor((y1 - y0) / 0.13);
  car.clip(path, () => {
    for (let i = 1; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / (n + 1);
      car.line(x0, y - 0.02, x1, y + 0.02, 0.009);
    }
  });
}

/* the letters an app's word is spelled with, or, for an app with nothing to spell, lozenges in its colours */
function letters(car, [X, Y, , size], r, put) {
  const { face, late } = car.show;
  for (const t of tiles) {
    const j = face ? (r() - 0.5) * 0.05 : 0,
      x = X + t.i * size,
      corners = [
        [x, Y],
        [x + size, Y + j],
        [x + size, Y + size + j * 0.4],
        [x, Y + size],
      ];
    put(car.poly(corners), t.late ? (late ? 'gold' : 'ice') : face % 2 ? 'straw' : 'milk', 0.013);
    if (!t.late || late) car.text(t.letter, x + size * 0.1, Y + size * 0.1, size * 0.8, size * 0.8, 1.5);
  }
}
function strip(car, [X, Y, W, size], app, put) {
  const { ring, mark, hole } = DISHES[Math.max(0, car.show.at ?? 0) % DISHES.length],
    n = Math.round(W / size);
  for (let i = 0; i < n; i++) {
    const x = X + i * size,
      m = size / 2;
    put(
      car.poly([
        [x, Y],
        [x + size, Y],
        [x + size, Y + size],
        [x, Y + size],
      ]),
      i % 2 ? hole : ring[0],
      0.011,
    );
    put(
      car.poly([
        [x + m, Y],
        [x + size, Y + m],
        [x + m, Y + size],
        [x, Y + m],
      ]),
      mark[i % mark.length],
      0.009,
    );
    put(car.circle(x + m, Y + m, size * 0.15), ring[1], 0.008);
  }
}
