/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The monsoon: rain, wet stone, a peacock.
import * as T from './kit/three.min.js';
import { mix, smooth, TAU } from './kit/shape.js';
import { V, Many, sheet, drawn } from './kit/geo.js';
import { motes, Sparks } from './kit/nature.js';
import { Limbs } from './kit/life.js';
import { half, stone } from './well.js';
import { falls } from './falls.js';
import { X, Y, Z, B, HORNY, WHITE, BROWN } from './inks.js';

export function* monsoon({ w, r, D, water }) {
  const wet = falls(w, { cover: 0.74, wide: [1, 2.8], speed: 3.3, color: [0.86, 0.95, 1] }),
    rain = motes(w, {
      n: Math.round(3600 * D),
      box: [26, 20, 26],
      size: [0.004, 0.009],
      fall: [-1.2, -17, 0.8],
      drift: 0.05,
      color: [0.72, 0.8, 0.86],
      alpha: 0.34,
      glow: false,
      streak: 0.028,
      near: 0.5,
    }),
    splash = new Sparks(w, 900, { glow: false, gravity: -9, drag: 0.4, soft: 0.7 });
  const feather = drawn(256, 512, (x, W, H) => {
      x.clearRect(0, 0, W, H);
      for (let i = 0; i < 150; i++) {
        const y = H * (1 - i / 160),
          l = W * 0.5 * Math.sin(Math.PI * Math.min(1, (i / 150) * 0.75 + 0.2));
        x.strokeStyle = `hsl(${95 + r() * 50} 55% ${20 + r() * 22}%)`;
        x.lineWidth = 2.2;
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(W / 2, y);
          x.quadraticCurveTo(W / 2 + s * l * 0.5, y - 24, W / 2 + s * l * (0.75 + r() * 0.25), y - 46);
          x.stroke();
        }
      }
      x.strokeStyle = '#c8b98a';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(W / 2, H);
      x.lineTo(W / 2, 60);
      x.stroke();
      for (const [c, a, b, dy] of [
        ['#8a5a14', 84, 92, 0],
        ['#1f8f6b', 70, 76, 4],
        ['#b97a1c', 56, 60, 8],
        ['#0aa0b8', 42, 44, 10],
        ['#101a5c', 27, 26, 20],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(W / 2, 104 + dy, a, b, 0, 0, TAU);
        x.fill();
      }
    }),
    fg = sheet(2, 5, (a, b) => [
      (a - 0.5) * 0.42 * (0.5 + b * 0.6),
      b * 1.5,
      -0.16 * b * b + Math.abs(a - 0.5) * 0.05,
    ]),
    fm = new T.MeshPhysicalMaterial({
      map: feather,
      alphaTest: 0.35,
      side: T.DoubleSide,
      roughness: 0.4,
      sheen: 1,
      sheenColor: new T.Color('#1fb5a0'),
      sheenRoughness: 0.3,
      emissive: '#1b6a4c',
      emissiveIntensity: 0.12,
      emissiveMap: feather,
    }),
    fan = new Many(fg, fm, 84),
    pea = new Limbs(w, 60, { rough: 0.4, sheen: 1 }),
    blue = new T.Color(0.01, 0.06, 0.34),
    teal = new T.Color(0.01, 0.16, 0.12),
    PP = V(8.9, -10, -15.3);
  const rp = w.part({
    from: 5.5,
    to: 6.95,
    update(dt, u, t) {
      const k = smooth(5.5, 5.85, u) * smooth(6.95, 6.6, u);
      wet.userData.u.uAmt.value = k;
      wet.light(w.light);
      rain.userData.u.uA.value = 0.4 * k;
      for (let i = 0; i < 9 * k; i++) {
        const x = (r() - 0.5) * 26,
          z = -half(3 + Math.floor(r() * 3)) + r() * 1.3,
          y = stone(x, z);
        splash.add(
          x,
          y + 0.02,
          z,
          (r() - 0.5) * 0.9,
          1 + r() * 1.2,
          (r() - 0.5) * 0.9,
          0.3,
          0.014,
          0.8,
          0.88,
          0.92,
        );
      }
      for (let i = 0; i < 2; i++) water.drop((r() - 0.5) * 20, (r() - 0.5) * 20, 0.25, 0.006);
      if (r() < dt * 0.16 && !w.still) w.flash = 1;
      w.flash = (w.flash || 0) * Math.exp(-dt * 6);
      w.sun.intensity += w.flash * 5;
      const open = smooth(5.62, 5.95, u),
        turnA = -0.5 + Math.sin(t * 0.35) * 0.5,
        sh = Math.sin(t * 24) * 0.012 * open,
        dx = Math.sin(turnA),
        dz = Math.cos(turnA),
        P = V(PP.x, PP.y, PP.z);
      fan.clear();
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 28; i++) {
          const a = (i / 27 - 0.5) * Math.PI * 1.12 * open + sh * (i % 2 ? 1 : -1),
            l = (1 + j * 0.26) * mix(0.75, 1, open),
            up = mix(-0.12, 1, open),
            q = V(Math.sin(a) * dz, Math.cos(a) * up + (1 - open) * 0.05, -Math.sin(a) * dx),
            b = V(q.x - dx * mix(1.4, 0.22, open), q.y, q.z - dz * mix(1.4, 0.22, open)).normalize();
          X.set(dx, 0, dz);
          Y.copy(b);
          Z.copy(X).addScaledVector(Y, -X.dot(Y)).normalize();
          X.copy(Y).cross(Z);
          B.makeBasis(X.multiplyScalar(l), Y.multiplyScalar(l), Z.multiplyScalar(l)).setPosition(
            P.x - dx * (0.2 + j * 0.02),
            P.y + 0.62,
            P.z - dz * (0.2 + j * 0.02),
          );
          fan.set(j * 28 + i, B);
        }
      fan.done();
      pea.begin();
      const f = (a, b, c) => V(P.x + dz * a + dx * c, P.y + b, P.z - dx * a + dz * c),
        step = Math.sin(t * 3) * 0.04 * open;
      pea.add(f(0, 0.56, -0.2), f(0, 0.62, 0.14), 0.13, 0.17, blue, 0.3);
      pea.add(f(0, 0.7, 0.2), f(0, 1.06, 0.27 + step), 0.1, 0.05, blue, 0.4);
      pea.add(f(0, 1.08, 0.27 + step), f(0, 1.12, 0.3 + step), 0.065, 0.055, blue, 0.4);
      pea.add(f(0, 1.1, 0.34 + step), f(0, 1.07, 0.43 + step), 0.024, 0.008, HORNY);
      for (let i = -2; i <= 2; i++) {
        const a = f(i * 0.025, 1.17, 0.28 + step),
          b = f(i * 0.05, 1.31, 0.26 + step);
        pea.add(a, b, 0.004, 0.004, blue);
        pea.add(b, b, 0.016, 0.016, teal, 0.4);
      }
      for (const s of [-1, 1]) {
        pea.add(f(s * 0.035, 1.11, 0.335 + step), f(s * 0.035, 1.11, 0.335 + step), 0.014, 0.014, WHITE, 1);
        pea.add(f(s * 0.07, 0.5, 0.02), f(s * 0.08, 0.26 + step * s, 0.06), 0.035, 0.02, HORNY);
        pea.add(f(s * 0.08, 0.26 + step * s, 0.06), f(s * 0.08, 0.03, 0.0), 0.018, 0.016, HORNY);
        pea.add(f(s * 0.08, 0.02, 0), f(s * 0.1, 0.02, 0.12), 0.014, 0.01, HORNY);
        pea.add(f(s * 0.15, 0.62, -0.05), f(s * 0.13, 0.55, -0.36), 0.09, 0.03, BROWN);
      }
      pea.end();
    },
  });
  rp.group.add(wet, rain, splash.mesh, fan.mesh, pea.mesh);
  yield 6;
}
