/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Blocks of paper, loose sheets, wire bindings, an eraser.
import * as T from './kit/three.min.js';
import { at, box, join, paint, pipe, sheet, Many, mesh } from './kit/geo.js';

const { PI } = Math;

export function stationery({ scene, D, plain, M, dull }) {
  // a stack of paper with a drawn-on top. The top is at z
  const edge = new T.MeshStandardMaterial({ color: '#e9e5da', roughness: 0.95 });
  edge.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=.78+.22*step(.35,fract(vQ.z*26.));',
      );
  };
  D.block = (x0, y0, x1, y1, z, mat, th = z - 0.02) => {
    const g = new T.Group(),
      w = x1 - x0,
      h = y1 - y0,
      top = mesh(new T.PlaneGeometry(w, h), mat, { cast: false }),
      b = mesh(new T.BoxGeometry(w, h, th), edge);
    top.position.z = z + 0.004;
    b.position.z = z - th / 2;
    g.add(top, b);
    g.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    scene.add(g);
    return g;
  };
  // a loose sheet: lies flat where it is written on and lifts at one corner
  D.sheet = (cx, cy, w, h, z, mat, { turn: a = 0, lift = 0.5, corner = [1, -1], r = 0 } = {}) => {
    const g = sheet(26, 20, (u, v) => {
        const x = (u - 0.5) * w,
          y = (v - 0.5) * h,
          d = Math.max(0, (x * corner[0]) / w + (y * corner[1]) / h - 0.62) / 0.38;
        return [x, y, d * d * lift * 1.6];
      }),
      m = mesh(g, mat);
    m.position.set(cx, cy, z);
    m.rotation.z = a;
    scene.add(m);
    return m;
  };
  // wire along the left edge of a notebook
  D.binding = (x, y0, y1, z) => {
    const n = Math.floor((y1 - y0) / 0.84),
      ring = join([
        paint(
          pipe(
            Array.from({ length: 13 }, (_, i) => {
              const a = -0.35 + (i / 12) * (PI + 0.75);
              return [Math.cos(a) * 0.62 - 0.1, 0, Math.sin(a) * 0.62 - 0.1];
            }),
            0.052,
            8,
            30,
          ),
          '#dfe3e8',
          0.18,
          1,
        ),
      ]),
      m = new Many(ring, M, n * 2),
      holes = new Many(paint(new T.PlaneGeometry(0.3, 0.36), '#14100c', 1), dull, n, { shadow: false });
    for (let i = 0; i < n; i++) {
      const y = y0 + 0.6 + i * 0.84;
      m.put(x, y - 0.09, z + 0.02, 0, 0, 0.05);
      m.put(x, y + 0.09, z + 0.02, 0, 0, 0.05);
      holes.put(x + 0.46, y, z + 0.008);
    }
    scene.add(m.done().mesh, holes.done().mesh);
  };
  D.eraser = () => {
    const g = new T.Group(),
      V0 = mesh(
        at(box(4.4, 2.1, 1.15, 0.2, 3), 0, 0, 0.575),
        D.drawn({
          tile: plain,
          scale: 0.3,
          colour: [0.94, 0.92, 0.9],
          rough: 1.4,
          raw: 1,
          key: 'rubber',
          extra: 'c*=1.-.25*smoothstep(.55,.95,vn(W.xy*2.+7.))*step(.3,G.z);',
        }),
      ),
      s = mesh(
        join([
          paint(at(box(2.5, 2.16, 1.21, 0.06), 1.0, 0, 0.6), '#1f56b0', 0.42),
          paint(at(box(0.42, 2.17, 1.215, 0.06), 0.0, 0, 0.6), '#f3f3ee', 0.42),
          paint(at(box(0.2, 2.175, 1.22, 0.06), -0.23, 0, 0.6), '#d6322c', 0.42),
        ]),
        M,
      );
    g.add(V0, s);
    scene.add(g);
    return g;
  };
}
