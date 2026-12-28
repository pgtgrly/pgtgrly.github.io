/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The reflected sky is sliced along the waterline. A swell changes
// the angle of each facet and therefore which part of the sky it sees.
import { paper, wash, sin, cos, TAU, random, min, max } from './paintbox.js';

const angle = random(7947);
const drift = Array.from({ length: 140 }, () => ({
  slip: angle() * TAU,
  len: 1 + angle(),
  speed: 0.8 + angle(),
}));
function chop(c) {
  const r = random(7338);
  c.save();
  for (let i = 0; i < 1810; i++) {
    const y = r(),
      x = r();
    const z = 0.33 + y * 1.5;
    const w = 1 + z * (27 * r() ** 3),
      h = 0.4 + z * 0.71;
    c.fillStyle = r() < 0.54 ? '#07204d' : '#badbe9';
    c.globalAlpha = (0.08 + r() * 0.27) * (1 - y * 0.69);
    c.fillRect(1024 * x - w * 0.5, y * 377, w, h);
  }
  c.restore();
}
export function waves() {
  return paper(1024, 377, chop, 0.82);
}
export function mirror(c, sky, b, W, H, line, t, u, rows = sky.height) {
  const depth = H - line;
  const n = min(drift.length, max(84, Math.round(H * 0.141)));
  const step = depth / n;
  const s = rows;
  const a = sky.width;
  c.save();
  c.translate(0, line);
  c.scale(1, -1);
  c.globalAlpha = 1;
  const power = 0.144 * min(220, W * 0.15);
  for (let i = 0; i < n; i++) {
    const p = drift[i],
      z = (i + 0.13) / n;
    const swell = t * p.speed + p.slip;
    const amp = power * (0.044 + z ** 1.42) * p.len;
    const x = amp * (0.57 * sin(swell) + 0.52 * cos(z * 58 - 0.7 * t));
    const wave = cos(swell) * amp * 0.43 + 0.036 * z * depth * sin(z * 18 + t * 1.13);
    const part = s * (0.011 + 0.006 * sin(0.21 * i + t));
    const y = step * (i + 1);
    const start = max(0, min(s - part, s * (0.994 - z * 0.96) + wave));
    c.drawImage(sky, 0, start, a, part, x - amp * 1.4, -y, W + 2.8 * amp, step + 1);
  }
  c.restore();
  const shade = wash(c, 0, line, 0, H, '#04133155', '#05193469', '#06163477', '#041126a5', '#020916ec');
  c.fillStyle = shade;
  c.fillRect(0, line, W, depth + 1);
  c.globalAlpha = 0.64;
  const travel = 0.89 * sin(t) + 8.1 * u;
  c.drawImage(b, -13 - travel, line, W + 78, depth + 1);
  c.globalAlpha = 1;
}
