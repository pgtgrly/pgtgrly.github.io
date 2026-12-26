/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, as a lorry painter would turn it out: a drum with roses round it, a head that is the front of a truck with a crown
// on top, ribbon wound round the arms, tassels for earrings, and a checked cloth round the neck. The lorry's helper, with a flag.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, mesh, paint, pipe, V } from '../kit/geo.js';
import { Puppet, ROBOT_POSES } from '../kit/mascot.js';
import { chromeM } from '../trucks/materials.js';
import { crownG } from '../trucks/shapes.js';
import { tassels } from '../trucks/tassels.js';
import { checks, crownPaint, drum, glow, shell, solid, turned, visor, wound } from './coats.js';

const { stand, cheer, walk } = ROBOT_POSES;
export const POSES = {
  ...ROBOT_POSES,
  // come past, come past
  flag: (t) => {
    const s = Math.sin(t * 3.4);
    return {
      ...stand(t),
      body: [0, 0, s * 0.05],
      armR: [-0.35, 0, 1.75 + s * 0.62],
      foreR: [0, 0, 0.25 + Math.sin(t * 3.4 - 0.7) * 0.5],
      armL: [0.1, 0, -0.55],
      foreL: [-1.0],
      head: [0, 0, -s * 0.06],
      lift: Math.abs(s) * 0.02,
    };
  },
  // here it comes
  cover: (t) => ({
    ...stand(t),
    body: [0.3, 0, 0],
    head: [0.35, 0, 0.12],
    armL: [-2.5, 0, 0.35],
    armR: [-2.5, 0, -0.35],
    foreL: [-0.9],
    foreR: [-0.9],
    lift: -0.12,
    eyes: 'shut',
  }),
  wobble: (t) => ({ ...cheer(t), ...walk(t * 0.8), armL: [0, 0, -1.5], armR: [0, 0, 1.5], eyes: 'open' }),
  lean: (t) => ({ ...POSES.flag(t), body: [0, 0, -0.3], head: [0, 0.1, 0.28] }),
};

const parts = (g, ...list) => {
  g.add(...list);
  return g;
};
const lit = (material, geometry) => mesh(geometry, material, { receive: true });

function head(p) {
  const j = p.add('head', 'body', [0, 0.68, 0]);
  const face = new T.Mesh(new T.PlaneGeometry(1.14, 0.9), visor());
  face.position.set(0, 0.47, 0.473);
  const crown = new T.Mesh(crownG(1.3, 0.44), [crownPaint(), chromeM]);
  crown.position.set(0, 0.88, 0.36);
  crown.castShadow = true;
  parts(j, solid(paint(at(box(1.2, 0.94, 0.94, 0.12, 4), 0, 0.47, 0), '#f2511a', 0.28)), face, crown);
  for (const s of [-1, 1]) {
    const cheek = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), shell('#ff5a1f', 5));
    cheek.position.set(s * 0.603, 0.47, 0);
    cheek.rotation.y = (s * Math.PI) / 2;
    parts(j, cheek, lit(chromeM, at(ball(0.1, 16, 10), s * 0.64, 0.42, 0)));
    j.add(tassels(1, () => [s * 0.68, 0.4, 0], 2.1, [s < 0 ? '#e0218a' : '#ffc414']));
  }
  const eye = glow('#c0f79e', 1.5);
  const bar = (w, h, x, y = 0, turn = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), eye);
    m.position.set(x, y, 0);
    m.rotation.z = turn;
    return m;
  };
  for (const [name, make] of [
    ['open', (s) => [bar(0.12, 0.3, s * 0.2)]],
    ['happy', (s) => [-1, 1].map((k) => bar(0.16, 0.055, s * 0.2 + k * 0.05, 0.02, k * -0.75))],
    ['shut', (s) => [bar(0.2, 0.045, s * 0.2, -0.03)]],
  ])
    parts(p.add(name, 'head', [0, 0.48, 0.482]), ...make(-1), ...make(1));
  // the antenna has a pom-pom, as every aerial on this road does
  const a = p.add('antenna', 'head', [-0.4, 0.92, -0.1]);
  parts(a, lit(chromeM, pipe([V(0, 0, 0), V(-0.02, 0.3, 0), V(-0.1, 0.62, 0)], 0.026, 8, 10)));
  parts(a, solid(paint(at(ball(0.12, 14, 10), -0.1, 0.68, 0), '#ffc414', 0.8)));
  a.add(tassels(3, (_, i) => [-0.1 + (i - 1) * 0.09, 0.62, 0], 1.3));
}

function flag() {
  const g = new T.PlaneGeometry(0.95, 0.66, 10, 4);
  g.translate(0.5, 0, 0);
  const rest = g.attributes.position.array.slice();
  const cloth = mesh(
    g,
    new T.MeshStandardMaterial({ color: '#e3141d', roughness: 0.75, side: T.DoubleSide }),
  );
  const hem = solid(paint(at(can(0.026, 0.026, 1.5, 8), 0, 0.1, 0), '#ffc917', 0.4));
  const q = new T.Group();
  cloth.position.y = 0.5;
  q.add(cloth, hem);
  return {
    q,
    tick(t) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = rest[i * 3];
        const wave = Math.sin(x * 6 - t * 13) * 0.1 * x;
        p.setXYZ(i, x * (1 - x * 0.06), rest[i * 3 + 1] - x * x * 0.1, wave);
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    },
  };
}

function limbs(p) {
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const arm = p.add(`arm${side}`, 'body', [s * 0.37, 0.5, 0]);
    parts(arm, solid(at(wound(0.3, 0.085), 0, -0.14, 0)), lit(chromeM, at(ball(0.115, 16, 10), 0, 0, 0)));
    const fore = p.add(`fore${side}`, `arm${side}`, [0, -0.29, 0]);
    parts(fore, lit(chromeM, at(ball(0.09, 14, 9), 0, 0, 0)), solid(at(wound(0.24, 0.078), 0, -0.13, 0)));
    parts(fore, solid(paint(at(ball(0.125, 18, 12), 0, -0.28, 0.01), '#ffc917', 0.25)));
    const leg = p.add(`leg${side}`, 'body', [s * 0.18, 0.04, 0]);
    parts(leg, solid(at(wound(0.26, 0.12, ['#0b7a43', '#ffc917'], 5), 0, -0.12, 0)));
    parts(leg, solid(paint(at(box(0.3, 0.2, 0.42, 0.08, 4), 0, -0.29, 0.06), '#c9141b', 0.22)));
    parts(leg, solid(paint(at(box(0.31, 0.06, 0.43, 0.02, 2), 0, -0.39, 0.06), '#ffc917', 0.4)));
  }
}

export function botch() {
  const p = new Puppet(POSES, { seed: 1 });
  const body = p.add('body', null, [0, 0.42, 0]);
  const barrel = turned([
    [0.001, 0],
    [0.27, 0.0],
    [0.33, 0.05],
    [0.345, 0.3],
    [0.33, 0.55],
    [0.26, 0.62],
    [0.13, 0.64],
  ]);
  parts(body, mesh(barrel, drum()), lit(chromeM, at(can(0.14, 0.16, 0.14, 20), 0, 0.66, 0)));
  // the cloth: once round the neck, and two ends in the wind
  const cotton = checks();
  const ring = mesh(at(new T.TorusGeometry(0.2, 0.075, 10, 24), 0, 0.64, 0.02, Math.PI / 2 + 0.12), cotton);
  const ends = [-1, 1].map((s) => {
    const m = mesh(new T.PlaneGeometry(0.17, 0.4, 2, 5).translate(0, -0.2, 0), cotton);
    m.position.set(s * 0.09, 0.6, 0.25);
    return m;
  });
  parts(body, ring, ...ends);
  head(p);
  limbs(p);
  const red = flag();
  red.q.position.set(0, -0.28, 0.05);
  red.q.rotation.z = 0.25;
  p.joints.foreR.add(red.q);
  const tick = p.tick.bind(p);
  p.tick = (dt, live) => {
    red.tick(p.t);
    ends.forEach((m, i) => {
      m.rotation.x = -0.18 + Math.sin(p.t * 6 + i * 2) * 0.12;
      m.rotation.z = Math.sin(p.t * 4.3 + i) * 0.1;
    });
    return tick(dt, live);
  };
  return p.pose('flag', { snap: true });
}
