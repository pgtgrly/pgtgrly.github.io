/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shadows that two hands make in front of a fire: a dog that talks, a bird, a goose, a hare. Drawn afresh for every frame.
const { sin, cos, PI, hypot } = Math;
export const [W, H] = [384, 320];
const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
const c = canvas.getContext('2d');
const K = 250; // pixels to one unit
// one finger or arm: thick at a, thinner at b, with a round end, bent sideways by `bend`
function limb([ax, ay], [bx, by], from, to, bend = 0) {
  const d = hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [-(by - ay) / d, (bx - ax) / d];
  const side = (s) =>
    Array.from({ length: 9 }, (_, i) => {
      const u = i / 8;
      const w = (from + (to - from) * u) * (1 + 0.07 * sin(u * 9.5)) * s;
      const b = bend * sin(u * PI);
      return [ax + (bx - ax) * u + nx * (w + b), ay + (by - ay) * u + ny * (w + b)];
    });
  c.beginPath();
  for (const p of [...side(1), ...side(-1).reverse()]) c.lineTo(...p);
  c.fill();
  c.beginPath();
  c.arc(bx, by, to, 0, 7);
  c.arc(ax, ay, from, 0, 7);
  c.fill();
}
const lump = (x, y, a, b, turn = 0) => {
  c.beginPath();
  c.ellipse(x, y, a, b, turn, 0, 7);
  c.fill();
};
const gap = (x, y, a, b, turn = 0) => {
  c.globalCompositeOperation = 'destination-out';
  lump(x, y, a, b, turn);
  c.globalCompositeOperation = 'source-over';
};
// how wide it opens its mouth: words with pauses between them
const talk = (t) => Math.max(0, sin(t * 7.3) * 0.6 + sin(t * 4.1) * 0.5) * (sin(t * 0.9) > -0.45 ? 1 : 0);
export const FIGURES = [
  function dog(t) {
    const open = talk(t);
    const nod = sin(t * 1.7) * 0.02 + open * 0.02;
    limb([-0.62, -0.72], [-0.24, -0.1], 0.15, 0.125, 0.02);
    lump(-0.1, 0.06, 0.23, 0.2, 0.3);
    limb([-0.18, 0.18], [-0.27, 0.53 + nod], 0.07, 0.042, -0.05);
    limb([-0.06, 0.2], [-0.05, 0.5 + nod], 0.065, 0.04, 0.03);
    limb([0.02, 0.13], [0.5, 0.075 + nod], 0.105, 0.062, 0.035);
    limb([0, 0.02], [0.42, 0.01 + nod], 0.09, 0.05);
    limb([-0.02, -0.08], [0.36, -0.1 - open * 0.17], 0.075, 0.042, -0.015);
    gap(0.07, 0.135 + nod * 0.5, 0.035, 0.022, -0.3);
  },
  function bird(t) {
    const flap = sin(t * 4.2);
    const y = 0.02 + flap * 0.05;
    for (const s of [-1, 1]) {
      limb([s * 0.34, -0.74], [s * 0.15, y - 0.12], 0.13, 0.1, s * 0.03);
      lump(s * 0.17, y, 0.13, 0.16, s * 0.5);
      for (let i = 0; i < 4; i++) {
        const a = 0.3 + i * 0.2 + flap * (0.42 - i * 0.05);
        const l = 0.5 - Math.abs(i - 1.2) * 0.05;
        const root = [s * (0.22 + cos(0.5) * 0.03 - i * 0.028), y - 0.03 + i * 0.05];
        limb(root, [root[0] + s * cos(a) * l, root[1] + sin(a) * l], 0.047, 0.03, s * 0.045);
      }
      limb([s * 0.08, y + 0.02], [-s * 0.045, y + 0.25], 0.055, 0.04, -s * 0.02);
    }
  },
  function goose(t) {
    const open = talk(t + 2);
    const sway = sin(t * 1.1) * 0.04;
    limb([-0.28, -0.74], [-0.02 + sway, 0.2], 0.13, 0.085, 0.1);
    lump(0.06 + sway, 0.3, 0.14, 0.115, 0.1);
    limb([0.1 + sway, 0.33], [0.5 + sway, 0.27 + open * 0.05], 0.085, 0.04, 0.03);
    limb([0.1 + sway, 0.25], [0.4 + sway, 0.19 - open * 0.11], 0.06, 0.034, -0.02);
    gap(0.08 + sway, 0.35, 0.026, 0.02);
    // the other hand makes the feathers
    limb([-0.72, -0.72], [-0.36, -0.36], 0.12, 0.1);
    for (let i = 0; i < 4; i++) {
      const a = 2.0 + i * 0.26 + sin(t * 1.9 + i * 0.4) * 0.06;
      limb(
        [-0.4 + i * 0.03, -0.32 - i * 0.02],
        [-0.4 + cos(a) * 0.36, -0.3 + sin(a) * 0.4],
        0.048,
        0.03,
        0.03,
      );
    }
  },
  function hare(t) {
    const twitch = Math.max(0, sin(t * 2.3)) ** 6;
    limb([-0.3, -0.74], [-0.1, -0.2], 0.14, 0.12, 0.02);
    lump(-0.02, -0.05, 0.215, 0.2, 0.2);
    limb([-0.13, 0.06], [-0.24 - twitch * 0.05, 0.56], 0.062, 0.038, -0.04 - twitch * 0.05);
    limb([0, 0.1], [0.03 + sin(t * 1.3) * 0.02, 0.6], 0.062, 0.038, 0.035);
    limb([0.05, 0.02], [0.22 + twitch * 0.02, -0.02], 0.09, 0.06);
    limb([0.03, -0.12], [0.2, -0.14 - twitch * 0.03], 0.075, 0.045);
    gap(0.06, 0.05, 0.03, 0.024, 0.2);
  },
];
// k: which one. up: 0 while the hands are down, 1 when they are held up
export function cast(k, up, t) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  if (up < 0.01) return canvas;
  c.setTransform(K, 0, 0, -K, W / 2, H * 0.56 + (1 - up) * H * 0.95);
  c.fillStyle = '#fff';
  FIGURES[k % FIGURES.length](t);
  return canvas;
}
