/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: enamel on brass, on rods that a cam lifts now and then.
import * as T from '../kit/three.min.js';
import { mesh, can } from '../kit/geo.js';
import { slab } from '../parts/slab.js';
import { L } from './places.js';
import { it } from './it.js';
import { $, band, still, tall, w } from './page.js';
import { gold, white, steel } from './stuffs.js';
import { scene } from './workshop.js';

const words = ($('h1')?.textContent ?? '')
  .normalize('NFD')
  .toUpperCase()
  .replace(/[^A-Z\s]/g, '')
  .trim()
  .split(/\s+/);
export const nameL = [];
if (!band)
  [words[0], words.slice(1).join(' ')].forEach((word, line) => {
    const [y, h] = L.name[line];
    const room = L.win[2] - (tall ? 0.7 : 2.2);
    const k = Math.min(1, room / slab(word, h).width);
    for (const { g, x } of slab(word, h * k, gold, white)) {
      g.position.set(x, y, 0.14);
      g.userData = { x, y, i: nameL.length, rz: 0, vz: 0, py: 0, vy: 0 };
      scene.add(g);
      nameL.push(g);
      const rod = mesh(can(0.05, 0.05, 1.6, 12), steel);
      rod.position.set(0, 0, -0.9);
      rod.rotation.x = Math.PI / 2;
      g.add(rod);
    }
  });
// lamps between the letters and the wheels
if (!band)
  for (const [x, up] of tall
    ? [[0, -2.4]]
    : [
        [-6.4, 0.2],
        [-1.4, -2.4],
        [5.2, 0.2],
      ]) {
    const l = new T.PointLight('#ffcf94', 5, 8, 1.3);
    l.position.set(x, L.win[1] + up, 0.05);
    scene.add(l);
  }

// the letters ride on their rods
export function ride(dt) {
  for (const l of nameL) {
    const d = l.userData;
    const cam = Math.max(0, Math.sin(w.t * 0.8 - d.i * 0.42)) ** 8 * 0.07;
    const wave = still ? 0 : cam + (it.parade > 0 ? Math.sin(w.t * 6 - d.i * 0.7) * 0.07 : 0);
    d.vz += (-d.rz * 46 - d.vz * 3.2) * dt;
    d.rz += d.vz * dt;
    d.vy += (-d.py * 60 - d.vy * 5) * dt;
    d.py += d.vy * dt;
    l.rotation.z = d.rz * 0.3;
    l.position.y = d.y + d.py * 0.3 + wave;
  }
}
