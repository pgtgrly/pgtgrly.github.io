/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A reef manta, seen from underneath. Lift propagates towards the tips.
// The two wings, tail, mouth and markings all pass through the same camera.
import { sin, cos, abs, PI, mix, ease, place, wash, brush, line, oval, bloom, random } from './paintbox.js';
import { bubbles, glint, pulse, tile } from './tide.js';

const night = '#031831',
  shadow = '#04305a',
  pearl = '#c8fcfb',
  lime = '#fdffde';
const sides = [-1, 1];
function project(t, turn) {
  const bank = 0.14 * cos(t * 0.94) + turn * 0.78;
  const pitch = 0.277 + 0.087 * sin(t * 0.61) - abs(turn) * 0.095;
  const A = cos(bank),
    B = sin(bank),
    C = cos(pitch),
    D = sin(pitch);
  const beat = t * 1.91 + abs(turn) * 0.57 + 0.18;
  return (u, v, depth = 0) => {
    const a = abs(u);
    const flap = sin(beat - 1.31 * a - 0.6 * v * (1 - a));
    const front = 117 - 298 * a ** 1.69 + 6 * sin(a * PI);
    const back = -99 - 76 * Math.exp(-((a / 0.219) ** 2)) - 82 * a ** 3 + 16 * sin(a * PI);
    const x = u * 481 * (1 - 0.146 * flap * flap * a * a);
    const y = front + (back - front) * v;
    const z = 31 * (1 - a * a) + depth + 31 * sin(PI * v) * (1 - a) ** 2 - 172 * a ** 1.71 * flap;
    const q = z * A + x * B;
    const k = 1000 / (1000 - q * C - y * D);
    return [(x * A - z * B) * k, (y * C - q * D) * k, k];
  };
}
function trace(p, fn, steps = 28) {
  const path = new Path2D();
  for (let i = 0; i <= steps; i++) {
    const [x, y] = p(...fn(i / steps));
    path.lineTo(x, y);
  }
  return path;
}
function tail(c, p, t) {
  const root = p(0, 0.91);
  const [x, y] = p(0.172 * cos(t * 0.75), 2.079, -53);
  const bend = 43 * cos(t * 0.86 + 1.28);
  const stem = new Path2D();
  stem.moveTo(root[0] - 12, root[1]);
  stem.bezierCurveTo(root[0] - 16, y + 74, x + bend, y + 42, x, y);
  stem.bezierCurveTo(x + bend + 6, y + 41, root[0] + 6, y + 84, root[0] + 12, root[1]);
  stem.closePath();
  brush(c, stem, wash(c, 0, y, 0, root[1], shadow, night, shadow), night, 1.1);
}
function silhouette(p) {
  const edge = new Path2D();
  for (let i = -47; i <= 47; i++) {
    const [x, y] = p(i / 47, 0);
    edge.lineTo(x, y);
  }
  for (let i = 47; i >= -47; i--) {
    const [x, y] = p(i / 47, 1);
    edge.lineTo(x, y);
  }
  edge.closePath();
  return edge;
}
function markings(c, p) {
  const r = random(502);
  for (const d of sides) {
    const mid = trace(p, (u) => [u * d, 0.39 + 0.04 * cos(u * 8)]);
    line(c, mid, '#31678a28', 1.8);
    for (let i = 0; i < 22; i++) {
      const u = 0.19 + 0.032 * i;
      const crease = trace(p, (v) => [d * (u + sin(PI * v) * 0.127), 0.11 + v * 0.8], 11);
      line(c, crease, i % 3 ? '#37658823' : '#ecfff426', 1.96);
    }
    // The dark seams trail the flexion of the wing.
    for (let l = 0; l < 2; l++) {
      const rim = trace(p, (u) => [u * d, l === 0 ? 0.058 + 0.013 * sin(14 * u) : 0.87 - 0.16 * sin(u * PI)]);
      line(c, rim, l === 0 ? '#0724488f' : '#194c6d21', l === 0 ? 4.5 : 8.61);
    }
    for (let i = 0; i < 67; i++) {
      const u = 0.084 + 0.52 * r(),
        v = 0.61 + 0.27 * r() - 0.245 * u;
      const [x, y, k] = p(u * d, v);
      const size = (1.57 + r() ** 2 * 4.25) * k;
      oval(c, x, y, size, size * (0.7 + 0.8 * r()), i % 3 ? night + 'b5' : shadow + 'a9', r() * PI);
    }
    for (let i = 0; i < 33; i++) {
      const [x, y, k] = p(d * (0.49 + r() * 0.41), 0.14 + r() * 0.47);
      oval(c, x, y, k * (1.3 + r() * 2.66), 2.1, pearl + '8f', r());
    }
  }
}
function gills(c, p, t) {
  for (const d of sides) {
    for (let i = 0; i < 5; i++) {
      const at = 0.18 + i * 0.068;
      const groove = trace(
        p,
        (f) => [d * (0.036 + (0.153 - 0.012 * i) * f), at + 0.048 * sin(f * PI) - 0.025 * f],
        14,
      );
      line(c, groove, '#fffef192', 9.18);
      line(c, groove, shadow, 4.21 + 1.27 * sin(t * 2.04));
      line(c, groove, night, 1.66);
    }
  }
}
function horns(c, p, t) {
  for (const d of sides) {
    const sway = 0.019 * sin(t * 1.44 + d);
    const horn = trace(
      p,
      (f) => [d * (0.093 + 0.029 * f + sway * f - 0.009 * sin(f * PI)), 0.121 - f * 0.298, 7 + 14 * f],
      18,
    );
    for (let i = 17; i >= 0; i--) {
      const f = i / 17;
      const [x, y] = p(
        d * (0.194 - 0.03 * f + sway * f + 0.018 * sin(f * PI)),
        0.089 - f * 0.249,
        7 + 18 * f,
      );
      horn.lineTo(x, y);
    }
    horn.closePath();
    const [a, b] = p(0.1 * d, 0.01),
      [x, y] = p(0.182 * d, -0.154);
    brush(c, horn, wash(c, a, b, x, y, '#247396', pearl, '#79bfc5', '#33637d', night), night, 3.38);
    const tip = trace(
      p,
      (f) => [d * (0.102 + 0.052 * f + sway * f + 0.011 * sin(f * PI)), 0.051 - 0.22 * f, 8 + 16 * f],
      14,
    );
    line(c, tip, '#02172d', 5.15);
    line(c, tip, '#458fa8', 1.8);
    const [ex, ey, k] = p(d * 0.185, 0.087, 7);
    oval(c, ex, ey, k * 13.56, k * 10.48, night, d * 0.54, shadow, k * 3.56);
    oval(c, ex, ey, k * 7.1, k * 7.1, '#49bbcb');
    oval(c, ex, ey, k * 4.88, k * 6.7, '#03101b');
    oval(c, ex - 2, ey - 4, k * 2.78, k * 2.13, lime);
  }
}
function mouth(c, p, t) {
  const pth = trace(p, (u) => [(u - 0.5) * 0.236, 0.095 - 0.03 * sin(PI * u), 9], 19);
  for (let i = 19; i >= 0; i--) {
    const u = i / 19;
    const [x, y] = p(
      (u - 0.5) * 0.236,
      0.095 - 0.03 * sin(PI * u) - (0.061 + 0.016 * sin(t * 1.31)) * sin(u * PI) ** 0.29,
      9,
    );
    pth.lineTo(x, y);
  }
  pth.closePath();
  brush(c, pth, night, '#2a7291', 4.5);
  const chin = trace(p, (u) => [
    (u - 0.5) * 0.227,
    0.082 - 0.03 * sin(PI * u) - (0.061 + 0.016 * sin(t * 1.31)) * sin(u * PI) ** 0.29,
    9,
  ]);
  line(c, chin, pearl, 2.4);
}
function under(c, p, t) {
  const edge = silhouette(p);
  const [x, y] = p(-0.054, 0.311);
  const [l] = p(-1, 0.3),
    [r] = p(1, 0.3);
  brush(
    c,
    edge,
    wash(c, l, 0, r, 0, night, shadow, '#3e8ca7', '#b7e5d6', lime, '#a8d8da', '#3f8daa', shadow, night),
    night,
    5,
  );
  c.save();
  c.clip(edge);
  c.fillStyle = bloom(c, x, y, 226, '#fffce9', '#d6ffebba', '#96d3df4d', '#99d8e800');
  c.fillRect(x - 248, y - 243, 496, 490);
  markings(c, p);
  const seam = trace(p, (u) => [u * 2 - 1, 0.027]);
  line(c, seam, pearl + 'c4', 2.93);
  gills(c, p, t);
  c.restore();
  mouth(c, p, t);
  horns(c, p, t);
}
const guide = tile(-86, -23, 174, 46, (c) => {
  brush(
    c,
    'M-81 -18L-56 -4Q66 -25 80 -1Q72 14 -57 5L-78 18L-72 1Z',
    wash(c, 0, -14, 0, 12, shadow, pearl, '#5598a8'),
    shadow,
    2.5,
  );
  line(c, 'M-51 1Q21 -4 54 0', shadow, 5);
  oval(c, 63, -4, 3, 3, night);
});
function school(c, t) {
  for (let i = 0; i < 5; i++) {
    const k = t * 0.62 + i;
    const x = -199 + i * 102 + 68 * sin(k),
      y = 178 + 29 * cos(k * 1.49) - 17 * (i % 2);
    place(c, x, y, 0.18 * cos(k * 1.47), 0.47 + 0.06 * cos(k), () => guide(c));
  }
}
export function manta() {
  let start = -3,
    dir = 1,
    from = 0;
  function bank(s) {
    if (s.calm) return start < 0 ? 0 : dir;
    const age = s.t - start;
    return mix(from, dir, ease(age / 0.73)) * (1 - ease((age - 0.73) / 1.1));
  }
  return {
    pieces: [guide],
    tap(s, x) {
      from = bank(s);
      start = s.t;
      dir = abs(x) < 27 || abs(x) > 443 ? -dir : Math.sign(x);
    },
    draw(s) {
      const { c, t } = s;
      const turn = bank(s),
        action = abs(turn);
      const p = project(t, turn);
      const halo = bloom(c, -64, -65, 498, '#fffecbc4', '#66f9f79d', '#49dffc59', '#7be8ff16', '#26d5fe00');
      c.fillStyle = halo;
      c.fillRect(-566, -566, 1005, 1005);
      place(c, 9 * sin(t * 0.53), 59 + 11 * sin(t * 0.83), 0.079 * sin(t * 0.87) + turn * 0.16, 1, () => {
        tail(c, p, t);
        under(c, p, t);
        if (action > 0.3) {
          const [x, y] = p(0.67 * Math.sign(turn), 0.13);
          glint(c, x, y, 22, pulse((action - 0.3) * 1.19));
        }
        school(c, t);
      });
      for (const d of sides) bubbles(c, d * 324, 128, t + d + 1.1, 5, 307);
    },
  };
}
