/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A keyboard to run along. Its keys go down underfoot.
import * as T from './kit/three.min.js';
import words from './words.js';
import { clamp } from './kit/shape.js';
import { at, box, Many, mesh } from './kit/geo.js';
import { width } from './pen.js';

const { max, min, floor } = Math;

export function keyboard({ D, scene, art, ledge, P, topOf, cx, z, ky, kp, kz }) {
  const nx = Math.ceil(P(30, 16) / kp),
    kx0 = cx - (nx * kp) / 2,
    rows = P(2, 4),
    keyG = (() => {
      const g = box(1.66, 1.66, 0.75, 0.16, 3),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++)
        if (p.getZ(i) > 0) p.setXY(i, p.getX(i) * 0.9, p.getY(i) * 0.9 + 0.03);
      g.computeVertexNormals();
      return g;
    })(),
    keyM = D.drawn({
      tile: D.plain,
      scale: 0.3,
      colour: [1, 1, 1],
      raw: 1,
      key: 'key',
      cell: 0.09,
      rough: 1.05,
    }),
    keys = new Many(keyG, keyM, nx * rows, { colours: true });
  const deck = mesh(
    at(box(P(32, 17), rows * kp + 0.7, 0.5, 0.12), cx, ky - (rows * kp) / 2 - 0.0, 0.22),
    new T.MeshPhysicalMaterial({ color: '#d9d4c8', roughness: 0.5 }),
  );
  scene.add(deck, keys.mesh);
  const kd = new Float32Array(nx * rows),
    kv = new Float32Array(nx * rows),
    caps = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, ''),
    job = caps(words.project || 'project'),
    half = (words.project || '')
      .split(/(?=[A-Z])/)
      .map(caps)
      .filter(Boolean),
    names = P(
      [
        ['esc', '`', ...[...job, ...'-=[]\\'].slice(0, max(12, min(13, job.length))), 'del', '↵'],
        ['tab', ...'WHILETRUEDOEND'],
      ],
      [
        ['', ...(half[1] ? half[0] : job).slice(0, 7)],
        ['', ...(half[1] || 'RUBYIRB').slice(0, 7)],
        ['', ...'PYTHONS'],
        ['', ...'ZXCVBNM'],
      ],
    );
  const leg = art(z, 9, kz + 0.004);
  leg.boil = 0;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i,
        X = kx0 + (i + 0.5) * kp,
        Y = ky - (j + 0.5) * kp,
        n = names[j]?.[i];
      keys.put(X, Y, kz - 0.375);
      keys.tint(
        k,
        j === 0 && i === P(1, 0) + 1
          ? '#ff5a1f'
          : j === 1 && i === 5
            ? '#e9a91c'
            : (i + j * 2) % 9 === 0
              ? '#c9d3dc'
              : '#f1ece0',
      );
      if (n && n !== '↵') {
        const q = n.length > 1 ? 0.24 : 0.42;
        leg.text(n, X - width(n, q) / 2, Y - q * 0.3, q, { w: q * 0.16 });
      }
    }
  keys.done();
  const kl = ledge(z, topOf(kx0, kx0 + nx * kp, ky), {
    ground: 1,
    z: kz,
    dip: (x) => {
      const i = clamp(floor((x - kx0) / kp), 0, nx - 1);
      return -kd[i] * 0.5;
    },
    press: (x) => {
      const i = clamp(floor((x - kx0) / kp), 0, nx - 1);
      kv[i] += 60 * D.dt;
    },
    land: (x) => {
      kv[clamp(floor((x - kx0) / kp), 0, nx - 1)] += 5;
    },
  });
  return { nx, kx0, keys, kd, kv, names, kl };
}
