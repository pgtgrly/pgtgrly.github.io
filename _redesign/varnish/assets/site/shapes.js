/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things that need a shape of their own: a pear, Fetch in an old painter’s colours, pages, a letter block.
import * as T from './kit/three.min.js';
import { at, box, ball, join, mesh, pipe, paint, painted, sheet, blob, drawn } from './kit/geo.js';
import { mix, noise, smooth, smin, smax, egg, bone } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { colours, lin, lerp } from './paints.js';

export function pear(bite = true) {
  // the core shows where somebody has had half of it
  const skin = lin('#b9a52c'),
    blush = lin('#a8432a'),
    flesh = lin('#f3e6b8'),
    body = (x, y, z) =>
      smin(egg(x, y, z, 0, 0.62, 0, 0.62, 0.6, 0.6), egg(x, y, z, 0.05, 1.32, 0, 0.33, 0.48, 0.33), 0.42) +
      0.012 * noise(x * 5, y * 5, z * 5),
    cut = (x, y, z) =>
      Math.min(
        ...[
          [0.78, 0.95, 0.42, 0.4],
          [0.8, 0.52, 0.46, 0.42],
          [0.62, 1.36, 0.4, 0.34],
          [0.48, 0.78, 0.74, 0.34],
        ].map(([a, b, c, r]) => Math.hypot(x - a, y - b, z - c) - r),
      );
  const g = blob(
    (x, y, z) => (bite ? Math.max(body(x, y, z), -cut(x, y, z)) : body(x, y, z)),
    [-0.8, -0.1, -0.8],
    [0.8, 2, 0.8],
    0.045,
  );
  colours(g, (x, y, z) => {
    const d = body(x, y, z),
      in_ = smooth(-0.012, -0.05, d);
    const s = lerp(
        skin,
        blush,
        smooth(-0.1, 0.7, -x * 0.7 + z * 0.3 + noise(x * 3, y * 3, z * 3) * 0.5) * 0.85,
      ),
      sp = noise(x * 26, y * 26, z * 26) > 0.55 ? 0.72 : 1;
    return [
      ...lerp(
        s.map((v) => v * sp),
        lerp(flesh, lin('#c98f45'), smooth(0.12, -0.02, d + 0.05 + noise(x * 9, y * 9, z * 9) * 0.03) * 0.22),
        in_,
      ),
      mix(0.42, 0.55, in_),
    ];
  });
  const parts = [
    g,
    paint(
      pipe(
        [
          [0.05, 1.72, 0],
          [0.08, 1.95, 0.02],
          [0.17, 2.2, -0.02],
        ],
        0.035,
        6,
        8,
      ),
      '#3b2412',
      0.8,
    ),
  ];
  if (bite)
    for (const [a, b] of [
      [0.44, 0.72],
      [0.5, 0.6],
    ])
      parts.push(paint(at(ball(1, 8, 6), a * 0.72, b, 0.3, 0, 0, 0.3, [0.035, 0.07, 0.03]), '#2a140a', 0.3));
  return join(parts);
}
// Fetch, the studio's dog, in the colours an old painter had on the board: lead white, umber, vermilion
export const OLD = { shell: '#d8cdb0', body: '#5a3a24', collar: '#a83218', tip: '#c98a1c' };
export function skull() {
  // what was there first
  const f = (x, y, z) => {
    let d = egg(x, y, z, 0, 1.25, -0.12, 0.82, 0.8, 0.98);
    d = smin(d, egg(x, y, z, 0, 0.72, 0.52, 0.5, 0.42, 0.4), 0.3);
    d = smin(d, bone(x, y, z, -0.42, 0.16, 0.4, 0.42, 0.16, 0.4, 0.17, 0.17), 0.16);
    d = smin(d, egg(x, y, z, 0, 0.14, 0.66, 0.32, 0.16, 0.16), 0.1);
    for (const s of [-1, 1]) {
      d = smin(d, bone(x, y, z, s * 0.6, 0.86, 0.44, s * 0.66, 0.8, -0.1, 0.11, 0.08), 0.1);
      d = smax(d, -egg(x, y, z, s * 0.31, 0.98, 0.82, 0.215, 0.2, 0.34), 0.07);
    }
    d = smax(d, -egg(x, y, z, 0, 0.68, 0.92, 0.1, 0.17, 0.2), 0.05);
    return smax(d, -egg(x, y, z, 0, 0.32, 0.95, 0.4, 0.035, 0.22), 0.03) + 0.01 * noise(x * 4, y * 4, z * 4);
  };
  return colours(blob(f, [-1.1, -0.1, -1.25], [1.1, 2.2, 1.2], 0.055), (x, y, z) => [0.72, 0.6, 0.38, 0.6]);
}
export const pages = () => {
  const L = [];
  for (const s of [-1, 1])
    L.push(
      paint(
        sheet(18, 2, (u, v) => {
          const x = u * 2.5;
          return [
            s * x,
            0.12 + 0.42 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.62) * (1 - u * 0.55),
            (v - 0.5) * 3.4,
          ];
        }),
        '#d9c79b',
        0.9,
      ),
      paint(at(box(2.6, 0.12, 3.6, 0.04), s * 1.3, 0.06, 0), '#4a2413', 0.7),
    );
  return join(L);
};

export const block = (letter, gold) => {
  const g = new T.Group(),
    m = mesh(paint(at(box(1, 1, 1, 0.11, 3), 0, 0.5, 0), gold ? '#e2a21f' : '#f1e6cb', 0.5), WOOD());
  g.add(m);
  const t = drawn(256, 256, (x, W) => {
      x.clearRect(0, 0, W, W);
      x.strokeStyle = '#14265c';
      const w = write(letter, { gap: 0 });
      ink(x, w, W / 2, W / 2, W * 0.56, W * 0.56, W * 0.145);
    }),
    mat = new T.MeshStandardMaterial({
      map: t,
      transparent: true,
      roughness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  const f = new T.Mesh(new T.PlaneGeometry(0.84, 0.84), mat),
    s = f.clone(),
    u = f.clone();
  f.position.set(0, 0.5, 0.503);
  s.position.set(-0.503, 0.5, 0);
  s.rotation.y = -Math.PI / 2;
  u.position.set(0, 1.003, 0);
  u.rotation.x = -Math.PI / 2;
  g.add(f, s, u);
  return g;
};
let wood = null;
const WOOD = () =>
  (wood ||= painted({
    vary: 0,
    frag: 'float gn=sin(vO.y*26.+sin(vO.x*7.)*2.+sin(vO.z*5.)*2.);diffuseColor.rgb*=1.+.05*gn;',
    key: 'wd',
  }));
