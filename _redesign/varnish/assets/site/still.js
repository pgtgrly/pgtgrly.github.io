/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The table. Everything on it is a real shape in soft window light; the painter only ever sees it once.
import * as T from './kit/three.min.js';
import { mesh, painted, sheet } from './kit/geo.js';
import { noise, fbm, rng, smooth } from './kit/shape.js';
import { slab } from './roman.js';
import { dark } from './dark.js';
import { things } from './things.js';
import { grapes } from './grapes.js';
import { colours } from './paints.js';

// a camera that looks straight ahead through a window [x0, y0, x1, y1] in the plane z = 0, so the ledge stays square to the picture
import site from './words.js';
export const inscription = site.name.toUpperCase();
const [given, ...rest] = inscription.split(/\s+/);
export function through(win, eye, far = 60) {
  const c = new T.PerspectiveCamera();
  c.position.set(...eye);
  c.near = 2;
  c.far = far;
  c.win = win;
  c.userData.far = far;
  c.updateProjectionMatrix = function () {
    const [x0, y0, x1, y1] = this.win || [-1, -1, 1, 1],
      n = this.near / this.position.z,
      v = this.view,
      w = x1 - x0,
      h = y1 - y0,
      jx = v?.enabled ? (v.offsetX / v.fullWidth) * w : 0,
      jy = v?.enabled ? (-v.offsetY / v.fullHeight) * h : 0;
    this.projectionMatrix.makePerspective(
      (x0 + jx - this.position.x) * n,
      (x1 + jx - this.position.x) * n,
      (y1 + jy - this.position.y) * n,
      (y0 + jy - this.position.y) * n,
      this.near,
      this.far,
    );
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  };
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return c;
}

/* tall: the arrangement for a narrow screen. first: the idea underneath, in charcoal */
export function* still(w, { tall = false, first = false, words = null, win: strip = null } = {}) {
  const S = new T.Scene(),
    r = rng(12),
    hit = {},
    plain = painted({ side: T.DoubleSide, frag: 'diffuseColor.rgb*=1.;', key: 'pl' }),
    shiny = painted({ coat: 1, key: 'sh' }),
    put = (o, x, y, z, ry = 0, s = 1) => {
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.scale.setScalar(s);
      S.add(o);
      return o;
    };
  const win = strip || (tall ? [-4.9, -4.55, 4.9, 10.15] : [-8, -2.75, 8, 7.25]),
    eye = tall ? [0, 17, 27] : [0, 12.5, 25],
    cam = through(win, eye, 62),
    deep = tall ? 13 : 9.5;
  /* the ledge, with the name cut in it */
  const lines =
      words ||
      (tall
        ? [
            { s: given, size: 1.8, y: -1.32, gap: 0.085 },
            { s: rest.join(' '), size: 1.8, y: -3.42, gap: 0.12 },
          ]
        : [{ s: inscription, size: 1.66, y: -1.4, gap: 0.045 }]),
    front = slab({
      w: tall ? 11.2 : 17.4,
      h: 2.75 + (tall ? 1.8 : 0) + 0.5,
      lines,
      cell: w.phone ? 0.024 : 0.017,
    });
  front.g.setAttribute('color', new T.BufferAttribute(front.C, 3));
  front.g.setAttribute(
    'aM',
    new T.BufferAttribute(
      new Float32Array(front.C.length).map((_, i) => (i % 3 ? 0 : 0.88)),
      3,
    ),
  );
  S.add(mesh(front.g, plain));
  const top = sheet(120, 60, (u, v) => {
    const x = (u - 0.5) * (tall ? 18 : 24),
      z = -(1 - v) * deep;
    return [
      x,
      noise(x * 1.3, z * 1.3, 2) * 0.02 -
        0.05 * smooth(0.35, 0, -z) * Math.max(0, noise(x * 1.7 + 9, 0, 1) + 0.3),
      z,
    ];
  });
  S.add(
    mesh(
      colours(top, (x, y, z) => {
        const n = 1 + fbm(x * 1.4, z * 1.4, 7) * 0.5;
        return [0.5 * n, 0.43 * n, 0.33 * n, 0.8];
      }),
      plain,
    ),
  );
  yield;
  yield* dark({ tall, first, S, r, plain });

  yield;
  yield* things({ tall, first, strip, S, plain, shiny, put });
  yield* grapes({ tall, first, S, hit, plain, shiny, put });
  const sun = new T.DirectionalLight('#fff1da', 4);
  sun.castShadow = true;
  const side = w.soft ? 896 : w.phone ? 1280 : 2048;
  sun.shadow.mapSize.set(side, side);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -11, near: 1, far: 80 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.target.position.set(0, 1.5, -4);
  S.add(sun, sun.target);
  const lights = [];
  S.traverse((o) => {
    if (o.isPointLight || o.userData.glow) lights.push(o);
  });
  S.environment = w.room;
  return {
    scene: S,
    cam,
    sun,
    win,
    A: (win[2] - win[0]) / (win[3] - win[1]),
    H: win[3] - win[1],
    hit,
    er: S.userData.er,
    lit: (k) => {
      S.environmentIntensity = k ? 0.75 : 0;
      for (const o of lights) o.visible = k;
    },
  };
}
// what shines in the pewter: a tall window on the left, a dark room behind you
export function room(look) {
  const s = new T.Scene(),
    m = (c, k = 1) =>
      new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
    b = new T.Mesh(
      new T.BoxGeometry(20, 14, 20),
      new T.MeshBasicMaterial({ color: new T.Color(0.028, 0.021, 0.014), side: T.BackSide }),
    );
  s.add(b);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++) {
      const p = new T.Mesh(new T.PlaneGeometry(2.1, 2.3), m('#e9f1ff', 9));
      p.position.set(-9.6, -0.6 + j * 2.6, 1.2 + i * 2.4);
      p.rotation.y = Math.PI / 2;
      s.add(p);
    }
  const f = new T.Mesh(new T.PlaneGeometry(16, 10), m('#5a3a1c', 0.22));
  f.position.set(0, -6.8, 0);
  f.rotation.x = -Math.PI / 2;
  s.add(f);
  return look.pm.fromScene(s, 0.015, 0.1, 60).texture;
}
