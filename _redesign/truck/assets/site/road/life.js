/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who is by the road: camels, cows, goats, people who wave back at a horn, and the driver of the truck you pass.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { beast, Limbs, person } from '../kit/life.js';
import { clamp, rng } from '../kit/shape.js';
import { phase, rise, roadX, roadY, share } from '../land/shape.js';

const C = (c) => new T.Color(c);
const CLOTH = ['#d4121c', '#ffb81c', '#0d9a4c', '#1a56d6', '#f4f0e6', '#e0218a'].map(C);
const SKIN = C('#7a4a30');
const DRIVER = C('#6b3d25');
const SHIRT = C('#f4f0e6');
const [COW, COW_DARK, CAMEL, GOAT] = ['#e9e2d4', '#b9a890', '#b98a55', '#3a2a22'].map(C);
const DROMEDARY = {
  body: [0, 0.3, 1.2, 0.27],
  h: 1.5,
  leg: [0.085, 0.045],
  neck: [0.9, 0.75, 0.12],
  head: [0.42, 0.1, 0.07],
  tail: [0.5, -1, 0.03],
  ears: 0.08,
  hump: 0.34,
  stride: 0.4,
  lift: 0.1,
};
const EVERY = 37; // metres between one of them and the next
const cloth = (i) => CLOTH[((i % 6) + 6) % 6];

export function life(w) {
  const folk = new Limbs(w, w.low ? 260 : 520);
  w.scene.add(folk.mesh);
  const at = V();
  const beside = (s, l) => at.set(roadX(s) + l, roadY(s) + rise(s, l), -s);

  function camels(s, l, r) {
    for (let i = 0; i < 1 + Math.floor(r() * 2); i++) {
      const out = l - 3 - i * 2.6;
      const p = V(roadX(s) + out, roadY(s) + rise(s, out), -s - i * 1.4);
      const o = { coat: CAMEL, ph: w.t * 0.5 + i * 0.3, go: 0.5, nod: w.heard ? -0.2 : 0, size: 1 };
      beast(folk, DROMEDARY, p, 1, 0.5 - i * 0.3, o);
    }
  }
  function cow(p, x, z, size, look, nod) {
    beast(folk, 'cow', p, x, z, { coat: COW, dark: COW_DARK, face: COW, look, nod, wag: 1, size });
  }
  function goats(left) {
    for (let i = 0; i < 3; i++) {
      const p = V(at.x + (left ? -1.1 : 1.1) * i, at.y, at.z + i * 1.7 - 1);
      const o = { coat: i % 2 ? GOAT : COW, ph: w.t * 0.9 + i * 0.4, size: 1.25 };
      beast(folk, 'goat', p, 0.4, 1, { ...o, go: w.heard ? 1 : 0.35, bound: w.heard ? 1 : 0 });
    }
  }
  function somebody(j, left, r) {
    const child = r() < 0.5;
    const dress = child ? 'trousers' : r() < 0.5 ? 'sari' : 'dhoti';
    const turban = !child && r() < 0.4 ? cloth(j + 1) : null;
    const waves = child || w.heard || r() < 0.4;
    const wave = Math.sin(w.t * 9 + j) * 0.18;
    const [low, high] = child ? [0.62, 1.36] : [0.95, 1.9];
    person(folk, at, left ? 0.4 : -0.4, 1, {
      size: child ? 0.72 : 1,
      skin: SKIN,
      top: cloth(j),
      legs: cloth(j + 3),
      dress,
      turban,
      look: 0,
      arms: waves
        ? [V(at.x - 0.34, at.y + low, at.z + 0.1), V(at.x + 0.34 + wave, at.y + high, at.z + 0.15)]
        : null,
    });
  }
  function one(j) {
    const r = rng(j * 71 + 5);
    const s = j * EVERY + r() * 20;
    const p = phase(s);
    const left = r() < 0.6;
    const l = left ? -5.6 - r() * 4 : 14 + r() * 4;
    if (s < w.S - 6) return;
    beside(s, l);
    if (share(0, p) > 0.5 && r() < 0.55) camels(s, l, r);
    else if (share(1, p) + share(5, p) + share(2, p) > 0.5 && r() < 0.5)
      cow(
        at,
        r() - 0.5,
        0.8,
        1.5,
        clamp(1 - Math.abs(s - w.S - 12) / 30) * 0.9,
        w.heard ? 0 : 0.5 * (1 + Math.sin(w.t * 0.6 + j)),
      );
    else if (share(4, p) > 0.5 && r() < 0.7) goats(left);
    else if (r() < 0.8) somebody(j, left, r);
  }
  // now and then one stands in the middle of the road, and doesn't mind
  function inTheWay() {
    const s = Math.round((w.S + 18) / 430) * 430 + 11;
    const p = phase(s);
    if (Math.abs(s - w.S - 40) > 70 || share(0, p) > 0.4 || share(3, p) > 0.4) return;
    at.set(roadX(s) + 2.12, roadY(s), -s);
    cow(at, 0.12, 1, 1.35, w.heard ? 1 : 0.1, 0.1);
  }
  // the driver you pass leans an arm out
  const [a, b, c, d] = [V(), V(), V(), V()];
  function driver() {
    const near = w.lead - w.S;
    if (near > 5 || near < -14) return;
    const m = w.cur.matrixWorld;
    const h = Math.sin(w.t * 8);
    const X = w.WD / 2;
    const place = (v, x, y, z) => v.set(x, y, z).applyMatrix4(m);
    place(a, X * 0.8, 2.35, -7.25);
    place(b, X + 0.28, 2.22, -7.2);
    place(c, X + 0.5, 2.62, -7.2 + h * 0.16);
    place(d, X + 0.54, 2.8, -7.2 + h * 0.24);
    folk.add(a, b, 0.085, 0.06, SHIRT);
    folk.add(b, c, 0.05, 0.038, DRIVER);
    folk.add(c, d, 0.05, 0.035, DRIVER);
    place(a, X * 0.72, 2.62, -7.3);
    folk.add(a, b.copy(a).setY(a.y + 0.1), 0.13, 0.13, DRIVER);
    a.y += 0.16;
    folk.add(a, b.copy(a).setY(a.y + 0.1), 0.16, 0.13, cloth(w.i));
  }
  return {
    tick() {
      folk.begin();
      const from = Math.floor((w.S - 10) / EVERY);
      for (let k = 0; k < 6; k++) one(from + k);
      inTheWay();
      driver();
      folk.end();
    },
  };
}
