/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scenery that changes with the app: a painted cloth that winds on behind, and the app's own picture, cut out of brass
// and enamel from its outline in the data. Nothing here knows any app by name.
import * as T from '../kit/three.min.js';
import { TAU, clamp, rng, smooth } from '../kit/shape.js';
import { at, box, join, mesh, drawn } from '../kit/geo.js';
import { BRAND } from '../kit/studio.js';
import { draw } from '../marks.js';
import { game } from '../speller.js';
import { apps } from '../apps.js';
import { bezel, rounded } from '../parts/shapes.js';
import { enamel } from '../parts/enamel.js';
import { gold } from '../clock/stuffs.js';
import { phone, still, tall } from '../clock/page.js';
import { pieces } from './cut.js';
import { AT, R } from './set.js';

/* ---- cloths ---- */
const WIDTH = tall ? 640 : 1024;
const DEEP = -1.54;
const paper = (paint) => drawn(WIDTH, Math.round((WIDTH * R.h) / R.w), paint);
// over the ice, the studio's orange disc in its ivory ring, for a sun
const ice = (c, W, H) => {
  const k = W / R.w;
  const [X, Y, rad] = [W / 2 + AT.bomb * k, H - (AT.ty + 0.98) * k, 0.76 * k];
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#8fd3f2');
  sky.addColorStop(1, '#def5fe');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const haze = c.createRadialGradient(X, Y, rad, X, Y, rad * 2.3);
  haze.addColorStop(0, '#fff3d0');
  haze.addColorStop(1, '#fff3d000');
  c.fillStyle = haze;
  c.fillRect(0, 0, W, H);
  for (const [size, colour] of [
    [1.18, BRAND.ivory],
    [1, BRAND.orange],
  ]) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(X, Y, rad * size, 0, TAU);
    c.fill();
  }
  if (game) {
    c.fillStyle = BRAND.ivory;
    draw(c, game, X, Y - rad * 0.12, rad * 1.53);
  }
  if (!apps.list.length) village(c, (tall ? W : W * 0.56) / 2, H - 0.32 * k, k);
  hills(c, W, H, [
    [0.52, 0.16, '#b9e4f8'],
    [0.34, 0.12, '#ffffff'],
  ]);
  const q = rng(6);
  c.fillStyle = '#ffffffdd';
  for (let a = 0; a < (W * H) / 3600; a++) {
    c.beginPath();
    c.arc(q() * W, q() * H, k * (0.006 + q() * 0.013), 0, TAU);
    c.fill();
  }
};
// If the studio has no apps, the space under the trestle opens
// onto a row of painted houses. Their clock agrees with the watch.
function village(c, x, y, k) {
  const spruces = rng(58);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const roof = (x, y, w, h, tone) => {
    c.fillStyle = tone;
    c.beginPath();
    c.moveTo(x - w, y);
    c.lineTo(x, y - h);
    c.lineTo(x + w, y);
    c.fill();
  };
  for (let i = 0; i < 31; i++) {
    const x = spruces() * 2.8 - 1.4;
    const h = 0.26 + spruces() * 0.49;
    roof(x, 0, 0.14, h, '#649eaa');
    roof(x, -h * 0.53, 0.064, h * 0.49, '#efffff');
  }
  for (const [x, h, wall] of [
    [-0.36, 0.41, '#b34431'],
    [0.43, 0.48, '#a95137'],
    [-0.64, 0.35, '#247386'],
    [0.68, 0.37, '#297179'],
    [0, 0.72, '#336275'],
  ]) {
    c.fillStyle = wall;
    c.fillRect(x - 0.134, -h, 0.268, h);
    roof(x, -h, 0.17, x ? 0.115 : 0.29, '#e05522');
    roof(x, -h - 0.045, 0.139, x ? 0.1 : 0.268, '#fffbe9');
    c.fillStyle = '#ffe7a6';
    for (const d of [-1, 1]) c.fillRect(x + d * 0.06 - 0.025, -0.31, 0.05, 0.09);
  }
  c.beginPath();
  c.arc(0, -0.574, 0.113, 0, TAU);
  c.fill();
  c.strokeStyle = '#1a3a4b';
  c.lineWidth = 0.023;
  c.beginPath();
  c.moveTo(-0.068, -0.62);
  c.lineTo(0, -0.574);
  c.lineTo(0.071, -0.64);
  c.stroke();
  c.restore();
}
const hills = (c, W, H, list) => {
  const k = W / R.w;
  for (const [high, wave, colour] of list) {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(0, H);
    for (let a = 0; a <= W + 16; a += 16)
      c.lineTo(a, H - (high + wave * Math.sin((a / k) * 1.5 + high * 9) + 0.04 * Math.sin((a / k) * 5)) * k);
    c.lineTo(W + 16, H);
    c.fill();
  }
};
// the scene painter has four pots of paint, and mixes a new sky for whatever comes
const POTS = [
  ['#f2b33d', '#fbe3a4', '#d9722c', '#a5431f', '#15565a'],
  ['#5b8fc7', '#cfe4ee', '#3d7a63', '#1f4d42', '#a3231a'],
  ['#c9546a', '#f8cfae', '#7a3a6b', '#432450', '#1f5e6b'],
  ['#3a9a97', '#d3efd8', '#d58a2f', '#8c4a1c', '#7d1f2f'],
];
const number = (app) => [...app.slug].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 9973, 7);
const rays = (app) => (c, W, H) => {
  const [top, low, hill, near] = POTS[number(app) % POTS.length];
  const k = W / R.w;
  const [X, Y] = [W / 2 + AT.sign[0] * k, H - AT.sign[1] * k];
  const sky = c.createRadialGradient(X, Y, 0, X, Y, W * 0.7);
  sky.addColorStop(0, low);
  sky.addColorStop(1, top);
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff8e238';
  for (let i = 0; i < 18; i++) {
    c.beginPath();
    c.moveTo(X, Y);
    c.arc(X, Y, W, (i * TAU) / 18, ((i + 0.5) * TAU) / 18);
    c.fill();
  }
  // its picture again, stencilled small in the sky
  const q = rng(number(app));
  c.fillStyle = '#fff8e266';
  for (let i = 0; i < 26; i++) draw(c, app, q() * W, q() * H * 0.7, k * (0.12 + q() * 0.16));
  hills(c, W, H, [
    [0.46, 0.15, hill],
    [0.24, 0.1, near],
  ]);
};
const cloths = [0, 1].map((i) => {
  const map = paper(i === 0 && apps.app && apps.app !== game ? rays(apps.app) : ice);
  const k = mesh(new T.PlaneGeometry(R.w, R.h), new T.MeshStandardMaterial({ map, roughness: 0.8 }));
  k.position.set(0, R.h / 2, DEEP - i * 0.004);
  k.visible = !i;
  R.g.add(k);
  return k;
});
const roll = { on: 0, k: 1, d: 1 };
// the next cloth comes from the side the visitor is going to. first: it is the word game, whose scene has the ice
export function wind(app, d, first) {
  const next = cloths[1 - roll.on];
  next.material.map.repaint(first ? ice : rays(app));
  Object.assign(roll, { on: 1 - roll.on, k: still ? 1 : 0, d });
}
export const winding = () => roll.k < 1;
export function unroll(dt) {
  roll.k = Math.min(1, roll.k + dt * 3.6);
  const s = smooth(0, 1, roll.k);
  const [now, was] = [cloths[roll.on], cloths[1 - roll.on]];
  now.position.x = roll.d * (1 - s) * R.w;
  was.position.x = -roll.d * s * R.w;
  now.visible = true;
  was.visible = roll.k < 1;
}

/* ---- the picture of the app ---- */
const solid = (list, depth, bevel, off, z) => {
  const g = new T.ExtrudeGeometry(list, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: off,
    bevelSegments: 3,
    curveSegments: 6,
  });
  g.clearGroups();
  return T.toCreasedNormals(g.translate(0, 0, z), 0.6);
};
const ivory = enamel(null, { color: '#f8efdb' });
const kept = new Map();
const S = AT.sign[2];
const frame = join([
  bezel(0, 0, S, S, S * 0.2, 0.06, 0.036),
  ...[-1, 1].map((side) => at(box(0.05, 0.09, 0.04, 0.012), side * S * 0.3, S / 2 + 0.05, 0.03)),
]);
const plate = new T.ExtrudeGeometry(rounded(0, 0, S, S, S * 0.2), {
  depth: 0.05,
  bevelEnabled: true,
  bevelSize: 0.012,
  bevelThickness: 0.012,
  bevelSegments: 2,
  curveSegments: 12,
});
function build(app) {
  const g = new T.Group();
  const colour = POTS[number(app) % POTS.length][4];
  const mark = pieces(app, S * 0.84);
  g.add(
    mesh(plate, enamel(null, { color: colour })),
    mesh(frame, gold),
    mesh(solid(mark, 0.03, 0.012, 0, 0.06), gold),
    mesh(solid(mark, 0.012, 0.012, phone ? -0.014 : -0.018, 0.1), ivory),
  );
  g.visible = false;
  R.g.add(g);
  return g;
}
const release = (group) => {
  for (const m of group.children) {
    if (m.geometry !== frame && m.geometry !== plate) m.geometry.dispose();
    if (m.material !== ivory && m.material !== gold) m.material.dispose();
  }
};
// The CPU geometry stays in the rack. Release the lost renderer’s
// references before a later app change can evict one of those signs.
export function releaseSigns() {
  for (const group of kept.values()) release(group);
}
export const sign = (app) => {
  if (!kept.has(app)) {
    if (kept.size >= 5) {
      const [old, group] = [...kept].find(([key]) => key !== swing.app);
      group.removeFromParent();
      release(group);
      kept.delete(old);
    }
    kept.set(app, build(app));
  }
  return kept.get(app);
};
const swing = { k: 0, a: 0, v: 0, t: 0, app: null };
export const nudge = (v) => (swing.v += v);
export const hangs = () => (swing.k > 0.02 ? swing.app : null);
// The first sign descends with the pulley. The next one slips into
// its brass frame with a short kick, keeping the new enamel in view.
export function lower(app, ready, dt) {
  if (swing.app !== app) {
    const hanging = swing.app && app;
    if (swing.app) sign(swing.app).visible = false;
    swing.app = app;
    swing.k = hanging ? 0.72 : 0;
    swing.a = hanging && !still ? 0.23 * roll.d : 0;
    swing.v = 0;
  }
  const want = app && ready ? 1 : 0;
  const was = swing.k;
  if (still) swing.k = want;
  else swing.k = clamp(swing.k + (want > swing.k ? dt * 5.5 : want < swing.k ? -dt * 6.2 : 0));
  if (!swing.app) return { k: 0, going: 0 };
  if (want && was < 1 && swing.k >= 1 && !still) nudge(1.5);
  if (!still) swing.t += dt;
  else swing.a = swing.v = 0;
  swing.v += (-swing.a * 60 - swing.v * 2.2) * dt;
  swing.a += swing.v * dt;
  const g = sign(swing.app);
  const s = smooth(0, 1, swing.k);
  g.visible = swing.k > 0.01;
  g.position.set(AT.sign[0], AT.sign[1] + (1 - s) * (R.h - AT.sign[1] + AT.sign[2] * 0.6), -0.4);
  g.rotation.set(0, swing.a * 0.5, swing.a * 0.13);
  const mode = swing.app.motion;
  const t = swing.t;
  const a = still ? 0 : Math.sin(1.95 * t);
  for (let i = 2; i < g.children.length; i++) {
    const p = g.children[i];
    p.position.x = mode === 'attract' ? a * 0.04 : 0;
    p.position.y = mode === 'pour' ? a * 0.047 : 0;
    p.rotation.z = mode === 'orbit' ? a * 0.13 : 0;
    p.position.z = 0.009 * Math.abs(a);
  }
  return { k: s, going: (swing.k - was) / Math.max(dt, 1e-3) };
}
