/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small pieces of stone, glass and shell. Each course follows a separate
// curve. Joints in adjacent courses never have to line up.
import { random, sin, cos, hypot, min, max, mix, PI, TAU } from './paintbox.js';

export const basalt = '#102f4a',
  ink = '#173f57',
  lapis = '#145778',
  pomp = '#b74530',
  madder = '#7d3227',
  rose = '#de7651',
  brick = '#aa5032',
  saffron = '#efab4b',
  gold = '#f3c45e',
  pale = '#ffe7a3',
  shell = '#fff3ce',
  silk = '#fff8e2',
  sand = '#e4bc87',
  clay = '#c58b67',
  shale = '#976a50',
  stone = '#afaf91',
  kelp = '#2c7150',
  jade = '#3d976e',
  herb = '#8db652',
  olive = '#627139',
  mint = '#9cd9a3',
  wave = '#40b0af',
  pool = '#0c8492',
  surf = '#84d8c9',
  deep = '#184556',
  night = '#122d37',
  grout = '#755d46',
  lead = '#355154';

const palettes = new Map();
function shade(colour, salt) {
  let samples = palettes.get(colour);
  if (!samples) {
    const hex = parseInt(colour.slice(1), 16);
    const rgb = [hex >> 16, (hex >> 8) & 255, hex & 255];
    samples = Array.from({ length: 21 }, (_, i) => {
      const r = (i - 10) * 2.2;
      return (
        'rgb(' +
        rgb
          .map((v, j) => max(1, min(255, Math.round(v * 0.98 + (0.41 + v / 280) * r + (j === 2 ? 0.8 : 0)))))
          .join(',') +
        ')'
      );
    });
    palettes.set(colour, samples);
  }
  return samples[Math.floor(salt * 21)];
}

export function stones(c, seed = 1) {
  const r = random(seed);
  function tile(a, b, d, e, colour, age = 0.5) {
    if (!colour) return;
    // Knock off the corners, cut back the face from the grout and
    // brighten the north and west edges with reflected sunlight.
    const dx = d[0] - a[0],
      dy = d[1] - a[1],
      ex = e[0] - b[0],
      ey = e[1] - b[1];
    const seam = 0.029 + 0.023 * r();
    const ax = a[0] + dx * seam,
      ay = a[1] + dy * seam;
    const bx = b[0] + ex * seam,
      by = b[1] + ey * seam;
    const cx = d[0] - dx * seam,
      cy = d[1] - dy * seam;
    const sx = e[0] - ex * seam,
      sy = e[1] - ey * seam;
    const chip = 0.023 + r() ** 4 * 0.22;
    c.fillStyle = shade(colour, r());
    c.beginPath();
    c.moveTo(mix(ax, bx, chip), mix(ay, by, chip));
    c.lineTo(bx, by);
    c.lineTo(mix(cx, bx, 0.058), mix(cy, by, 0.058));
    c.lineTo(mix(cx, sx, 0.08), mix(cy, sy, 0.08));
    c.lineTo(sx, sy);
    c.lineTo(mix(ax, sx, 0.068), mix(ay, sy, 0.068));
    c.closePath();
    c.fill();
    if (age === 0) return;
    const width = min(1.2, 0.047 * hypot(dx, dy));
    c.strokeStyle = bx - ax > by - ay ? '#fff6be70' : '#2b172742';
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(mix(ax, bx, chip), mix(ay, by, chip));
    c.lineTo(bx, by);
    c.stroke();
    if (r() < age * 0.47) {
      c.strokeStyle = r() > 0.5 ? '#fff9d851' : '#3017172f';
      c.beginPath();
      const f = 0.15 + r() * 0.65;
      c.moveTo(mix(ax, bx, f), mix(ay, by, f));
      c.lineTo(ax + 0.29 * dx + 0.5 * f * (bx - ax), ay + 0.29 * dy + 0.5 * f * (by - ay));
      c.lineTo(mix(sx, cx, 0.6 * f + 0.13), mix(sy, cy, 0.6 * f + 0.13));
      c.stroke();
    }
  }

  // A run between two curves. Both rails share each division, though
  // one side of the cut can be a little longer than the other.
  function run(outside, inside, n, tint, age = 0.5) {
    let a = outside(0),
      b = inside(0);
    const pat = typeof tint === 'function';
    for (let i = 0; i < n; i++) {
      const at = i + 1;
      const j = at === n ? 1 : (at + (r() - 0.5) * 0.33) / n;
      const k = at === n ? 1 : j + ((r() - 0.5) * 0.16) / n;
      const end = outside(j),
        low = inside(k);
      tile(a, end, low, b, pat ? tint(i, n) : tint, age);
      a = end;
      b = low;
    }
  }

  function arc(inner, outer, colour, count = 0, angle = -PI / 2, span = TAU, age = 0.4) {
    const n = count || max(5, Math.round(((inner + outer) * 0.5 * span) / ((outer - inner) * 1.08)));
    const rim = (radius) => (f) => {
      const t = f * span + angle;
      const h = radius + (r() - 0.5) * 0.075 * (outer - inner);
      return [cos(t) * h, sin(t) * h];
    };
    run(rim(outer), rim(inner), n, colour, age);
  }

  // A hand set stripe. The ends can taper to a point.
  function stripe(f, tint, divisions, age = 0.44) {
    const rail = (k) => (u) => {
      const [x, y, w] = f(u);
      let [a, b] = f(max(0, u - 0.004));
      const [d, e] = f(min(1, u + 0.004));
      a = d - a;
      b = e - b;
      const q = ((k * w) / max(0.001, hypot(a, b))) * 0.5;
      return [x - b * q, y + a * q];
    };
    run(rail(-1), rail(1), divisions, tint, age);
  }
  return { c, tile, run, arc, stripe, r };
}

// A bed beneath figure work, laid from the centre outwards.
export function roundel(w, radius, tint, size = 14, seam = grout, age = 0.27) {
  const { c, arc } = w;
  c.fillStyle = seam;
  c.beginPath();
  c.arc(0, 0, radius, 0, TAU);
  c.fill();
  const turns = Math.round(radius / size),
    k = radius / turns;
  for (let i = 0; i < turns; i++) arc(i * k, (i + 1) * k, tint, 0, w.r() * TAU, TAU, age);
}
