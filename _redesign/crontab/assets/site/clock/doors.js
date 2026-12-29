/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The doors: green lacquer outside with a gold emblem, white enamel inside for the words. Most open like a cupboard; the
// studio's, and all of them on a phone, fall forward like a stage front.
import * as T from '../kit/three.min.js';
import { TAU, rng } from '../kit/shape.js';
import { printed } from '../kit/press.js';
import { at, box, can, drawn, join, mesh } from '../kit/geo.js';
import { lathe as turn, bezel } from '../parts/shapes.js';
import { enamel, kiln, pillow, small } from '../parts/enamel.js';
import { tiles, speller } from '../speller.js';
import { apps } from '../apps.js';
import { draw } from '../marks.js';
import { star } from './dials.js';
import { phone, tall } from './page.js';
import { gold } from './stuffs.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const GOLD = '#e2b45a';
const LINES = ['#8a5a17', '#d2461c', '#8f1d2c', '#2f6b4a', '#2f5f9e'];
const screw = new T.Group();
screw.add(
  mesh(
    at(
      turn(
        [
          [0, 0.022],
          [0.022, 0.02],
          [0.031, 0.012],
          [0.034, 0],
        ],
        20,
      ),
      0,
      0,
      0,
      -Math.PI / 2,
    ),
    gold,
    { cast: false },
  ),
  mesh(
    at(box(0.05, 0.007, 0.006, 0.001), 0, 0, -0.0215, 0, 0, 0.7),
    new T.MeshStandardMaterial({ color: '#1a0f04' }),
    { cast: false },
  ),
);

/* ---- outside ---- */
const line = (c, ...p) => {
  c.beginPath();
  p.forEach(([x, y], k) => c[k ? 'lineTo' : 'moveTo'](x, y));
  c.stroke();
};
const disc = (c, x, y, r) => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
};
const EMBLEMS = [
  function hammer(c) {
    line(c, [-60, 70], [30, -30]);
    c.save();
    c.translate(42, -42);
    c.rotate(-Math.PI / 4);
    c.fillRect(-52, -24, 104, 48);
    c.restore();
  },
  function bomb(c) {
    disc(c, -10, 24, 62);
    line(c, [34, -22], [56, -48]);
    star(c, 70, -66, 62, GOLD);
  },
  function microphone(c) {
    c.beginPath();
    c.roundRect(-32, -82, 64, 100, 32);
    c.fill();
    c.beginPath();
    c.arc(0, -14, 56, 0, Math.PI);
    c.stroke();
    line(c, [0, 42], [0, 80]);
    line(c, [-36, 82], [36, 82]);
  },
  function feather(c) {
    c.beginPath();
    c.moveTo(-64, 78);
    c.quadraticCurveTo(-30, -60, 72, -84);
    c.quadraticCurveTo(62, 20, -34, 44);
    c.fill();
  },
  function envelope(c) {
    c.lineWidth = 11;
    c.strokeRect(-78, -52, 156, 104);
    line(c, [-76, -50], [0, 12], [76, -50]);
  },
];
// a tile of the game, left and right of the bomb where there is room
const tile = (c, letter) => {
  c.lineWidth = 11;
  c.strokeRect(-68, -68, 136, 136);
  small(c, letter, 0, 2, 82, { width: 15, color: GOLD });
};
const front = (i, w, h, big) => {
  const W0 = big ? (lowPower ? 640 : 1024) : lowPower || phone ? 256 : 384;
  // Only the studio door changes its paint when the visitor turns the dial.
  const coat = i === 1 ? drawn : printed;
  const map = coat(W0, Math.round((W0 * h) / w), (c, W, H) => {
    const k = W / w;
    c.fillStyle = '#1c4b4c';
    c.fillRect(0, 0, W, H);
    const q = rng(i * 3 + 1);
    for (let a = 0; a < 500; a++) {
      c.fillStyle = q() < 0.5 ? '#ffffff08' : '#0000000c';
      c.fillRect(q() * W, q() * H, 1 + q() * 60, 1 + q() * 2);
    }
    c.strokeStyle = '#d8a548';
    for (const [inset, wide] of [
      [0.1, 0.018],
      [0.145, 0.006],
    ]) {
      c.lineWidth = k * wide;
      c.strokeRect(k * inset, k * inset, W - 2 * k * inset, H - 2 * k * inset);
    }
    const size = (k / 210) * (tall ? 1.3 : 1);
    const word = apps.app === speller;
    const sides = big && word && tiles.length > 1 ? [tiles[0].letter, null, tiles.at(-1).letter] : [null];
    sides.forEach((letter, n) => {
      c.save();
      c.translate(W / 2 + (n - (sides.length - 1) / 2) * 1.62 * k, H * 0.47);
      c.scale(size, size);
      Object.assign(c, {
        strokeStyle: GOLD,
        fillStyle: GOLD,
        lineCap: 'round',
        lineJoin: 'round',
        lineWidth: 13,
      });
      if (letter) tile(c, letter);
      else if (i === 1 && apps.app && !word) draw(c, apps.app, 0, 0, 188);
      else EMBLEMS[i](c);
      c.restore();
    });
  });
  // Only this leaf belongs to the studio. Its face is the first bit
  // of the clock that comes back when somebody winds it home.
  if (i === 1) apps.onFrame(() => map.repaint());
  return map;
};

/* ---- one leaf: gold core, lacquer in front, enamel behind ---- */
const fired = (R, h, seed) =>
  kiln(R.leaf[0], h, R.i * 7 + seed, {
    size: R.flap && !tall ? 1280 : phone ? 512 : 640,
    line: LINES[R.i],
    chips: 6,
  });
function leafOf(R, w, h, seed) {
  const lacquer = new T.MeshPhysicalMaterial({
    map: front(R.i, w, R.flap ? R.h : h, R.i === 1 && !tall),
    roughness: 0.38,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
  });
  const white = enamel(fired(R, R.leaf[1], seed), { roughness: 0.2 });
  const out = mesh(new T.PlaneGeometry(w, h), lacquer, { cast: false });
  const inn = mesh(pillow(w - 0.02, h - (R.flap ? 0 : 0.02)), white, { cast: false });
  out.position.z = 0.025;
  inn.position.z = -0.0255;
  inn.rotation.y = Math.PI;
  const g = new T.Group();
  g.add(mesh(new T.BoxGeometry(w, h, 0.046), gold), out, inn);
  return { g, white };
}
const screws = (d, places, s) => {
  const all = [];
  for (const [x, y] of places) {
    const k = screw.clone();
    k.scale.setScalar(s);
    k.position.set(x, y, -0.05);
    d.add(k);
    all.push(k);
  }
  return all;
};
function cupboard(R) {
  const hw = R.w / 2 - 0.008;
  return [-1, 1].map((s) => {
    const d = new T.Group();
    d.position.set((s * R.w) / 2, R.h / 2, 0.05);
    const leaf = leafOf(R, hw, R.h - 0.02, s + 2).g;
    const edge = mesh(join([bezel(0, 0, hw - 0.03, R.h - 0.05, 0.02, -0.028, 0.014)]), gold);
    leaf.position.x = edge.position.x = (-s * hw) / 2;
    d.add(leaf, edge);
    screws(
      d,
      [-1, 1].flatMap((a) =>
        [-1, 1].map((b) => [(-s * hw) / 2 + a * (hw / 2 - 0.062), b * (R.h / 2 - 0.072)]),
      ),
      1,
    );
    for (const y of [-0.72, 0, 0.72]) {
      const hinge = mesh(can(0.035, 0.035, 0.22, 12), gold);
      hinge.position.y = y;
      d.add(hinge);
    }
    return { d, s, hw };
  });
}
function flap(R) {
  const d = new T.Group();
  d.position.set(0, 0, tall ? 0.15 : 0.02);
  const { g: b, white } = leafOf(R, R.w - 0.02, 1, 1);
  b.position.y = 0.5;
  d.add(b);
  const across = tall ? [] : R.i === 1 ? [-1, 0, 1] : [-1, 1];
  const row = (y) =>
    screws(
      d,
      across.map((a) => [a * (R.w / 2 - 0.12), y]),
      1.3,
    );
  row(0.1);
  const low = row(R.leaf[1] - 0.1);
  let was = R.leaf[1];
  // as long as the words need it to be
  const stretch = (h) => {
    R.leaf[1] = h;
    for (const k of low) k.position.y = h - 0.1;
    if (Math.abs(h / was - 1) < 0.04) return;
    white.map.dispose();
    white.map = fired(R, h, 1);
    was = h;
  };
  return [{ d, b, s: 0, stretch }];
}
// s: -1 and 1 for the two leaves of a cupboard, 0 for a flap, whose board b grows as it falls
export const doors = (R) => (R.flap ? flap(R) : cupboard(R));
