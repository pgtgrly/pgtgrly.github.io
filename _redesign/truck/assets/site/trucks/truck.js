/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One truck, seen mostly from behind: boards, chrome, chains, tassels, tyres. z = 0 is the back board, and it goes away from you towards -z.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, join, paint, ring } from '../kit/geo.js';
import { mix, TAU } from '../kit/shape.js';
import { back } from '../boards/back.js';
import { beam, crown, door, flap, gate, plate, side } from '../boards/trims.js';
import { amberM, bulbs, chromeM, dark, enamel, lampM, rubber, solidM } from './materials.js';
import { crownG, dome, plane, rim, wheel } from './shapes.js';
import { tassels } from './tassels.js';

const FLOOR = 1.5; // how high the back board begins
const LONG = 6.2;
const GATE = 0.5;

// what several trucks share is painted once
const kept = {};
const once = (key, make) => (kept[key] ??= make());
// Only seen in steep perspective, or on a truck going the other way.
const length = Math.round(Math.min(1216, Math.max(864, Math.max(innerWidth, innerHeight))));
export const flank = (v) => once(`side${v}`, () => enamel(side(620, 200, length, v)));
export const shared = () =>
  new Set([...wheel, ...Object.values(kept), amberM, ...bulbs, chromeM, dark, lampM, rubber, solidM]);

/* What the parts below are handed: the group, its measures, and three heaps that end up as one mesh each. */
class Build {
  constructor(kind, w, h, px) {
    Object.assign(this, { kind, w, h, px, W: w / 2, top: FLOOR + h, g: new T.Group() });
    this.chrome = [];
    this.tint = [];
    this.iron = [];
  }
  add(geom, mat, x = 0, y = 0, z = 0, shadow = true) {
    const m = new T.Mesh(geom, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    this.g.add(m);
    return m;
  }
  close() {
    this.add(join(this.chrome), chromeM);
    this.add(join(this.tint), solidM);
    this.add(join(this.iron), dark);
    return this.g;
  }
}

/* ---- what you read: the back, the crown over it, the gate and the bumper under it ---- */
function boards(b) {
  const { kind, w, h, px, top, g } = b;
  const art = back(kind, w * 100, h * 100, px, h > w * 0.8);
  Object.assign(g.userData, { y0: FLOOR, bh: h, field: art.field, planks: art.planks });
  g.userData.board = b.add(plane(w, h), enamel(art.board), 0, FLOOR + h / 2);
  b.add(new T.BoxGeometry(w - 0.02, h, LONG), dark, 0, FLOOR + h / 2, -LONG / 2 - 0.02);
  if (kind !== 'studio') {
    const [cw, ch] = [w + 0.16, 0.56];
    const paper = enamel(crown(kind, cw * 100, ch * 100, Math.round(px * 0.7)));
    b.add(crownG(cw, ch), [paper, chromeM], 0, top - 0.01, -0.03);
    b.chrome.push(at(rim(cw, ch, 0.02, 0.03), 0, top - 0.01, 0));
  }
  const gm = enamel(gate(kind, w * 100, GATE * 100, Math.round(px * 0.8)));
  b.add(plane(w, GATE), gm, 0, FLOOR - 0.06 - GATE / 2, 0.03);
  b.add(new T.BoxGeometry(w, GATE + 0.02, 0.05), dark, 0, FLOOR - 0.06 - GATE / 2);
  b.add(
    box(w * 1.02, 0.26, 0.12, 0.02),
    once('beam', () => enamel(beam(300, 26, 1024))),
    0,
    0.74,
    0.1,
  );
  const says = { studio: '* * * *', name: 'OK' }[kind] ?? 'STOP';
  b.add(
    plane(0.62, 0.17),
    once(`plate${says}`, () => enamel(plate(says, 62, 17, 512))),
    0,
    0.74,
    0.165,
  );
}

/* ---- posts, rails and studs ---- */
function chromework({ w, h, W, top, chrome }) {
  for (const s of [-1, 1])
    chrome.push(
      at(can(0.045, 0.045, h + 0.52, 16), s * W, FLOOR + h / 2 - 0.26, 0.03),
      at(ball(0.075, 18, 12), s * W, top + 0.06, 0.03),
      at(can(0.02, 0.05, 0.1, 14), s * W, top + 0.15, 0.03),
      at(ball(0.035, 12, 8), s * W, top + 0.22, 0.03),
    );
  for (const y of [top, FLOOR - 0.03, FLOOR - 0.06 - GATE])
    chrome.push(at(can(0.028, 0.028, w, 12), 0, y, 0.035, 0, 0, Math.PI / 2));
  const [nx, ny] = [Math.round(w / 0.155), Math.round(h / 0.155)];
  for (let i = 1; i < nx; i++)
    for (const y of [top - 0.118, FLOOR + 0.118]) chrome.push(dome(0.018, -W + (w * i) / nx, y, 0.004));
  for (let i = 1; i < ny; i++)
    for (const s of [-1, 1]) chrome.push(dome(0.018, s * (W - 0.118), FLOOR + (h * i) / ny, 0.004));
}

/* ---- latches, and chains with little tin hearts on them ---- */
const heart = () =>
  Array.from({ length: 13 }, (_, k) => {
    const a = (k / 12) * TAU;
    return new T.Vector2(
      Math.sin(a) ** 3 * 0.04,
      (0.8 * Math.cos(a) - 0.3 * Math.cos(2 * a) - 0.1 * Math.cos(3 * a)) * 0.045,
    );
  });
function chains({ W, tint }) {
  for (const s of [-1, 1]) {
    tint.push(paint(at(box(0.07, 0.2, 0.05, 0.012), s * (W - 0.16), FLOOR - 0.05, 0.06), '#d8dde2', 0.15, 1));
    for (let i = 0; i < 26; i++) {
      const t = (i + 0.5) / 26;
      const [x, y] = [mix(s * (W - 0.1), s * 0.42, t), 0.6 - 0.17 * Math.sin(t * Math.PI)];
      const link = new T.TorusGeometry(0.022, 0.007, 6, 10);
      tint.push(paint(at(link, x, y, 0.17, i % 2 ? Math.PI / 2 : 0, 0, 0.3 * s), '#cfd4da', 0.18, 1));
      if (i % 4 !== 2) continue;
      const tin = new T.ExtrudeGeometry(new T.Shape(heart()), { depth: 0.012, bevelEnabled: false });
      tint.push(paint(at(tin, x, y - 0.075, 0.165), i % 8 === 2 ? '#d4121c' : '#ffc414', 0.15, 0.6));
    }
  }
}
function lamps(b) {
  for (const s of [-1, 1])
    for (const [dx, m] of [
      [0.16, lampM],
      [0.4, amberM],
    ]) {
      const l = b.add(dome(0.075, 0, 0, 0, [20, 8]), m, s * (b.W - dx), 0.74, 0.165, false);
      l.scale.z = 0.5;
      b.chrome.push(at(ring(0.085, 0.014, 26, 8), s * (b.W - dx), 0.74, 0.165));
    }
}

/* ---- underneath: frame, axle, springs, flaps, wheels ---- */
function under(b) {
  const { w, W, g, iron } = b;
  iron.push(
    at(box(0.14, 0.2, LONG + 1.6), -0.45, 0.98, -LONG / 2),
    at(box(0.14, 0.2, LONG + 1.6), 0.45, 0.98, -LONG / 2),
    at(can(0.07, 0.07, w * 0.7, 12), 0, 0.55, -1.5, 0, 0, Math.PI / 2),
    at(ball(0.2, 16, 12), 0, 0.55, -1.5),
  );
  const mud = once('flap', () => enamel(flap(60, 56, 256)));
  g.userData.wheels = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      iron.push(at(box(0.08, 0.025, 1.3 - i * 0.26), s * 0.62, 0.72 - i * 0.03, -1.5));
    b.add(plane(0.62, 0.56), mud, s * (W - 0.38), 0.44, -0.62);
    // two and two at the back, one each side in front
    for (const [z, k] of [
      [-1.5, 0],
      [-1.5, 1],
      [-6.9, 0],
    ]) {
      const q = new T.Group();
      q.position.set(s * (W - 0.2 - k * 0.32), 0.53, z);
      q.add(new T.Mesh(wheel[0], rubber));
      if (!k) q.add(new T.Mesh(wheel[1], solidM));
      for (const o of q.children) o.castShadow = true;
      g.add(q);
      g.userData.wheels.push(q);
    }
  }
}

/* ---- the long painted sides, and a little cab beyond them ---- */
function sides(b, v) {
  const { w, h, W, top, chrome, tint } = b;
  const long = (y, s) => at(can(0.03, 0.03, LONG, 10), s * (W + 0.01), y, -LONG / 2, Math.PI / 2);
  const doors = once('door', () => enamel(door(170, 190, 512)));
  for (const s of [-1, 1]) {
    b.add(plane(LONG, h), flank(v), s * (W + 0.005), FLOOR + h / 2, -LONG / 2 - 0.02).rotation.y =
      (s * Math.PI) / 2;
    for (let i = 0; i <= 5; i++)
      chrome.push(at(can(0.03, 0.03, h, 10), s * (W + 0.01), FLOOR + h / 2, -0.02 - (i * LONG) / 5));
    chrome.push(long(top, s), long(FLOOR, s));
    tint.push(
      paint(at(box(0.03, 0.3, LONG * 0.55, 0.01), s * (W - 0.04), 1.18, -3.9), '#ffc917', 0.3),
      paint(at(box(0.4, 0.4, 0.9, 0.03), s * (W - 0.3), 1.0, -3.6), '#c9141b', 0.25),
    );
    // the cab's door, its window frame and its mirror
    const x = s * (w * 0.46 + 0.03);
    const z = -LONG - 1.05;
    b.add(plane(1.7, 1.9), doors, s * (w * 0.46 + 0.012), 1.95, z).rotation.y = (s * Math.PI) / 2;
    chrome.push(
      at(box(0.05, 0.05, 0.9), x, 2.86, z),
      at(box(0.05, 0.05, 0.9), x, 2.16, z),
      at(box(0.05, 0.74, 0.05), x, 2.51, z + 0.43),
      at(box(0.05, 0.74, 0.05), x, 2.51, z - 0.43),
      at(can(0.012, 0.012, 0.5, 8), s * (w * 0.5 + 0.16), 2.8, z - 0.75, 0, 0, Math.PI / 2),
      at(box(0.24, 0.4, 0.05, 0.02), s * (w * 0.5 + 0.42), 2.7, z - 0.75),
    );
  }
  tint.push(paint(at(box(w * 0.92, 1.9, 1.7, 0.1), 0, 1.95, -LONG - 1.05), '#ee4419', 0.25));
  b.add(crownG(w * 1.02, 0.75), flank(v), 0, Math.max(top - 0.2, 2.95), -LONG - 0.3);
}

/* ---- what swings and blinks: bulbs, tassels under every edge, black plaits for luck ---- */
function trims(b) {
  const { w, W, top, g } = b;
  for (let q = 0; q < 4; q++) {
    const row = [];
    for (let i = q; i < 40; i += 4)
      row.push(at(ball(0.02, 8, 6), mix(-W + 0.08, W - 0.08, i / 39), FLOOR - 0.03, 0.075));
    b.add(join(row), bulbs[q], 0, 0, 0, false);
  }
  g.add(
    tassels(Math.round(w / 0.105), (t) => [mix(-W + 0.06, W - 0.06, t), FLOOR - 0.56, 0.06], 0.95),
    ...[-1, 1].map((s) =>
      tassels(Math.round(LONG / 0.14), (t) => [s * (W + 0.05), FLOOR - 0.03, -0.1 - t * (LONG - 0.2)], 1.1),
    ),
  );
  const plaits = tassels(2, () => [0, 0, 0], 1, ['#101014']);
  const m = new T.Matrix4();
  [-1, 1].forEach((s, i) => {
    m.makeScale(1.25, 3.1, 1.25).setPosition(s * (W + 0.07), top - 0.02, 0.07);
    plaits.setMatrixAt(i, m);
  });
  g.add(plaits);
}

/* kind: which back, see boards/back.js. w wide, h the height of the back board, px how finely it is painted, v which sides */
export function truck(kind, w, h, px, v = 0) {
  const b = new Build(kind, w, h, px);
  boards(b);
  chromework(b);
  chains(b);
  lamps(b);
  under(b);
  sides(b, v);
  trims(b);
  return b.close();
}
