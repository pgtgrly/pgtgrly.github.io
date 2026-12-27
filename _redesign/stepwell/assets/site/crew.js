/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog as lacquered wooden toys, out on the water in a brass bowl full of marigolds.
import * as T from './kit/three.min.js';
import { TAU, clamp, rng } from './kit/shape.js';
import { Many, mesh, painted } from './kit/geo.js';
import { duo } from './kit/mascot.js';

const LACQUER = {
  robot: {
    shell: '#d9451a',
    dark: '#8f2410',
    light: '#f2a02e',
    belly: '#ffd27a',
    steel: '#4a2a1c',
    sole: '#6d1a10',
  },
  fetch: {
    shell: '#ead9ac',
    light: '#fff1cc',
    body: '#0d6152',
    ear: '#c2283c',
    collar: '#f2a02e',
    tail: '#c2283c',
    paw: '#f2a02e',
  },
};

const bowlShape = () =>
  new T.LatheGeometry(
    [
      [0, -0.62],
      [0.9, -0.6],
      [1.55, -0.3],
      [1.92, 0.16],
      [2.0, 0.42],
      [2.2, 0.5],
      [2.2, 0.56],
      [1.96, 0.52],
      [1.84, 0.2],
      [1.5, -0.2],
      [0.8, -0.46],
      [0, -0.48],
    ].map(([x, y]) => new T.Vector2(x, y)),
    56,
  );

// one marigold: a ball of frills
export function marigold() {
  const g = new T.SphereGeometry(1, 10, 6),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)),
      k = 1 + 0.2 * Math.cos(a * 5 + p.getY(i) * 13) + 0.1 * Math.sin(p.getY(i) * 24);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.72 * k, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

export function afloat({ phone, level, drop }) {
  const r = rng(41),
    group = new T.Group(),
    size = phone ? 0.56 : 0.86,
    home = phone ? [1.05, -4.6] : [2.7, -4.0],
    two = duo({ mat: painted({ coat: 0.9 }), dog: [0.86, 0.02, 0.42, -0.35, 0.86], skins: LACQUER });
  two.bot.group.position.set(-0.62, 0, -0.1);
  two.bot.group.rotation.y = 0.22;
  two.group.position.y = -0.34;
  const brass = new T.MeshPhysicalMaterial({
    color: '#c98b2f',
    metalness: 1,
    roughness: 0.3,
    clearcoat: 0.4,
    side: T.DoubleSide,
  });
  // flowers: heaped in the bowl, a string of them round each neck, and a few that fell in
  const FLOWERS = phone ? 120 : 190,
    flowers = new Many(marigold(), new T.MeshStandardMaterial({ roughness: 0.85 }), FLOWERS, {
      colours: true,
    }),
    shade = ['#ff8a00', '#ffb300', '#f45d00', '#ffcf2e'].map((c) => new T.Color(c));
  const place = (i, x, y, z, s) => {
    flowers.put(x, y, z, r() * 0.8, r() * TAU, r() * 0.8, s, s, s, i);
    flowers.tint(i, shade[Math.floor(r() * shade.length)]);
  };
  const collar = 15;
  let n = 0;
  for (const [x, y, z, R] of [
    [-0.62, 0.5, -0.05, 0.4],
    [0.86, 0.5, 0.56, 0.27],
  ])
    for (let i = 0; i < collar; i++) {
      const a = (i / collar) * TAU;
      place(n++, x + Math.cos(a) * R, y - 0.1 * (1 + Math.sin(a)), z + Math.sin(a) * R, 0.085);
    }
  while (n < FLOWERS) {
    const a = r() * TAU,
      out = n > FLOWERS - 12,
      d = out ? 2.5 + r() * 1.7 : Math.sqrt(r()) * 1.72;
    place(
      n++,
      Math.cos(a) * d,
      out ? -0.02 : -0.3 + 0.2 * (d / 1.72) ** 2 + r() * 0.12,
      Math.sin(a) * d,
      0.12 + r() * 0.05,
    );
  }
  flowers.done();
  group.add(mesh(bowlShape(), brass), two.group, flowers.mesh);
  group.scale.setScalar(size);
  let rock = 0,
    since = 0;
  return {
    group,
    tick(dt, t, shake) {
      rock += (clamp(shake * 1.4) - rock) * Math.min(1, dt * 2.5);
      group.position.set(
        home[0] + Math.sin(t * 0.21) * 0.25,
        level.value + 0.2 * size + Math.sin(t * 1.3) * 0.05,
        home[1],
      );
      group.rotation.set(
        Math.sin(t * 1.1) * (0.025 + rock * 0.16),
        -0.3 + Math.sin(t * 0.17) * 0.25,
        Math.sin(t * 0.9 + 1) * (0.03 + rock * 0.2),
      );
      two.tick(dt, rock);
      if ((since += dt) > 1.6) {
        since = 0;
        drop(group.position.x, group.position.z);
      }
    },
  };
}
