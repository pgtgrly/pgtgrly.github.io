/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The train of wheels, each driven by the one before it at the true ratio, and the balance that beats.
import { Train, wheel, pinion } from '../parts/wheels.js';
import { lathe as turn } from '../parts/shapes.js';
import { r, tall, w } from './page.js';
import { brass, steel, rose, gold, add, blued, ruby } from './stuffs.js';
import { L } from './places.js';
import { at, ball, mesh, can, V, join, ring, box, pipe } from '../kit/geo.js';
import * as T from '../kit/three.min.js';
import { scene } from './workshop.js';
import { TAU, mix, smooth } from '../kit/shape.js';
import { playAt } from './sound.js';

const tr = new Train();
const gears = [];
function train() {
  const m = 0.05;
  if (!tall) {
    const s = tr.root(5.05, 8.35, -0.8, 30, m, { mat: brass });
    const a = tr.drives(s, 158, 72, { mat: brass, spokes: 6 }),
      a2 = tr.shares(a, 16, m, -0.34, { mat: steel }),
      b = tr.drives(a2, 196, 88, { mat: rose, spokes: 7 }),
      b2 = tr.shares(b, 34, m, 0.36, { mat: gold }),
      c = tr.drives(b2, 172, 58, { mat: brass, spokes: 5 }),
      c2 = tr.shares(c, 18, m, 0.3, { mat: steel }),
      d = tr.drives(c2, 214, 66, { mat: gold, spokes: 6 }),
      e = tr.drives(d, 158, 44, { mat: brass, spokes: 5 }),
      f = tr.drives(e, 236, 50, { mat: rose, spokes: 5 }),
      f2 = tr.shares(f, 16, m, -0.36, { mat: steel }),
      g = tr.drives(f2, 128, 46, { mat: brass, spokes: 6 });
    tr.drives(g, 48, 22, { mat: gold, spokes: 4 });
    tr.drives(e, 78, 24, { mat: gold, spokes: 4 });
    tr.drives(s, 20, 40, { mat: gold, spokes: 5, z: -0.8 });
    const h = tr.shares(s, 14, m, -0.36, { mat: steel }),
      k = tr.drives(h, -38, 70, { mat: brass, spokes: 7 }),
      k2 = tr.shares(k, 24, m, -0.3, { mat: gold });
    tr.drives(k2, 70, 40, { mat: rose, spokes: 6 });
    tr.drives(b, 262, 28, { mat: gold, spokes: 4 });
    tr.drives(d, 285, 26, { mat: brass, spokes: 4 });
  } else {
    const s = tr.root(2.2, 15.02, -0.8, 26, m, { mat: brass }),
      a = tr.drives(s, 170, 56, { mat: brass, spokes: 6 }),
      a2 = tr.shares(a, 16, m, -0.34, { mat: steel }),
      b = tr.drives(a2, 200, 60, { mat: rose, spokes: 6 }),
      c = tr.drives(b, 95, 22, { mat: gold });
    tr.drives(c, 190, 24, { mat: brass, spokes: 4 });
    tr.drives(s, 60, 30, { mat: gold });
    tr.drives(s, -50, 28, { mat: rose, spokes: 4 });
    tr.drives(a, -80, 24, { mat: gold, spokes: 4 });
  }
  for (const p of L.ports)
    tr.root(p, L.dials[0][1], -0.62, 26, 0.05, {
      mat: gold,
      spokes: 4,
      rate: p > 0 ? -2.3 : 2.3,
      port: true,
    });
}
train();
// every wheel on its arbor, with a steel cap and a ruby in it
function hang() {
  const cap = at(
      turn(
        [
          [0, 0.1],
          [0.05, 0.1],
          [0.075, 0.085],
          [0.085, 0.05],
          [0.085, 0],
        ],
        24,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    collar = at(
      turn(
        [
          [0.075, 0.03],
          [0.12, 0.035],
          [0.155, 0.02],
          [0.165, 0],
        ],
        28,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    jew = at(ball(0.05, 14, 10), 0, 0, 0.09, 0, 0, 0, [1, 1, 0.5]);
  for (const g of tr.list) {
    const o = new T.Group(),
      big = g.N > 20;
    o.add(
      mesh(big ? wheel(g.N, g.m, { spokes: g.spokes ?? 5, thick: 0.13 }) : pinion(g.N, g.m, 0.34), g.mat),
    );
    if (big) {
      add(collar, blued, g.x, g.y, g.z + 0.065);
      if (g.port) add(cap, steel, g.x, g.y, g.z + 0.07);
    }
    o.position.set(g.x, g.y, g.z);
    scene.add(o);
    g.o = o;
    gears.push(g);
    if (!g.same) {
      add(at(can(0.045, 0.045, 2.2, 12), 0, 0, 0, Math.PI / 2), steel, g.x, g.y, -1.15);
      const top = Math.max(g.z, ...tr.list.filter((k) => k.x === g.x && k.y === g.y).map((k) => k.z)) + 0.16;
      add(cap, steel, g.x, g.y, top);
      add(jew, ruby, g.x, g.y, top);
    }
  }
}
hang();

/* balance wheel, escape wheel: the heartbeat */
const bal = new T.Group();
const spring = new T.Group();
function balance([x, y, R]) {
  bal.position.set(x, y, -0.32);
  const rim = join([
    ring(R, 0.045, 60, 10),
    at(box(R * 2, 0.075, 0.05, 0.02), 0, 0, 0),
    ...Array.from({ length: 12 }, (_, i) =>
      at(
        can(0.035, 0.035, 0.08, 10),
        Math.cos((i * TAU) / 12) * (R + 0.06),
        Math.sin((i * TAU) / 12) * (R + 0.06),
        0,
        0,
        0,
        (i * TAU) / 12 - Math.PI / 2,
      ),
    ),
  ]);
  bal.add(mesh(rim, gold));
  const sp = [];
  for (let i = 0; i <= 150; i++) {
    const a = (i / 150) * TAU * 5,
      R1 = mix(0.07, R * 0.62, i / 150);
    sp.push(V(Math.cos(a) * R1, Math.sin(a) * R1, 0));
  }
  spring.add(mesh(pipe(sp, 0.011, 5, 320), blued));
  spring.position.set(x, y, -0.26);
  scene.add(bal, spring);
  const br = mesh(at(box(R * 2.5, 0.17, 0.07, 0.03), 0, 0, 0, 0, 0, 0.5), steel);
  br.position.set(x, y, -0.12);
  scene.add(br);
  add(at(ball(0.075, 16, 12), 0, 0, 0, 0, 0, 0, [1, 1, 0.5]), ruby, x, y, -0.06);
}
if (L.bal) balance(L.bal);

// seconds: how far the clock has got; more: how much faster it is running than that
export function turnWorks(seconds, more) {
  const a = (seconds / 60) * TAU + more * 0.16;
  for (const g of gears) if (g !== loose || !out.on) g.o.rotation.z = g.phase + a * g.rate;
  const b = Math.sin(w.t * Math.PI * 2.5);
  bal.rotation.z = b * 2.3;
  spring.scale.setScalar(1 + b * 0.06);
  spring.rotation.z = b * 1.15;
}

/* the wheel the bomb always knocks out: it drops, bounces, rolls, and goes back to its place */
const loose = gears.filter((g) => g.port)[1] || gears.at(-1);
const home = V(loose.x, loose.y, loose.z);
const out = { on: false, t: 0, p: V(), v: V(), a: 0 };
const ledge = tall ? L.cells[1][1] + L.cells[1][3] / 2 + 0.7 : 2.95;
export function knock() {
  if (out.on) return;
  Object.assign(out, { on: true, t: 0 });
  out.p.copy(home).setZ(0.3);
  out.v.set(1 + r(), 3.4, 2.2);
}
export function dropWheel(dt) {
  if (!out.on) return;
  const { p, v } = out;
  const o = loose.o;
  out.t += dt;
  if (out.t < 3.2) {
    v.y -= 9 * dt;
    p.addScaledVector(v, dt);
    if (p.y < ledge && v.y < 0) {
      p.y = ledge;
      v.set(v.x * 0.8, v.y * -0.52, 0);
      if (v.y > 0.5) playAt('clink', p.x);
    }
    p.z = Math.min(p.z, 0.62);
    out.a -= v.x * dt * 1.6;
    o.position.copy(p);
    o.rotation.z = out.a;
    return;
  }
  const e = smooth(3.2, 4.1, out.t);
  o.position.lerpVectors(p, home, e);
  o.position.z = mix(p.z, home.z, smooth(3.8, 4.2, out.t));
  o.position.y += Math.sin(e * Math.PI) * 0.5;
  o.rotation.z += dt * 5;
  if (out.t > 4.25) {
    out.on = false;
    o.position.copy(home);
    playAt('latch', home.x);
  }
}
