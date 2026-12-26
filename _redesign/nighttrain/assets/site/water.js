/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Water on the window: rain on the outside, blown along by the speed of the train, and drips on the inside that start where a finger pushed the breath together.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';

const MM = 0.001;
const EACH = 8; // numbers for one drop, as the card gets them:
const [X, Y, R, LONG, TURN, SEED, FACE] = [0, 1, 2, 3, 4, 5, 6];
const STILL = 3600; // places for the drops that stay where they are; whatever moves comes after them
const MOVING = 1400;
const CELL = 4 * MM; // still drops are kept in squares of this size, so that a moving one only asks its neighbours

export class Water {
  /* mid, span: the piece of glass to keep wet, in metres. quiet: [x0, y0, x1, y1] where there are words: few drops, and small ones */
  constructor({ mid, span, rain = 1, seed = 9, quiet = [] }) {
    this.r = rng(seed);
    this.mid = mid;
    this.quiet = quiet;
    this.span = [span[0] * 1.12, span[1] * 1.12];
    this.data = new Float32Array((STILL + MOVING) * EACH);
    this.runs = []; // drops on their way over the outside
    this.beads = []; // still drops on the inside
    this.drips = []; // drops on their way down the inside
    this.wiped = []; // what the drips cleared since last time: [x0, y0, x1, y1, radius, face]
    const area = this.span[0] * this.span[1];
    this.full = Math.min(STILL - 900, Math.round(area * 11500 * rain));
    this.most = Math.max(4, Math.round(area * 150 * rain));
    this.shelves();
    for (let i = 0; i < this.full; i++) this.settle(...this.fallen());
    this.mesh = this.build();
    this.next = 2.5; // seconds until the next heavy one
  }

  /* ---- the still ones: each has a place in `data`, and is in the list of its square ---- */
  shelves() {
    this.wide = Math.ceil(this.span[0] / CELL) + 2;
    this.high = Math.ceil(this.span[1] / CELL) + 2;
    this.first = new Int32Array(this.wide * this.high).fill(-1);
    this.after = new Int32Array(STILL).fill(-1);
    this.free = Array.from({ length: STILL }, (_, i) => STILL - 1 - i);
    this.count = 0;
    this.growing = []; // [place, how big it will be]
    this.leaving = []; // [place, seconds left]
  }
  square(x, y) {
    const i = Math.floor((x - this.mid[0] + this.span[0] / 2) / CELL) + 1;
    const j = Math.floor((y - this.mid[1] + this.span[1] / 2) / CELL) + 1;
    return i < 0 || j < 0 || i >= this.wide || j >= this.high ? -1 : j * this.wide + i;
  }
  settle(x, y, r, long, turn, seed, { grows = false, stays = 0 } = {}) {
    const s = this.square(x, y);
    if (s < 0 || !this.free.length) return;
    const i = this.free.pop();
    this.data.set([x, y, grows ? 0 : r, long, turn, seed, 1], i * EACH);
    this.after[i] = this.first[s];
    this.first[s] = i;
    this.count++;
    if (grows) this.growing.push([i, r]);
    if (stays) this.leaving.push([i, stays]);
  }
  take(i) {
    const o = i * EACH;
    const s = this.square(this.data[o + X], this.data[o + Y]);
    let k = this.first[s];
    if (k === i) this.first[s] = this.after[i];
    else {
      while (k >= 0 && this.after[k] !== i) k = this.after[k];
      if (k < 0) return false;
      this.after[k] = this.after[i];
    }
    this.after[i] = -1;
    this.data[o + R] = 0;
    this.free.push(i);
    this.count--;
    return true;
  }

  /* ---- where rain lands ---- */
  hush(x, y) {
    return this.quiet.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
  }
  fallen() {
    const { r, mid, span } = this;
    let x, y, hush;
    do {
      [x, y] = [mid[0] + (r() - 0.5) * span[0], mid[1] + (r() - 0.5) * span[1]];
      hush = this.hush(x, y);
    } while (hush && r() < 0.8);
    // the big ones are low and to the right
    const place = 0.5 + 0.5 * ((x - mid[0]) / span[0] - (y - mid[1]) / span[1]);
    const big = r() ** (6.2 - 4.4 * place);
    return [
      x,
      y,
      (0.28 + (hush ? 0.2 : 1.95 * big) + 0.3 * r()) * MM,
      1 + 0.5 * r() * r(),
      3.4 + 0.5 * (r() - 0.5),
      r() * 90,
    ];
  }
  start(heavy = 0) {
    const { r, mid, span } = this;
    const at = [mid[0] + span[0] * (0.5 - 0.9 * r() * r()), mid[1] + (r() - 0.42) * span[1]];
    if (heavy)
      ((at[0] = mid[0] + span[0] * (0.3 + 0.18 * r())), (at[1] = mid[1] + span[1] * (0.05 + 0.3 * r())));
    return {
      x: at,
      r: (heavy ? 2.3 : 1.2 + 0.9 * r()) * MM,
      heavy,
      v: 0,
      want: 0,
      wait: 0,
      slope: 0.16 + 0.14 * r(),
      seed: r() * 90,
      left: 0,
      born: 0,
    };
  }

  /* ---- the inside ---- */
  // a drip that hangs at a point until it is heavy enough
  drip(x, y, size = 1.4, hold = 0) {
    this.drips.push({ x: [x, y], r: size * MM, v: 0, hold, seed: this.r() * 90, left: 0, on: true });
  }
  bead(x, y, r) {
    if (this.beads.length < 900)
      this.beads.push({
        x: [x, y],
        r,
        long: 1 + 0.25 * this.r(),
        turn: -1.57 + 0.6 * (this.r() - 0.5),
        seed: this.r() * 90,
      });
  }
  // a hand goes over the inside and takes the beads with it
  clear(x, y, radius) {
    const n = this.beads.length;
    this.beads = this.beads.filter((b) => (b.x[0] - x) ** 2 + (b.x[1] - y) ** 2 > radius * radius);
    return n - this.beads.length;
  }

  step(dt, speed) {
    const { r } = this;
    if (this.count < this.full && r() < dt * 60)
      for (let i = 0; i < 3; i++) this.settle(...this.fallen(), { grows: true });
    const wind = Math.min(1, speed / 26);
    if (this.runs.length < this.most && r() < dt * this.most * 0.9) this.runs.push(this.start());
    if ((this.next -= dt) < 0) {
      this.next = 5 + 6 * r();
      this.runs.push(this.start(1));
    }
    if (this.growing.length)
      this.growing = this.growing.filter(([i, full]) => {
        const o = i * EACH + R;
        this.data[o] = Math.min(full, this.data[o] + full * dt * 5);
        return this.data[o] < full;
      });
    if (this.leaving.length)
      this.leaving = this.leaving.filter((l) => {
        if ((l[1] -= dt) > 0 || this.count <= this.full) return true;
        this.take(l[0]);
        return false;
      });
    for (const d of this.runs) this.run(d, dt, wind);
    if (this.runs.some((d) => d.gone)) this.runs = this.runs.filter((d) => !d.gone);
    for (const d of this.drips) if (d.on) this.fall(d, dt);
  }
  /* one drop on its way over the outside: it takes what it meets with it, and leaves some behind */
  run(d, dt, wind) {
    const { r, span, mid } = this;
    d.wait -= dt;
    if (d.wait < 0) {
      d.want =
        r() < 0.16
          ? 0.004
          : (0.05 + 0.3 * r() * r()) * (0.35 + 0.65 * wind) * (0.5 + d.r / MM / 2.4) * (d.heavy ? 0.6 : 1);
      d.wait = 0.06 + 0.3 * r();
      d.slope += (r() - 0.5) * 0.16 - (d.slope - (0.1 + 0.9 * (1 - wind))) * 0.12;
    }
    d.born = Math.min(1, d.born + dt * 4);
    d.v += (d.want - d.v) * (1 - Math.exp(-dt * 14));
    const [x0, y0] = d.x;
    const step = d.v * dt;
    const l = Math.hypot(1, d.slope);
    d.x = [x0 - (step * wind) / l, y0 - (step * (d.slope + (1 - wind))) / l];
    if (step > 1e-6) this.wiped.push([x0, y0, d.x[0], d.x[1], d.r * 0.85, 1]);
    d.left += step;
    if (d.left > 0.0016 + 0.006 * r() && d.v > 0.02) {
      d.left = 0;
      const s = (0.22 + 0.3 * r()) * d.r;
      this.settle(
        d.x[0] + d.r * 1.3,
        d.x[1] + (r() - 0.35) * d.r * 0.7,
        s,
        1.1 + 1.4 * r(),
        Math.atan2(d.slope, 1),
        r() * 90,
        { stays: 6 + 12 * r() },
      );
      d.r *= 0.993;
    }
    const here = this.square(d.x[0] - d.r, d.x[1]);
    if (here >= 0)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          let k = this.first[here + j * this.wide + i] ?? -1;
          while (k >= 0) {
            const then = this.after[k];
            const o = k * EACH;
            const [a, b, size] = [this.data[o + X] - d.x[0], this.data[o + Y] - d.x[1], this.data[o + R]];
            const reach = d.r * 0.95 + size * 0.6;
            if (size > 0.2 * MM && a < d.r * 0.4 && a * a + b * b < reach * reach && this.take(k)) {
              d.r = Math.min((d.heavy ? 3.6 : 2.7) * MM, Math.cbrt(d.r ** 3 + size ** 3 * 0.8));
              d.x[1] += b * 0.12;
            }
            k = then;
          }
        }
    d.gone = d.x[0] < mid[0] - span[0] * 0.52 || d.x[1] < mid[1] - span[1] * 0.52 || d.r < 0.5 * MM;
  }
  /* one drip on the inside: slow, straight down, in fits and starts */
  fall(d, dt) {
    const { r } = this;
    if (d.hold > 0) return void (d.hold -= dt);
    const heavy = Math.max(0, d.r / MM - 0.78);
    const want = heavy * 0.021 * (0.25 + 0.75 * (Math.sin(d.x[1] * 700 + d.seed) > -0.35));
    d.v += (want - d.v) * (1 - Math.exp(-dt * 6));
    const [x0, y0] = d.x;
    const y = y0 - d.v * dt;
    d.x = [
      x0 + (Math.sin(y * 210 + d.seed) * 0.35 + Math.sin(y * 90 + d.seed * 2) * 0.5) * (y0 - y) * 0.5,
      y,
    ];
    if (y0 - y > 1e-7) this.wiped.push([x0, y0, ...d.x, d.r * 1.05, 0]);
    d.left += y0 - y;
    d.r -= (y0 - y) * 0.0145;
    if (d.left > 0.0022 + 0.0035 * r()) {
      d.left = 0;
      this.bead(d.x[0] + (r() - 0.5) * d.r * 0.9, d.x[1] + d.r * 1.5, (0.2 + 0.26 * r()) * d.r);
    }
    if (heavy < 0.03) d.on = false;
  }

  build() {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.buffer = new T.InstancedInterleavedBuffer(this.data, EACH, 1);
    this.buffer.setUsage(T.DynamicDrawUsage);
    g.setAttribute('one', new T.InterleavedBufferAttribute(this.buffer, 4, 0));
    g.setAttribute('two', new T.InterleavedBufferAttribute(this.buffer, 4, 4));
    this.uniforms = { uMid: { value: new T.Vector2() }, uSpan: { value: new T.Vector2() } };
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: this.uniforms,
        depthTest: true,
        depthWrite: true,
        blending: T.NoBlending,
        vertexShader: `attribute vec4 one,two;uniform vec2 uMid,uSpan;varying vec2 vP;varying vec4 vA;varying vec2 vB;void main(){float c=cos(two.x),s=sin(two.x);vP=position.xy*vec2(one.w+.35,1.35);vec2 q=mat2(c,s,-s,c)*vP*one.z;vA=vec4(one.z,one.w,two.y,two.z);vB=vec2(c,s);gl_Position=vec4((one.xy+q-uMid)/uSpan*2.,.5,1.);}`,
        // out: which way the surface leans (x, y), how thick it is, and how much of the pixel it covers (below zero: on the outside)
        fragmentShader: `varying vec2 vP;varying vec4 vA;varying vec2 vB;void main(){float L=vA.y,k=vA.z,big=smoothstep(.0006,.0022,vA.x);vec2 p=vP;float tail=smoothstep(-.2,1.,p.x/L);p.y*=1.+tail*(L-1.)*.55;p.x/=L;
float a=atan(p.y,p.x);float f=1.+(.07+.05*big)*sin(2.*a+k)+(.05+.05*big)*sin(3.*a+k*1.7)+.035*big*sin(5.*a+k*2.3);float q=length(p)/f;float w=fwidth(q);float cover=clamp((1.-q)/w+.5,0.,1.);if(cover<=0.)discard;q=min(q,1.);
vec2 g=normalize(vec2(p.x/L,p.y*(1.+tail*(L-1.)*.55))+1e-5);float lean=pow(q,mix(1.05,2.1,big))*mix(.90,.84,big);g=mat2(vB.x,vB.y,-vB.y,vB.x)*g*lean;float high=vA.x*sqrt(max(0.,1.-q*q));
gl_FragColor=vec4(g,high*1000.,cover*(vA.w>.5?-1.:1.));gl_FragDepth=clamp(.9-high*100.-(vA.w>.5?0.:.4),0.,1.);}`,
      }),
    );
    m.frustumCulled = false;
    this.scene = new T.Scene();
    this.scene.add(m);
    return m;
  }

  /* put every drop that can move where it is now */
  load() {
    const { data } = this;
    let o = STILL * EACH;
    const put = (x, y, r, long, turn, seed, face) => {
      if (o >= data.length) return;
      data[o + X] = x;
      data[o + Y] = y;
      data[o + R] = r;
      data[o + LONG] = long;
      data[o + TURN] = turn;
      data[o + SEED] = seed;
      data[o + FACE] = face;
      o += EACH;
    };
    for (const d of this.drips) put(...d.x, d.r, 1.25 + Math.min(1.1, d.v * 40), Math.PI / 2, d.seed, 0);
    for (const d of this.runs)
      put(...d.x, d.r * d.born, 1.15 + Math.min(2.4, d.v * 9), Math.atan2(d.slope, 1), d.seed, 1);
    for (const d of this.beads) put(...d.x, d.r, d.long, d.turn, d.seed, 0);
    this.mesh.geometry.instanceCount = o / EACH;
    this.buffer.needsUpdate = true;
  }
  draw(r, target, mid, span) {
    this.load();
    this.uniforms.uMid.value.set(...mid);
    this.uniforms.uSpan.value.set(...span);
    r.setRenderTarget(target);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.scene, this.camera ?? (this.camera = new T.OrthographicCamera()));
  }
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
