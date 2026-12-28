/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The floor, cut into sheets of a size a graphics card can hold: as sharp as the window shows them, within reason.
import { still, quiet } from '../page.js';
import { live } from '../live.js';
import { floor, flour, look, scene, slowCard, F } from '../stage.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const outer = Array.from({ length: 4 }, () => floor.patch()); // bare stone, all round
scene.add(...outer);
// how far the sheets reach, along one side: the name's window in the middle, one window either side of it, and the edge of the yard
const cuts = (half, name, window) => {
  const by = 1.7;
  return [-half, -name / 2 - window - by, -name / 2, name / 2, name / 2 + window + by, half];
};
const MOST = { slow: 9e6, phone: 13e6, desktop: 25e6 }; // dots in all the sheets together

export function layFloor(o) {
  const { NW, NH, FW, FH, half } = live.plan,
    { U, W } = live,
    X = cuts(half[0] + 3.6, NW, FW).map((v) => v * U),
    Z = cuts(half[1] + 3.4, NH, FH).map((v) => v * U),
    dpr = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2),
    full = lowPower ? dpr : still ? 1.1 : Math.min(dpr, o.tall ? 2 : 1.3),
    list = [];
  flour.drop();
  // A resize reuses all 25 meshes. Only their positions and powder change.
  const old = live.tiles;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const w = X[i + 1] - X[i],
        h = Z[j + 1] - Z[j],
        edge = !(i % 4) || !(j % 4),
        middle = i === 2 && j === 2,
        fine = edge ? (lowPower ? 360 : 560) : (middle ? W / (NW * U) : o.p / U) * full;
      list.push({ x: (X[i] + X[i + 1]) / 2, z: (Z[j] + Z[j + 1]) / 2, w, h, fine });
    }
  const all = list.reduce((sum, q) => sum + q.w * q.h * q.fine * q.fine, 0),
    most = lowPower ? 5.4e6 : slowCard && !quiet ? MOST.slow : o.tall ? MOST.phone : MOST.desktop,
    less = Math.min(1, Math.sqrt(most / all));
  live.tiles = list.map(({ x, z, w, h, fine }, i) => {
    const t = flour.tile(x, z, w, h, fine * less);
    t.mesh = old[i]?.mesh ?? floor.patch();
    t.mesh.lay(x, z, w + 0.001, h + 0.001, t);
    t.mesh.u.uR.value.set(x, z, w / 2, h / 2);
    if (!t.mesh.parent) scene.add(t.mesh);
    return t;
  });
  const [a, b, m] = [X[5], Z[5], 14];
  outer[0].lay(0, -b - m / 2, a * 2 + m * 2, m, null);
  outer[1].lay(0, b + m / 2, a * 2 + m * 2, m, null);
  outer[2].lay(-a - m / 2, 0, m, b * 2, null);
  outer[3].lay(a + m / 2, 0, m, b * 2, null);
  look.size(W, live.H, Math.min(dpr, o.tall ? 2 : 1.75));
  F.uSlab.value.set(o.tall ? 0.6 : 0.98, o.tall ? 0.4 : 0.62, 0.1, 0.2);
  F.uDoor.value.set(0, (-NH * U) / 2, 1, 0);
}
