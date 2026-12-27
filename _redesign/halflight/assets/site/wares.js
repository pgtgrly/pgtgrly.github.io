/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On the sunny side, a sign in rolled brass. In the shade the same edges
// carry the pen line. A little row of clockwork toys turns on the counter.
import { apps } from './apps.js';
import { loops, strips } from './marks.js';
import { spelling } from './words.js';
import { Make, MAT, letters } from './make.js';
import { M } from './gl.js';
const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
const blue = '#246bd3',
  ruby = '#e84429',
  gold = '#ffbc2e',
  white = '#fff2c7',
  mint = '#00c9b3';
let showing, hasWord;
export function word() {
  if (showing !== apps.app) {
    showing = apps.app;
    hasWord = !!spelling(showing).before;
  }
  return hasWord;
}
function paint(m, x, y) {
  if (m === 'attract') return y > 0.2 ? white : x < 0 ? ruby : blue;
  if (m === 'orbit') return Math.hypot(x, y) < 0.18 || y > 0.14 ? gold : '#9464ed';
  if (m === 'pour') return y < -0.17 ? gold : mint;
  return blue;
}
function brass(mk, app) {
  const face = (x, y) => [x * 1.52, y * 1.52, 0.19];
  strips(app, 2.7, [-0.17, 0.2], (strip, x, y) => {
    mk.poly(
      strip.map(([u, v]) => face(u, v)),
      Z,
      { col: paint(app.motion, x, y), mat: MAT.enamel },
    );
  });
  for (const path of loops(app, 2.7)) {
    const loop = path.map(([x, y]) => face(x, y));
    loop.push(loop[0]);
    for (let i = 1; i < loop.length; i++) {
      const a = loop[i - 1],
        b = loop[i];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy);
      if (l < 0.00001) continue;
      mk.poly([a, [a[0], a[1], 0.03], [b[0], b[1], 0.03], b], [dy / l, -dx / l, 0], {
        mat: MAT.metal,
        col: '#ba601a',
      });
      mk.edge(a, b, Z, { wide: 2, kind: 1, over: 0 });
    }
    mk.pipe(loop, 0.021, { n: 5, col: gold, mat: MAT.metal, ink: null, paint: null });
  }
}
function toy(mk, m, i) {
  const c = paint(m, (i - 2) / 5, (i - 2) / 7);
  const pin = { col: gold, mat: MAT.metal, ink: null, paint: null, n: 5 };
  mk.pipe(
    [
      [0, -0.2, 0],
      [0, 0.015, 0],
    ],
    0.019,
    pin,
  );
  const points = m === 'orbit' ? 4 : m === 'attract' ? 6 : 8;
  const shape = Array.from({ length: points }, (_, j) => {
    const a = (2 * Math.PI * j) / points;
    return [Math.sin(a) * 0.145, Math.cos(a) * 0.165, 0.05];
  });
  mk.poly(shape.slice().reverse(), Z, { mat: MAT.metal, col: c });
  mk.pipe([...shape, shape[0]], 0.016, pin);
  mk.pipe(
    [
      [0, 0, 0.048],
      [0, 0, 0.085],
    ],
    0.045,
    { ...pin, col: white },
  );
  for (let j = 0; j < points; j += 2) mk.edge(shape[j], [0, 0, 0.075], Z, { wide: 1.5, kind: 1 });
}
// Only this small draw set is replaced on an app change, never the square.
export function wares(cast, draw) {
  const app = apps.app;
  if (!app || cast.stock === app) return;
  cast.stock = app;
  if (cast.set) draw.discard(cast.set);
  const mk = new Make(19, 2048);
  mk.m = cast.cart;
  letters(mk, app.name, [1.1, 0.64, 0.2], X, Y, 0.23, '#17305a', {
    center: true,
    wide: 1.93,
    half: 1.1,
    line: 0,
    mat: MAT.enamel,
  });
  mk.m = null;
  if (!word()) {
    mk.bone = cast.emblem;
    brass(mk, app);
    cast.toys.forEach((b, i) => {
      mk.bone = b;
      toy(mk, app.motion, i);
    });
  }
  cast.set = draw.load(mk);
}
export function wind(cast, draw, t, D) {
  const m = apps.app?.motion;
  const time = cast.still ? 0 : t;
  const turned = cast.fuseT !== undefined;
  const spin = cast.still
    ? turned
      ? 0.45
      : 0
    : 0.055 * Math.sin(time * 1.7) + (turned ? Math.sin(Math.min(1, cast.fuseT / 1.5) * Math.PI) * 0.6 : 0);
  draw.bone(cast.emblem, M.mul(D, M.rz(spin)));
  cast.toys.forEach((b, i) => {
    const d = i - 2,
      a = time * 2 + i * 0.84;
    let x = 1.12 + d * 0.418,
      y = 1.35,
      rot = a;
    if (m === 'attract') {
      x -= d * (0.02 + 0.023 * Math.sin(time * 3));
      y += 0.06 * Math.sin(time * 2 + Math.abs(d));
    } else if (m === 'orbit') {
      y += 0.08 * Math.cos(a);
      rot *= 1.8;
    } else {
      y += 0.18 * (0.5 + 0.5 * Math.sin(a));
      rot = 0.12 * Math.sin(a);
    }
    draw.bone(b, M.all(cast.cart, M.at(x, y, -0.1), M.rz(rot + spin)));
  });
}
