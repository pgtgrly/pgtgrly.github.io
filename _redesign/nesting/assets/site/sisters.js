/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three dolls in the middle, painted: Botch as a nesting doll, the night, and a grandmother of bare wood.
import { sin, cos, PI, TAU, random, mix } from './paintbox.js';
import {
  GOLD,
  CREAM,
  oval,
  down,
  glow,
  stroke,
  dots,
  put,
  bloom,
  leaf,
  band,
  beads,
  scallops,
  cord,
  marks,
} from './flowers.js';
import { face, trim, LAKE, MOSS } from './mother.js';

const box = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x - w + r, y - h);
  for (const [a, b, d, e] of [[x + w, y - h, x + w, y + h], [x + w, y + h, x - w, y + h], [x - w, y + h, x - w, y - h], [x - w, y - h, x + w, y - h]]) c.arcTo(a, b, d, e, r); // prettier-ignore
  c.closePath();
};
function seams(c, w, y, dark) {
  band(c, w, y, 12, dark);
  band(c, w, y - 4.2, 2.6, GOLD);
  band(c, w, y + 4.2, 2.6, GOLD);
  beads(c, w, y - 10, 1.9, 9, GOLD);
  beads(c, w, y + 10, 1.9, 9, GOLD);
}

/* ---- Botch ---- */
const RUST = '#8c2c08',
  ORANGE = '#f0701c',
  TEAL = '#0c4a52',
  INK = '#04242c';
// a cog that would like to be a flower
function cog(c, x, y, r, a, [dark, ink, light], n = 9) {
  put(c, x, y, a, r, () => {
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU,
        q = TAU / n;
      for (const [k, d] of [[0.76, 0.02], [1, 0.2], [1, 0.52], [0.76, 0.7]]) c.lineTo(cos(t + d * q) * k, sin(t + d * q) * k); // prettier-ignore
    }
    c.closePath();
    c.lineJoin = 'round';
    c.lineWidth = 0.13;
    c.strokeStyle = dark;
    c.stroke();
    c.fillStyle = glow(c, -0.3, -0.35, 1.5, light, ink, dark);
    c.fill();
    oval(c, 0, 0, 0.56, 0.56, dark);
    oval(c, 0, 0, 0.5, 0.5, glow(c, 0.1, 0.15, 0.7, light, ink));
    dots(c, 6, (i) => [cos((i / 6) * TAU) * 0.34, sin((i / 6) * TAU) * 0.34], 0.06, dark);
    oval(c, 0, 0, 0.17, 0.17, dark);
    oval(c, -0.01, -0.01, 0.11, 0.11, GOLD);
  });
}
const nut = (c, x, y, r, ink, dark) => {
  c.beginPath();
  for (let i = 0; i < 6; i++) c.lineTo(x + cos((i / 6) * TAU) * r, y + sin((i / 6) * TAU) * r);
  c.closePath();
  c.fillStyle = ink;
  c.fill();
  oval(c, x, y, r * 0.42, r * 0.42, dark);
};
export const SCREEN = { y: 1.42, w: 0.78, h: 0.6 }; // in half widths of his head
export const botchSkin = (doll) =>
  function* ({ head, belly }) {
    const h = doll.head,
      b = doll.belly;
    const flower = [RUST, ORANGE, '#ffb45e'],
      brass = ['#7a4308', GOLD, '#fff0b0'];
    yield* head((c, w, high, back) => {
      c.fillStyle = down(c, 0, high, '#ff9a3c', ORANGE, '#df5511', '#a8380a');
      c.fillRect(-w, 0, 2 * w, high);
      marks(c, w, 0, high, '#ffd9a0', 40);
      // the plates of his helmet and their rivets
      for (const x of back ? [0] : [-1.12, 1.12]) {
        c.fillStyle = RUST;
        c.fillRect(x * h - 1.4, h * 0.3, 2.8, high);
        dots(c, 11, (i) => [x * h + h * 0.07 * (x > 0 ? 1 : -1), h * (0.4 + i * 0.19)], h * 0.024, GOLD);
      }
      band(c, w, h * 0.62, h * 0.03, RUST);
      beads(c, w, h * 0.69, h * 0.024, h * 0.17, GOLD);
      band(c, w, high - h * 0.1, h * 0.24, INK);
      band(c, w, high - h * 0.2, h * 0.04, GOLD);
      beads(c, w, high - h * 0.09, h * 0.034, h * 0.13, GOLD);
      if (back) return;
      const y = SCREEN.y * h;
      for (const s of [-1, 1]) {
        cog(c, s * 1.12 * h, y + 0.02 * h, h * 0.24, 0.2, brass);
        leaf(c, s * 0.28 * h, h * 0.34, h * 0.3, s * 1.2, MOSS);
        leaf(c, s * 0.2 * h, h * 0.36, h * 0.24, s * 2.1, MOSS);
      }
      cog(c, 0, h * 0.34, h * 0.2, 0, brass);
      box(c, 0, y, h * (SCREEN.w + 0.1), h * (SCREEN.h + 0.1), h * 0.4);
      c.fillStyle = RUST;
      c.fill();
      box(c, 0, y, h * (SCREEN.w + 0.062), h * (SCREEN.h + 0.062), h * 0.37);
      c.fillStyle = GOLD;
      c.fill();
      box(c, 0, y, h * SCREEN.w, h * SCREEN.h, h * 0.32);
      c.fillStyle = glow(c, 0, y + h * 0.3, h * 1.1, '#12525e', '#0a2f3c', '#041820');
      c.fill();
      // lines on an old screen
      c.save();
      c.clip();
      c.globalAlpha = 0.16;
      for (let i = 0; i < 22; i++) band(c, h, y - h * SCREEN.h + i * h * 0.056, h * 0.014, '#7fe8dc');
      c.restore();
    });
    yield;
    yield* belly((c, w, high) => {
      c.fillStyle = down(c, 0, high, '#17666c', TEAL, '#0b3e47', '#082e38');
      c.fillRect(-w, 0, 2 * w, high);
      marks(c, w, 0, high, '#7fd8cc', 60, 5);
    });
    yield;
    yield* belly((c, w, high, back) => {
      const seam = doll.down(doll.seam);
      if (!back)
        for (const s of [1, -1]) {
          c.save();
          c.scale(s, 1);
          for (let y = b * 0.2, i = 0; y < seam - b * 0.12; y += b * 0.42, i++) {
            const x = b * (1.27 + 0.05 * (i % 2));
            for (const a of [0.8, -0.8, 2.3, -2.3]) leaf(c, x, y, b * 0.22, a, MOSS);
            cog(c, x, y, b * 0.13, i, i % 2 ? brass : flower);
            nut(c, x + b * 0.17, y + b * 0.2, b * 0.036, GOLD, INK);
            nut(c, x - b * 0.13, y + b * 0.21, b * 0.028, '#ff9a4a', INK);
          }
          c.restore();
        }
      band(c, w, b * 0.03, b * 0.05, GOLD);
      seams(c, w, seam, INK);
      for (let i = 0, n = Math.round((2 * w) / (b * 0.3)); i < n; i++) {
        const x = -w + ((i + 0.5) / n) * 2 * w,
          y = seam + b * 0.27;
        if (y > high - 4) break;
        leaf(c, x, y, b * 0.17, 1.4, MOSS);
        leaf(c, x, y, b * 0.17, -1.4, MOSS);
        cog(c, x, y, b * 0.1, i, i % 2 ? brass : flower);
      }
      scallops(c, w, seam + b * 0.42, b * 0.06, [GOLD, RUST]);
      c.fillStyle = down(c, seam + b * 0.42, high, '#c4500f', '#6e2406');
      c.fillRect(-w, seam + b * 0.44, 2 * w, high);
    });
    yield;
  };

/* ---- the night ---- */
const star = (c, x, y, r, ink, n = 5, k = 0.42, a = 0) => {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const q = i % 2 ? r * k : r,
      t = (i / (n * 2)) * TAU - PI / 2 + a;
    c.lineTo(x + cos(t) * q, y + sin(t) * q);
  }
  c.closePath();
  c.fillStyle = ink;
  c.fill();
};
const NIGHT = ['#10184a', '#3a4bb0', '#8f9cf0', '#f2f0ff'];
export const nightSkin = (doll) =>
  function* ({ head, belly }) {
    const h = doll.head,
      b = doll.belly,
      dice = random(41);
    const sky = (c, w, y0, y1, n, big) => {
      for (let i = 0; i < n; i++) {
        const x = (dice() * 2 - 1) * w,
          y = mix(y0, y1, dice()),
          r = big * mix(0.12, 0.5, dice() ** 2);
        oval(c, x, y, r, r, dice() < 0.6 ? '#dfe4ff' : GOLD);
      }
    };
    yield* head((c, w, high, back) => {
      c.fillStyle = down(c, 0, high, '#4b45b4', '#312f92', '#1f1f6c', '#141650');
      c.fillRect(-w, 0, 2 * w, high);
      marks(c, w, 0, high, '#a9a4ff', 50);
      sky(c, w, h * 0.1, high, back ? 60 : 90, h * 0.055);
      band(c, w, high - h * 0.09, h * 0.2, '#0b0c36');
      band(c, w, high - h * 0.19, h * 0.035, GOLD);
      if (back) return;
      for (const s of [-1, 1]) {
        for (const [x, y, r] of [
          [0.52, 0.52, 0.13],
          [0.98, 0.86, 0.17],
          [1.26, 1.42, 0.13],
          [1.06, 2.0, 0.16],
          [1.42, 1.86, 0.08],
          [1.4, 1.0, 0.07],
          [0.74, 0.3, 0.06],
        ])
          // prettier-ignore
          star(c, s * x * h, y * h, r * h, GOLD, 5, 0.42, s * 0.2);
        c.strokeStyle = GOLD;
        c.lineWidth = h * 0.012;
        c.beginPath();
        for (const [x, y] of [[0.52, 0.52], [0.98, 0.86], [1.26, 1.42], [1.06, 2.0]]) c.lineTo(s * x * h, y * h); // prettier-ignore
        c.stroke();
      }
      // a moon on her brow
      oval(c, 0, h * 0.4, h * 0.25, h * 0.25, GOLD);
      oval(c, h * 0.08, h * 0.34, h * 0.21, h * 0.21, '#3d3aa2');
      star(c, h * 0.1, h * 0.36, h * 0.075, CREAM);
      const y = h * 1.5;
      trim(c, 0, y, h * 0.68, h * 0.74, '#0b0c36');
      face(c, 0, y, h * 0.68, h * 0.74, { hair: '#11112e', shine: '#5a62c8', lips: '#a92a5c' });
    });
    yield;
    yield* belly((c, w, high) => {
      c.fillStyle = down(c, 0, high, '#3d3cb0', '#2c2c92', '#232376', '#191a58');
      c.fillRect(-w, 0, 2 * w, high);
      marks(c, w, 0, high, '#8f8cff', 60, 5);
      sky(c, w, 0, high, 150, b * 0.017);
    });
    yield;
    yield* belly((c, w, high, back) => {
      const seam = doll.down(doll.seam);
      if (!back)
        for (const s of [1, -1]) {
          const x = (i) => s * b * (1.2 + 0.17 * sin(i * 2.1)),
            n = Math.max(1, Math.floor((seam - b * 0.3) / (b * 0.31)));
          c.strokeStyle = GOLD;
          c.lineWidth = b * 0.008;
          c.beginPath();
          for (let i = 0; i <= n; i++) c.lineTo(x(i), b * (0.16 + 0.31 * i));
          c.stroke();
          for (let i = 0; i <= n; i++) {
            const y = b * (0.16 + 0.31 * i);
            if (i % 3 === 1) {
              for (const a of [0.7, -0.7, 2.4, -2.4]) leaf(c, x(i), y, b * 0.2, a, LAKE);
              bloom(c, x(i), y, b * 0.13, i, NIGHT, [GOLD, '#3a2a80']);
            } else star(c, x(i), y, b * 0.075, GOLD, 5, 0.42, i);
          }
        }
      seams(c, w, seam, '#090a30');
      const foot = seam + b * 0.3;
      if (foot > high) return;
      for (let i = 0, n = Math.round((2 * w) / (b * 0.24)); i < n; i++) {
        const x = -w + ((i + 0.5) / n) * 2 * w;
        if (i % 2) star(c, x, foot, b * 0.07, GOLD);
        else bloom(c, x, foot, b * 0.1, 0, NIGHT, [GOLD, '#3a2a80']);
      }
      cord(c, w, foot + b * 0.17, b * 0.034, '#090a30', GOLD, '#fff2b0');
      scallops(c, w, foot + b * 0.2, b * 0.06, [GOLD, '#5a2a86']);
      c.fillStyle = '#2c1560';
      c.fillRect(-w, foot + b * 0.21, 2 * w, high);
    });
    yield;
  };

/* ---- bare wood, drawn with a hot wire ---- */
const BURN = '#5a2c12',
  SCORCH = '#8a4d22';
// a line that a hot wire leaves: brown at its edges, darker where the hand rested
function burn(c, p, w = 2.2) {
  stroke(c, p, w * 2.6, '#b0713a55', { full: 0.5, from: 0.5, to: 0.5 });
  stroke(c, p, w, BURN, { full: 0.5, from: 0.55, to: 0.55 });
}
function drawnFlower(c, x, y, r, a, n = 6) {
  put(c, x, y, a, 1, () => {
    for (let i = 0; i < n; i++) {
      c.rotate(TAU / n);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-r * 0.56, -r * 0.3, -r * 0.46, -r, 0, -r);
      c.bezierCurveTo(r * 0.46, -r, r * 0.56, -r * 0.3, 0, 0);
      c.fillStyle = '#f6e2bd';
      c.fill();
      c.lineWidth = r * 0.1;
      c.strokeStyle = SCORCH;
      c.stroke();
      c.lineWidth = r * 0.05;
      c.strokeStyle = BURN;
      c.stroke();
      for (const k of [-0.12, 0, 0.12])
        stroke(
          c,
          [k * r, -r * 0.3, k * r * 1.4, -r * 0.5, k * r * 1.5, -r * (0.78 - Math.abs(k))],
          r * 0.05,
          SCORCH,
        );
    }
    oval(c, 0, 0, r * 0.24, r * 0.24, SCORCH);
    dots(c, 7, (i) => [cos((i / 7) * TAU) * r * 0.13, sin((i / 7) * TAU) * r * 0.13], r * 0.034, '#f6e2bd');
  });
}
function drawnLeaf(c, x, y, r, a) {
  put(c, x, y, a, 1, () => {
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-r * 0.4, -r * 0.3, -r * 0.3, -r * 0.75, 0, -r);
    c.bezierCurveTo(r * 0.3, -r * 0.75, r * 0.4, -r * 0.3, 0, 0);
    c.fillStyle = '#d9b07a';
    c.fill();
    c.lineWidth = r * 0.05;
    c.strokeStyle = BURN;
    c.stroke();
    stroke(c, [0, 0, 0, -r * 0.5, 0, -r * 0.9], r * 0.05, BURN);
    for (let i = 1; i < 5; i++)
      for (const s of [-1, 1])
        stroke(
          c,
          [0, -r * 0.17 * i, s * r * 0.1, -r * (0.17 * i + 0.06), s * r * 0.2, -r * (0.17 * i + 0.1)],
          r * 0.034,
          BURN,
        );
  });
}
function wood(c, w, high, seed) {
  const dice = random(seed);
  c.fillStyle = down(c, 0, high, '#f3dcb4', '#eccf9f', '#e4c08c');
  c.fillRect(-w, 0, 2 * w, high);
  c.save();
  for (let i = 0; i < 90; i++) {
    const x = (dice() * 2 - 1) * w,
      s = 8 * sin(i),
      t = dice();
    c.globalAlpha = 0.12 + 0.2 * dice();
    stroke(
      c,
      [x, -10, x + s, high * 0.33, x - s, high * 0.66, x + s, high + 10],
      mix(0.8, 4.5, t * t),
      dice() < 0.7 ? '#b98448' : '#fff4d8',
      { from: 1, to: 1 },
    );
  }
  c.restore();
}
export const paleSkin = (doll) =>
  function* ({ head, belly }) {
    const h = doll.head,
      b = doll.belly;
    yield* head((c, w, high, back) => {
      wood(c, w, high, 5);
      band(c, w, high - h * 0.06, h * 0.05, SCORCH);
      if (back) return;
      const y = h * 1.5,
        fw = h * 0.7,
        fh = h * 0.74;
      // the shawl: a net of burnt stitches
      c.save();
      c.beginPath();
      c.rect(-w, 0, 2 * w, high);
      c.ellipse(0, y, fw * 1.1, fh * 1.1, 0, 0, TAU, true);
      c.clip('evenodd');
      c.globalAlpha = 0.5;
      for (let i = -16; i < 17; i++)
        for (const s of [-1, 1])
          stroke(
            c,
            [i * h * 0.21, 0, i * h * 0.21 + s * h * 0.5, high / 2, i * h * 0.21 + s * h, high],
            h * 0.012,
            SCORCH,
            { from: 1, to: 1 },
          );
      c.restore();
      for (const s of [-1, 1]) {
        for (const [x, dy, r, a] of [[0.95, 0.62, 0.3, -1], [1.0, 0.9, 0.28, 2.6], [1.36, 1.26, 0.26, 0.2], [1.3, 1.9, 0.28, 3]]) drawnLeaf(c, s * x * h, dy * h, r * h, s * a); // prettier-ignore
        drawnFlower(c, s * 1.18 * h, 0.8 * h, h * 0.22, 0.3);
        drawnFlower(c, s * 1.18 * h, 1.66 * h, h * 0.25, 0.1);
      }
      for (const s of [-1, 1]) drawnLeaf(c, s * h * 0.16, h * 0.42, h * 0.3, s * 1.5);
      drawnFlower(c, 0, h * 0.36, h * 0.25, 0);
      // her face: old, and asleep
      oval(c, 0, y, fw * 1.12, fh * 1.12, BURN);
      oval(c, 0, y, fw * 1.08, fh * 1.08, '#e2b97e');
      dots(
        c,
        40,
        (i) => [cos((i / 40) * TAU) * fw * 1.05, y + sin((i / 40) * TAU) * fh * 1.05],
        h * 0.016,
        BURN,
      );
      oval(c, 0, y, fw, fh, glow(c, -fw * 0.2, y - fh * 0.2, fh * 1.4, '#fbe9c8', '#f3d8ab', '#d9ad74'));
      c.save();
      c.beginPath();
      c.ellipse(0, y, fw, fh, 0, 0, TAU);
      c.clip();
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, y - fh * 1.1);
        c.bezierCurveTo(s * fw * 0.1, y - fh * 0.6, s * fw * 0.7, y - fh * 0.5, s * fw * 1.1, y + fh * 0.2);
        c.lineTo(s * fw * 1.1, y - fh * 1.1);
        c.fillStyle = '#fff6e2';
        c.fill();
        for (let i = 0; i < 11; i++) {
          const k = i / 11;
          stroke(
            c,
            [
              s * fw * 0.02,
              y - fh * (1.04 - k * 0.04),
              s * fw * (0.1 + k * 0.5),
              y - fh * (0.6 + k * 0.24),
              s * fw * 1.05,
              y + fh * (0.16 - k * 0.7),
            ],
            h * 0.013,
            SCORCH,
            { full: 0.6 },
          );
        }
        oval(
          c,
          s * fw * 0.6,
          y + fh * 0.34,
          fw * 0.3,
          fh * 0.26,
          glow(c, s * fw * 0.6, y + fh * 0.34, fw * 0.3, '#d8713e90', '#dd8a5600'),
        );
        for (let i = 0; i < 3; i++)
          stroke(
            c,
            [
              s * fw * 0.66,
              y + fh * (0.02 + i * 0.05),
              s * fw * 0.76,
              y + fh * (0.02 + i * 0.09),
              s * fw * 0.84,
              y + fh * i * 0.12,
            ],
            h * 0.012,
            SCORCH,
          );
        stroke(
          c,
          [s * fw * 0.24, y + fh * 0.36, s * fw * 0.4, y + fh * 0.5, s * fw * 0.36, y + fh * 0.66],
          h * 0.014,
          SCORCH,
        );
        stroke(
          c,
          [s * fw * 0.14, y - fh * 0.26, s * fw * 0.34, y - fh * 0.4, s * fw * 0.58, y - fh * 0.22],
          h * 0.03,
          '#fff6e2',
          { full: 0.5 },
        );
        burn(
          c,
          [s * fw * 0.14, y - fh * 0.24, s * fw * 0.34, y - fh * 0.36, s * fw * 0.56, y - fh * 0.2],
          h * 0.012,
        );
      }
      c.restore();
      burn(c, [-fw * 0.06, y + fh * 0.24, 0, y + fh * 0.34, fw * 0.08, y + fh * 0.22], h * 0.02);
      stroke(
        c,
        [-fw * 0.18, y + fh * 0.52, 0, y + fh * 0.66, fw * 0.18, y + fh * 0.52],
        h * 0.034,
        '#8c3416',
        { full: 0.5 },
      );
    });
    yield;
    yield* belly((c, w, high) => wood(c, w, high, 15));
    yield;
    yield* belly((c, w, high, back) => {
      const seam = doll.down(doll.seam);
      if (!back)
        for (const s of [1, -1]) {
          stroke(
            c,
            [0, 0, s * h * 0.6, h * 0.1, s * b * 0.95, b * 0.05, s * b * 1.3, b * 0.5],
            h * 0.05,
            SCORCH,
          );
          for (let y = b * 0.34, i = 0; y < seam - b * 0.15; y += b * 0.36, i++) {
            const x = s * b * (1.28 + 0.06 * (i % 2 ? 1 : -1));
            drawnLeaf(c, x, y + b * 0.02, b * 0.2, 0.75);
            drawnLeaf(c, x, y + b * 0.02, b * 0.2, -0.75);
            drawnFlower(c, x, y, b * 0.1, i);
          }
        }
      for (const [dy, t] of [[-0.03, 0.012], [0.0, 0.006], [0.03, 0.012]]) band(c, w, seam + dy * b, b * t, BURN); // prettier-ignore
      const y = seam + b * 0.26;
      for (let i = 0, n = Math.round((2 * w) / (b * 0.28)); i < n; i++) {
        const x = -w + ((i + 0.5) / n) * 2 * w;
        drawnLeaf(c, x, y + b * 0.05, b * 0.15, 1.35);
        drawnLeaf(c, x, y + b * 0.05, b * 0.15, -1.35);
        drawnFlower(c, x, y, b * 0.09, i, 5);
      }
      for (const dy of [0.42, 0.46]) band(c, w, seam + dy * b, b * 0.01, BURN);
      dots(c, 60, (i) => [-w + ((i + 0.5) / 60) * 2 * w, seam + b * 0.5], b * 0.012, BURN);
    });
    yield;
  };
