/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pulpit, the slide, the person talking and the people listening.
import * as T from './kit/three.min.js';
import { V, at, box, turn, join, mesh, paint, sheet, drawn, can } from './kit/geo.js';
import { Limbs, person, beast, sized } from './kit/life.js';

export function talk({ w, S, r, plain, X }) {
  // the pulpit, the slide, and the person talking
  const px = X - 1.45,
    pz = -5.2,
    K = 1.34;
  {
    const oak = '#6b3a1a',
      L = [
        paint(
          at(
            turn(
              [
                [0.16, 0],
                [0.5, 0],
                [0.42, 0.12],
                [0.16, 0.3],
                [0.14, 1.3],
                [0.3, 1.6],
                [0.62, 1.95],
                [0.7, 2.0],
                [0.66, 2.1],
                [0.66, 2.9],
                [0.76, 2.96],
                [0.74, 3.04],
                [0.6, 3.04],
                [0.6, 2.2],
                [0, 2.2],
              ],
              8,
            ),
            px,
            0.1,
            pz,
            0,
            Math.PI / 8,
            0,
            K,
          ),
          oak,
          0.5,
        ),
        paint(
          at(
            turn(
              [
                [0, 0],
                [0.95, 0],
                [1.05, 0.06],
                [1.0, 0.16],
                [0.5, 0.34],
                [0.2, 0.8],
                [0.05, 1.2],
                [0, 1.2],
              ],
              8,
            ),
            px,
            6.3,
            pz,
            0,
            Math.PI / 8,
            0,
            K,
          ),
          oak,
          0.5,
        ),
        paint(at(box(0.2, 4.2, 0.4, 0.02), px + 1.0, 5.0, pz), oak, 0.5),
      ];
    for (let i = 0; i < 9; i++)
      L.push(paint(at(box(1.0, 0.08, 0.34), px + 1.3, 0.2 + i * 0.31, pz - 0.8 - i * 0.28), oak, 0.6));
    S.add(mesh(join(L), plain));
    const t = drawn(512, 384, (x, W, H2) => {
      x.fillStyle = '#fbf5e4';
      x.fillRect(0, 0, W, H2);
      x.lineWidth = 12;
      x.strokeStyle = '#14265c';
      const B = [
          [60, 60],
          [60, 230],
          [330, 145],
        ],
        c = ['#ff5a1f', '#2f74d8', '#1f9f86'];
      for (const [a, b] of [
        [0, 2],
        [1, 2],
      ]) {
        x.beginPath();
        x.moveTo(B[a][0] + 120, B[a][1] + 45);
        x.lineTo(B[b][0], B[b][1] + 45);
        x.stroke();
      }
      B.forEach(([a, b], i) => {
        x.fillStyle = c[i];
        x.fillRect(a, b, 120, 90);
      });
    });
    const s = mesh(
      sheet(20, 14, (u, v) => [
        (u - 0.5) * 4.0 + 0.02 * Math.sin(v * 9),
        (v - 0.5) * 3.0,
        0.12 * Math.sin(u * 7) * (1 - v),
      ]),
      new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, color: new T.Color(1.2, 1.2, 1.2) }),
    );
    s.position.set(-1.25, 5.7, pz - 2.4);
    s.rotation.y = 0.1;
    S.add(
      s,
      mesh(
        paint(at(can(0.05, 0.05, 4.4, 8), -1.25, 7.25, pz - 2.4, 0, 0, Math.PI / 2), '#3a2413', 0.6),
        plain,
      ),
    );
  }
  const F = new Limbs(w, 1100, { rough: 0.8 });
  S.add(F.mesh);
  F.begin();
  const skin = ['#d9a27c', '#a8693f', '#6d3f25', '#e6b893'].map((c) => new T.Color(c)),
    coat = ['#1b1a20', '#23202a', '#5a1f22', '#1f3a4c', '#463420', '#2b2b2b', '#6e2b1c', '#26402f'].map(
      (c) => new T.Color(c),
    );
  person(F, V(px, 2.98, pz - 0.02), -0.75, 0.65, {
    size: K,
    skin: skin[1],
    top: new T.Color('#c4391f'),
    legs: coat[0],
    dress: 'coat',
    arms: [V(px - 1.05, 5.55, pz + 0.45), V(px - 0.55, 4.45, pz + 0.62)],
    tilt: -0.2,
  });
  const crowd = [];
  const lapt = [];
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 6; i++) {
      if (r() < 0.1) continue;
      const x = -2.75 + i * 1.02 + (r() - 0.5) * 0.22 + (j % 2) * 0.2,
        z = -1.7 - j * 1.35 + (r() - 0.5) * 0.2;
      if (x > px - 1.1 && z < pz + 1.6) continue;
      crowd.push([x, z]);
    }
  for (const [i, [x, z]] of crowd.entries()) {
    const dx = px - x,
      dz = pz - z - 1.5,
      sit = i % 5 ? 0.95 : 0,
      y = sit ? -0.0 : 0;
    person(F, V(x, y, z), dx * 0.8 - 0.4, dz, {
      size: K * (0.96 + r() * 0.1),
      skin: skin[(r() * 4) | 0],
      top: coat[(r() * 8) | 0],
      legs: coat[(r() * 8) | 0],
      dress: 'coat',
      sit,
      hair: new T.Color(['#0c0807', '#3a1f10', '#7a4a1c', '#8a8378'][(r() * 4) | 0]),
      hat: i % 6 === 0 ? coat[0] : null,
      look: (r() - 0.5) * 0.8,
    });
    if (sit && i % 2) lapt.push([x + dx * 0.06 - 0.1, z - 0.56]);
  }
  sized(F, 1);
  beast(F, 'dog', V(-0.6, 0, 0.9), 0.9, -0.25, {
    size: 1.15,
    ph: 0.1,
    go: 0,
    coat: new T.Color('#c9a071'),
    dark: new T.Color('#6a4326'),
    look: 0.5,
    wag: 0.6,
  });
  F.end();
  {
    const L = [];
    for (let j = 0; j < 5; j++)
      L.push(
        paint(at(box(5.4, 0.08, 0.42, 0.02), -0.75 + (j % 2) * 0.2, 0.58, -1.7 - j * 1.35), '#5e3718', 0.6),
        ...[-2.4, 0, 2.4].map((x) =>
          paint(at(box(0.08, 0.58, 0.36), -0.75 + x, 0.29, -1.7 - j * 1.35), '#4a2a12', 0.7),
        ),
      );
    S.add(mesh(join(L), plain));
    const G = lapt.map(([x, z]) => at(new T.PlaneGeometry(0.46, 0.32), x, 1.16, z, -0.3));
    if (G.length) {
      S.add(
        mesh(join(G), new T.MeshBasicMaterial({ color: new T.Color(1.2, 2.1, 2.5), side: T.DoubleSide }), {
          cast: false,
        }),
      );
    }
  }
}
