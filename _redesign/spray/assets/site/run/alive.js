/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that moves about: the bomb, the pointer, chips and sparks, papers in the air, moths, a snail.

export const bomb = { on: 0, t: 0, r: 0 },
  mouse = {
    x: -999,
    y: -999,
    down: false,
    seen: false,
    stroke: null,
    px: 0,
    py: 0,
    vx: 0,
    tilt: 0,
    spray: 0,
    turn: 0,
    at: 0,
  },
  bits = [],
  papers = [],
  moths = [0, 1, 2, 3].map((i) => ({ a: i * 1.7, s: 1 + i * 0.23 })),
  snail = { x: 0.12, c: null, blink: 0 };
try {
  const c = localStorage.getItem('spray-snail');
  if (/^#[0-9a-f]{6}$/i.test(c || '')) snail.c = c;
} catch {}
