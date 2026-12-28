/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Velvet under glass, with a rolled brass fillet, pinned rosettes and a fine engraved measure.
import { paper, random, wash, bloom, line, brush, oval, place, sin, TAU, max, min } from './paintbox.js';
import { piece, gold, dark, light } from './chitin.js';

const ROLL = 376,
  PIXELS = 1.85e6;
export const sides = [-1, 1];
function weave(c) {
  const pixels = c.createImageData(ROLL, ROLL),
    r = random(617);
  const q = pixels.data;
  const waves = Float32Array.from({ length: ROLL }, (_, i) => 2 * sin((TAU * i) / ROLL));
  for (let y = 0; y < ROLL; y++)
    for (let x = 0; x < ROLL; x++) {
      const i = x + y * ROLL;
      const j = i * 4;
      const ripple = waves[(x * 37 + y * 6) % ROLL];
      const fuzz = (r() + r() + r() - 1.5) * 11 + ripple;
      const tuft = r() ** 2,
        peak = tuft * tuft;
      const grain = fuzz + peak * peak * peak * 18;
      q[j] = 37 + grain;
      q[j + 1] = 18 + grain * 0.75;
      q[j + 2] = 38 + grain * 0.91;
      q[j + 3] = 255;
    }
  c.putImageData(pixels, 0, 0);
  for (let i = 0; i < 1700; i++) {
    const x = r() * ROLL,
      y = r() * ROLL;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 1.68 + r() * 1.82, y + 2 - r() * 7);
    c.strokeStyle = i % 2 ? '#e9867a12' : '#0e011d5c';
    c.lineWidth = 0.7;
    c.stroke();
  }
}
export const rivet = piece(-10, -10, 20, 22, (c) => {
  oval(c, 0, 1, 9, 10, '#0b0919a6');
  oval(c, 0, 0, 7.9, 7.9, gold(c, -5, -8, 4, 6), 0, dark);
  oval(c, 0, 0, 5.9, 5.9, bloom(c, -2, -2, 8, light, '#eab268', '#c17939', '#441f1b'), 0, '#54252b');
  line(c, 'M-4 4L4 -4', '#4d3428', 1.5);
});
export function sparkle(c, x, y, r, a) {
  c.save();
  c.translate(x, y);
  c.rotate(0.25);
  c.globalAlpha *= a;
  c.fillStyle = bloom(c, 0, 0, r, '#fff7ccf2', '#ffe08346', '#ffdeab00');
  c.fillRect(-r, -r, r * 2, r * 2);
  c.scale(r * 0.6, r);
  brush(c, 'M0 -1Q.05 -.04 1 0Q.05 .04 0 1Q-.06 .04 -1 0Q-.06 -.04 0 -1', '#fffade');
  c.restore();
}
const curl = piece(-5, -7, 104, 104, (c) => {
  const copper = gold(c, 0, 0, 93, 93);
  for (let i = 0; i < 2; i++) {
    c.save();
    if (i) c.transform(0, 1, 1, 0, 0, 0);
    line(c, 'M0 0H89Q76 1 62 3H31C17 3 19 16 9 18C-2 21 1 36 10 33C14 32 13 24 9 28', copper, 1.2);
    brush(c, 'M3 6L7 13Q14 6 32 5L9 5L6 3Z', copper);
    brush(c, 'M15 20Q21 10 28 12Q26 18 15 20', copper);
    oval(c, 39, 7, 2, 2, '#fff4b3');
    c.restore();
  }
  line(c, 'M1 1L8 8Q20 11 11 21Q21 11 23 24Q11 21 21 11Q11 20 8 8', copper, 1.3);
});
function lining(c, w, h) {
  const m = min(19, max(9, w * 0.014)),
    size = min(1.12, w / 980);
  const glaze = wash(c, 0, 0, w, h, '#e3a55d', '#a76f3e', '#6c4334', '#d9954c', '#4e2d2a', '#915a39');
  for (const x of sides)
    for (const y of sides) {
      c.save();
      c.translate(x < 0 ? w : 0, y < 0 ? h : 0);
      c.scale(x, y);
      c.fillStyle = '#06010e6b';
      c.fillRect(0, 0, w * 0.5, m - 4);
      c.fillRect(0, m - 4, m - 4, h * 0.5 - m + 4);
      place(c, m, m, 0, size, () => curl(c));
      place(c, m, m, 0, min(0.86, w / 630), () => rivet(c));
      c.restore();
    }
  c.strokeStyle = glaze;
  c.lineWidth = 1.1;
  c.strokeRect(m, m, w - 2 * m, h - 2 * m);
  c.lineWidth = 0.6;
  c.strokeRect(m - 3, m - 3, w + 6 - m * 2, h + 6 - m * 2);
  // Burnished gold on the corners, tarnish across the two fine lines
  // that run behind the lettering as the drawers slide past.
  const tarnish = c.createLinearGradient(0, 0, w, 0);
  for (const t of [0.021, 0.055, 0.945, 0.979])
    tarnish.addColorStop(t, t < 0.05 || t > 0.95 ? '#1f0d2200' : '#1f0d2296');
  c.fillStyle = tarnish;
  c.fillRect(0, m - 4, w, 5);
  c.fillRect(0, h - m - 1, w, 5);
}
export function velvet() {
  const tissue = paper(ROLL, ROLL, weave);
  const backing = document.createElement('canvas');
  const c = backing.getContext('2d', { willReadFrequently: true });
  const weaveTile = c.createPattern(tissue, 'repeat');
  function fit({ W, H, sharp }) {
    const scale = min(sharp, Math.sqrt(PIXELS / (W * H)));
    const w = Math.ceil(W * scale),
      h = Math.ceil(H * scale);
    if (backing.width !== w) backing.width = w;
    if (backing.height !== h) backing.height = h;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.lineCap = c.lineJoin = 'round';
    c.fillStyle = weaveTile;
    c.fillRect(0, 0, W, H);
    c.fillStyle = bloom(
      c,
      W * 0.45,
      H * 0.31,
      max(W, H) * 0.71,
      '#853d4a47',
      '#491c4133',
      '#180d24aa',
      '#0b0a1da4',
    );
    c.fillRect(0, 0, W, H);
    c.fillStyle = wash(
      c,
      0,
      H * 0.25,
      W,
      H * 0.74,
      '#28091e1f',
      '#d7987512',
      '#09061639',
      '#892a3414',
      '#14082236',
    );
    c.fillRect(0, 0, W, H);
    lining(c, W, H);
  }
  return { fit, draw: ({ c, W, H }) => c.drawImage(backing, 0, 0, W, H) };
}
const measure = piece(
  -285,
  -285,
  570,
  570,
  (c) => {
    const copper = wash(
      c,
      -210,
      -235,
      220,
      215,
      '#63374d',
      '#ce8547',
      '#ffdc7c',
      '#b87c48',
      '#976854',
      '#79424c',
    );
    for (const r of [236.5, 250, 253, 268]) {
      oval(c, 0, 0, r, r, null, 0, copper, r === 250 ? 1.55 : 0.64);
    }
    for (let j = 0; j < 192; j++) {
      const d = j % 8 === 0 ? 15 : j % 2 === 0 ? 6 : 3.7;
      c.save();
      c.rotate((j * TAU) / 192);
      line(c, 'M0 -249v' + d, copper, d === 15 ? 2.5 : 1);
      if (j % 24 === 0) {
        line(c, 'M0 -229V-210', copper, 0.84);
        brush(c, 'M0 -283L5 -267L0 -255L-5 -267Z', copper, dark, 1);
        oval(c, 0, -268, 1.6, 3.1, light);
      } else if (j % 4 === 0) oval(c, 0, -261, 1.51, 1.51, copper);
      c.restore();
    }
    for (const d of sides) {
      c.save();
      c.scale(d, 1);
      line(c, 'M25 -219Q104 -215 179 -111Q238 -23 152 147', '#cc8058a4', 0.72);
      line(c, 'M126 180C219 120 207 -88 135 -164', '#edbc7572', 0.92);
      c.restore();
    }
  },
  1.5,
);
export function measureAt(c, r, t = 0, alpha = 0.63) {
  c.save();
  c.globalAlpha *= alpha;
  place(c, 0, 0, t, r / 269, () => measure(c));
  c.restore();
}
let filigree;
export function spray(c) {
  filigree ??= piece(
    -95,
    -211,
    190,
    422,
    (c) => {
      const copper = gold(c, -80, -198, 70, 160);
      for (const d of sides) {
        c.save();
        c.scale(d, 1);
        line(c, 'M0 194Q138 25 0 -190', copper, 1.35);
        for (let i = 0; i < 12; i++) {
          const a = (i + 0.56) / 12,
            x = 276 * a * (1 - a),
            y = 194 - 338 * a - 46 * a * a;
          c.save();
          c.translate(x, y);
          c.rotate(0.6 - 1.16 * a);
          line(c, 'M0 1Q12 1 24 -22Q9 -20 0 1Q-19 4 -22 -17Q-10 -20 0 1', copper, 1.4);
          brush(c, 'M3 -2Q12 -16 20 -18Q15 -7 3 -2', copper);
          oval(c, 21, -24, 1.8, 2.8, copper, 0.54);
          c.restore();
        }
        c.restore();
      }
      line(c, 'M0 -201V-149M0 201V149', copper, 1.45);
      oval(c, 0, -197, 4.3, 4.3, copper);
      oval(c, 0, 197, 4.3, 4.3, copper);
    },
    1.46,
  );

  filigree(c);
}
