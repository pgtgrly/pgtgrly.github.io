/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sawn silhouette on a painted flypiece. Every flag in the chorus
// is cut from the leftover cloth. All can swing without recutting.
import { at, box, can } from './kit/geo.js';
import { loops } from './marks.js';
import { piece } from './wood.js';
import { side, plate } from './glyph.js';

const paint = (g, c) => piece(g, { k: 'paint', c, rough: 0.52 });
const SWATCHES = {
  attract: ['#153460', '#ff5b43', '#ffce65'],
  orbit: ['#37184e', '#ffce65', '#ef6aa7'],
  pour: ['#173b50', '#39e7c4', '#ffe892'],
};

function sawn(app, r, color) {
  // Keep the outermost corners inside the brass studs, including
  // the low, wide base of a triangular mark.
  const outline = loops(app, 1.6);
  let reach = 0.45;
  for (const path of outline) for (const [x, y] of path) reach = Math.max(reach, Math.hypot(x, y));
  const w = (0.81 * r) / reach;
  const paths = outline.map((path) => path.map(([x, y]) => [w * x, w * y]));
  const contains = ([[x, y]], loop) => {
    let odd = false;
    for (let i = 0; i < loop.length; i++) {
      const [a, b] = loop[i],
        [c, d] = loop[(i + 1) % loop.length];
      if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) odd = !odd;
    }
    return odd;
  };
  const insets = paths.map((o) => paths.filter((p) => p !== o && contains(o, p)));
  return paths.flatMap((path, i) => {
    if (insets[i].length % 2) return [];
    const slots = paths.filter(
      (p, j) => insets[j].includes(path) && insets[j].length === insets[i].length + 1,
    );
    return [
      paint(plate(path, slots, 0.014), color),
      paint(side(path, -0.085, 0.014), '#932815'),
      ...slots.map((p) => piece(side(p, -0.085, 0.014), { c: '#af8351' })),
    ];
  });
}

export function scenery(stage, app) {
  const [bg, top, silk] = SWATCHES[app.motion] ?? ['#0f3158', '#ffdf62', '#ef6541'];
  const r = stage.rr;
  const disc = (s, z, c) => paint(at(can(r * s, r * s, 0.075, 64), 0, 0, z, Math.PI / 2), c);
  const studs = Array.from({ length: 22 }, (_, i) => {
    const a = (Math.PI * i) / 11;
    return paint(
      at(
        can(0.02 * r, 0.037 * r, 0.08, 6),
        0.932 * r * Math.cos(a),
        0.932 * r * Math.sin(a),
        -0.06,
        Math.PI / 2,
      ),
      silk,
    );
  });
  const panel = stage.add(
    [disc(1, -0.136, '#d59342'), disc(0.89, -0.087, bg), ...studs, ...sawn(app, r, top)],
    undefined,
    stage.mark,
  );
  const cut = (c) => [
    piece(at(box(0.74, 0.055, 0.065), 0, -0.39, 0), { c: '#815138' }),
    paint(
      plate(
        [
          [-0.33, -0.36],
          [0.33, -0.36],
          [0.33, 0.35],
          [0, 0.17],
          [-0.33, 0.35],
        ],
        [],
        0.012,
      ),
      c,
    ),
    paint(
      plate(
        [
          [-0.33, -0.33],
          [0.33, -0.33],
          [0.33, -0.25],
          [-0.33, -0.25],
        ],
        [],
        0.014,
      ),
      '#fff1da',
    ),
    paint(
      plate(
        [
          [0, -0.17],
          [0.15, -0.015],
          [0, 0.13],
          [-0.15, -0.015],
        ],
        [],
        0.014,
      ),
      bg,
    ),
  ];
  // Two cuts of cloth, one of each colour. The actors hold separate
  // copies of the same mesh, so the whole chorus can wave at once.
  const cutouts = [];
  const flags = stage.tiles.map((m, i) => {
    const dye = i % 2;
    const flag = stage.add(cutouts[dye] ?? cut(dye ? silk : top), undefined, m.g);
    cutouts[dye] = flag.geometry;
    return flag;
  });
  return { panel, flags };
}
