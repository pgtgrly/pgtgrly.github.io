/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bottle vase with a flared lip on a low lacquer stand.
import { sin, cos, PI, min, random } from './paintbox.js';
import { pose } from './pose.js';
import { vessel } from './vessel.js';
import { flight } from './cranes.js';
import { wheel, coil, iron, porcel, blue, brass } from './wheel.js';
import { sakura } from './sakura.js';

const profile = [
  [-1.4, 0.314],
  [-1.373, 0.37],
  [-1.28, 0.41],
  [-1.036, 0.49],
  [-0.81, 0.562],
  [-0.737, 0.572],
  [-0.66, 0.561],
  [-0.51, 0.519],
  [-0.43, 0.44],
  [-0.318, 0.25],
  [-0.27, 0.211],
  [-0.21, 0.186],
  [-0.05, 0.156],
  [0.009, 0.162],
  [0.09, 0.198],
  [0.128, 0.241],
];
const neck = [
  [0.119, 0.236],
  [0.128, 0.241],
  [0.138, 0.237],
  [0.142, 0.222],
  [0.135, 0.211],
  [0.086, 0.17],
  [0.033, 0.143],
  [-0.028, 0.131],
  [-0.173, 0.146],
  [-0.19, 0],
];
const lacquer = [
  [-1.549, 0.423],
  [-1.53, 0.468],
  [-1.503, 0.47],
  [-1.489, 0.434],
  [-1.468, 0.433],
  [-1.451, 0.487],
  [-1.418, 0.518],
  [-1.396, 0.517],
  [-1.385, 0.478],
  [-1.385, 0],
];
export function vase(d) {
  const decal = d.texture(flight(), true);
  const body = d.mesh(vessel(profile, 2004, 6, [0, 2, 5]));
  const lip = d.mesh(wheel(neck));
  const table = d.mesh(wheel(lacquer));
  const edge = coil(d, 1, 0.022);
  const tree = sakura(d);
  const rnd = random(5617);
  // Short-lived petals share a single mesh. Tapping again replaces the
  // gust, so repeated taps never leave another emitter behind.
  const drift = Array.from({ length: 23 }, () => [
    rnd(),
    rnd() * 2 - 1,
    0.069 + 0.048 * rnd(),
    rnd() * PI * 2,
  ]);
  let struck = -10,
    turn = 0,
    toward = 1,
    centre = 0;
  function tap(s, x) {
    turn++;
    struck = s.t;
    toward = x > centre ? -1 : 1;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'blossoms' }));
  }
  function draw(s, x, y, k) {
    const t = s.t;
    centre = x;
    const since = t - struck,
      calm = s.calm;
    const wind = calm ? 0 : toward * Math.exp(-since * 2.19) * sin(since * 10.7);
    const spin = calm ? 0.213 * sin(turn * 1.49) : 0.151 * sin(0.68 * t) + 0.049 * wind;
    d.view(s, x, y, k);
    d.shade(0.109, -1.475, 0.911, 0.222, 0.84, 0.14, 0.03);
    d.shade(0.036, -1.501, 0.568, 0.146, 0.85, 0.66);
    const base = pose(null, 0, 0, 0, 1, 0.044, spin);
    d.piece(table, base, iron);
    d.piece(edge, pose(base, 0, -1.512, 0, 0.468), brass, 1);
    d.piece(edge, pose(base, 0, -1.42, 0, 0.513), brass, 1);
    d.shadow(pose(base, 0, -1.38, 0, [0.472, 0.437, 1], PI / 2), 0.78, 0.36);
    d.piece(body, base, porcel, 0, decal, 1);
    d.piece(lip, base, blue);
    d.piece(edge, pose(base, 0, 0.127, 0, 0.241), brass, 1);
    d.piece(edge, pose(base, 0, -1.365, 0, 0.375), brass, 1);
    const root = pose(base, 0, 0, 0, 1, 0.047 * wind, 0, 0.011 * sin(0.73 * t) - 0.103 * wind);
    tree.draw(root);
    for (let i = 0; i < drift.length; i++) {
      const [delay, dx, r, a] = drift[i];
      const [px, py, pz] = tree.flowers[(i * 13 + turn * 5) % tree.flowers.length];
      let age = since - 0.527 * delay;
      if (i < 4 && !calm) age = (t * 0.707 + delay * 3.099) % 3.1;
      if (calm) age = turn ? 0.212 + delay * 1.896 : -1;
      if (age < 0 || age > 3.1) continue;
      const gust = i < 4 ? 0.106 : 0.671 * toward;
      const fall = 1 - Math.exp(-age * 1.512);
      const u = px + gust * fall + 0.503 * dx * age + 0.193 * (sin(age * 4 + a) - sin(a)) * fall;
      const v = py - 1.19 * age + (0.44 + 0.173 * cos(a)) * fall + 0.069 * sin(age * 5.13 + a);
      const z = pz + 0.921 * fall + 0.11 * sin(a + age * 3.46);
      const size = r * min(1, (v + 1.53) * 4.7, (3.1 - age) * 2.2);
      if (size > 0.001)
        tree.flutter(pose(root, u, v, z, size, a + age * 5.731, age * 2.516, a - age * 2.707), i);
    }
  }
  return { tap, draw };
}
