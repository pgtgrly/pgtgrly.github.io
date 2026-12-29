/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two pieces of leather meet along a single closed curve on the
// sphere. Compute the seam, its tangent and all the needle holes once.
import { stroke, TAU, cos, sin, hypot, max, oval, place, bloom, random, paper } from './paintbox.js';
import { cream, red, dark } from './grounds.js';

const pairs = 108;
const join = new Float32Array(pairs * 9);
const stride = 9;
const a = 0.804,
  b = 1 - a,
  d = 2 * Math.sqrt(a * b);
for (let i = 0; i < pairs; i++) {
  const t = (TAU * i) / pairs,
    ct = cos(t),
    st = sin(t);
  // The sum of the squares is (a+b)^2 for every t.
  const x = a * ct + b * cos(t * 3),
    y = a * st - b * sin(t * 3),
    z = d * sin(2 * t);
  const dx = -a * st - 3 * b * sin(t * 3),
    dy = a * ct - 3 * b * cos(t * 3),
    dz = 2 * d * cos(2 * t);
  const unit = 1 / hypot(dx, dy, dz);
  const l = unit * dx,
    m = unit * dy,
    n = unit * dz;
  const across = 0.056,
    back = 0.041;
  const p = (y * n - z * m) * across,
    q = (z * l - x * n) * across,
    r = (x * m - y * l) * across;
  join.set(
    [
      x,
      y,
      z,
      x - l * back - p,
      y - m * back - q,
      z - n * back - r,
      x - l * back + p,
      y - m * back + q,
      z - n * back + r,
    ],
    i * stride,
  );
}

function hide() {
  const size = 384,
    r = size * 0.5;
  return paper(size, size, (c) => {
    const shine = bloom(c, 116, 76, 308, '#fffef1', '#fffae6', '#ffefce', '#ce9c7a', '#92565a');
    oval(c, r, r, r - 3, r - 3, shine, 0, '#411d38', 5);
    oval(c, r - 1, r + 1, r * 0.97, r * 0.97, null, 0, cream + 'a9', 2.5);
    const p = random(549);
    c.fillStyle = '#7d42352d';
    for (let j = 0; j < 2500; j++) {
      const t = p() * TAU,
        q = (r - 6) * Math.sqrt(p());
      c.fillRect(r + cos(t) * q, r + sin(t) * q, 1 + p(), p() * 2);
    }
    oval(c, r * 0.64, r * 0.37, r * 0.41, r * 0.068, '#ffffff64', -0.413);
  });
}
// All balls share one scratch array. Save the visible stitches while
// tracing the continuous seam so its shadow can be painted first.
const stitches = new Float32Array(pairs * 6);
let shell;
function seams(c, angle, roll) {
  const v = cos(angle),
    w = sin(angle),
    p = cos(roll),
    q = sin(roll);
  c.beginPath();
  let n = 0;
  let open = false;
  for (let j = 0; j <= pairs; j++) {
    const i = (j % pairs) * stride;
    const x = join[i],
      y = join[i + 1],
      z = join[i + 2];
    const r = z * v - x * w;
    if (r * p - y * q < -0.024) {
      open = false;
      continue;
    }
    const xx = x * v + z * w,
      yy = r * q + y * p;
    if (!open) {
      c.moveTo(xx, yy);
      open = true;
    } else c.lineTo(xx, yy);
    if (j === pairs) break;
    const ax = join[i + 3],
      ay = join[i + 4],
      az = join[i + 5],
      bx = join[i + 6],
      by = join[i + 7],
      bz = join[i + 8];
    stitches[n++] = ax * v + az * w;
    stitches[n++] = (az * v - ax * w) * q + ay * p;
    stitches[n++] = xx;
    stitches[n++] = yy;
    stitches[n++] = bx * v + bz * w;
    stitches[n++] = (bz * v - bx * w) * q + by * p;
  }
  c.lineCap = 'round';
  c.lineJoin = 'round';
  stroke(c, '#b871535d', 0.077);
  stroke(c, '#72412f', 0.018);
  c.beginPath();
  for (let i = 0; i < n; i += 6) {
    c.moveTo(stitches[i], stitches[i + 1]);
    c.lineTo(stitches[i + 2], stitches[i + 3]);
    c.lineTo(stitches[i + 4], stitches[i + 5]);
  }
  stroke(c, '#901532', 0.028);
  stroke(c, red, 0.015);
}

export function ball(c, x, y, r, phase, tilt = -0.27, ink = true) {
  shell ??= hide();
  c.drawImage(shell, x - r, y - r, 2 * r, 2 * r);
  if (r < 7) return;
  place(c, x, y, tilt + phase * 0.21, r, () => {
    c.beginPath();
    c.arc(0, 0, 0.978, 0, TAU);
    c.clip();
    seams(c, phase, 0.24 * sin(phase * 0.5) + 0.45);
    if (ink) oval(c, 0, 0, 0.987, 0.987, null, 0, dark + '48', 0.068);
  });
}

// The pitch begins just above the rubber. A short drop and an
// off-centre release carry it right past the lens.
export function fastball(c, k, age, hand, t) {
  const underway = age >= 0 && age < 1;
  const f = underway ? age : 0;
  const z = 1 / (1 - f * 0.884);
  const x = hand * 152 * f * z - 0.8 * sin(t) * 13;
  const y = 58 + 6 * sin(t * 2.9) - 109 * sin(f * 3.96) * z;
  const size = k * z * 56 * max(0, 1 - f * 0.34);
  if (underway) {
    for (let i = 1; i < 6; i++) {
      const u = f * (1 - 0.074 * i);
      const h = 1 / (1 - u * 0.884);
      const xx = hand * 152 * u * h,
        yy = 58 - 109 * sin(u * 3.96) * h;
      oval(c, xx * k, yy * k, size * (1 - i * 0.112), size * (1 - i * 0.112), '#fff9c72d');
    }
  }
  oval(c, 0, 134 * k, (92 + f * 122) * k, 17 * k, '#0715325a');
  ball(c, x * k, y * k, size, t * 0.75 + 14 * f, hand * 0.35);
}
