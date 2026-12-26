/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The eraser. Every now and then it comes for the drawing: for Botch when it can get him, or else for a letter of the name.
// It is a real thing on the desk with a face drawn on it, and it can be stamped on.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { Drawing, RUB } from './pen.js';
import { band, still, smooth } from './page.js';
import { ink, D, Z, hero, rubs } from './stage.js';
import { A } from './runner.js';
import { ask, busy } from './dog.js';
import { hear } from './noise.js';
import { mend } from './errands.js';
import { rubOut } from './gone.js';
const { sin, cos, hypot, PI } = Math;

const home = Z[0].eraserHome || [0, 0, 0],
  wounds = [];
export const E = {
  g: D.eraser(),
  x: home[0],
  y: home[1],
  a: home[2],
  z: 0,
  state: 'rest',
  t: 0,
  next: 6.5,
  turn: 0, // how often it has come
  face: new Drawing({ max: 120, seed: 31 }),
};
E.g.visible = !!Z[0].eraserHome;
{
  const m = E.face.mesh();
  m.renderOrder = 70;
  E.face.mat.depthTest = false;
  ink.add(m);
}
const go = (what) => {
  E.state = what;
  E.t = 0;
  E.from = [E.x, E.y, E.a];
};
const slide = (k, x, y, a, high) => {
  E.x = mix(E.from[0], x, k);
  E.y = mix(E.from[1], y, k) + sin(k * PI) * 0.4;
  E.a = mix(E.from[2], a, k);
  E.z = sin(k * PI) * high;
};
// jump on it, and it gives up
const stamped = () => {
  if (A.mode !== 'play' || A.on || A.vy > -1 || E.him) return false;
  if (Math.abs(hero.x - E.x) > 1.8 || hero.y < E.y || hero.y > E.y + 1.4) return false;
  A.vy = 13;
  hero.sq = -0.5;
  hear('bounce', E.x);
  return true;
};
const DOES = {
  rest(dt) {
    if (A.i === 0 && state.f < 0.5 && !A.gone && !busy()) E.next -= dt;
    if (E.next > 0 || still) return;
    const l = Z[0].letters,
      a = l[(E.turn * 5 + l.length - 1) % l.length];
    E.him = A.mode === 'auto' && E.turn % 3 === 0; // first him, then two letters, then him again
    E.aim = [a.x + a.w * 0.55, a.y + a.h * 0.42];
    E.turn++;
    go('come');
  },
  come() {
    if (E.him && A.mode !== 'auto') E.him = false;
    if (E.him) E.aim = [hero.x, hero.y + 0.9 * hero.hs];
    slide(smooth(clamp(E.t / 1.5)), E.aim[0] - 1.4, E.aim[1], 0.5, 1.2);
    if (stamped()) go('go');
    if (E.t < 1.5) return;
    // not while he is in the air
    if (!E.him || ['run', 'idle', 'look', 'cheer', 'wave', 'land', 'stomp'].includes(hero.pose)) go('rub');
  },
  rub(dt) {
    const k = E.t * 7.5;
    E.x = E.aim[0] + 0.35 + sin(k) * 1.25;
    E.y = E.aim[1] + (E.him ? 0.5 - E.t * 0.55 : E.t * 0.5 - 0.5);
    E.a = 0.5 + cos(k) * 0.1;
    E.z = 0;
    if (E.him) {
      if (rubOut(dt, 1.7)) go('go');
      return;
    }
    const p = [E.x - 1.1, E.y - 0.55],
      w = wounds.at(-1),
      q = w && !w.done && w.pts.at(-1);
    if (!q) wounds.push({ pts: [p], heal: 0 });
    else if (hypot(q[0] - p[0], q[1] - p[1]) > 0.18) w.pts.push(p);
    if (E.t > 2.1 || stamped()) {
      const last = wounds.at(-1);
      last.done = true;
      ask(() => mend(last));
      go('go');
    }
  },
  go() {
    const k = smooth(clamp(E.t / 1.3));
    slide(k, ...home, 1);
    if (k < 1) return;
    E.state = 'rest';
    E.next = 15;
  },
};
// what is rubbed out, until it has been drawn again
const rubbed = () => {
  while (wounds[0]?.heal > 1.02) wounds.shift();
  rubs.clear();
  rubs.z = Z[0].z;
  for (const w of wounds) {
    const p = w.pts.slice(Math.floor(clamp(w.heal) * w.pts.length));
    if (p.length > 1) rubs.line(p, { w: 0.95, kind: RUB, taper: 0, seed: 0, press: 0.97 });
  }
  rubs.send();
};
const look = () => {
  const d = E.face.clear(),
    c = cos(E.a),
    s = sin(E.a),
    at = (a, b) => [E.x + a * c - b * s, E.y + a * s + b * c],
    mad = E.state === 'rub' || E.state === 'come' ? 1 : 0,
    o = { w: 0.07, taper: 0, press: 1.4 };
  d.z = Z[0].z + E.z + 1.155;
  for (const k of [-1, 1]) {
    d.line([at(-1.5 + k * 0.26, 0.16), at(-1.5 + k * 0.26, 0.02)], { w: 0.12, taper: 0, press: 1.5 });
    d.line([at(-1.5 + k * 0.46, 0.44 + 0.06 * mad), at(-1.5 + k * 0.12, 0.42 - 0.08 * mad)], o);
  }
  d.line([at(-1.74, -0.42), at(-1.62, -0.3), at(-1.38, -0.3), at(-1.26, -0.42)], o);
  d.t = 1e6;
  d.send();
};
export const eraser = (dt) => {
  if (!Z[0].eraserHome || band) return;
  E.t += dt;
  // when nobody is there to see it, everything is simply whole again
  if (A.i > 0) {
    wounds.length = 0;
    if (E.state !== 'rest' && E.state !== 'go') go('go');
  }
  DOES[E.state](dt);
  rubbed();
  E.g.position.set(E.x, E.y, Z[0].z + E.z);
  E.g.rotation.z = E.a;
  look();
};
