/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A paper patang bows between two bamboo spars. It comes into sight over
// the summer steps. In the rain the same colours turn up in the flowers.
import * as T from './kit/three.min.js';
import { V, mesh, drawn, pipe, join } from './kit/geo.js';
import { apps } from './apps.js';
import { draw } from './marks.js';

export const dye = (app) =>
  ({
    attract: ['#b82419', '#2734a3', '#ffe39a'],
    orbit: ['#241259', '#8920a5', '#ffbc37'],
    pour: ['#047095', '#058565', '#ffcd55'],
  })[app?.motion] ?? ['#c6480e', '#922443', '#ffca27'];

function print(x, side, app) {
  const [a, b, gold] = dye(app);
  x.save();
  x.translate(side / 2, side / 2);
  x.scale(side / 384, side / 384);
  x.fillStyle = a;
  x.fillRect(-192, -192, 384, 384);
  x.fillStyle = b;
  x.beginPath();
  x.moveTo(-192, -192);
  x.lineTo(192, 192);
  x.lineTo(-192, 192);
  x.fill();
  x.fillStyle = gold;
  for (let k = 0; k < 4; k++) {
    x.rotate(Math.PI / 2);
    x.fillRect(-192, -184, 384, 7);
    x.fillRect(-192, -153, 384, 3);
    for (let i = 0; i <= 16; i++) {
      x.beginPath();
      x.arc(-165 + 20.625 * i, -165, i % 2 ? 2.5 : 5.5, 0, Math.PI * 2);
      x.fill();
    }
    x.beginPath();
    x.arc(150, -150, 48, Math.PI / 2, Math.PI);
    x.lineTo(150, -150);
    x.fill();
  }
  x.strokeStyle = gold;
  x.lineWidth = 3;
  x.beginPath();
  x.arc(0, 0, 126, 0, Math.PI * 2);
  x.stroke();
  x.fillStyle = '#fff1c3';
  x.beginPath();
  x.arc(0, 0, 119, 0, Math.PI * 2);
  x.fill();
  // Counter-rotate the ink to keep it level in the diamond.
  x.rotate(Math.PI / 4);
  x.fillStyle = '#2d1b38';
  draw(x, app, 0, 0, 226);
  x.restore();
}

export function kite(w) {
  if (!apps.app || w.band) return;
  let app = apps.app,
    kick = 0;
  const skin = drawn(384, 384, (x, n) => print(x, n, app));
  const paper = new T.PlaneGeometry(1, 1, 16, 16),
    pts = paper.attributes.position;
  for (let i = 0; i < pts.count; i++) {
    const x = pts.getX(i) - pts.getY(i),
      y = pts.getX(i) + pts.getY(i);
    const edge = 1 - Math.abs(x) - Math.abs(y);
    pts.setXYZ(i, x, y, 0.105 * edge + 0.06 * Math.cos(3.14 * x));
  }
  paper.computeVertexNormals();
  const cloth = new T.MeshStandardMaterial({
    map: skin,
    side: T.DoubleSide,
    roughness: 0.82,
    emissiveMap: skin,
    emissive: '#9b6140',
    emissiveIntensity: 0.36,
  });
  const clothFace = mesh(paper, cloth, { receive: false }),
    body = new T.Group();
  const bamboo = new T.MeshStandardMaterial({ color: '#985021', roughness: 0.48 });
  const rod = (v) =>
    pipe(
      v.map((p) => V(...p)),
      0.011,
      5,
      12,
    );
  const sticks = join([
    rod([
      [0, 1, 0.05],
      [0, 0, 0.14],
      [0, -1, 0.05],
    ]),
    rod([
      [-1, 0, -0.064],
      [0, 0.27, 0.095],
      [1, 0, -0.064],
    ]),
  ]);
  const twine = pipe(
    [V(0, -0.96, 0.02), V(-0.5, -1.8, 0.7), V(-2.2, -3.2, 1.7), V(-2.8, -6.5, 3.1)],
    0.004,
    4,
    20,
  );
  // Bind the sticks behind the paper without piercing the central medallion.
  sticks.translate(0, 0, -0.135);
  body.add(clothFace, mesh(sticks, bamboo), mesh(twine, bamboo, { cast: false }));
  const bow = new T.BufferGeometry();
  bow.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.18, -0.09, 0, -0.18, 0.09, 0.02, 0, 0, 0.03, 0, 0, 0.03, 0.18, 0.09, 0.01, 0.18, -0.09, 0],
      3,
    ),
  );
  bow.computeVertexNormals();
  const bows = [
    new T.MeshStandardMaterial({ color: '#ffae19', side: T.DoubleSide }),
    new T.MeshStandardMaterial({ color: '#b9200d', side: T.DoubleSide }),
  ];
  const tail = Array.from({ length: 6 }, (_, i) => mesh(bow, bows[i % 2]));
  let anchor = body;
  for (const ribbon of tail) {
    anchor.add(ribbon);
    anchor = ribbon;
  }
  w.kite = body;
  w.part({
    group: body,
    from: 1.36,
    to: 2.67,
    update(dt, u, t) {
      const tall = w.W < w.H * 0.9;
      const scale = tall ? Math.min(1.31, (w.W / w.H) * 2.7) : 1.85;
      body.scale.setScalar(scale);
      body.position.set(
        -13.1 + Math.cos(t * 0.92) * 0.25,
        (tall ? -5.88 : -7.18) + 0.13 * Math.sin(0.77 * t),
        -6.34 + 0.27 * Math.cos(t * 0.53),
      );
      body.rotation.set(
        0.12 * Math.sin(t * 2.2),
        1.39 + 0.21 * Math.sin(1.3 * t) + kick * 0.31,
        0.28 * Math.cos(0.68 * t) - 0.12 - kick * 0.37,
        'YXZ',
      );
      kick = Math.max(0, kick - dt * 1.6);
      for (let i = 0; i < tail.length; i++) {
        const b = tail[i];
        b.position.set(0, i ? -0.16 : -1, 0.012);
        b.rotation.set(
          Math.cos(t * 4 - i) * 0.15,
          Math.sin(t * 3 - i) * 0.18,
          0.09 * Math.sin(t * 3 - i * 0.5) + (i ? 0 : -0.27),
        );
      }
    },
    tap() {
      kick = 1;
    },
  });
  apps.onFrame(() => {
    app = apps.app;
    skin.repaint();
    kick = w.still ? 0 : 1;
    if (w.still && Math.abs(w.u - 2) < 0.65) w.run(0);
  });
}
