/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wheel-thrown saucer. The flat well rolls up into a high rim. The eight
// loose pieces have individual broken faces, a glazed lip and a cooler foot.
import { sin, cos, min, mix, ease, clip } from './paintbox.js';
import { clay } from './clay.js';
import { cracks, seam } from './fracture.js';
import { pose } from './pose.js';
import { bench } from './bench.js';
import { charger } from './painting.js';

const COUNT = 8,
  CUTS = 21,
  STEPS = 24;
function rise(r) {
  return -0.057 + 0.052 * r * r + 0.103 * ease((r - 0.63) / 0.29) + 0.047 * ease((r - 0.86) / 0.16);
}
function skin(a, r, edge = 1, back = false) {
  const x = cos(a),
    y = sin(a);
  const s = (rise(r - 0.001) - rise(r + 0.001)) * 500;
  const P = [x * r, y * r, rise(r) - (back ? 0.061 : 0)];
  const N = [x * s, y * s, 1];
  const uv = [0.5 + 0.493 * x * r, 0.5 - 0.493 * y * r];
  return [P, back ? N.map((n) => -n) : N, uv, edge];
}
// Cap each cut with a strip of baked clay. Glaze curls over the unbroken outer edge.
function side(part, n, f, lip = false) {
  part.grid(n, lip ? 7 : 2, (u, v, i) => {
    const [a, r] = f(i);
    const radial = lip ? 0.015 * sin(v * Math.PI) : 0;
    const [p, , uv] = skin(a, r + radial);
    p[2] -= v * 0.061;
    if (lip) {
      const t = Math.PI * (0.19 + 0.63 * v);
      return [p, [cos(a) * sin(t), sin(a) * sin(t), cos(t)], uv, 1];
    }
    const [b, s] = f(i === n ? n - 1 : i + 1);
    const d = i === n ? -1 : 1;
    return [
      p,
      [(sin(b) * s - sin(a) * r) * d, (cos(a) * r - cos(b) * s) * d, 0.16 * (v - 0.5)],
      uv,
      0.003 + 0.04 * v,
      1,
    ];
  });
}
function turn(d) {
  const lines = cracks(482, COUNT, STEPS),
    edge = seam(COUNT, CUTS);
  const centre = clay();
  const breakAt = (i) => {
    const j = Math.floor(i / CUTS);
    return [lines(j % COUNT, (i % CUTS) / CUTS, 0), edge(j, i % CUTS)];
  };
  centre.grid(COUNT * CUTS, 12, (_, v, i) => {
    const [a, r] = breakAt(i);
    return skin(a, r * v, r * (1 - v));
  });
  side(centre, COUNT * CUTS, breakAt);
  const core = d.mesh(centre);
  const pieces = [];
  for (let j = 0; j < COUNT; j++) {
    const fragment = clay();
    const point = (i, k) => [lines(j, i / CUTS, k), mix(edge(j, i), 1, k / STEPS)];
    fragment.grid(CUTS, STEPS, (u, v, i, k) => {
      const [a, r] = point(i, k);
      return skin(a, r, min(1 - u, u, v * (1 - edge(j, i))));
    });
    fragment.grid(CUTS, STEPS, (u, v, i, k) => {
      const [a, r] = point(i, k);
      return skin(a, r, 1, true);
    });
    side(fragment, CUTS, (i) => point(CUTS - i, 0));
    side(fragment, CUTS, (i) => point(i, STEPS), true);
    side(fragment, STEPS, (k) => point(0, k));
    side(fragment, STEPS, (k) => point(CUTS, STEPS - k));
    pieces.push({ part: d.mesh(fragment), a: lines(j, 0.5, STEPS / 2) });
  }
  return { core, pieces };
}
export function dish(d) {
  const { core, pieces } = turn(d);
  const decoration = d.texture(charger());
  const workshop = bench(d);
  let struck = -10,
    impact = [0, 0],
    force = 0,
    stage;
  function mend(s, x, y) {
    if (!stage) return;
    struck = s.t;
    impact = [(x - stage.x) / stage.k, (stage.y - y) / stage.k];
    force++;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'repair' }));
  }
  function draw(s, x, y, k, depart) {
    stage = { x, y, k };
    const t = s.t,
      dt = t - struck;
    const pop = s.calm ? force % 2 : ease(dt / 0.39) * (1 - ease((dt - 0.68) / 1.14));
    const breakage = clip(pop + depart * 0.89);
    const blink = s.calm ? 4 : dt * 1.48 - 1.84;
    const roll = s.calm ? 0.04 : 0.043 + 0.029 * sin(t * 0.59);
    d.view(s, x, y, k);
    workshop(s, k, dt);
    d.shade(0.043, -0.049, 1.216, 1.16, 0.74, 0.58);
    d.shade(0.006, -0.028, 1.065, 1.041, 0.91, 0.73);
    d.cracks(impact[0], impact[1], blink, s.calm ? 0 : 1);
    const plate = pose(null, 0, 0, 0, 1, -0.143 + 0.055 * cos(t * 0.61), -0.06 + 0.064 * sin(t * 0.47), roll);
    d.piece(core, plate, undefined, 0, decoration, 1);
    for (const [j, { a, part }] of pieces.entries()) {
      const slide = breakage * (0.127 + 0.058 * cos(j * 8.3));
      const up = (0.044 + 0.049 * sin(9 * j + t)) * breakage;
      const nested = pose(
        plate,
        0.76 * cos(a) + cos(a) * slide,
        0.76 * sin(a) + sin(a) * slide,
        up,
        1,
        (0.093 + 0.17 * cos(j * 11.3)) * breakage,
        (0.24 * sin(12.3 * j) + 0.022) * breakage,
        0.056 * sin(2.6 * j) * breakage,
      );
      const model = pose(nested, -0.76 * cos(a), -0.76 * sin(a), 0);
      d.piece(part, model, undefined, 0, decoration, 1);
    }
    d.cracks();
  }
  return { draw, mend };
}
