/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sheet off a pad: it keeps what is written on it, is torn off from the bottom up, crumples into a ball and rolls away.
import * as T from './kit/three.min.js';
import { clamp, mix, noise } from './kit/shape.js';
import { mesh, sheet } from './kit/geo.js';
import { stuff } from './kit/look.js';
import { INK_HEAD, inkU } from './pen.js';
import { DRAWN } from './figure.js';
import { smooth } from './page.js';
import { hear } from './noise.js';
const { sin, cos, hypot, max, min, PI } = Math;

const NX = 28,
  NY = 22,
  TEAR = 0.34, // until it has come off
  FOLD = 0.42, // how long it takes to crumple
  G = 30;
export class Loose {
  constructor(look, scene, D, { x, y, w, h, z, colour, r }) {
    Object.assign(this, { look, home: [x, y, z], w, h, r, t: -1, still: false, taken: false });
    // This ink only lives long enough to be folded into a ball. Reserve
    // a little more than the width that the sheet covers on screen.
    const wide = Math.min(look.W || 512, innerWidth < 700 ? 512 : 768);
    this.rt = new T.WebGLRenderTarget(wide, Math.round((wide * h) / w), {
      type: T.UnsignedByteType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.cam = new T.OrthographicCamera(x - w / 2, x + w / 2, y + h / 2, y - h / 2, -50, 50);
    const m = stuff(D.paperT, {
      map: 'tri',
      scale: 0.16,
      tint: colour,
      vary: 0.03,
      bump: 0.5,
      local: true,
      side: T.DoubleSide,
      head: INK_HEAD + 'uniform sampler2D tMe;uniform vec2 uAt;',
      uniforms: { ...inkU(), tMe: { value: this.rt.texture }, uAt: { value: new T.Vector2(x, y) } },
      key: 'loose',
      extra: `if(gl_FrontFacing)${DRAWN}else c*=.9;`,
    });
    m.shadowSide = T.DoubleSide;
    this.g = sheet(NX, NY, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, 0]);
    this.flat = this.g.attributes.position.array.slice();
    this.ball = this.crumpled();
    this.mesh = mesh(this.g, m);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  // where every point of the sheet ends up in the ball: folded over itself three or four times each way
  crumpled() {
    const p = this.flat,
      out = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 3) {
      const u = (p[i] / this.w) * 3.1,
        v = (p[i + 1] / this.h) * 2.7,
        q = [0, 1, 2].map((k) => noise(u + k * 17.3, v + k * 5.1, 2.2 + k)),
        d = hypot(...q) || 1,
        far = this.r * (0.8 + 0.26 * noise(u * 2.3, v * 2.3, 9));
      for (let k = 0; k < 3; k++) out[i + k] = (q[k] / d) * far;
    }
    return out;
  }
  // off it comes, with the words that are on it now. `way` is a list of [x, y] it rolls between once it is a ball
  leave(ink, from, to, floor) {
    const r = this.look.r;
    r.setRenderTarget(this.rt);
    r.setClearColor(0, 0);
    r.clear();
    r.render(ink, this.cam);
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
    Object.assign(this, {
      t: 0,
      from,
      to,
      floor,
      turn: 0,
      still: false,
      taken: false,
      gone: false,
      done: null,
    });
    [this.x, this.y, this.z] = this.home;
    this.vx = this.vy = this.vz = 0;
    this.mesh.visible = true;
    this.shape();
  }
  shape() {
    const p = this.g.attributes.position.array,
      { flat, ball, w, h, t } = this,
      lift = smooth(clamp(t / TEAR));
    for (let i = 0; i < p.length; i += 3) {
      const u = flat[i] / w + 0.5,
        v = flat[i + 1] / h + 0.5,
        // the bottom corner is pulled up and over first, the glued edge lets go last
        far = clamp(lift * 1.9 - v * 0.75 - (1 - u) * 0.25),
        a = far * far * 1.5,
        // the edges fold in before the middle does
        k = smooth(
          clamp((t - TEAR * 0.62 - 0.16 * (1 - max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2)) / FOLD),
        );
      p[i] = mix(flat[i] - a * 0.6, ball[i], k);
      p[i + 1] = mix(flat[i + 1] + sin(a) * h * 0.34 * (1 - v), ball[i + 1], k);
      p[i + 2] = mix((1 - cos(a)) * h * 0.55 * (1 - v) + far * 0.5, ball[i + 2], k);
    }
    this.g.attributes.position.needsUpdate = true;
    this.g.computeVertexNormals();
  }
  // floor is a height, or what tells it at x
  roll(dt) {
    const { r } = this,
      ground = this.floor + r * 0.92,
      way = Math.sign(this.to - this.from) || 1;
    this.vy -= G * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y < ground) {
      if (this.vy < -3) hear('bounce', this.x, { gain: min(1, -this.vy / 14) });
      this.y = ground;
      this.vy = this.vy < -3 ? -this.vy * 0.42 : 0;
      this.vx *= 0.93;
    }
    if (this.vy === 0) this.vx = max(0, Math.abs(this.vx) - dt * 5.5) * way;
    if ((this.to - this.x) * way < 0) this.vx *= Math.exp(-dt * 9);
    this.turn -= (this.vx * dt) / r;
    this.still = Math.abs(this.vx) < 0.5 && this.vy === 0;
  }
  // kicked off the desk, over the visitor's shoulder
  kick(way) {
    hear('kick', this.x);
    Object.assign(this, { taken: false, gone: true, vx: 13 * way, vy: 9, vz: 9 });
  }
  tick(dt, mouth) {
    if (this.t < 0) return;
    const was = this.t;
    if (was === 0) hear('tear', this.x);
    if (was < TEAR && was + dt >= TEAR) hear('crumple', this.x);
    this.t += dt;
    const up = TEAR + FOLD * 0.75;
    if (this.t < up + 0.3) this.shape();
    if (this.gone) {
      this.vy -= G * 0.6 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.z += this.vz * dt;
      this.turn -= (this.vx * dt) / this.r;
      if (this.y < this.home[1] - 30) this.hide();
    } else if (this.taken) {
      const [a, b, c] = mouth();
      this.x = a;
      this.y = b;
      this.z = c;
    } else if (this.t < up) {
      // it is lifted off, and thrown
      const k = smooth(clamp((this.t - TEAR * 0.7) / (up - TEAR * 0.7)));
      this.x = mix(this.home[0], this.from, k);
      this.y = mix(this.home[1], this.floor + this.r + 1.1, k) + sin(k * PI) * 1.3;
      this.z = this.home[2] + sin(min(1, k * 1.2) * PI * 0.5) * 1.6;
      this.turn = -k * k * 1.2 * Math.sign(this.to - this.from);
    } else {
      if (was < up) Object.assign(this, { vx: (this.to - this.from) * 1.15, vy: 2 });
      this.roll(dt);
      this.z += (this.home[2] + this.r - this.z) * min(1, dt * 7);
    }
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.set(0, 0, this.turn);
  }
  hide() {
    this.t = -1;
    this.mesh.visible = false;
  }
}
