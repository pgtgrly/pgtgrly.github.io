/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A colony grows by dividing at the tips. The sun touches the very last buds first.
import {
  random,
  mix,
  sin,
  cos,
  hypot,
  min,
  max,
  clip,
  wash,
  oval,
  bloom,
  place,
  brush,
  line,
  ease,
} from './paintbox.js';
import { tile } from './tide.js';

export const coral = {
  rose: ['#4a2551', '#ac3359', '#ed4368', '#ff9a7e', '#ffe4ac'],
  butter: ['#69314e', '#d26424', '#f6a329', '#ffd852', '#fffdd5'],
  aqua: ['#114370', '#00818b', '#15bdad', '#61e0b8', '#c7ffd8'],
  grape: ['#242657', '#5750a9', '#9256c6', '#db94da', '#fce1ec'],
  bone: ['#4b3477', '#a44581', '#e46083', '#ffa8a9', '#fffed5'],
};
function join(c, a, b, size, paint) {
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.lineWidth = size;
  c.strokeStyle = paint;
  c.stroke();
}
function twig(c, f, pal, v) {
  const { x, y, dx, dy, r, tip, dim } = f;
  const a = [x, y],
    b = [x + dx * v, y + dy * v];
  const w = r * min(1, v * 2.8);
  const light = tip ? pal[4] : pal[3];
  const nx = x + w * 0.38,
    ny = y + w * 0.8;
  const shade = wash(c, nx, ny, nx - w * 1.08, ny - w * 1.41, pal[0], pal[1], pal[2], light);
  join(c, a, b, 2 * w, shade);
  join(
    c,
    [x - w * 0.17, y - w * 0.25],
    [b[0] - w * 0.18, b[1] - w * 0.17],
    w,
    dim ? pal[1] : tip ? pal[3] : pal[2],
  );
  const bx = b[0] - w * 0.3,
    by = b[1] - w * 0.42;
  if (tip) {
    oval(c, b[0], b[1], w * 1.02, w * 1.08, bloom(c, bx, by, w * 1.48, light, pal[3], pal[2], pal[1]));
  } else if (!dim) {
    join(c, [x - w * 0.42, y - w * 0.62], [bx, by], w * 0.34, light + '8a');
  }
  if (v > 0.7) {
    oval(c, bx, by, w * 0.32, w * 0.21, light);
    oval(c, x + dx * 0.43, y + dy * 0.43, w * 0.22, w * 0.29, pal[0] + '76');
  }
}
function buds(rng, start, steps, path, segments, order = 0) {
  const { x, y, a, r, d } = start;
  const dx = d * sin(a),
    dy = -d * cos(a);
  const last = order === steps;
  const length = hypot(dx, dy);
  const phase = path + length;
  segments.push({ x, y, dx, dy, r, tip: last, dim: rng() < 0.21, at: path, end: phase });
  if (last) return;
  const tx = x + dx,
    ty = y + dy;
  const forks = order < steps - 2 && rng() < 0.21 ? 3 : 2;
  const drift = (rng() - 0.5) * 0.49;
  for (let i = 0; i < forks; i++) {
    const turn = drift + (i - (forks - 1) * 0.5) * (0.62 + 0.64 * rng());
    const angle = a * 0.72 + turn;
    buds(
      rng,
      { x: tx, y: ty, a: angle, d: d * (0.6 + 0.37 * rng()), r: r * (0.63 + 0.21 * rng()) },
      steps,
      phase,
      segments,
      order + 1,
    );
  }
  if (order > 0 && rng() < 0.62) {
    const at = 0.27 + 0.43 * rng(),
      s = a + (rng() > 0.5 ? 1 : -1) * (1 + 0.62 * rng());
    buds(
      rng,
      { x: x + dx * at, y: y + dy * at, a: s, d: d * 0.43, r: r * 0.52 },
      steps,
      path + at * length,
      segments,
      steps,
    );
  }
}
export function colony(seed, shade = 'rose', steps = 5) {
  const rng = random(seed),
    segments = [],
    pal = coral[shade];
  buds(rng, { x: 0, y: 4, a: (rng() - 0.5) * 0.31, d: 38, r: 9.7 }, steps, 0, segments);
  const end = segments.reduce((v, f) => max(v, f.end), 0);
  const cap = segments.reduce((a, f) => min(a, f.y + f.dy - f.r), 0) - 2;
  const paint = (c, to) => {
    for (const f of segments) {
      if (to <= f.at) continue;
      twig(c, f, pal, clip((to - f.at) / (f.end - f.at)));
    }
  };
  // Only keep the part occupied by this particular colony. The small
  // shoots on the letters take far less room than a mature staghorn.
  const left = segments.reduce((a, f) => min(a, f.x + min(0, f.dx) - 1.2 * f.r), 0) - 2,
    right = segments.reduce((a, f) => max(a, f.x + max(0, f.dx) + 1.2 * f.r), 0) + 2;
  const done = tile(left, cap, right - left, 20 - cap, (c) => paint(c, end), steps < 5 ? 1.21 : 1.54);
  return (c, age = 1) => {
    if (age >= 1) done(c);
    else paint(c, end * ease(age));
  };
}
// A gorgonian spreads in a fan. Finer fingers join nearby ribs into a net.
function fan(c, rng, pal) {
  const paths = [];
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.13,
      pts = [];
    let x = 0,
      y = 0;
    for (let j = 0; j < 22; j++) {
      const l = 7.9 + rng() * 2.2;
      const bend = 0.14 * sin(j * 0.93 + i) + a * (0.88 + 0.22 * sin(j * 0.25)) + (rng() - 0.5) * 0.5;
      x += l * sin(bend);
      y -= l * cos(bend) + j * 0.012;
      pts.push([x, y]);
    }
    paths.push(pts);
  }
  const dark = wash(c, 0, 0, 0, -170, pal[0], pal[1], pal[2]);
  const top = wash(c, 0, 0, 0, -181, pal[1], pal[2], pal[3], pal[4]);
  // Bundle adjacent ribs of the same gauge. Two strands and a field of
  // tiny tips weave across them, sharing a wash from foot to crown.
  const cores = Array.from({ length: 11 }, () => new Path2D());
  const shine = cores.map(() => new Path2D());
  const mesh = new Path2D(),
    veins = new Path2D(),
    glow = new Path2D(),
    tips = new Path2D();
  function stitch(path, x, y, to) {
    path.moveTo(x, y);
    path.lineTo(to[0], to[1]);
  }
  for (let i = 0; i < paths.length; i++) {
    const path = paths[i],
      prev = paths[i - 1];
    let old = [0, 0];
    for (let j = 0; j < path.length; j++) {
      const next = path[j],
        k = j >> 1,
        x = next[0],
        y = next[1],
        w = 6.4 - j * 0.25;
      stitch(cores[k], old[0], old[1], next);
      stitch(shine[k], old[0] - w * 0.15, old[1], next);
      if (prev && j > 1 && rng() < 0.72) {
        const last = prev[j],
          mx = mix(x, last[0], 0.51) + rng() * 6 - 3,
          my = mix(y, last[1], 0.51) + rng() * 5 - 4;
        mesh.moveTo(x, y);
        mesh.lineTo(mx, my);
        stitch(veins, mx, my, last);
        if (rng() < 0.71) stitch(veins, mx, my, prev[j - 1]);
        if (rng() < 0.49) stitch(glow, mx, my, old);
      }
      tips.rect(x - 0.73, y - 0.71, 1.46, 1.42);
      old = next;
    }
  }
  line(c, mesh, dark, 1.76);
  line(c, veins, top, 1.39);
  line(c, glow, pal[3], 1.28);
  for (let j = 0; j < cores.length; j++) {
    const w = 6.31 - j * 0.5;
    line(c, cores[j], dark, w);
    line(c, shine[j], top, w * 0.44);
  }
  brush(c, tips, pal[3]);
}
export function seaFan(seed, shade = 'grape') {
  return tile(-207, -229, 414, 242, (c) => fan(c, random(seed), coral[shade]), 1.25);
}
function scallop() {
  const path = new Path2D();
  for (let j = 0; j < 110; j++) {
    const a = j * 0.05712;
    const k = 1 + 0.064 * sin(6 * a) + 0.051 * cos(11 * a) + 0.015 * sin(21 * a);
    path.lineTo(k * 102 * cos(a), k * 37 * sin(a));
  }
  path.closePath();
  return path;
}
function cap(c, r, pal, path) {
  place(c, 0, 7, 0, 1, () => brush(c, path, pal[0], pal[0], 2.3));
  brush(c, path, wash(c, 0, -42, 0, 41, pal[3], pal[1], pal[2], pal[4]), pal[3], 2.6);
  c.beginPath();
  for (let j = 0; j < 130; j++) {
    const a = r() * 6.28,
      k = 0.3 + 0.6 * r();
    const x = 102 * cos(a),
      y = 37 * sin(a);
    c.moveTo(x * k, y * k);
    c.lineTo(x * (k + 0.09), y * (k + 0.09));
  }
  c.lineWidth = 1.52;
  c.strokeStyle = pal[4] + '9e';
  c.stroke();
  for (let j = 0; j < 4; j++) {
    place(c, 0, 0, (r() - 0.5) * 0.06, 0.35 + j * 0.16, () => line(c, path, pal[1] + 'af', 1.45));
  }
}
export function plates(seed, shade = 'rose') {
  return tile(
    -169,
    -146,
    338,
    198,
    (c) => {
      const r = random(seed),
        pal = coral[shade],
        path = scallop();
      for (let i = 0; i < 9; i++) {
        place(c, cos(i * 2.44) * 45, -i * 12.2, (r() - 0.5) * 0.32, 1 - i * 0.064, () =>
          cap(c, r, pal, path),
        );
      }
    },
    1.47,
  );
}
