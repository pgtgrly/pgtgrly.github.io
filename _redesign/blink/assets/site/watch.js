/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A watch hung from a single nail. Each blink leaves the little stones in a
// new arrangement. A single vitreous dial can take all the studio's emblems.
import * as T from './kit/three.min.js';
import { ball, can, ring, drawn, mesh, paint, join } from './kit/geo.js';
import { draw } from './marks.js';
const tau = Math.PI * 2;
const colours = {
  attract: ['#fb6544', '#4b86ec', '#60282e', '#ff9554'],
  orbit: ['#b07bff', '#ffa957', '#362163', '#b996ff'],
  pour: ['#66f0e7', '#e5a64b', '#133a4a', '#78e6ff'],
};
function vitreous(ctx, side, app, c) {
  ctx.save();
  ctx.translate(side / 2, side / 2);
  const g = ctx.createRadialGradient(-18, -12, 10, 0, 0, side * 0.52);
  g.addColorStop(0, c[2]);
  g.addColorStop(0.66, '#0d1020');
  g.addColorStop(1, c[2]);
  ctx.fillStyle = g;
  ctx.fillRect(-side / 2, -side / 2, side, side);
  ctx.fillStyle = '#e2bc73';
  for (let j = 0; j < 80; j++) {
    ctx.rotate(tau / 80);
    ctx.fillRect(-0.6, -121, j % 5 ? 1.6 : 3, j % 5 ? 6 : 13);
    if (j % 5 === 0) {
      ctx.beginPath();
      ctx.ellipse(0, -99, 2, 4, 0, 0, tau);
      ctx.fill();
    }
  }
  const tint = ctx.createLinearGradient(0, -90, app.motion === 'attract' ? 74 : -35, 72);
  for (const [i, k] of [
    [0, '#ffffed'],
    [0.33, c[0]],
    [0.68, c[1]],
    [1, '#ffe599'],
  ])
    tint.addColorStop(i, k);
  ctx.fillStyle = tint;
  ctx.shadowBlur = 24;
  ctx.shadowColor = c[0];
  draw(ctx, app, 0, 0, 192);
  ctx.shadowBlur = 0;
  draw(ctx, app, 0, 0, 192);
  ctx.restore();
}
export function watch(M) {
  const group = new T.Group();
  const bronze = [
    ring(0.51, 0.036, 64),
    ring(0.48, 0.012, 64).translate(0, 0, 0.032),
    ring(0.35, 0.007, 64).translate(0, 0, 0.024),
    can(0.54, 0.54, 0.09, 64)
      .rotateX(Math.PI / 2)
      .translate(0, 0, -0.055),
    ring(0.065, 0.016, 16).translate(0, 0.59, 0),
    can(0.018, 0.024, 0.5, 8)
      .rotateX(Math.PI / 2)
      .translate(0, 0.621, -0.21),
    ball(0.032, 10, 6).translate(0, 0.621, 0.044),
  ];
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24;
    bronze.push(ball(0.02, 6, 4).translate(0.515 * Math.sin(a), 0.515 * Math.cos(a), 0.027));
  }
  group.add(mesh(paint(join(bronze), '#e3a54d', 0.29, 0.75, 0.07), M.solid));
  const dial = drawn(256, 256, () => {});
  const face = new T.MeshBasicMaterial({ map: dial });
  group.add(new T.Mesh(new T.CircleGeometry(0.486, 64).translate(0, 0, 0.014), face));
  const stones = new T.Group();
  group.add(stones);
  const cut = new T.OctahedronGeometry(0.046),
    crystal = new T.MeshStandardMaterial({ roughness: 0.15, metalness: 0.35, emissiveIntensity: 1.7 });
  for (let j = 0; j < 13; j++) stones.add(mesh(cut, crystal));
  let last;
  group.turn = (app, n) => {
    const mode = app.motion,
      c = colours[mode] || colours.orbit;
    if (last !== app) {
      last = app;
      dial.repaint((x, d) => vitreous(x, d, app, c));
      crystal.color.set(c[0]);
      crystal.emissive.set(c[1]);
    }
    stones.children.forEach((g, j) => {
      const side = j % 2 ? 1 : -1,
        a = (j / 13 + n * 0.11) * tau,
        r = 0.65 + 0.05 * Math.cos(3 * a);
      if (mode === 'pour') {
        g.position.set(side * (0.57 + 0.05 * (j % 4)), 0.6 - ((j + 3 * n) % 13) * 0.1, 0.08);
        g.scale.set(0.64, 1.45, 1);
      } else if (mode === 'attract') {
        g.position.set(side * (0.6 + 0.014 * Math.cos(a)), (j - 6) * 0.081, 0.09);
        g.scale.set(1.1, 0.7, 1);
      } else {
        g.position.set(r * Math.cos(a), r * Math.sin(a), 0.24 * Math.sin(a * 2));
        g.scale.setScalar(j === 0 ? 1.9 : 0.65 + 0.23 * Math.sin(a * 3));
      }
      g.rotation.set(a, 0.3, mode === 'attract' ? 0.4 * Math.sin(a) : 0.08);
    });
    return c[3];
  };
  return group;
}
