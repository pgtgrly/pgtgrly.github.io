/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small world with a talk on it: a stage on top, a screen, somebody waving at it, and everyone who came standing round the bend.
import {
  TAU,
  between,
  bend,
  blend,
  clamp,
  dice,
  disc,
  eyes,
  line,
  lump,
  mix,
  oval,
  slab,
  soft,
  thin,
} from './draw.js';
import { SPACE as K } from './colours.js';
import { VIOLET, halo, linear, orb, radial } from './finish.js';

// `cheer` is how many seconds ago everybody on it began to clap. Its moon goes round it, unless it is `still`
const SUNWARD = -2.45; // the Sun is up and to the left of all of them
export function globe(c, x, high, r, i, time, cheer = 0, still = false) {
  const y = high - Math.abs(Math.sin(cheer * 5)) * Math.exp(-cheer * 1.3) * r * 0.3, // it jumps as well
    [base, dark, bright, extra] = K.worlds[i % K.worlds.length],
    spin = time * (i % 2 ? 0.05 : -0.06) + i,
    [ux, uy] = [Math.cos(SUNWARD), Math.sin(SUNWARD)];
  halo(c, x, y, r * 0.98, r * 1.5, base, 0.5, dark);
  if (i % 3 === 0) hoop(c, x, y, r, i, true);
  under(c, x, y, r, i, time);
  disc(
    c,
    x,
    y,
    r,
    radial(
      c,
      x + ux * r * 0.55,
      y + uy * r * 0.55,
      0,
      r * 1.7,
      [0, blend(base, bright, 0.65)],
      [0.32, base],
      [0.7, blend(base, dark, 0.65)],
      [1, dark],
    ),
  );
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  face(c, x, y, r, i, spin, extra, dark, bright, time);
  if (i % 3 === 0) {
    // the ring keeps the light off a stripe of it
    c.save();
    c.translate(x, y);
    c.rotate(-0.32);
    c.strokeStyle = thin(blend(dark, VIOLET, 0.6), 0.45);
    c.lineWidth = r * 0.13;
    c.beginPath();
    c.ellipse(0, -r * 0.1, r * 1.3, r * 0.46, 0, 0, Math.PI);
    c.stroke();
    c.restore();
  }
  // the side away from the Sun: soft first, then one clean edge
  const deep = blend(dark, '#1c0b5e', 0.62);
  c.fillStyle = radial(
    c,
    x + ux * r * 0.5,
    y + uy * r * 0.5,
    0,
    r * 1.6,
    [0, deep, 0],
    [0.5, deep, 0],
    [0.82, deep, 0.55],
    [1, deep, 0.88],
  );
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.fillStyle = thin(deep, 0.3);
  c.beginPath();
  c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
  c.arc(x + ux * r * 0.34, y + uy * r * 0.34, r * 1.04, 0, TAU, true);
  c.fill('evenodd');
  // its air
  c.strokeStyle = radial(
    c,
    x + ux * r,
    y + uy * r,
    0,
    r * 1.8,
    [0, '#ffffff', 0.95],
    [0.35, bright, 0.8],
    [0.75, bright, 0.14],
    [1, bright, 0],
  );
  c.lineWidth = r * 0.07;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  c.restore();
  if (i % 3 === 0) hoop(c, x, y, r, i, false);
  crowd(c, x, y, r, i, time, cheer);
  stage(c, x, y - r, r, i, time, cheer);
  if (!still) moon(c, x, y, r, i, time);
  if (cheer > 0) paper(c, x, y, r, i, cheer);
}
// what goes up when they clap, on both `sheets`. Gives the place of the newest bang and how bright it still is
const SHOTS = 6;
export function fireworks(sheets, x, y, r, i, k) {
  let last = null;
  for (let n = 0; n < SHOTS; n++) {
    const t = k - n * 0.24,
      bx = x + between(n * 3 + i, -1.15, 1.15) * r,
      by = y - r * between(n * 5 + i, 1.9, 2.7),
      up = clamp(t / 0.4),
      colour = K.folk[(n + i) % K.folk.length];
    if (t < 0) break;
    for (const c of sheets) {
      if (up < 1)
        line(
          c,
          [
            [mix(x, bx, up * 0.8), mix(y - r, by, up * 0.8)],
            [mix(x, bx, up), mix(y - r, by, up)],
          ],
          r * 0.03,
          '#fff3a6',
        );
      const f = clamp((t - 0.4) / 0.9);
      if (up < 1 || f >= 1) continue;
      for (let ring = 0; ring < 2; ring++)
        for (let q = 0; q < 14; q++) {
          const a = (q / 14) * TAU + ring * 0.2,
            far = r * (0.85 - ring * 0.35) * (1 - (1 - f) ** 3);
          disc(
            c,
            bx + Math.cos(a) * far,
            by + Math.sin(a) * far + f * f * r * 0.3,
            r * 0.085 * (1 - f),
            ring ? '#fffbe0' : colour,
          );
        }
    }
    if (up >= 1) last = [bx, by, 1.5 * Math.exp(-(t - 0.4) * 5)];
  }
  return last;
}

// what is drawn on the ball, and goes round with it
function face(c, x, y, r, i, spin, extra, dark, bright, time) {
  // where something is that has gone round by `a`: null at the back
  const around = (a, v) => {
    const q = ((((a % TAU) + TAU) % TAU) - Math.PI) * 1,
      z = Math.cos(q);
    const wide = Math.sqrt(Math.max(0, 1 - v * v));
    return z < -0.05 ? null : [x + Math.sin(q) * r * wide, y + v * r, Math.max(0.12, z)];
  };
  const patch = (at, w, seed, colour, dx = 0, dy = 0, flat = 0.8) => {
    c.fillStyle = colour;
    soft(
      c,
      lump(0, 0, w, seed, { wild: 0.28, n: 11, flat }).map(([u, v]) => [
        at[0] + u * (0.2 + 0.8 * at[2]) + dx,
        at[1] + v + dy,
      ]),
    );
    c.fill();
  };
  if (i % 3 === 1) {
    // seas and islands: a beach, the green, hills on it, and weather over it
    for (let k = 0; k < 7; k++) {
      const v = between(k * 5 + i, -0.62, 0.66),
        at = around(spin + (k / 7) * TAU + dice(k), v),
        w = r * between(k * 3, 0.2, 0.36);
      if (!at) continue;
      patch(at, w * 1.2, k + i, thin(bright, 0.3));
      patch(at, w, k + i, extra);
      patch(at, w * 0.94, k + i, '#ff9f45', w * 0.05, w * 0.09);
      patch(at, w * 0.86, k + i, extra, -w * 0.02, -w * 0.02);
      for (let q = 0; q < 3; q++) {
        const [hx, hy] = [at[0] + (q - 1) * w * 0.4 * at[2], at[1] + ((q % 2) - 0.4) * w * 0.26];
        c.fillStyle = '#e07b36';
        c.beginPath();
        c.moveTo(hx - w * 0.16 * at[2], hy + w * 0.1);
        c.lineTo(hx, hy - w * 0.17);
        c.lineTo(hx + w * 0.16 * at[2], hy + w * 0.1);
        c.fill();
        c.fillStyle = '#fff3cf';
        c.beginPath();
        c.moveTo(hx - w * 0.055 * at[2], hy - w * 0.075);
        c.lineTo(hx, hy - w * 0.17);
        c.lineTo(hx + w * 0.055 * at[2], hy - w * 0.075);
        c.fill();
      }
    }
    for (let k = 0; k < 5; k++) {
      const v = between(k * 11 + i, -0.7, 0.75),
        at = around(spin * 1.7 + k * 1.3, v);
      if (!at) continue;
      for (const [low, colour] of [
        [0.05, thin(dark, 0.4)],
        [0, thin('#ffffff', 0.92)],
      ])
        for (let q = 0; q < 4; q++)
          slab(
            c,
            at[0] + (q - 2) * r * 0.075 * at[2] + low * r * 0.5,
            at[1] + (q % 2) * r * 0.03 + low * r,
            r * between(k + q, 0.12, 0.24) * at[2],
            r * 0.045,
            r * 0.03,
            colour,
          );
    }
  } else if (i % 3 === 2) {
    // holes, each with a lit edge on the far side and a shade on the near one
    for (let k = 0; k < 13; k++) {
      const v = between(k * 7, -0.8, 0.82),
        at = around(spin + dice(k * 3 + i) * TAU, v);
      if (!at) continue;
      const w = r * between(k * 5, 0.05, 0.18),
        a = w * at[2];
      oval(c, at[0] + a * 0.12, at[1] + w * 0.14, a, w, thin(bright, 0.6));
      oval(c, at[0], at[1], a, w, blend(extra, dark, 0.35));
      oval(c, at[0] + a * 0.14, at[1] + w * 0.16, a * 0.78, w * 0.78, thin(extra, 0.95));
      if (w > r * 0.12) oval(c, at[0] + a * 0.2, at[1] + w * 0.2, a * 0.26, w * 0.22, thin(bright, 0.5));
    }
  } else {
    // weather in stripes, each with a wave in it, and one storm that never ends
    const bands = [
      [-0.86, 0.16, bright, 0.5],
      [-0.6, 0.12, extra, 0.9],
      [-0.42, 0.17, '#fff0d6', 0.5],
      [-0.18, 0.09, dark, 0.4],
      [-0.05, 0.2, extra, 0.95],
      [0.2, 0.1, '#fff0d6', 0.55],
      [0.36, 0.17, dark, 0.45],
      [0.58, 0.13, extra, 0.8],
      [0.78, 0.2, dark, 0.5],
    ];
    for (const [v, tall, colour, alpha] of bands) {
      const edge = (u, side) =>
        y +
        v * r +
        r * 0.17 * (1 - u * u) +
        side * tall * r +
        Math.sin(u * 7 + spin * 6 + v * 20 + side) * r * 0.014;
      c.fillStyle = thin(colour, alpha);
      c.beginPath();
      for (let k = 0; k <= 14; k++) c.lineTo(x + (k / 7 - 1) * r, edge(k / 7 - 1, 0));
      for (let k = 14; k >= 0; k--) c.lineTo(x + (k / 7 - 1) * r, edge(k / 7 - 1, 1));
      c.fill();
    }
    const at = around(spin * 1.2 + 2.6, 0.34);
    if (at) {
      const w = r * 0.17;
      for (const [k, colour] of [
        [1.18, '#fff0d6'],
        [1, '#e2425c'],
        [0.68, '#ff7a6b'],
        [0.36, '#ffc09a'],
      ])
        oval(c, at[0], at[1], w * 1.5 * k * at[2], w * k, colour, Math.sin(time * 0.3) * 0.05);
    }
  }
}
// rings, seen almost from the side: bands with gaps, and a dark stretch behind where the world is in the way
const HOOPS = [
  [1.82, 0.035, '#ff9a7a', 0.7],
  [1.68, 0.12, '#ffd9a0', 0.95],
  [1.68, 0.03, '#fff4d8', 0.9],
  [1.5, 0.085, '#ff9f6e', 0.9],
  [1.38, 0.03, '#ffe2b8', 0.8],
];
function hoop(c, x, y, r, i, back) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.32);
  c.lineCap = 'butt';
  for (const [k, w, colour, alpha] of HOOPS) {
    const wide = r * k;
    c.strokeStyle = back
      ? linear(
          c,
          -wide,
          0,
          wide,
          0,
          [0, colour, alpha],
          [0.3, colour, alpha * 0.8],
          [0.56, '#4a1f7a', alpha * 0.8],
          [0.8, '#4a1f7a', alpha * 0.7],
          [1, colour, alpha * 0.7],
        )
      : linear(
          c,
          -wide,
          0,
          wide,
          0,
          [0, blend(colour, '#ffffff', 0.4), alpha],
          [0.5, colour, alpha],
          [1, blend(colour, '#a0328c', 0.55), alpha],
        );
    c.lineWidth = r * w;
    c.beginPath();
    c.ellipse(0, r * 0.12, wide, wide * 0.2, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    c.stroke();
  }
  c.restore();
}

// somebody lives on the underside too
function under(c, x, y, r, i, time) {
  for (let k = 0; k < 9; k++) {
    const a = between(k * 3 + i * 11, 0.12, Math.PI - 0.12);
    c.save();
    c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.rotate(a + Math.PI / 2);
    if (k % 3 === 0) {
      const w = r * 0.13,
        h = r * between(k + i, 0.12, 0.24);
      slab(c, -w / 2, -h, w, h * 1.3, r * 0.02, k % 2 ? '#fff0cf' : '#ffb59a');
      c.fillStyle = '#e2555a';
      c.beginPath();
      c.moveTo(-w * 0.7, -h);
      c.lineTo(0, -h - w * 0.6);
      c.lineTo(w * 0.7, -h);
      c.fill();
      slab(
        c,
        -w * 0.2,
        -h * 0.75,
        w * 0.4,
        w * 0.4,
        r * 0.01,
        (time * 0.3 + k) % 3 > 1 ? '#ffd257' : '#5a37c9',
      );
    } else {
      slab(c, -r * 0.012, -r * 0.1, r * 0.024, r * 0.12, r * 0.01, '#6a2c55');
      disc(c, 0, -r * 0.13, r * 0.06, k % 2 ? '#38c9a0' : '#7bd65a');
      disc(c, -r * 0.015, -r * 0.145, r * 0.03, thin('#ffffff', 0.3));
    }
    c.restore();
  }
}

function crowd(c, x, y, r, i, time, cheer) {
  const n = 2 * Math.round(clamp(r / 11, 5, 9));
  for (let row = 1; row >= 0; row--)
    for (let k = 0; k < n; k++) {
      if (dice(k * 5 + row * 3 + i) < 0.12) continue;
      const side = k < n / 2 ? -1 : 1,
        along = ((k % (n / 2)) + 0.5 + row * 0.5) / (n / 2),
        a = -Math.PI / 2 + side * (0.46 + along * 1.06),
        h = r * between(k * 7 + i, 0.13, 0.19),
        hop =
          cheer > 0
            ? Math.abs(Math.sin(cheer * 9 + k)) * r * 0.13 * Math.min(1, cheer)
            : Math.max(0, Math.sin(time * 2.4 + k * 1.7 + i)) * r * 0.012,
        colour = K.folk[(k * 7 + i + row) % K.folk.length];
      c.save();
      c.translate(
        x + Math.cos(a) * (r * (0.985 + row * 0.03) + hop),
        y + Math.sin(a) * (r * (0.985 + row * 0.03) + hop),
      );
      c.rotate(a + Math.PI / 2);
      if (cheer > 0 || dice(k * 3 + Math.floor(time * 0.35 + dice(k))) > 0.86)
        for (const s of cheer > 0 ? [-1, 1] : [1])
          line(
            c,
            [
              [s * h * 0.2, -h * 0.6],
              [s * h * 0.42, -h * 1.2],
            ],
            h * 0.13,
            colour,
          );
      const w = h * 0.58,
        shade = blend(colour, '#8a2aa0', 0.55);
      slab(
        c,
        -w / 2,
        -h,
        w,
        h * 1.1,
        h * 0.29,
        r > 26
          ? linear(
              c,
              side < 0 ? -w / 2 : w / 2,
              0,
              side < 0 ? w / 2 : -w / 2,
              0,
              [0, blend(colour, '#ffffff', 0.35)],
              [0.4, colour],
              [1, shade],
            )
          : colour,
      );
      if (r > 34) wear(c, h, w, (k * 7 + row * 3 + i) % 6, shade);
      if (r > 34) eyes(c, -side * h * 0.07, -h * 0.7, h * 0.055, h * 0.12, '#3a1450', time + k);
      c.restore();
    }
}

// nobody came quite the same as anybody else
function wear(c, h, w, kind, shade) {
  if (kind === 0) {
    slab(c, -w * 0.56, -h * 0.93, w * 1.12, h * 0.1, h * 0.05, shade);
    slab(c, -w * 0.38, -h * 1.12, w * 0.76, h * 0.24, h * 0.08, shade); // a hat
  } else if (kind === 1) {
    line(
      c,
      [
        [0, -h * 0.98],
        [w * 0.12, -h * 1.2],
      ],
      h * 0.06,
      shade,
    );
    disc(c, w * 0.12, -h * 1.24, h * 0.085, '#fff3a6'); // a feeler
  } else if (kind === 2)
    for (const q of [-1, 1]) oval(c, q * w * 0.3, -h * 1.04, h * 0.08, h * 0.17, shade, q * 0.25); // ears
  else if (kind === 3) slab(c, -w * 0.5, -h * 0.42, w, h * 0.13, h * 0.03, '#fff0cf'); // a scarf
}

function stage(c, x, y, r, i, time, cheer) {
  const w = r * 0.62,
    h = r * 0.42;
  // two lamps, looking about
  for (const s of [-1, 1]) {
    const a = s * (0.32 + 0.16 * Math.sin(time * 1.1 + s + i));
    c.save();
    c.translate(x + s * w * 0.62, y - r * 0.02);
    c.rotate(-a);
    c.fillStyle = linear(
      c,
      0,
      -r * 0.05,
      0,
      -r * 1.3,
      [0, '#fff3b0', 0.6],
      [0.4, '#ffe08a', 0.2],
      [1, '#ffe08a', 0],
    );
    c.beginPath();
    c.moveTo(-r * 0.03, -r * 0.05);
    c.lineTo(-r * 0.24, -r * 1.3);
    c.lineTo(r * 0.24, -r * 1.3);
    c.lineTo(r * 0.03, -r * 0.05);
    c.fill();
    slab(c, -r * 0.045, -r * 0.08, r * 0.09, r * 0.1, r * 0.03, '#2b176f');
    c.restore();
  }
  for (const s of [-1, 1])
    slab(c, x + s * w * 0.36 - r * 0.012, y - h * 1.1, r * 0.024, h * 1.1, r * 0.01, '#4a2391');
  slab(c, x - w / 2, y - h * 1.42, w, h * 0.98, r * 0.05, '#4a2391');
  slab(
    c,
    x - w / 2 + r * 0.03,
    y - h * 1.42 + r * 0.03,
    w - r * 0.06,
    h * 0.98 - r * 0.06,
    r * 0.03,
    '#eafcff',
  );
  // what is on the screen
  const page = Math.floor(time * 0.28 + i) % 3,
    [lx, ly, lw] = [x - w * 0.36, y - h * 1.24, w * 0.72];
  if (page === 0)
    for (let k = 0; k < 5; k++)
      slab(
        c,
        lx + k * lw * 0.21,
        ly + h * (0.6 - 0.12 * (k + 1)),
        lw * 0.13,
        h * 0.12 * (k + 1),
        r * 0.01,
        ['#ff7aa2', '#ffb52e', '#38c9b0', '#5f8bff', '#8f6bff'][k],
      );
  else if (page === 1) {
    disc(c, x, ly + h * 0.28, h * 0.29, '#5f8bff');
    c.fillStyle = '#ffd257';
    c.beginPath();
    c.moveTo(x, ly + h * 0.28);
    c.arc(x, ly + h * 0.28, h * 0.29, -1.57, 0.5);
    c.fill();
  } else
    for (let k = 0; k < 4; k++)
      slab(
        c,
        lx + (k % 2) * lw * 0.12,
        ly + k * h * 0.16,
        lw * between(k + i, 0.4, 0.8),
        h * 0.07,
        r * 0.02,
        k % 2 ? '#38c9b0' : '#8f6bff',
      );
  // whoever is up there
  const px = x + w * 0.44,
    wave = Math.sin(time * 5 + i) * 0.4;
  slab(c, x - w * 0.8, y - r * 0.045, w * 1.6, r * 0.1, r * 0.04, '#ffcf8a');
  slab(c, x - w * 0.8, y + r * 0.015, w * 1.6, r * 0.05, r * 0.03, '#d9824f');
  const hop = cheer > 0 ? Math.abs(Math.sin(cheer * 7)) * r * 0.06 : 0;
  line(
    c,
    [
      [px, y - r * 0.2 - hop],
      [px - r * 0.13, y - r * (0.3 + wave * 0.12) - hop],
    ],
    r * 0.035,
    '#ff8a34',
  );
  slab(c, px - r * 0.055, y - r * 0.24 - hop, r * 0.11, r * 0.2, r * 0.05, '#ff8a34');
  disc(c, px, y - r * 0.29 - hop, r * 0.075, '#fff0cf');
  bend(
    c,
    [px - r * 0.06, y - r * 0.32 - hop],
    [px, y - r * 0.41 - hop],
    [px + r * 0.065, y - r * 0.3 - hop],
    r * 0.045,
    '#4a1b46',
  );
  eyes(c, px - r * 0.02, y - r * 0.285 - hop, r * 0.012, r * 0.025, '#3a1450', time + i);
}

export function moon(c, x, y, r, i, time) {
  const a = time * 0.35 + i * 2,
    px = x + Math.cos(a) * r * 1.72,
    py = y + Math.sin(a) * r * 0.42 + r * 0.35;
  if (Math.sin(a) < 0) return;
  orb(c, px, py, r * 0.12, ['#fff0cf', '#b98aa0', '#ffffff'], { way: SUNWARD });
  disc(c, px - r * 0.03, py + r * 0.02, r * 0.025, '#e6c39c');
}
function paper(c, x, y, r, i, k) {
  for (let n = 0; n < 70; n++) {
    const a = between(n + i, -2.6, -0.55),
      v = between(n * 3, 0.9, 2) * r,
      px = x + Math.cos(a) * v * k * 1.2,
      py = y - r * 1.1 + Math.sin(a) * v * k * 1.2 + r * 0.95 * k * k;
    c.save();
    c.translate(px, py);
    c.rotate(k * between(n * 5, -8, 8));
    c.globalAlpha = clamp(2.4 - k);
    slab(c, -r * 0.03, -r * 0.017, r * 0.06, r * 0.034, 1, K.folk[n % 6]);
    c.restore();
  }
}
