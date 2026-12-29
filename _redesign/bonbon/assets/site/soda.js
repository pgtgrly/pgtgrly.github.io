/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Five papers under the sweets. Use a repeating hand-painted scrap for
   small details rather than painting every tile and seed on every frame. */
import { sin, cos, min, max, TAU, random, wash, paper, line, oval, brush, place, spray } from './paintbox.js';
import { candy, pink, plum, vanilla, milk, pearl, blossom, drop, glint, gold } from './glaze.js';

function damask(c) {
  c.translate(68, 68);
  for (let i = 0; i < 4; i++)
    place(c, 0, 0, (TAU * i) / 4, 1, () => {
      brush(c, 'M3 4Q30-16 25-45Q38-12 5 11ZM5 0Q15-34 49-24Q18-28 5 8Z', '#84144280');
      brush(c, 'M0-22Q-22-35 0-59Q20-40 0-22Z', '#ffeb916b');
      line(c, 'M0-28V-52', '#b6475b', 2);
      drop(c, 0, -65, 3, '#ffedb0');
      glint(c, 45, -45, 7, vanilla);
    });
  drop(c, 0, 0, 4, milk);
}
function seeds(c) {
  const r = random(5611);
  for (let i = 0; i < 4; i++) {
    const x = 34 + (i % 2) * 68;
    const y = 34 + (i >> 1) * 68;
    glint(c, x, y, 3 + r() * 14, i % 2 ? milk : vanilla);
    drop(c, x - 17, y + 20, 3, '#fff9bdbf');
    drop(c, x + 19, y + 9, 2, milk);
  }
}
function marble(c) {
  c.fillStyle = '#f9dcab';
  c.fillRect(0, 0, 136, 136);
  for (let i = 0; i < 2; i++) {
    c.fillStyle = '#e78e8b';
    c.fillRect(i * 68, i * 68, 68, 68);
  }
  const r = random(167);
  for (let i = 0; i < 12; i++) {
    const x = 136 * r(),
      y = 136 * r();
    oval(c, x, y, 14 * r(), 1.7, '#99484062', -0.845);
  }
}
function china(c) {
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 68,
      y = (i >> 1) * 68;
    line(c, `M${x} ${y + 68}V${y}h68`, '#eeffdd', 4);
    line(c, `M${x + 67} ${y}v65h-67`, '#286d7f', 3);
    if (!i || i === 3) blossom(c, x + 33, y + 32, 24, '#d0faec');
  }
  spray(c, random(990), 81, 0, 0, 136, 136, '#cbfff5ad', 1.4);
}
const palettes = [
  ['#3bbdb7', '#a1edd6', '#eaf4c5', '#a2ded1'],
  ['#7f174c', '#c52661', '#f24a75', '#f9676d'],
  ['#ff7a99', '#ffa08a', '#ffcf90', '#fff3c9'],
  ['#499f99', '#92dcc5', '#b8e7bb', '#69b499'],
  ['#370f3c', '#652057', '#b44073', '#ff8a77'],
];
function rays(c, x, y, k, alpha) {
  const b = TAU / 19;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.globalAlpha = alpha;
  c.fillStyle = '#ffffbb';
  c.beginPath();
  for (let i = 0; i < 19; i++) {
    const a = b * i;
    c.moveTo(0, 0);
    c.lineTo(cos(a), sin(a));
    c.arc(0, 0, 1, a, a + 0.122);
    c.closePath();
  }
  c.fill();
  c.restore();
}
function bunting(c, w, h, d, ink, trim) {
  const n = Math.ceil(w / d),
    k = w / n;
  for (let i = 0; i < n; i++) {
    const x = k * (i + 0.5);
    const colour = i % 2 ? ink : trim;
    oval(c, x, h + 5, k * 0.5 + 1, k * 0.32, plum);
    oval(c, x, h, k * 0.5 + 1, k * 0.35, colour);
    c.fillStyle = colour;
    c.fillRect(x - k * 0.5, 0, k + 0.4, h);
    line(
      c,
      `M${x - k * 0.33} ${h + 0.073 * k}q${k * 0.26} ${k * 0.34} ${k * 0.63} ${k * 0.079}`,
      '#fffbe992',
      2.8,
    );
    drop(c, x, h + 0.154 * k, 2.5, '#64203d76');
  }
  c.fillStyle = wash(c, 0, h * 0.26, 0, h, '#39124200', '#92053718', '#55153934');
  c.fillRect(0, 0, w, h);
}
function trimPaper(c, w, h, i, k) {
  if (!i) bunting(c, w, 17 * k, 92 * k, candy, vanilla);
  if (i === 2) {
    bunting(c, w, 11 * k, 84 * k, '#fb5e71', '#fcc770');
    c.save();
    c.translate(-0.097 * w, h * 0.829);
    c.rotate(0.046);
    c.fillStyle = wash(c, 0, 0, 0, h * 0.179, '#fff098', '#e63865', '#fb7181');
    c.fillRect(0, 0, w * 1.42, h * 0.28);
    c.restore();
  }
  if (i === 1) {
    c.fillStyle = wash(c, 0, h * 0.866, 0, h, '#a33159', '#d3345b', '#80153d');
    c.fillRect(0, h * 0.866, w, h * 0.137 + 1);
    c.fillStyle = gold(c, 0, h * 0.862, 0, h * 0.873);
    c.fillRect(0, h * 0.862, w, h * 0.011);
  }
  if (i === 4) {
    for (let j = 0; j <= 6; j++) {
      const x = (w * j) / 6;
      const y = h * 0.024;
      const rise = 25 * k;
      line(c, `M${x} ${y}q${w / 12} ${rise * 1.8} ${w / 6} 0`, '#3f2139', 4 * k);
      for (let a = 1; a <= 3; a++) {
        const bx = x + (w * a) / 24;
        const by = y + rise * (1.06 - (a - 2) ** 2 * 0.24);
        pearl(c, bx, by, 6 * k, a % 2 ? vanilla : pink);
      }
    }
  }
}
export function parlour(s) {
  const { W, H, low, sharp } = s;
  const width = min(W, H);
  const k = min(1.31, max(0.64, width / 740));
  const seed = random(126);
  const bubble = Array.from({ length: low ? 11 : 26 }, () => [seed(), seed(), seed(), seed()]);
  const pattern = [];
  const dyes = [];
  const pieces = [];
  function ground(c, i) {
    const inks = palettes[i];
    dyes[i] ??= wash(c, 0, 0, 0, H, ...inks);
    c.fillStyle = dyes[i];
    c.fillRect(0, 0, W, H + 1);
    const density = min(1.4, sharp, low ? 1 : 1.6);
    // The counter and the wrapper use the same pattern. Keep its source
    // alongside the trim so it can be retired with this print run.
    const key = i === 4 ? 0 : i;
    if (!pattern[key]) {
      const motif = [seeds, damask, marble, china][key];
      const sample = paper(136, 136, motif, density);
      pieces[10 + key] = sample;
      pattern[key] = c.createPattern(sample, 'repeat');
    }
    c.save();
    const scale = k / density;
    c.globalAlpha = [0.45, 0.44, 0.22, 0.32, 0.12][i];
    c.scale(scale, scale);
    c.fillStyle = pattern[key];
    c.fillRect(0, 0, W / scale, H / scale);
    c.restore();
    if ([0, 2, 4].includes(i)) rays(c, W * 0.482, H * 0.51, max(W, H), i === 4 ? 0.04 : 0.14);
    // Retain narrow borders only. The main field stays a gradient and a
    // repeating pattern, leaving the larger drawing budget to the objects.
    if (i === 1 || i === 2) {
      const th = min(118, H * 0.25);
      const edge = H - th;
      pieces[i] ??= paper(
        W,
        th,
        (p) => {
          p.translate(0, -edge);
          trimPaper(p, W, H, i, k);
        },
        min(1, sharp),
      );
      c.drawImage(pieces[i], 0, edge, W, th);
    }
    if (i === 0 || i === 4 || i === 2) {
      const view = min(105, H * 0.333);
      const slot = 5 + i;
      pieces[slot] ??= paper(W, view, (p) => trimPaper(p, W, H, i, k), min(1.25, sharp));
      c.drawImage(pieces[slot], 0, 0, W, view);
    }
  }
  function draw(c, i, t) {
    ground(c, i);
    if (i === 3) return;
    c.save();
    for (const [x, y, v, r] of bubble) {
      const u = (y + t * (0.011 + v * 0.018)) % 1;
      const X = (x + 0.019 * sin(t * 0.65 + r * TAU)) * W;
      const Y = (1 - u) * H;
      const radius = (8 + r * 54) * k;
      c.globalAlpha = sin(u * Math.PI) * (i === 4 ? 0.38 : 0.19);
      if (r > 0.31) {
        drop(c, X, Y, radius, '#fffde4a2', '#ffffff', 2 * k);
        oval(c, X - 0.4 * radius, Y - 0.48 * radius, radius * 0.31, radius * 0.122, milk, -0.61);
      } else glint(c, X, Y, radius * 1.12, milk);
    }
    c.restore();
  }
  draw.release = () => {
    for (const part of pieces) if (part) part.width = part.height = 0;
    pieces.length = pattern.length = 0;
  };
  return draw;
}
