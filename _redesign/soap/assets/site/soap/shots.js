/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: where it stands for each part of the page, and how the page is measured.
import { $$, root, $, tall, cam, still, SPOT, u, H0, lens, r, foam, any, say } from './stage.js';
import { it } from './state.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { fwd, right, over, A } from './blow.js';
import { RAFT } from './studio.js';
import { name } from './letters.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

/* ---- the walk: one place for each part of the page, and the way between them ---- */
// where the camera stands, which way it looks (degrees, turning left counts up), how wide it sees, and what is sharp
export const WIDE = [
  [-40, 1530, 2280, 0, -1.6, 31],
  [-1500, 1700, 2500, 124, -16, 35],
  [1520, 1420, 940, 0, -5, 36],
  [3385, 1400, 1150, 0, -6, 36],
  [5800, 1620, 1200, -129, -1, 40],
  [4600, 1330, -1700, -90, 1, 41],
  [6000, 1480, -1100, -92, 4, 42],
];
export const TALL = [
  [0, 1560, 2380, 0, -4, 44],
  [-768, 1643, 2878, 109, -22, 44],
  [1214, 1050, 2420, 0, -8.8, 44],
  [3850, 1072, 2523, 0, -8, 44],
  [4297, 1172, 703, -129, -6, 46],
  [4571, 1081, 300, -90, -5, 56],
  [5190, 1266, 300, -90, -5, 56],
];
export const parts = $$('.stop').map((el) => ({ el, copy: el.querySelector('.copy'), here: false }));
export const LAST = parts.length;
it.marks = [];
it.hush = [];
it.flowing = false;
export function measure() {
  const y = scrollY,
    max = root.scrollHeight - it.H;
  it.flowing = root.classList.contains('low');
  it.marks = parts.map((p, i) => {
    const b = p.el.getBoundingClientRect(),
      c = p.copy.getBoundingClientRect(),
      last = i === LAST - 1;
    if (!i) return [0, 0];
    if (!it.flowing) {
      const m = Math.min(max, b.top + y + (last ? it.H * 0.35 : (b.height - it.H) / 2));
      // Arrive at the introduction within the first screen of scrolling.
      return [i === 1 ? Math.min(it.H, m) : m, m];
    }
    return last
      ? [b.top + y + it.H * 0.1, b.top + y + it.H * 0.35]
      : [c.top + y - it.H * 0.7, Math.max(c.top + y - it.H * 0.5, c.bottom + y - it.H * 0.62)];
  });
  it.marks.push([max, max]);
  where();
  it.desk = $('.desk').getBoundingClientRect();
  const v = $('.top').getBoundingClientRect();
  it.nav = { left: v.left, right: v.right, top: v.top + y, bottom: v.bottom + y };
}
function where() {
  it.hush = parts.map((p, i) => {
    p.rect = p.copy.getBoundingClientRect();
    const b = i === LAST - 1 ? p.copy.querySelector('h2').getBoundingClientRect() : p.rect;
    return [
      (b.left + b.width / 2) / it.W,
      1 - (b.top + b.height / 2) / it.H,
      b.width / it.W / 2 + 0.005,
      b.height / it.H / 2 + 0.005,
    ];
  });
  for (const a of $$('.raft a')) {
    const cell = a.parentElement.getBoundingClientRect(),
      label = a.getBoundingClientRect();
    a.rect = {
      x: cell.left + cell.width / 2,
      y: cell.top + cell.height / 2,
      r: cell.width / (2 * 0.92),
      dx: Math.max(0, (cell.width - label.width) / 2 - 1),
      dy: Math.max(0, (cell.height - label.height) / 2 - 1),
    };
  }
}
export const toU = (y) => {
  for (let i = 0; i < LAST; i++) {
    if (y > it.marks[i + 1][0] && i < LAST - 1) continue;
    const p = clamp((y - it.marks[i][1]) / Math.max(1, it.marks[i + 1][0] - it.marks[i][1]));
    return i + (it.flowing || i === LAST - 1 ? p : smooth(0.24, 0.76, p));
  }
  return LAST;
};
export const toY = (v) => {
  const i = clamp(Math.floor(v), 0, LAST - 1),
    k = clamp(v - i);
  return k
    ? mix(it.marks[i][1], it.marks[i + 1][0], k)
    : it.flowing
      ? mix(...it.marks[i], 0.3)
      : it.marks[i][0];
};
export function put(v) {
  if (it.flowing) where();
  const S = tall() ? TALL : WIDE,
    i = clamp(Math.floor(v), 0, S.length - 2),
    k = i === 5 ? smooth(0, 1, v - i) : smooth(0.1, 0.9, v - i),
    a = S[i],
    b = S[i + 1],
    p = a.map((x, j) => mix(x, b[j], k)),
    lift = Math.sin(k * Math.PI);
  // Keep the wire in Fetch’s mouth clear of the reading column on a
  // sideways phone. The field of view still includes the whole basin.
  const side = !tall() && it.flowing ? smooth(1.55, 2, v) * (1 - smooth(2, 2.45, v)) * 200 : 0;
  cam.position.set(p[0] + side, p[1] + lift * 60, p[2]);
  const sway = still ? 0 : 1;
  cam.position.x += Math.sin(it.t * 0.21) * 9 * sway;
  cam.position.y += Math.sin(it.t * 0.27) * 6 * sway;
  cam.rotation.set((p[4] * Math.PI) / 180, (p[3] * Math.PI) / 180, 0, 'YXZ');
  cam.fov =
    (2 * Math.atan(Math.tan((p[5] * Math.PI) / 360) * (tall() ? 1 : Math.max(1, 1.5 / cam.aspect))) * 180) /
    Math.PI;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  fwd.set(0, 0, -1).applyQuaternion(cam.quaternion);
  right.set(1, 0, 0).applyQuaternion(cam.quaternion);
  over.set(0, 1, 0).applyQuaternion(cam.quaternion);
  const f = SPOT[Math.min(i, 5)],
    g = SPOT[Math.min(i + 1, 5)],
    d = (q) =>
      A.set(...q)
        .sub(cam.position)
        .dot(fwd);
  it.focus = Math.max(700, mix(d(f), d(g), k));
  if (v >= 5) it.focus = RAFT;
  const was = u.uOpen.value;
  u.uOpen.value = smooth(5.2, 5.85, v);
  if (was > 0.04 !== u.uOpen.value > 0.04) say.turn();
  H0.open(u.uOpen.value);
  parts.forEach((p, i) => {
    const here = Math.abs(v - i) < 0.36 || (i === LAST - 1 && v > i);
    if (here !== p.here) {
      p.here = here;
      p.copy.classList.toggle('here', here);
      if (here) say.sound.mood(i);
    }
  });
  const j = clamp(Math.round(v), 0, LAST - 1),
    h = it.hush[j];
  if (h) {
    lens.u.uSign.value = tall() ? 1 - smooth(0.18, 0.85, v) : 0;
    lens.u.uHush.value.set(...h);
    lens.u.uLoose.value = j < LAST - 1 ? 1 : 0;
    if (it.nav)
      lens.u.uNav.value.set(
        0.9 * smooth(0.6, 0.2, v),
        1 - (it.nav.bottom + 16) / it.H,
        1 - (it.nav.bottom - 12) / it.H,
      );
    lens.u.uHushW.value =
      (it.flowing && j && j < LAST - 1 ? 0 : 1) *
      smooth(0.42, 0.18, j === LAST - 1 && v > j ? 0 : Math.abs(v - j));
  }
}
/* ---- size, frame ---- */
export function size() {
  it.W = innerWidth;
  it.H = innerHeight;
  if (!it.W || !it.H) return false;
  let k = Math.min(devicePixelRatio || 1, lowPower ? 1 : it.W < 720 ? 2 : 1.6);
  const area = lowPower ? 8.4e5 : it.W < 720 || matchMedia('(pointer: coarse)').matches ? 1.9e6 : 2.55e6;
  if (it.W * it.H * k * k > area) k = Math.sqrt(area / it.W / it.H);
  k *= it.scale;
  const w = Math.round(it.W * k),
    h = Math.round(it.H * k);
  if (r.domElement.width !== w || r.domElement.height !== h) r.setSize(w, h, false);
  cam.aspect = it.W / it.H;
  lens.size(w, h);
  measure();
  return true;
}
export function layout() {
  const w = innerWidth,
    h = innerHeight;
  root.classList.toggle('low', tall() ? h < 780 || w < 372 : h < 560 || (h < 624 && w < 1120));
  if (!size()) return;
  name();
}
export function opening() {
  const F = (x, y, z, R, o) => foam.add(x, y, z, R, { life: 16 + any() * 26, ...o });
  F(-930, 930, -430, 100);
  F(-800, 975, -430, 72);
  F(-900, 1066, -430, 50);
  F(330, 1010, -480, 44);
  F(-1230, 1500, -700, 58);
  F(-560, 960, -480, 30);
  F(260, 940, -460, 26);
}
