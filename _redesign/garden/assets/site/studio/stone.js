/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark, made by a gardener: a round black stone bound with rope, cracked, with a spark of small stones at the end of its fuse.
import * as T from '../kit/three.min.js';
import { TAU, fbm, noise } from '../kit/shape.js';
import { at, ball, can, drawn, join, mesh, paint, painted, pipe } from '../kit/geo.js';
import { draw } from '../marks.js';
import { bomb } from '../kit/studio.js';
import { boulderish } from '../things/stones.js';

const FUSE = [
    [0, 1.08, 0],
    [0.22, 1.3, -0.16],
    [0.62, 1.2, -0.42],
    [0.98, 0.82, -0.7],
    [1.24, 0.32, -0.94],
    [1.42, 0.02, -1.12],
  ],
  GLOW = 1.1; // how bright the crack is when nothing happens

// a thing turned on a wheel, made a little uneven
const uneven = (g) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + 0.035 * fbm(x * 1.4 + 3, y * 1.4, z * 1.4, 3) + 0.012 * noise(x * 6, y * 6, z * 6);
    p.setXYZ(i, x * k, y * k * 0.97, z * k);
  }
  g.computeVertexNormals();
  return g;
};
const loop = (f) =>
  pipe(
    Array.from({ length: 40 }, (_, i) => f((i / 39) * TAU)),
    0.062,
    8,
    64,
  );

export class Stone {
  constructor(S) {
    const group = (this.group = new T.Group()),
      shape = bomb({ fine: 1 }),
      rope = join([
        loop((a) => [Math.cos(a) * 1.035, Math.sin(a) * 1.035, 0.06 * Math.sin(a * 2)]),
        loop((a) => [0.05 * Math.sin(a * 2), Math.sin(a) * 1.035, Math.cos(a) * 1.035]),
        at(ball(0.17, 16, 12), 0, 1.06, 0, 0, 0, 0, [1.2, 0.7, 1.2]),
        pipe(FUSE, (t) => 0.058 - 0.012 * t, 8, 40),
      ]);
    this.body = new T.Group();
    this.crack = new T.MeshStandardMaterial({ color: '#f1e6cf', emissive: '#ff5a12', roughness: 0.5 });
    const crack = mesh(at(shape.crack, 0, 0, 0, -0.62, 0.25, 0), this.crack);
    crack.scale.setScalar(1.016);
    this.body.add(
      mesh(uneven(shape.body), S.boulder),
      mesh(
        paint(rope, '#a5814f', 0.92),
        painted({
          vary: 0,
          frag: 'float a=atan(vO.y,vO.x)+atan(vO.z,vO.x);diffuseColor.rgb*=.28+1.05*pow(.5+.5*sin((vO.x+vO.y*1.3+vO.z*.7)*46.),1.2);',
          key: 'rope',
        }),
      ),
      crack,
    );
    this.spark = new T.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.55, emissive: '#ffb45a' });
    const rays = Array.from({ length: 6 }, (_, i) =>
        at(
          boulderish(6, 0.075, 0.055, 0.2, 0, 3),
          Math.sin((i / 6) * TAU) * 0.2,
          0.06,
          Math.cos((i / 6) * TAU) * 0.2,
          0,
          (i / 6) * TAU,
          0,
        ),
      ),
      star = mesh(join(rays), this.spark);
    star.position.set(1.6, -0.8, -1.32);
    star.scale.setScalar(1.15);
    this.star = star;
    // A second face on the same bed of sand. The glaze belongs to a single
    // strand of fired clay, while the colour and inlay follow the current seed.
    this.tile = new T.Group();
    this.inlay = drawn(192, 192, (x, w) => x.clearRect(0, 0, w, w));
    const top = mesh(
      at(new T.CircleGeometry(0.97, 48), 0, 0.465, 0, -Math.PI / 2),
      new T.MeshPhysicalMaterial({
        map: this.inlay,
        clearcoat: 0.84,
        roughness: 0.42,
        clearcoatRoughness: 0.21,
      }),
      { cast: false },
    );
    const lip = mesh(
      at(new T.TorusGeometry(1, 0.105, 9, 44), 0, 0.43, 0, Math.PI / 2),
      new T.MeshStandardMaterial({
        color: '#b28a49',
        roughness: 0.48,
        metalness: 0.35,
      }),
    );
    this.tile.add(mesh(at(can(1.06, 0.86, 0.58, 48), 0, 0.16, 0), S.boulder), lip, top);
    this.tile.position.y = -0.78;
    this.tile.visible = false;
    this.lean = 1;
    group.add(this.body, star, this.tile);
    this.t = -1; // seconds since somebody knocked, or -1
    this.y = this.up = 0;
    this.bang = null; // called when it goes off
  }
  put(x, z, k) {
    this.x = x;
    this.z = z;
    this.k = k;
    this.group.position.set(x, k * 0.84, z);
    this.group.scale.setScalar(k);
    return this;
  }
  show(app, first) {
    this.t = -1;
    this.gone = false;
    this.up = this.y = 0;
    this.body.rotation.set(0, 0, 0);
    this.body.position.set(0, 0, 0);
    this.star.visible = this.body.visible = first;
    this.tile.visible = !first;
    this.tile.rotation.y = 0;
    this.tile.position.y = -0.78;
    if (first || app === this.app) return;
    this.app = app;
    const glaze = { attract: '#953224', orbit: '#492f68', pour: '#096766' }[app?.motion] ?? '#374c40';
    this.inlay.repaint((ctx, n) => {
      ctx.fillStyle = '#f2e6bf';
      ctx.fillRect(0, 0, n, n);
      ctx.save();
      ctx.translate(n / 2, n / 2);
      ctx.lineWidth = 2;
      ctx.fillStyle = ctx.strokeStyle = glaze;
      for (let i = 0; i < 48; i++) {
        ctx.rotate(Math.PI / 24);
        ctx.fillRect(-1, i % 3 === 0 ? -92 : -89, 2, i % 3 === 0 ? 8 : 5);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 79, 0, TAU);
      ctx.stroke();
      draw(ctx, app, 0, 0, n * 0.81);
      ctx.restore();
    });
  }
  is(p) {
    return Math.hypot(p.x - this.x, p.z - this.z + this.k * 0.4) < this.k * 1.1;
  }
  get busy() {
    return this.t >= 0;
  }
  knock() {
    if (this.busy) return false;
    this.t = 0;
    this.gone = false;
    return true;
  }
  /* it hums, glows, jumps and comes down again. Nothing here gets bright or dark quickly */
  step(dt, now) {
    const { body } = this;
    if (this.tile.visible) {
      if (this.t < 0) return;
      this.t += dt;
      const k = Math.min(1, this.t / 0.74);
      this.tile.rotation.y = this.lean * 0.14 + Math.sin(k * Math.PI) * 0.48;
      this.tile.position.y = -0.78 + 0.22 * Math.sin(k * Math.PI);
      if (k >= 1) this.t = -1;
      return;
    }
    let glow = GLOW + 0.25 * Math.sin(now * 1.3),
      spark = 0;
    if (this.busy) {
      const t = (this.t += dt),
        near = Math.min(1, t / 1.1);
      if (!this.gone && t >= 1.1) {
        this.gone = true;
        this.up = 4.4;
        this.bang?.();
      }
      glow += 4.5 * (this.gone ? Math.exp((1.1 - t) * 1.1) : near * near);
      spark = 5 * (this.gone ? Math.exp((1.1 - t) * 1.6) : near);
      if (!this.gone) body.position.x = Math.sin(now * 42) * 0.02 * near;
      if (this.gone && this.y === 0 && this.up === 0 && t > 5) this.t = -1;
    }
    if (this.y > 0 || this.up) {
      this.up -= 15 * dt;
      this.y = Math.max(0, this.y + this.up * dt);
      if (this.y === 0) this.up = this.up < -2 ? -this.up * 0.28 : 0;
      body.position.set(0, this.y / this.k, 0);
      body.rotation.set(0, this.y * 0.5, this.y * 0.12);
    }
    this.crack.emissiveIntensity = glow;
    this.spark.emissiveIntensity = spark;
  }
}
