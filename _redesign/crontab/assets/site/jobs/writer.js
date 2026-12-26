/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writer. The pen really does write what appears.
import { rooms } from '../clock/rooms.js';
import { prop, pt, S0 } from './props.js';
import { join, at, box, drawn, mesh, can, ball } from '../kit/geo.js';
import { lathe as turn } from '../parts/shapes.js';
import { doll } from '../parts/dolls.js';
import * as T from '../kit/three.min.js';
import { W0 } from '../clock/stuffs.js';
import { TAU, mix } from '../kit/shape.js';

function writer() {
  const R = rooms[3];
  prop(
    R,
    join([
      pt(at(box(1.7, 0.07, 0.62, 0.02), 0.02, 0.56, -0.55), '#6b3f1f', 0.4),
      ...[-1, 1].map((s) => pt(at(box(0.09, 0.55, 0.5, 0.02), s * 0.74 + 0.02, 0.28, -0.56), '#4e2c12')),
      pt(
        at(
          turn(
            [
              [0, 0],
              [0.08, 0],
              [0.09, 0.05],
              [0.05, 0.09],
              [0.05, 0.12],
              [0, 0.12],
            ],
            20,
          ),
          0.66,
          0.6,
          -0.42,
        ),
        '#14233a',
        0.15,
      ),
      pt(at(box(0.3, 0.05, 0.22, 0.01), -0.58, 0.62, -0.5, 0, 0.3), '#a3231a'),
      pt(at(box(0.28, 0.045, 0.2, 0.01), -0.57, 0.665, -0.5, 0, 0.1), '#14233a'),
    ]),
  );
  const line = 'HELLO';
  const page = drawn(320, 200, (x) => {
      x.fillStyle = '#fffaf0';
      x.fillRect(0, 0, 320, 200);
    }),
    pm = mesh(
      new T.PlaneGeometry(0.72, 0.45),
      new T.MeshStandardMaterial({ map: page, roughness: 0.8, side: T.DoubleSide }),
    );
  pm.position.set(0.05, 0.74, -0.3);
  pm.rotation.x = -0.85;
  R.g.add(pm);
  prop(R, pt(at(box(0.8, 0.025, 0.52, 0.01), 0.05, 0.725, -0.315, Math.PI / 2 - 0.85), '#8a5427'));
  const d = doll(W0, { coat: '#a3231a', trim: '#f4ead2', hair: '#3a2416', armLen: 0.46 });
  d.g.position.set(0.02, 0.08, -1.02);
  R.g.add(d.g);
  const quill = mesh(
    join([
      pt(at(can(0.008, 0.004, 0.34, 8), 0, 0.16, 0), '#f4ead2'),
      pt(at(ball(0.05, 14, 10), 0.012, 0.3, 0, 0, 0, -0.1, [0.75, 2.6, 0.12]), '#fdfaf0', 0.8),
    ]),
    W0,
  );
  R.g.add(quill);
  const pts = penPath(line);
  let drawnTo = 0;
  R.act = (t) => {
    const c = (t * 0.16) % 1,
      k = Math.min(1, c / 0.72),
      n = Math.floor(k * (pts.length - 1));
    if (n < drawnTo) {
      drawnTo = 0;
      page.repaint((x) => {
        x.fillStyle = '#fffaf0';
        x.fillRect(0, 0, 320, 200);
      });
    }
    if (n > drawnTo) {
      page.repaint((x) => {
        x.strokeStyle = '#14233a';
        x.lineWidth = 9;
        x.lineCap = x.lineJoin = 'round';
        x.beginPath();
        for (let i = drawnTo; i <= n; i++) {
          const [a, b, up] = pts[i];
          x[up || i === drawnTo ? 'moveTo' : 'lineTo'](160 + a * 250, 100 - b * 250);
        }
        x.stroke();
      });
      drawnTo = n;
    }
    const p = pts[n],
      lift = c > 0.72 ? 1 : p[2] ? 0.4 : 0,
      X = 0.05 + p[0] * 0.56,
      y = p[1] * 0.56,
      up = lift * 0.12;
    quill.position.set(X, 0.745 + y * Math.sin(0.85) * 1 + up, -0.285 - y * Math.cos(0.85) * -1 * -1 + 0);
    quill.rotation.set(-0.3, 0, -0.5 + Math.sin(t * 20) * (c < 0.72 ? 0.03 : 0));
    d.R.rotation.x = -1.12;
    d.R.rotation.z = -0.35 + p[0] * 0.5;
    d.L.rotation.x = -1.05;
    d.L.rotation.z = 0.12;
    d.head.rotation.x = 0.38 - (c > 0.74 ? 0.4 * S0(c, 0.74, 0.8) : 0);
    d.head.rotation.y = p[0] * 0.35;
  };
}
writer();
function penPath(s) {
  const G = {
      H: [
        [
          [0, 1],
          [0, 0],
        ],
        [
          [0, 0.5],
          [0.5, 0.5],
        ],
        [
          [0.5, 1],
          [0.5, 0],
        ],
      ],
      E: [
        [
          [0.5, 1],
          [0, 1],
          [0, 0],
          [0.5, 0],
        ],
        [
          [0, 0.52],
          [0.42, 0.52],
        ],
      ],
      L: [
        [
          [0, 1],
          [0, 0],
          [0.46, 0],
        ],
      ],
      O: [
        Array.from({ length: 17 }, (_, i) => [
          0.28 + 0.28 * Math.sin((i * TAU) / 16),
          0.5 + 0.5 * Math.cos((i * TAU) / 16),
        ]),
      ],
    },
    out = [];
  let x = -1.72;
  for (const c of s) {
    for (const st of G[c])
      st.forEach(([a, b], i) => {
        if (!i) return out.push([(x + a) * 0.27, (b - 0.5) * 0.27, 1]);
        const [p, q] = st[i - 1];
        for (let k = 1; k <= 7; k++)
          out.push([(x + mix(p, a, k / 7)) * 0.27, (mix(q, b, k / 7) - 0.5) * 0.27, 0]);
      });
    x += 0.74;
  }
  return out;
}
