/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch on a night out. In the dark there are only their eyes. Each comes in pieces, so that heads turn, arms reach
// and a tail of bent wire can wag. 0, 0 is where a piece is joined on, y down. He is about 150 high, she 130.
import { sin, cos, PI, TAU, mix, wash, oval, random } from '../paintbox.js';

const RUST = ['#b8431c', '#f07a2a', '#ffc070'],
  IVORY = ['#b9a98e', '#efe6cf', '#fffbea'],
  TEAL = ['#0b4a52', '#17818a', '#6fd3cc'],
  STEEL = ['#4d5668', '#8d99ad', '#dbe6f2'],
  GLASS = ['#0a1330', '#1a2a55'];

const box = (c, x, y, w, h, r, ink) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = ink;
  c.fill();
};
const bolt = (c, x, y, r = 2.4) => {
  oval(c, x, y + 0.6, r, r, STEEL[0]);
  oval(c, x, y, r * 0.86, r * 0.86, STEEL[1]);
  oval(c, x - r * 0.3, y - r * 0.3, r * 0.34, r * 0.3, STEEL[2]);
};
const line = (c, points, wide, ink) => {
  c.strokeStyle = ink;
  c.lineWidth = wide;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 4)
    c.quadraticCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3]);
  c.stroke();
};
// paint that has had a life: chips along the edge and scratches
function worn(c, x, y, w, h, seed, many = 9) {
  const r = random(seed);
  for (let i = 0; i < many; i++) {
    const a = x + r() * w,
      b = y + r() * h;
    c.globalAlpha = 0.6;
    if (i % 3)
      line(
        c,
        [a, b, a + 3, b - 2, a + mix(4, 9, r()), b + (r() - 0.5) * 5],
        0.9,
        i % 2 ? '#ffe0b0' : '#7c3418',
      );
    else oval(c, a, b, 1.2 + r() * 1.6, 0.8 + r(), STEEL[1], r() * 3);
  }
  c.globalAlpha = 1;
}

/* ---- Botch ---- */
export function botch(c) {
  // legs of hose, and boots
  for (const s of [-1, 1]) {
    line(c, [s * 12, -26, s * 17, -16, s * 15, -8], 9, STEEL[0]);
    line(c, [s * 11, -26, s * 16, -16, s * 14, -8], 4, STEEL[1]);
    c.beginPath();
    c.moveTo(s * 4, 0);
    c.bezierCurveTo(s * 3, -13, s * 26, -14, s * 30, 0);
    c.closePath();
    c.fillStyle = wash(c, 0, -12, 0, 0, RUST[1], RUST[0]);
    c.fill();
    line(c, [s * 5, -1.5, s * 17, -2, s * 29, -1.5], 3, '#3c2a34');
  }
  box(c, -25, -63, 50, 41, 15, wash(c, -25, 0, 25, 0, RUST[1], '#e86c20', RUST[0]));
  box(c, -22, -61, 44, 15, 9, '#ff9a4a');
  // a door on his chest that has been mended with the wrong plate
  box(c, -15, -50, 25, 21, 4, RUST[0]);
  box(c, -14, -49, 23, 19, 3, STEEL[1]);
  box(c, -13, -48, 21, 7, 2, STEEL[2]);
  for (const [x, y] of [[-11, -46], [6, -46], [-11, -33], [6, -33]]) bolt(c, x, y, 1.7); // prettier-ignore
  oval(c, 17, -42, 2.6, 2.6, '#ffe37a');
  box(c, -9, -70, 18, 10, 3, STEEL[0]);
  box(c, -9, -69, 18, 3, 1, STEEL[2]);
  worn(c, -22, -58, 44, 32, 3);
}
export function head(c) {
  // a big round head, most of it a dark window
  for (const s of [-1, 1]) {
    oval(c, s * 47, 3, 8, 12, STEEL[0]);
    oval(c, s * 48, 2, 6, 10, STEEL[1]);
    oval(c, s * 49, -2, 2.4, 4, STEEL[2]);
  }
  oval(c, 0, 0, 48, 45, RUST[0]);
  oval(c, -1, -2, 46, 42, RUST[1]);
  oval(c, -7, -17, 32, 20, '#ff9b4c', -0.2);
  worn(c, -40, -36, 80, 24, 8, 12);
  oval(c, 0, 5, 38, 31, '#5a2416');
  oval(c, 0, 5.6, 36, 29, wash(c, 0, -24, 0, 34, GLASS[1], GLASS[0]));
  c.globalAlpha = 0.4;
  c.beginPath();
  c.ellipse(-3, 0, 31, 23, -0.16, PI * 1.02, PI * 1.6);
  c.ellipse(-5, 5, 29, 21, -0.1, PI * 1.6, PI * 1.02, true);
  c.fillStyle = '#9fc4ff';
  c.fill();
  c.globalAlpha = 1;
  for (const a of [0.5, 2.64, 3.9, 5.5]) bolt(c, cos(a) * 42, sin(a) * 38 + 1, 2);
}
// tall and pale, and they shine by themselves
export function eyes(c, { gap = 13, w = 6, h = 12.5, shut = false } = {}) {
  for (const s of [-1, 1]) {
    if (shut) {
      line(c, [s * gap - w, 1, s * gap, 4, s * gap + w, 1], 3, '#dff6ff');
      continue;
    }
    oval(c, s * gap, 0, w + 2.4, h + 2.4, '#7fc4e855');
    oval(c, s * gap, 0, w, h, wash(c, 0, -h, 0, h, '#ffffff', '#cdeeff'));
  }
}
export function antenna(c) {
  line(c, [0, 0, 3, -14, -5, -22, -11, -30, -2, -37], 4.2, STEEL[0]);
  line(c, [0, 0, 3, -14, -5, -22, -11, -30, -2, -37], 2, STEEL[2]);
  oval(c, 0, -41, 7, 7, RUST[0]);
  oval(c, -0.6, -42, 5.8, 5.6, '#ffb04e');
  oval(c, -2.4, -44, 2, 1.6, '#fff2cc');
}
// along x, so it can be bent. The hand is at the far end
export function arm(c, ink = STEEL) {
  const n = 11;
  for (let i = 0; i < n; i++) {
    const x = 3 + i * 4.6;
    oval(c, x, 0, 3.4, 5.6, ink[0]);
    oval(c, x - 0.4, -0.6, 2.4, 4.4, ink[1]);
    oval(c, x - 0.4, -2.6, 1.8, 1.4, ink[2]);
  }
  box(c, 52, -8, 9, 16, 4, RUST[0]);
  box(c, 52, -8, 8, 9, 4, RUST[1]);
  for (const s of [-1, 1]) {
    line(c, [60, s * 4, 70, s * 13, 77, s * 5], 5.4, STEEL[0]);
    line(c, [60, s * 4, 70, s * 12, 77, s * 5], 3, STEEL[1]);
  }
  line(c, [60, 0, 68, 0, 74, 0], 5, STEEL[0]);
  line(c, [60, -0.6, 68, -0.6, 74, -0.6], 2.6, STEEL[1]);
}

/* ---- Fetch, sitting, seen a little from the side: she looks to the left ---- */
export function fetch(c) {
  // the haunch behind, then the body, then the front legs
  oval(c, 20, -22, 27, 23, TEAL[0], -0.3);
  oval(c, 19, -25, 24, 19, TEAL[1], -0.3);
  oval(c, 12, -33, 13, 7, TEAL[2], -0.5);
  box(c, 6, -10, 34, 10, 5, IVORY[0]);
  box(c, 5, -10, 33, 6, 4, IVORY[1]);
  c.beginPath();
  c.moveTo(-22, -10);
  c.bezierCurveTo(-34, -40, -26, -74, -8, -78);
  c.bezierCurveTo(14, -80, 26, -44, 24, -14);
  c.bezierCurveTo(10, -4, -12, -4, -22, -10);
  c.fillStyle = wash(c, -30, -40, 24, -30, IVORY[2], IVORY[1], IVORY[0]);
  c.fill();
  // a teal bib with a seam
  c.beginPath();
  c.moveTo(-26, -34);
  c.bezierCurveTo(-29, -56, -22, -68, -14, -72);
  c.bezierCurveTo(-3, -58, -4, -38, -10, -22);
  c.bezierCurveTo(-18, -18, -24, -24, -26, -34);
  c.fillStyle = wash(c, -28, 0, -6, 0, TEAL[1], TEAL[0]);
  c.fill();
  for (const [x, s] of [
    [-19, 0],
    [-3, 1],
  ]) {
    // prettier-ignore
    box(c, x - 6, -34, 12, 32, 6, s ? IVORY[0] : IVORY[1]);
    box(c, x - 5, -34, 5, 28, 3, s ? IVORY[1] : IVORY[2]);
    oval(c, x, -21, 5, 5, TEAL[1]);
    bolt(c, x, -21, 2);
    c.beginPath();
    c.ellipse(x - 3, -3, 11, 6.5, 0, PI, 0);
    c.lineTo(x + 8, 0);
    c.lineTo(x - 14, 0);
    c.fillStyle = TEAL[1];
    c.fill();
  }
  line(c, [18, -60, 25, -44, 24, -30], 1.2, IVORY[0]);
  // the collar, and what hangs from it
  line(c, [-25, -72, -8, -62, 13, -72], 8, '#c9481a');
  line(c, [-25, -74, -8, -64, 13, -74], 4, '#ff8d3a');
  oval(c, -13, -60, 5, 5, '#ffd873');
  oval(c, -14, -61, 2, 1.8, '#fff6cf');
}
export function muzzle(c) {
  // the head is a box with soft corners, a short nose, and a window
  box(c, -34, -31, 62, 48, 19, wash(c, 0, -31, 0, 17, IVORY[2], IVORY[1], IVORY[0]));
  box(c, 12, -29, 17, 42, 12, IVORY[0]);
  box(c, -51, -9, 32, 24, 11, wash(c, 0, -9, 0, 15, IVORY[2], IVORY[1]));
  box(c, -49, 8, 28, 7, 4, IVORY[0]);
  oval(c, -48, -4, 6, 5, '#152238');
  oval(c, -49.5, -5.6, 2, 1.4, '#a9c6ff');
  box(c, -29, -25, 44, 27, 12, TEAL[0]);
  box(c, -27, -23, 40, 23, 10, wash(c, 0, -23, 0, 0, GLASS[1], GLASS[0]));
  c.globalAlpha = 0.35;
  box(c, -23, -21, 20, 5, 2.5, '#9fc4ff');
  c.globalAlpha = 1;
  bolt(c, 21, -4, 2.2);
  bolt(c, 21, 6, 2.2);
}
export function floppy(c) {
  // from its joint to the tip along x
  c.beginPath();
  c.moveTo(-3, -6);
  c.bezierCurveTo(16, -15, 40, -13, 47, 2);
  c.bezierCurveTo(40, 14, 14, 11, -3, 6);
  c.fillStyle = wash(c, 0, -10, 0, 12, TEAL[1], TEAL[0]);
  c.fill();
  line(c, [4, 0, 20, -4, 38, 0], 2, TEAL[2]);
}
export function pricked(c) {
  c.beginPath();
  c.moveTo(-9, 4);
  c.bezierCurveTo(-10, -16, -4, -30, 5, -35);
  c.bezierCurveTo(12, -24, 14, -8, 10, 5);
  c.fillStyle = wash(c, -9, 0, 12, 0, TEAL[1], TEAL[0]);
  c.fill();
  c.beginPath();
  c.moveTo(-3, 1);
  c.bezierCurveTo(-3, -12, 0, -20, 4, -25);
  c.bezierCurveTo(7, -14, 7, -6, 5, 1);
  c.fillStyle = '#f0a08a';
  c.fill();
}
export function wire(c) {
  const p = Array.from({ length: 26 }, (_, i) => [i * 2, sin(i * 1.05) * 3.6 * (i / 26)]);
  for (const [w, ink, up] of [
    [4.6, STEEL[0], 0],
    [2.2, STEEL[2], -0.7],
  ]) {
    // prettier-ignore
    c.strokeStyle = ink;
    c.lineWidth = w;
    c.beginPath();
    for (const [x, y] of p) c.lineTo(x, y + up);
    c.stroke();
  }
  oval(c, 53, 0, 5, 5, '#ff8d3a');
  oval(c, 52, -1.4, 2, 1.6, '#ffe0b0');
}

/* ---- both from behind, for the end: they sit and look at the valley ---- */
export function botchBack(c) {
  for (const s of [-1, 1]) {
    line(c, [s * 24, -44, s * 38, -30, s * 30, -8], 9, STEEL[0]);
    line(c, [s * 23, -45, s * 37, -31, s * 29, -9], 4, STEEL[1]);
    oval(c, s * 30, -5, 8, 6, RUST[0]);
  }
  box(c, -27, -58, 54, 58, 16, wash(c, -27, 0, 27, 0, RUST[1], '#e86c20', RUST[0]));
  box(c, -17, -40, 34, 24, 5, RUST[0]);
  for (let i = 0; i < 4; i++) box(c, -13, -36 + i * 5, 26, 2.4, 1.2, '#5a2416');
  worn(c, -24, -54, 48, 40, 6);
  box(c, -9, -66, 18, 10, 3, STEEL[0]);
  for (const s of [-1, 1]) {
    oval(c, s * 47, -98, 8, 12, STEEL[0]);
    oval(c, s * 48, -99, 6, 10, STEEL[1]);
  }
  oval(c, 0, -102, 48, 45, RUST[0]);
  oval(c, -1, -104, 46, 42, RUST[1]);
  oval(c, -8, -119, 32, 20, '#ff9b4c', -0.2);
  // the seam at the back of his head, and a dent
  line(c, [-44, -94, 0, -78, 44, -94], 1.6, '#8a3418');
  for (let i = -3; i <= 3; i++) bolt(c, i * 12, -86 + Math.abs(i) * 1.6, 1.7);
  oval(c, 17, -112, 8, 5, '#c9561c', 0.5);
  oval(c, 15.6, -113, 5, 2.4, '#ffb06a', 0.5);
  worn(c, -38, -138, 76, 40, 10, 14);
}
export function fetchBack(c) {
  c.beginPath();
  c.moveTo(-34, 0);
  c.bezierCurveTo(-42, -26, -24, -44, -18, -62);
  c.bezierCurveTo(-8, -72, 8, -72, 18, -62);
  c.bezierCurveTo(24, -44, 42, -26, 34, 0);
  c.closePath();
  c.fillStyle = wash(c, -34, 0, 34, 0, IVORY[2], IVORY[1], IVORY[0]);
  c.fill();
  // a teal saddle
  c.beginPath();
  c.moveTo(-19, -60);
  c.bezierCurveTo(-26, -34, -17, -16, 0, -14);
  c.bezierCurveTo(17, -16, 26, -34, 19, -60);
  c.fillStyle = wash(c, -20, 0, 20, 0, TEAL[1], TEAL[0]);
  c.fill();
  line(c, [0, -58, 0, -36, 0, -16], 1.4, TEAL[2]);
  for (const y of [-48, -36, -24]) bolt(c, 9, y, 1.7);
  line(c, [-19, -64, 0, -57, 19, -64], 8, '#c9481a');
  line(c, [-19, -66, 0, -59, 19, -66], 4, '#ff8d3a');
  box(c, -28, -108, 56, 46, 19, wash(c, -28, 0, 28, 0, IVORY[2], IVORY[1], IVORY[0]));
  line(c, [-26, -84, 0, -76, 26, -84], 1.3, IVORY[0]);
  for (const x of [-14, 0, 14]) bolt(c, x, -72, 1.6);
}

/* ---- Fetch on her way, to the left, with a small jar in her mouth ---- */
export function trot(c) {
  // the barrel of her body, teal behind, and the collar in front
  c.beginPath();
  c.moveTo(-40, -58);
  c.bezierCurveTo(-34, -74, 34, -72, 44, -58);
  c.bezierCurveTo(52, -44, 44, -30, 30, -31);
  c.bezierCurveTo(10, -34, -14, -33, -30, -28);
  c.bezierCurveTo(-46, -32, -48, -46, -40, -58);
  c.fillStyle = wash(c, 0, -72, 0, -30, IVORY[2], IVORY[1], IVORY[0]);
  c.fill();
  c.beginPath();
  c.moveTo(14, -69);
  c.bezierCurveTo(30, -70, 40, -66, 44, -58);
  c.bezierCurveTo(52, -44, 44, -30, 30, -31);
  c.bezierCurveTo(17, -40, 12, -56, 14, -69);
  c.fillStyle = wash(c, 0, -70, 0, -30, TEAL[1], TEAL[0]);
  c.fill();
  line(c, [-2, -69, -7, -50, -3, -33], 1.2, IVORY[0]);
  for (const [x, y] of [[-20, -44], [22, -46], [35, -42]]) bolt(c, x, y, 2); // prettier-ignore
  line(c, [-44, -58, -34, -66, -26, -74], 8, '#c9481a');
  line(c, [-45, -60, -35, -68, -27, -76], 4, '#ff8d3a');
  worn(c, -30, -66, 40, 24, 5, 7);
}
export function leg(c) {
  box(c, -6, -5, 12, 24, 6, wash(c, -6, 0, 6, 0, IVORY[2], IVORY[1], IVORY[0]));
  box(c, -4.4, 15, 9, 19, 4, TEAL[0]);
  box(c, -4, 15, 5, 17, 3, TEAL[1]);
  bolt(c, 0, 16, 3);
  c.beginPath();
  c.ellipse(-2.5, 36, 9, 6, 0, PI, 0);
  c.lineTo(6.5, 38);
  c.lineTo(-11.5, 38);
  c.fillStyle = IVORY[1];
  c.fill();
}
// a jam jar with a handle of wire. 0, 0 is where it is held
export function lantern(c) {
  c.strokeStyle = STEEL[2];
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(0, 14, 13, PI, 0);
  c.stroke();
  box(c, -12, 10, 24, 6, 2, '#e0a94e');
  box(c, -12, 10, 24, 2.4, 1, '#ffdf9a');
  c.beginPath();
  c.roundRect(-15, 16, 30, 32, 7);
  c.fillStyle = wash(c, 0, 16, 0, 48, '#ffe9a688', '#ffd268cc', '#ffb84a');
  c.fill();
  c.strokeStyle = '#fff8dc';
  c.lineWidth = 1.6;
  c.stroke();
  box(c, -11, 20, 4, 21, 2, '#ffffffcc');
}
// the net he catches them with, along x from his hand
export function net(c) {
  line(c, [0, 0, 36, -1, 74, 0], 4.6, '#7a4c34');
  line(c, [0, -1, 36, -2, 74, -1], 1.8, '#d9a26a');
  c.strokeStyle = '#eafff4';
  c.globalAlpha = 0.55;
  c.lineWidth = 0.8;
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const y = (i - 4) * 6.4;
    c.moveTo(94, y);
    c.quadraticCurveTo(106 - Math.abs(i - 4) * 2, y * 0.8 + 26, 97, 62 + (i % 2) * 3 - Math.abs(i - 4) * 5);
  }
  for (let i = 1; i < 7; i++) {
    c.moveTo(94 - i, -26 + i * 11);
    c.quadraticCurveTo(108, i * 8, 95 + i, 27 + i * 5);
  }
  c.stroke();
  c.globalAlpha = 1;
  c.strokeStyle = STEEL[1];
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(94, 0, 9, 28, 0, 0, TAU);
  c.stroke();
}
