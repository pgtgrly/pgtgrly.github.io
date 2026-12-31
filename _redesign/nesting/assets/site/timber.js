/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bare wood, as a square that goes on at its other side. The grain lies across.
import { random, sin, TAU, mix } from './paintbox.js';
import { stroke, oval } from './flowers.js';

export function* woodTile(c, S) {
  const dice = random(77);
  c.fillStyle = '#ecd6b2';
  c.fillRect(0, 0, S, S);
  const wave = (x, y) => 7 * sin((x / S) * TAU + y * 0.02) + 4 * sin((x / S) * 2 * TAU + y * 0.05);
  // the years: broad soft bands, then many fine lines
  for (let i = 0; i < 26; i++) {
    const y = (i / 26) * S + dice() * 20,
      h = mix(6, 34, dice() ** 2);
    c.fillStyle = dice() < 0.5 ? '#c99a6230' : '#fff4dc48';
    for (const d of [0, -S, S]) {
      c.beginPath();
      for (let x = 0; x <= S; x += S / 32) c.lineTo(x, y + d + wave(x, y));
      for (let x = S; x >= 0; x -= S / 32) c.lineTo(x, y + d + h + wave(x, y + 30));
      c.fill();
    }
  }
  yield;
  for (let i = 0; i < 190; i++) {
    const y = dice() * S;
    c.strokeStyle = dice() < 0.72 ? `rgba(140,86,40,${0.06 + 0.16 * dice()})` : 'rgba(255,248,228,.3)';
    c.lineWidth = mix(0.6, 2.4, dice() ** 2) * (S / 1024);
    c.beginPath();
    for (let x = 0; x <= S; x += S / 32) c.lineTo(x, y + wave(x, y));
    c.stroke();
    if (i % 60 === 59) yield;
  }
  // rays: the short silky flecks of birch and lime
  for (let i = 0; i < 620; i++) {
    const x = dice() * S,
      y = dice() * S,
      l = mix(6, 26, dice());
    stroke(c, [x, y, x + l / 2, y + 1, x + l, y], 1.5, dice() < 0.5 ? '#a8703c55' : '#fff8e670');
  }
  yield;
  for (const [x, y, r] of [
    [0.7, 0.3, 13],
    [0.24, 0.72, 9],
  ])
    // prettier-ignore
    for (let k = 5; k > 0; k--) oval(c, x * S, y * S + wave(x * S, y * S), r * k * 0.62, r * k * 0.3, k % 2 ? '#a8703c40' : '#8a552a48', 0.1);
}
