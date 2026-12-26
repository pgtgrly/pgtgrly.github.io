/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the name: brass bodies with a pillow of white enamel let into each face.
import * as T from '../kit/three.min.js';
import { mesh } from '../kit/geo.js';

// The name in a bold slab letter, drawn here point by point: only the seven shapes it needs. Each is a brass body with a pillow of white enamel let into its face.
const SLAB = {
  P: {
    w: 0.9,
    o: [
      [0, 1],
      [0.5, 1],
      ['c', 0.74, 1, 0.88, 0.9, 0.88, 0.715],
      ['c', 0.88, 0.53, 0.74, 0.43, 0.5, 0.43],
      [0.385, 0.43],
      [0.385, 0.11],
      [0.51, 0.11],
      [0.51, 0],
      [0, 0],
      [0, 0.11],
      [0.12, 0.11],
      [0.12, 0.89],
      [0, 0.89],
    ],
    i: [
      [0.385, 0.89],
      [0.385, 0.54],
      [0.46, 0.54],
      ['c', 0.56, 0.54, 0.605, 0.6, 0.605, 0.715],
      ['c', 0.605, 0.83, 0.56, 0.89, 0.46, 0.89],
    ],
  },
  R: {
    w: 1,
    o: [
      [0, 1],
      [0.52, 1],
      ['c', 0.75, 1, 0.88, 0.91, 0.88, 0.74],
      ['c', 0.88, 0.61, 0.81, 0.53, 0.69, 0.495],
      ['c', 0.81, 0.465, 0.85, 0.39, 0.85, 0.27],
      [0.85, 0.17],
      ['c', 0.85, 0.13, 0.87, 0.11, 0.9, 0.11],
      [1, 0.11],
      [1, 0],
      [0.76, 0],
      ['c', 0.64, 0, 0.585, 0.06, 0.585, 0.17],
      [0.585, 0.28],
      ['c', 0.585, 0.38, 0.54, 0.43, 0.45, 0.43],
      [0.385, 0.43],
      [0.385, 0.11],
      [0.5, 0.11],
      [0.5, 0],
      [0, 0],
      [0, 0.11],
      [0.12, 0.11],
      [0.12, 0.89],
      [0, 0.89],
    ],
    i: [
      [0.385, 0.89],
      [0.385, 0.54],
      [0.47, 0.54],
      ['c', 0.57, 0.54, 0.61, 0.6, 0.61, 0.715],
      ['c', 0.61, 0.83, 0.57, 0.89, 0.47, 0.89],
    ],
  },
  A: {
    w: 1.08,
    o: [
      [0.41, 1],
      [0.67, 1],
      [0.98, 0.11],
      [1.08, 0.11],
      [1.08, 0],
      [0.56, 0],
      [0.56, 0.11],
      [0.655, 0.11],
      [0.61, 0.24],
      [0.302, 0.24],
      [0.255, 0.11],
      [0.36, 0.11],
      [0.36, 0],
      [0, 0],
      [0, 0.11],
      [0.095, 0.11],
    ],
    i: [
      [0.345, 0.36],
      [0.455, 0.665],
      [0.568, 0.36],
    ],
  },
  N: {
    w: 1.1,
    o: [
      [0, 1],
      [0.37, 1],
      [0.82, 0.36],
      [0.82, 0.89],
      [0.69, 0.89],
      [0.69, 1],
      [1.1, 1],
      [1.1, 0.89],
      [0.97, 0.89],
      [0.97, 0],
      [0.75, 0],
      [0.28, 0.67],
      [0.28, 0.11],
      [0.41, 0.11],
      [0.41, 0],
      [0, 0],
      [0, 0.11],
      [0.13, 0.11],
      [0.13, 0.89],
      [0, 0.89],
    ],
  },
  V: {
    w: 1.06,
    o: [
      [0, 1],
      [0.5, 1],
      [0.5, 0.89],
      [0.405, 0.89],
      [0.585, 0.36],
      [0.77, 0.89],
      [0.67, 0.89],
      [0.67, 1],
      [1.06, 1],
      [1.06, 0.89],
      [0.96, 0.89],
      [0.645, 0],
      [0.4, 0],
      [0.09, 0.89],
      [0, 0.89],
    ],
  },
  G: {
    w: 1.03,
    o: [
      [0.88, 1],
      [0.88, 0.63],
      [0.775, 0.63],
      ['c', 0.75, 0.8, 0.67, 0.905, 0.54, 0.905],
      ['c', 0.38, 0.905, 0.3, 0.76, 0.3, 0.5],
      ['c', 0.3, 0.24, 0.38, 0.095, 0.54, 0.095],
      ['c', 0.62, 0.095, 0.68, 0.115, 0.715, 0.16],
      [0.715, 0.36],
      [0.58, 0.36],
      [0.58, 0.47],
      [1.03, 0.47],
      [1.03, 0.36],
      [0.945, 0.36],
      [0.945, 0],
      [0.84, 0],
      [0.79, 0.07],
      ['c', 0.72, 0.01, 0.62, -0.02, 0.52, -0.02],
      ['c', 0.22, -0.02, 0.02, 0.19, 0.02, 0.5],
      ['c', 0.02, 0.81, 0.22, 1.02, 0.5, 1.02],
      ['c', 0.62, 1.02, 0.71, 0.985, 0.77, 0.925],
      [0.8, 1],
    ],
  },
};
const KERN = { AV: -0.13, RA: -0.02, AN: 0.015, PR: 0.03, RG: 0.02, GA: 0.0, NA: 0.015, AR: 0.015 };
export function slab(word, height, brass, enamel) {
  const out = [];
  let x = 0;
  const trace = (s, p) => {
    p.forEach((q, i) => (q[0] === 'c' ? s.bezierCurveTo(...q.slice(1)) : s[i ? 'lineTo' : 'moveTo'](...q)));
    s.closePath();
    return s;
  };
  [...word].forEach((c, i) => {
    const L = SLAB[c];
    if (i) x += 0.045 + (KERN[word[i - 1] + c] || 0);
    const s = trace(new T.Shape(), L.o);
    if (L.i) s.holes.push(trace(new T.Path(), L.i));
    const mk = (depth, size, thick, off, z) => {
      const g = new T.ExtrudeGeometry(s, {
        depth: depth / height,
        bevelEnabled: true,
        bevelSize: size,
        bevelThickness: thick,
        bevelOffset: off,
        bevelSegments: 5,
        curveSegments: 14,
      });
      g.translate(-L.w / 2, -0.5, 0);
      g.scale(height, height, height);
      g.translate(0, 0, z);
      return T.toCreasedNormals(g, 0.7);
    };
    const g = new T.Group();
    g.add(mesh(mk(0.2, 0.014, 0.012, 0, 0), brass), mesh(mk(0.03, 0.016, 0.018, -0.03, 0.19), enamel));
    out.push({ g, x: (x + L.w / 2) * height });
    x += L.w;
  });
  for (const l of out) l.x -= (x * height) / 2;
  out.width = x * height;
  return out;
}
