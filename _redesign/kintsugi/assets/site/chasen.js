/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A chasen is cut from a single bamboo culm. The outer tines open
// away from the interrupted inner row, then curl back in at the tips.
import { clay } from './clay.js';
import { pose } from './pose.js';
import { wheel, coil, black } from './wheel.js';
import { TAU, sin, cos, ease, paper, random, oval } from './paintbox.js';

function grain() {
  const r = random(502);
  return paper(224, 288, (c) => {
    c.fillStyle = '#e3b66d';
    c.fillRect(0, 0, 224, 288);
    for (let i = 0; i < 810; i++)
      oval(
        c,
        r() * 224,
        r() * 324,
        0.49 + r() * 0.77,
        21 * r() + 5,
        i % 3 ? '#fff4ba43' : '#78451c3c',
        0.009 - 0.018 * r(),
      );
  });
}
function split() {
  const tines = clay();
  for (let i = 0; i < 78; i++) {
    const inner = i % 2;
    const a = (i * TAU) / 78;
    tines.grid(3, 24, (u, v) => {
      const arc = (u - 0.5) * 0.118 * (1 - 0.33 * v);
      const lean = inner ? -0.36 : 0.34;
      const width = v ** 1.3;
      const flare = Math.sin(v * 2.02);
      const sharp = ease((v - 0.79) / 0.21);
      const r =
        0.144 +
        0.067 * v +
        0.218 * width * lean +
        (inner ? -0.027 : 0.058) * flare -
        (inner ? 0.051 : 0.035) * sharp;
      const h = -0.036 + v * (inner ? 0.517 : 0.548) - sharp * 0.09 + 0.012 * sin(a * 3) * v;
      const b = a + arc;
      const normal = b + (u - 0.5) * 0.91;
      return [
        [sin(b) * r, h, cos(b) * r],
        [sin(normal), -0.31 + sharp, cos(normal)],
        [i / 78, v],
      ];
    });
  }
  return tines;
}
export function whisk(d) {
  const stalk = d.mesh(
    wheel(
      [
        [-0.688, 0.112],
        [-0.69, 0.147],
        [-0.679, 0.161],
        [-0.657, 0.164],
        [-0.312, 0.152],
        [-0.294, 0.167],
        [-0.265, 0.162],
        [-0.25, 0.147],
        [-0.129, 0.142],
        [-0.088, 0.153],
        [-0.026, 0.158],
        [-0.015, 0.142],
        [-0.015, 0],
      ],
      48,
    ),
  );
  const crown = d.mesh(split()),
    thread = coil(d, 0.149, 0.016, 48),
    skin = d.texture(grain());
  return () => {
    d.shade(1.174, 0.513, 0.19, 0.588, 0.86, 0.36, 0.224);
    d.shade(1.156, 0.791, 0.322, 0.325, 0.46, 0.42);
    const stick = pose(null, 1.293, 0.663, -0.642, 0.876, 0.104, 0.31, 0.256);
    d.piece(stalk, stick, undefined, -0.7, skin);
    d.piece(crown, stick, undefined, -0.7, skin);
    d.piece(thread, pose(stick, 0, -0.046, 0), black);
    d.piece(thread, pose(stick, 0, -0.071, 0), black);
    d.piece(thread, pose(stick, 0, -0.016, 0), black);
  };
}
