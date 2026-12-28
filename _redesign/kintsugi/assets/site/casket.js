/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Decoration for a lidded jar. The porcelain and the narrow gilded
// bands stay put when the small enamel cameo is exchanged.
import { random, paper, place, line, oval, sin, cos, TAU, wash } from './paintbox.js';
import { sprig, blossom, turn, ring, milk, dark, gold } from './brushwork.js';
import { draw } from './marks.js';
import { clay } from './clay.js';
import { wheel, band, coil, porcel, brass, blue } from './wheel.js';
import { pose } from './pose.js';

const accents = {
  pop: ['#ad331e', [0.635, 0.115, 0.063]],
  attract: ['#106674', [0.043, 0.317, 0.363]],
  orbit: ['#443081', [0.248, 0.146, 0.422]],
  pour: ['#1164ae', [0.047, 0.307, 0.563]],
  other: [dark, blue],
};
const style = (app) => accents[app?.motion] ?? accents.other;
export const enamel = (app) => style(app)[1];
function tile() {
  return paper(1664, 248, (c) => {
    const r = random(814);
    c.fillStyle = wash(c, 0, 0, 0, 248, '#cbaf7e', milk, '#f4e5c6', milk, '#a5b1b4');
    c.fillRect(0, 0, 1664, 248);
    for (let i = 0; i < 8; i++) {
      const x = 208 * i;
      place(c, x + 104, 120, 0.09 * (r() - 0.5), 0.88, () => sprig(c, r));
      place(c, x + 104, 79, r(), 0.66, () => blossom(c, i % 3 ? milk : gold));
      place(c, x + 12, 146, r(), 0.5, () => blossom(c));
      place(c, x + 130, 186, r(), 0.31, () => blossom(c, gold));
    }
    for (const sign of [-1, 1]) {
      for (const [d, w, ink] of [
        [101, 24, dark],
        [88, 3, gold],
        [78, 2, dark],
      ]) {
        c.fillStyle = ink;
        c.fillRect(0, 124 + sign * d - w * 0.5, 1664, w);
      }
      for (let i = 0; i < 64; i++)
        place(c, i * 26, 124 + sign * 100, 0, 1, () => {
          line(c, 'M0 0L13 -8L26 0L13 8Z', gold, 2);
          oval(c, 13, 0, 3.5, 3.5, milk);
        });
    }
    for (const x of [503, 656, 905, 1097, 1285]) {
      place(c, x, 0, 0, 1, () => {
        let path = 'M0 0',
          dx = 0;
        for (let j = 1; j <= 18; j++) {
          dx += Math.floor(24 * r()) - 9;
          path += 'L' + dx + ' ' + j * 14;
        }
        line(c, path, '#6f3c16', 7);
        line(c, path, gold, 4);
      });
    }
  });
}
function seal(app) {
  return paper(240, 240, (c) => {
    c.translate(120, 120);
    const ink = style(app)[0];
    c.fillStyle = ink;
    c.fillRect(-120, -120, 240, 240);
    ring(c, 109, gold, 4);
    ring(c, 103, milk, 1.3);
    turn(c, 48, 95, 0, () => oval(c, 0, 0, 1.8, 3.75, gold));
    c.fillStyle = milk;
    if (app) draw(c, app, 0, 0, 152);
    else blossom(c, milk, gold);
  });
}
function medallion() {
  const g = clay();
  g.grid(56, 8, (u, v) => {
    const x = sin(TAU * u) * v,
      y = cos(TAU * u) * v;
    return [
      [x, y, 0.09 * (1 - v * v)],
      [x * 0.18, y * 0.18, 1],
      [0.5 + 0.5 * x, 0.5 - 0.5 * y],
    ];
  });
  return g;
}
export function casket(d) {
  const skin = d.texture(tile());
  const foot = d.mesh(
    wheel(
      [
        [-0.976, 0.575],
        [-0.975, 0.622],
        [-0.961, 0.653],
        [-0.941, 0.659],
        [-0.92, 0.652],
        [-0.905, 0.608],
      ],
      76,
    ),
  );
  const edge = d.mesh(
    wheel(
      [
        [-0.947, 0.004, 1],
        [-0.947, 0.573, 1],
        [-0.927, 0.632, 0.996],
        [-0.898, 0.675, 0.972],
        [-0.853, 0.721, 0.9],
        [-0.79, 0.772, 0.8],
        [-0.741, 0.801, 0.72],
        [-0.63, 0.839, 0.55],
        [-0.555, 0.842, 0.43],
        [-0.448, 0.835, 0.27],
        [-0.388, 0.815, 0.18],
        [-0.327, 0.779, 0.078],
        [-0.289, 0.747, 0.019],
        [-0.279, 0.725, 0],
        [-0.268, 0.711, 0],
        [-0.265, 0.695, 0],
      ],
      104,
    ),
  );
  const hollow = d.mesh(
    wheel(
      [
        [-0.27, 0.713],
        [-0.264, 0.698],
        [-0.269, 0.675],
        [-0.297, 0.661],
        [-0.55, 0.718],
        [-0.753, 0.581],
        [-0.819, 0.374],
        [-0.824, 0],
      ],
      76,
    ),
  );
  const gild = d.mesh(wheel(band(-0.274, 0.745, 0.028, 0.019), 88));
  const cover = d.mesh(
    wheel(
      [
        [-0.299, 0],
        [-0.296, 0.625],
        [-0.278, 0.706],
        [-0.258, 0.738],
        [-0.233, 0.777],
        [-0.206, 0.781],
        [-0.192, 0.762],
        [-0.172, 0.702],
        [-0.145, 0.602],
        [-0.127, 0.493],
        [-0.124, 0.004],
      ],
      88,
    ),
  );
  const hem = coil(d, 0.763, 0.013, 80);
  const rim = coil(d, 0.226, 0.022, 60);
  const cameo = d.mesh(medallion());
  let active, stamp;
  function jar(root, app) {
    if (!stamp || active !== app) {
      active = app;
      stamp?.free();
      stamp = d.texture(seal(app));
    }
    const tint = enamel(app);
    d.piece(foot, root, tint);
    d.piece(edge, root, porcel, 0, skin);
    d.piece(hollow, root, tint);
    d.piece(gild, root, brass, 1);
    const brooch = pose(root, 0, -0.536, 0.852, 1, -0.128);
    d.piece(rim, pose(brooch, 0, 0, 0, 1, Math.PI * 0.5), brass, 1);
    d.piece(cameo, pose(brooch, 0, 0, 0, 0.227), porcel, 0, stamp);
  }
  function lid(cap, app) {
    d.piece(cover, cap, enamel(app));
    d.piece(hem, pose(cap, 0, -0.19, 0), brass, 1);
    d.piece(hem, pose(cap, 0, -0.257, 0, 0.987), brass, 1);
    d.piece(hem, pose(cap, 0, -0.131, 0, 0.732), brass, 1);
  }
  return { jar, lid };
}
