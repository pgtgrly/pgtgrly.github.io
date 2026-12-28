/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Turn a profile against the wheel, then cut a few sloping seams
// between foot and shoulder. Adjacent pieces share both endpoints.
import { sin, cos, min, mix, hypot, PI, random } from './paintbox.js';
import { profile } from './wheel.js';
import { clay } from './clay.js';
import { cracks } from './fracture.js';

export function vessel(rows, seed, n = 6, links = [1, 4]) {
  const contour = profile(rows);
  const length = [0];
  for (let i = 1; i < contour.length; i++) {
    const a = contour[i - 1],
      b = contour[i];
    length.push(length.at(-1) + hypot(b.y - a.y, b.r - a.r));
  }
  const span = length.at(-1);
  function get(t) {
    const target = t * span;
    let j = 1;
    while (j < length.length - 1 && length[j] < target) j++;
    const f = (target - length[j - 1]) / (length[j] - length[j - 1]);
    const a = contour[j - 1],
      b = contour[j];
    return [mix(a.r, b.r, f), mix(a.y, b.y, f), mix(a.n, b.n, f), mix(a.h, b.h, f)];
  }
  const data = clay();
  const steps = 37,
    across = 18;
  const angles = cracks(seed, n, steps);
  const r = random(seed + 28);
  for (let part = 0; part < n; part++) {
    const branch = links.includes(part);
    const hit = 13 + Math.floor(r() * 12);
    const drift = (r() - 0.5) * 0.39;
    const fault = Array.from({ length: across + 1 }, (_, i) => {
      const u = i / across;
      return sin(PI * u) * (drift + 0.064 * sin(u * 5) + 0.043 * (r() - 0.5));
    });

    data.grid(across, steps, (u, v, i, j) => {
      const close = 1 - Math.abs(v - hit / steps) / (j < hit ? hit / steps : 1 - hit / steps);
      const t = branch ? v + close * fault[i] : v;
      const [radius, y, norm, up] = get(t);
      const a = angles(part, u, j);
      const arc = angles(part, 1, j) - angles(part, 0, j);
      const distance = min(u, 1 - u) * radius * arc;
      const joint = branch ? min(distance, (Math.abs(j - hit) * span) / steps) : distance;
      return [
        [sin(a) * radius, y, cos(a) * radius],
        [sin(a) * norm, up, cos(a) * norm],
        [a / (PI * 2) + 0.5, 1 - t],
        joint,
      ];
    });
  }
  return data;
}
