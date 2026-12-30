/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tree frog, in pieces, so that he can breathe, look about and swallow. By day he is every colour there is. At night
// nobody knows until something flashes. 0, 0 is where he sits, y down, about 190 wide.
import { sin, cos, PI, TAU, mix, wash, bloom, oval, random } from '../paintbox.js';

const SKIN = ['#1f9a4c', '#49c84f', '#b4ee62'],
  FLANK = '#3556d8',
  CREAM = '#fff0b4',
  TOE = ['#d9480f', '#ff8a2a', '#ffd27a'];

function limb(c, points, wide, ink) {
  c.strokeStyle = ink;
  c.lineWidth = wide;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 4)
    c.quadraticCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3]);
  c.stroke();
}
// toes with a round pad at each end
function hand(c, x, y, spread, long, s) {
  for (let i = 0; i < 4; i++) {
    const a = PI / 2 + s * mix(spread, -spread * 0.72, i / 3),
      k = long * [0.82, 1.08, 1, 0.7][i],
      tx = x + cos(a) * k,
      ty = y + sin(a) * k * 0.5;
    limb(c, [x, y, mix(x, tx, 0.55), y + (ty - y) * 0.3 - 3, tx, ty], 6.4, TOE[0]);
    limb(c, [x, y - 1, mix(x, tx, 0.55), y + (ty - y) * 0.3 - 4, tx, ty - 1], 4, TOE[1]);
    oval(c, tx, ty, 6.6, 4.9, TOE[0]);
    oval(c, tx, ty - 0.8, 5.5, 3.8, TOE[1]);
    oval(c, tx - 1.4, ty - 2, 2.2, 1.1, TOE[2]);
  }
}

// everything that keeps still: hind legs, body, arms
export function frog(c) {
  const r = random(12);
  for (const s of [-1, 1]) {
    // folded hind leg with its blue flank and cream bars
    c.save();
    c.translate(s * 56, -34);
    c.rotate(s * 0.34);
    oval(c, 0, 0, 38, 26, SKIN[0]);
    oval(c, s * 2, -5, 34, 19, SKIN[1]);
    c.restore();
    limb(c, [s * 84, -26, s * 70, -8, s * 48, -10], 13, FLANK);
    limb(c, [s * 84, -29, s * 72, -13, s * 52, -13], 5, '#7f9bff');
    hand(c, s * 74, -7, 0.95, 25, s);
  }
  // the body, wide below, and the head on it without a neck
  const shape = () => {
    c.beginPath();
    c.moveTo(0, -6);
    c.bezierCurveTo(-44, -4, -66, -20, -61, -48);
    c.bezierCurveTo(-58, -62, -65, -74, -62, -90);
    c.bezierCurveTo(-58, -112, -28, -120, 0, -119);
    c.bezierCurveTo(28, -120, 58, -112, 62, -90);
    c.bezierCurveTo(65, -74, 58, -62, 61, -48);
    c.bezierCurveTo(66, -20, 44, -4, 0, -6);
  };
  shape();
  c.fillStyle = wash(c, 0, -122, 0, -8, SKIN[2], SKIN[1], SKIN[0]);
  c.fill();
  c.save();
  shape();
  c.clip();
  // blue sides, barred with cream
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * 70, -62);
    c.bezierCurveTo(s * 40, -58, s * 34, -30, s * 42, 0);
    c.lineTo(s * 76, 0);
    c.fillStyle = wash(c, 0, -60, 0, -6, '#4f6df0', FLANK);
    c.fill();
    for (let i = 0; i < 3; i++)
      limb(c, [s * (47 + i * 7), -50 + i * 4, s * (43 + i * 6), -34, s * (47 + i * 5), -14], 3.6, CREAM);
  }
  // belly and throat
  c.beginPath();
  c.moveTo(-47, -70);
  c.bezierCurveTo(-44, -28, -40, -6, 0, -4);
  c.bezierCurveTo(40, -6, 44, -28, 47, -70);
  c.bezierCurveTo(24, -57, -24, -57, -47, -70);
  c.fillStyle = wash(c, 0, -68, 0, -6, '#fff6c8', '#f3dc92', '#d8b070');
  c.fill();
  // skin like fine leather, a little lighter in dots
  for (let i = 0; i < 90; i++) {
    const x = (r() - 0.5) * 112,
      y = mix(-116, -76, r());
    oval(c, x, y, 1 + r() * 1.3, 0.8 + r() * 0.7, r() < 0.5 ? '#d8ff96' : '#178a44');
  }
  c.restore();
  // the mouth goes from ear to ear
  limb(c, [-61, -80, -46, -69, -26, -66, 0, -61, 26, -66, 46, -69, 61, -80], 2.6, '#0f5a3c');
  limb(c, [-58, -83, -44, -73, -26, -70, 0, -65, 26, -70, 44, -73, 58, -83], 1.8, '#d6ff8e');
  for (const s of [-1, 1]) oval(c, s * 9, -92, 2.2, 1.4, '#0f5a3c', s * 0.5);
  // arms
  for (const s of [-1, 1]) {
    limb(c, [s * 45, -48, s * 60, -30, s * 40, -8], 17, SKIN[0]);
    limb(c, [s * 44, -50, s * 57, -31, s * 38, -11], 11, SKIN[1]);
    limb(c, [s * 41, -51, s * 51, -34, s * 37, -18], 2.6, SKIN[2]);
    hand(c, s * 37, -6, 0.92, 24, s);
  }
  // wet
  c.globalAlpha = 0.75;
  limb(c, [-30, -113, -8, -118, 16, -115], 3, '#f4ffd8');
  oval(c, 26, -112, 3, 1.6, '#f4ffd8', 0.3);
  limb(c, [-74, -46, -66, -54, -54, -52], 2.6, '#f4ffd8');
  c.globalAlpha = 1;
}

// the throat swells with each breath
export function throat(c) {
  c.beginPath();
  c.moveTo(-40, -8);
  c.bezierCurveTo(-34, 14, -18, 24, 0, 24);
  c.bezierCurveTo(18, 24, 34, 14, 40, -8);
  c.bezierCurveTo(22, 2, -22, 2, -40, -8);
  c.fillStyle = wash(c, 0, -6, 0, 24, '#fff8cf', '#f6e09a', '#e2b878');
  c.fill();
}
// what glows in him after a meal
export function belly(c) {
  const g = c.createRadialGradient(0, 0, 2, 0, 0, 40);
  g.addColorStop(0, '#fdffc0');
  g.addColorStop(0.45, '#d8f25c');
  g.addColorStop(1, 'rgba(150,220,60,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 40, 0, TAU);
  c.fill();
}

const BALL = 23;
export function eyeball(c) {
  oval(c, 0, 2, BALL + 4, BALL + 3, SKIN[0]);
  oval(c, 0, 0, BALL, BALL, '#a81414');
  c.save();
  c.beginPath();
  c.arc(0, 0, BALL - 1, 0, TAU);
  c.clip();
  bloom(c, 0, 4, BALL, '#ffb13c', 'rgba(255,90,20,0)');
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU;
    c.strokeStyle = i % 3 ? '#ff4a26' : '#ffc06a';
    c.globalAlpha = 0.7;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(cos(a) * 7, sin(a) * 9);
    c.lineTo(cos(a + 0.1) * (BALL - 4), sin(a + 0.1) * (BALL - 4));
    c.stroke();
  }
  c.restore();
  c.globalAlpha = 1;
  c.strokeStyle = '#ffcf7a';
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(0, 0, BALL - 1, 0.5, PI - 0.5);
  c.stroke();
}
export function pupil(c) {
  c.beginPath();
  c.moveTo(0, -15);
  c.bezierCurveTo(9, -7, 9, 7, 0, 15);
  c.bezierCurveTo(-9, 7, -9, -7, 0, -15);
  c.fillStyle = '#08060f';
  c.fill();
}
// `shut` is the whole lid. Open, only its rim lies on the eye like a brow
export function lid(c, shut) {
  c.beginPath();
  c.arc(0, 0, BALL + 4, PI, TAU);
  if (shut) c.bezierCurveTo(BALL + 4, BALL * 1.35, -BALL - 4, BALL * 1.35, -BALL - 4, 0);
  else c.bezierCurveTo(BALL, -BALL * 0.86, -BALL, -BALL * 0.86, -BALL - 4, 0);
  c.fillStyle = wash(c, 0, -BALL, 0, BALL, SKIN[2], SKIN[1], SKIN[0]);
  c.fill();
  if (shut) limb(c, [-BALL, 6, 0, BALL * 0.9, BALL, 6], 2.2, '#0f5a3c');
}
export function gleam(c) {
  oval(c, -7, -9, 5, 6.4, '#ffffff', 0.5);
  oval(c, 7, 8, 2.2, 3, '#ffe9b0', 0.5);
}
export function tongue(c) {
  c.beginPath();
  c.moveTo(0, -5);
  c.quadraticCurveTo(50, -2.6, 84, -4);
  c.arc(91, 0, 8.5, -2.4, 2.4);
  c.quadraticCurveTo(50, 2.6, 0, 5);
  c.fillStyle = wash(c, 0, 0, 100, 0, '#c43a5e', '#f0708c', '#ffa9b4');
  c.fill();
  oval(c, 89, -3, 4, 2, '#ffe1e4');
}
