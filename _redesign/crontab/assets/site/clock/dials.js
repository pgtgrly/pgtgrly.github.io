/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five dials for the five fields of a cron line, and the hand that counts seconds.
import { L } from './places.js';
import { it } from './it.js';
import { TAU } from '../kit/shape.js';
import { cron, jobAt, local } from './time.js';
import { add, blued, gold } from './stuffs.js';
import { dome, enamel, dialFace, hand, small } from '../parts/enamel.js';
import { lathe as turn, bezel } from '../parts/shapes.js';
import { HOUR, phone, w } from './page.js';
import * as T from '../kit/three.min.js';
import { mesh, at, drawn } from '../kit/geo.js';
import { scene } from './workshop.js';

export const D = [
  { n: 60, every: 5, name: 'MINUTE' },
  { n: 24, every: 2, name: 'HOUR' },
  { n: 31, first: 1, every: 2, name: 'DAY' },
  { n: 12, first: 1, name: 'MONTH' },
  { n: 7, name: 'WEEKDAY' },
].map((d, i) => {
  const [x, y] = L.dials[i],
    R = L.R;
  add(
    dome(R * 0.965, 0.05),
    enamel(dialFace({ ...d, minor: i === 1 ? 24 : i ? 0 : 60, size: phone ? 512 : 1024 })),
    x,
    y,
    0.1,
  );
  d.x = x;
  d.y = y;
  d.a = d.v = 0;
  d.hand = new T.Group();
  d.hand.position.set(x, y, 0.19);
  d.hand.add(mesh(hand(R * (i === 1 ? 0.66 : 0.8), R * 0.05), blued));
  scene.add(d.hand);
  add(
    at(
      turn(
        [
          [0, 0.07],
          [0.05, 0.07],
          [0.075, 0.05],
          [0.085, 0],
        ],
        24,
      ),
      0,
      0,
      0,
      Math.PI / 2,
      0,
      0,
      R / 1.24,
    ),
    gold,
    x,
    y,
    0.2,
  );
  d.show = '';
  d.tex = drawn(192, 128, (x) => {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 192, 128);
  });
  add(
    new T.PlaneGeometry(R * 0.42, R * 0.28),
    new T.MeshPhysicalMaterial({ map: d.tex, roughness: 0.5 }),
    x,
    y - R * 0.37,
    0.158,
  );
  add(bezel(0, 0, R * 0.43, R * 0.29, R * 0.04, 0, R * 0.018), gold, x, y - R * 0.37, 0.16);
  return d;
});
export const star = (x, cx, cy, s, c = '#b3261e') => {
  x.strokeStyle = c;
  x.lineCap = 'round';
  x.lineWidth = s * 0.2;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    x.beginPath();
    x.moveTo(cx - Math.cos(a) * s * 0.4, cy - Math.sin(a) * s * 0.4);
    x.lineTo(cx + Math.cos(a) * s * 0.4, cy + Math.sin(a) * s * 0.4);
    x.stroke();
  }
};
const say = (d, s) => {
  if (d.show === s) return;
  d.show = s;
  d.tex.repaint((x) => {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 192, 128);
    if (s === '*') star(x, 96, 64, 92);
    else small(x, s, 96, 64, 76, { width: 13 });
  });
};
const sec = new T.Group();
sec.position.set(D[0].x, D[0].y, 0.225);
sec.add(
  mesh(
    hand(L.R * 0.84, 0.035, false),
    new T.MeshPhysicalMaterial({ color: '#b3261e', roughness: 0.3, clearcoat: 1 }),
  ),
);
scene.add(sec);

const toward = (d, to, dt, k, c) => {
  const near = to - Math.round((to - d.a) / TAU) * TAU;
  d.v += ((near - d.a) * k - d.v * c) * dt;
  d.a += d.v * dt;
};
// ms: the moment the clock shows; free: the hands swing to it, otherwise they are held to it; at: the job that is being shown, or 0
export function turnHands(dt, ms, { free, fresh, at }) {
  const now = new Date(ms);
  const lt = local(ms);
  const wild = it.chaos * it.chaos * 26;
  const aims = [
    (lt / HOUR) % 24,
    (lt / (24 * HOUR)) % 1,
    (now.getDate() - 1) / 31,
    now.getMonth() / 12,
    now.getDay() / 7,
  ].map((part) => part * TAU);
  const line = at ? cron(jobAt(at)).split(' ') : null;
  D.forEach((d, i) => {
    if (fresh || (i < 2 && !free)) Object.assign(d, { a: aims[i], v: 0 });
    if (it.chaos > 0.25) {
      d.a += (i % 2 ? -1 : 1) * wild * dt * (1 + i * 0.3);
      d.v = 0;
    } else if (free || i > 1) toward(d, aims[i], dt, i < 2 ? 140 : 70, i < 2 ? 12 : 7);
    d.hand.rotation.z = -d.a;
    say(d, line && i < 2 ? line[i] : '*');
  });
}
// the red hand jumps, and shivers a little when it lands
export function turnSeconds(T0) {
  const s = (T0 / 1000) % 60;
  const f = s % 1;
  const jump = Math.min(1, f * 9) + (f < 0.22 ? 0.12 * Math.sin(f * 40) * (1 - f / 0.22) : 0);
  sec.rotation.z = -((Math.floor(s) + jump - 1) / 60) * TAU - it.chaos * w.t * 9;
  return (Math.floor(T0 / 1000) % 3600) + Math.min(1, f * 9);
}
