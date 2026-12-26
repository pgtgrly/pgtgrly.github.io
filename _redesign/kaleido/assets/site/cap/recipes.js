/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How each thing in the cap is drawn on the bench, one entry for each square of the picture.
import { TAU, rng } from '../tools.js';
import { body, font } from '../faces.js';
import { MARK } from '../studio/mark.js';
import { M } from './bench.js';
import { glyph, poly, ring } from './letters.js';
import { bevel, disc, GOLD, INK, IVORY, NAVY, ORANGE, round } from './shapes.js';

const mark =
  (i, s = 1) =>
  (x) => {
    x.save();
    x.scale(s / 32, s / 32);
    x.translate(-32, -32);
    x.fill(new Path2D(MARK[i][1]));
    x.restore();
  };

// a letter of the name: a gold frame, and in it a piece of glass cut to a ridge
export const setLetter = (b, l) =>
  b.make('L' + l, [
    { draw: (x) => glyph(x, l, 0, 0, 1.86), h: round(0.045), mat: M.metal, col: GOLD, soft: 1 },
    {
      draw: (x) => glyph(x, l, 0, 0, 1.86),
      inset: 0.072,
      h: (d) => Math.min(d, 0.5) * 1.05 + 0.02,
      mat: M.glass,
      col: [1, 1, 1],
    },
  ]);
// a letter tile, in the page's own letters, so it can be any letter
const tile = (l, late) => (b) =>
  b.make((late ? 't' : 'T') + l, [
    {
      draw: (x) => {
        x.beginPath();
        x.roundRect(-0.86, -0.86, 1.72, 1.72, 0.34);
        x.fill();
      },
      h: round(0.2),
      mat: M.enamel,
      col: late ? [1, 0.62, 0.06] : IVORY,
      soft: 1,
    },
    {
      draw: (x) => {
        x.scale(0.01, 0.01);
        x.font = font(152, 700, body);
        x.textAlign = 'center';
        const m = x.measureText(l);
        x.fillText(l, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
        x.scale(100, 100);
      },
      h: (d) => 0.2 - Math.min(d, 0.03),
      mat: M.enamel,
      col: NAVY,
    },
  ]);
export const tilesOf = (tiles) =>
  [...new Set(tiles.map((t) => (t.late ? 't' : 'T') + t.letter))].map((n) => [n, tile(n[1], n[0] === 't')]);

const cog = (teeth, r, hole, spokes) => (x) => {
  x.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU,
      w = TAU / teeth;
    for (const [q, k] of [
      [-0.3, 0.84],
      [-0.17, 1],
      [0.17, 1],
      [0.3, 0.84],
    ])
      x.lineTo(Math.cos(a + q * w) * r * k, Math.sin(a + q * w) * r * k);
  }
  x.closePath();
  x.fill();
  x.globalCompositeOperation = 'destination-out';
  disc(hole)(x);
  if (spokes) {
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * TAU;
      x.beginPath();
      x.arc(0, 0, r * 0.66, a + 0.2, a + TAU / spokes - 0.2);
      x.arc(0, 0, r * 0.34, a + TAU / spokes - 0.36, a + 0.36, true);
      x.closePath();
      x.fill();
    }
  }
  x.globalCompositeOperation = 'source-over';
};
export const RECIPES = [
  [
    'mark',
    (b) =>
      b.make('mark', [
        // the studio's mark: a bomb on an orange disc in an ivory ring. The spark is a cron star
        { draw: disc(0.985), h: round(0.07), mat: M.enamel, col: IVORY },
        { draw: disc(0.815), h: () => 0.02, mat: M.enamel, col: [0.3, 0.05, 0.0] },
        {
          draw: disc(0.8),
          h: (d, x, y) => 0.03 + 0.1 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 0.66)),
          mat: M.gloss,
          col: ORANGE,
        },
        {
          draw: mark(5),
          h: (d, x, y) => {
            const u = x + 0.11,
              v = y - 0.125;
            return 0.1 + Math.sqrt(Math.max(0.001, 0.275 - u * u - v * v)) * 0.95;
          },
          mat: M.gloss,
          col: INK,
          up: 0.1,
        },
        {
          draw: (x) => {
            mark(3)(x);
            mark(4)(x);
          },
          h: round(0.06),
          mat: M.gloss,
          col: [0.05, 0.045, 0.045],
          up: 0.2,
        },
        { draw: mark(7), h: () => 0.3, mat: M.enamel, col: IVORY, up: 0.2 },
        { draw: mark(8), h: round(0.05), mat: M.gloss, col: INK, up: 0.2 },
        { draw: mark(9), h: round(0.05), mat: M.enamel, col: [1, 0.96, 0.88], up: 0.3 },
      ]),
  ],
  [
    'bomb',
    (b) =>
      b.make('bomb', [
        // the same bomb, loose
        {
          draw: (x) => {
            x.lineWidth = 0.1;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(0.32, -0.42);
            x.bezierCurveTo(0.45, -0.75, 0.62, -0.7, 0.72, -0.66);
            x.stroke();
          },
          h: round(0.05),
          mat: M.cloth,
          col: [0.62, 0.42, 0.22],
        },
        {
          draw: (x) => {
            x.save();
            x.translate(0.27, -0.42);
            x.rotate(0.55);
            x.fillRect(-0.2, -0.13, 0.4, 0.3);
            x.restore();
          },
          h: round(0.09),
          mat: M.gloss,
          col: [0.05, 0.045, 0.045],
        },
        {
          draw: disc(0.72, -0.1, 0.2),
          h: (d, x, y) => Math.sqrt(Math.max(0.002, 0.5184 - (x + 0.1) ** 2 - (y - 0.2) ** 2)) * 0.9,
          mat: M.gloss,
          col: INK,
          up: 0.1,
        },
        {
          draw: (x) => {
            x.save();
            x.translate(-0.1 - 0.02, 0.2);
            x.scale(1.38, 1.38);
            x.translate(0.11, -0.125);
            mark(7)(x);
            x.restore();
          },
          h: () => 0.4,
          mat: M.enamel,
          col: IVORY,
          up: 0.3,
        },
        {
          draw: (x) => {
            x.lineWidth = 0.075;
            x.lineCap = 'round';
            for (let i = 0; i < 3; i++) {
              const a = (i / 3) * Math.PI + 0.5,
                r = 0.15;
              x.beginPath();
              x.moveTo(0.76 - Math.cos(a) * r, -0.68 - Math.sin(a) * r);
              x.lineTo(0.76 + Math.cos(a) * r, -0.68 + Math.sin(a) * r);
              x.stroke();
            }
          },
          h: round(0.03),
          mat: M.enamel,
          col: [1, 0.96, 0.88],
          up: 0.3,
        },
      ]),
  ],
  [
    'cog1',
    (b) =>
      b.make('cog1', [
        { draw: cog(16, 0.97, 0.13, 5), h: bevel(0.035, 1.1), mat: M.metal, col: [1, 0.66, 0.27], soft: 1 },
        {
          draw: (x) => {
            ring(x, 0, 0, 0.25, 0.25, 0.13, 0.13);
          },
          h: round(0.05),
          mat: M.metal,
          col: [1, 0.74, 0.36],
          up: 0.1,
        },
      ]),
  ],
  [
    'cog2',
    (b) =>
      b.make('cog2', [
        { draw: cog(11, 0.97, 0.22, 0), h: bevel(0.05, 1), mat: M.metal, col: [0.95, 0.55, 0.3], soft: 1 },
        {
          draw: (x) => ring(x, 0, 0, 0.56, 0.56, 0.44, 0.44),
          h: round(0.06),
          mat: M.metal,
          col: [1, 0.74, 0.36],
          up: 0.1,
        },
      ]),
  ],
  [
    'cog3',
    (b) =>
      b.make('cog3', [
        { draw: cog(24, 0.97, 0.1, 3), h: bevel(0.03, 1.2), mat: M.metal, col: [0.86, 0.87, 0.9], soft: 1 },
        {
          draw: (x) => ring(x, 0, 0, 0.22, 0.22, 0.1, 0.1),
          h: round(0.05),
          mat: M.metal,
          col: [0.9, 0.9, 0.94],
          up: 0.1,
        },
      ]),
  ],
  [
    'wire1',
    (b) =>
      b.make('wire1', [
        {
          draw: (x) => {
            x.lineWidth = 0.085;
            x.lineCap = 'round';
            x.beginPath();
            for (let i = 0; i <= 150; i++) {
              const t = i / 150,
                a = t * TAU * 2.6;
              x.lineTo(Math.cos(a) * (0.08 + t * 0.8), Math.sin(a) * (0.08 + t * 0.8));
            }
            x.stroke();
          },
          h: round(0.042),
          mat: M.metal,
          col: [1, 0.48, 0.26],
        },
      ]),
  ],
  [
    'wire2',
    (b) =>
      b.make('wire2', [
        {
          draw: (x) => {
            x.lineWidth = 0.08;
            x.lineCap = 'round';
            x.beginPath();
            for (let i = 0; i <= 220; i++) {
              const t = i / 220,
                a = t * TAU * 5;
              x.lineTo(-0.72 + t * 1.44 + Math.cos(a) * 0.19, Math.sin(a) * 0.4);
            }
            x.stroke();
          },
          h: round(0.04),
          mat: M.metal,
          col: [1, 0.8, 0.42],
        },
      ]),
  ],
  [
    'feather',
    (b) => {
      const g = rng(4),
        S = (x) => 0.16 * Math.sin((x + 1) * 1.1) - 0.07;
      b.make('feather', [
        {
          draw: (x) => {
            x.lineWidth = 0.014;
            for (let i = 0; i < 190; i++) {
              const t = i / 190,
                u = -0.93 + t * 1.55,
                w = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.04 + 0.02)), 0.55);
              for (const s of [-1, 1]) {
                if (g() < 0.06) continue;
                const l = w * (0.86 + 0.14 * g()) * (Math.abs(t - 0.42) < 0.02 && s > 0 ? 0.5 : 1);
                x.beginPath();
                x.moveTo(u, S(u));
                x.quadraticCurveTo(u - l * 0.35, S(u) + s * l * 0.55, u - l * 0.95, S(u) + s * l);
                x.stroke();
              }
            }
          },
          h: (d, x, y) => 0.1 - Math.abs(y - S(x)) * 0.22,
          mat: M.cloth,
          col: [0.02, 0.55, 0.62],
          paint: (x) => {
            const q = x.createLinearGradient(-0.9, 0, 0.7, 0);
            q.addColorStop(0, '#0b1f9e');
            q.addColorStop(0.3, '#0aa6b8');
            q.addColorStop(0.55, '#37c46a');
            q.addColorStop(1, '#f2f7e6');
            x.fillStyle = q;
            x.fillRect(-1, -1, 2, 2);
            x.fillStyle = '#ff8a1c';
            x.beginPath();
            x.ellipse(-0.52, -0.0, 0.19, 0.14, 0, 0, 7);
            x.fill();
            x.fillStyle = '#1a0f8c';
            x.beginPath();
            x.ellipse(-0.5, -0.0, 0.1, 0.08, 0, 0, 7);
            x.fill();
          },
        },
        {
          draw: (x) => {
            x.lineWidth = 0.028;
            x.lineCap = 'round';
            x.beginPath();
            for (let i = 0; i <= 40; i++) {
              const u = -0.86 + (i / 40) * 1.82;
              x.lineTo(u, S(u));
            }
            x.stroke();
          },
          h: round(0.014),
          mat: M.enamel,
          col: [0.96, 0.94, 0.86],
          up: 0.1,
        },
      ]);
    },
  ],
  [
    'foil',
    (b) =>
      b.make('foil', [
        {
          draw: (x) => {
            x.beginPath();
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU,
                r = i % 2 ? 0.52 : 0.96;
              x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            x.closePath();
            x.fill();
          },
          h: (d, x, y) => {
            const a = Math.atan2(y, x),
              k = Math.abs((((((a / TAU) * 6) % 1) + 1.5) % 1) - 0.5) * 2;
            return 0.22 * (1 - Math.hypot(x, y)) + 0.1 * k * Math.hypot(x, y);
          },
          mat: M.foil,
          col: [0.9, 0.5, 1],
        },
      ]),
  ],
  [
    'moon',
    (b) =>
      b.make('moon', [
        {
          draw: (x) => {
            disc(0.95)(x);
            x.globalCompositeOperation = 'destination-out';
            disc(0.78, 0.42, -0.16)(x);
            x.globalCompositeOperation = 'source-over';
          },
          h: round(0.24),
          mat: M.foil,
          col: [1, 0.8, 0.4],
        },
      ]),
  ],
  [
    'arrow',
    (b) => {
      const A = (x, g) => {
        x.lineWidth = g;
        x.lineJoin = 'round';
        x.beginPath();
        poly(
          x,
          [-0.5, -0.86],
          [-0.5, 0.5],
          [-0.2, 0.24],
          [0.02, 0.8],
          [0.26, 0.7],
          [0.04, 0.15],
          [0.44, 0.13],
        );
        if (g) x.stroke();
        x.fill();
      };
      b.make('arrow', [
        { draw: (x) => A(x, 0.16), h: round(0.08), mat: M.gloss, col: INK },
        { draw: (x) => A(x, 0), h: bevel(0.07, 0.9), mat: M.enamel, col: [1, 1, 1], up: 0.1 },
      ]);
    },
  ],
];
