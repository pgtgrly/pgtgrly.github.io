/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The air. Speed, warmth and sound on three grids, worked out on the graphics card. Lengths are page pixels, y points down, and the first row of every grid is the top of the window.
import { gl, Program, Sheet, cover, square, WHOLE } from './gl.js';
const IN = `in vec2 vU; uniform vec2 uR; uniform float uDt; `;
const NOISE = `vec2 swirl(vec2 p, float t){ vec2 a = sin(p.yx * vec2(1.7, 2.1) + vec2(t, -t * 1.3)), b = sin(p.yx * vec2(4.3, 3.7) + vec2(-t * 1.9, t * 2.3) + a * 1.7); return a * .6 + b; }`;
// how the speed is carried along, lifted by warmth, spun, and stopped by things
const MOVE =
  IN +
  NOISE +
  `uniform sampler2D uV, uT, uW, uK; uniform vec2 uShift; uniform float uTime, uLift, uGo; uniform vec4 uP[8], uQ[8]; out vec4 col;
void main(){ vec2 px = 1. / vec2(textureSize(uV, 0)), at = vU + uShift / uR; vec2 v0 = texture(uV, at).rg, back = at - v0 * uDt / uR; vec2 v = texture(uV, back).rg; if (back.x < 0. || back.x > 1. || back.y < 0. || back.y > 1.) v *= .9;
  float T = texture(uT, at).r; v.y -= uLift * T * uDt; v += swirl(vU * uR / 118., uTime * 1.1) * abs(T) * 130. * uDt;
  float l = abs(texture(uW, at - vec2(px.x, 0)).r), r = abs(texture(uW, at + vec2(px.x, 0)).r), u = abs(texture(uW, at - vec2(0, px.y)).r), d = abs(texture(uW, at + vec2(0, px.y)).r), w = texture(uW, at).r; vec2 n = vec2(r - l, d - u); n /= length(n) + 1e-3; v += vec2(n.y, -n.x) * w * uDt * 15.;
  for (int i = 0; i < 8; i++) if (uP[i].z > 0.) { vec2 e = vU * uR - uP[i].xy; v = mix(v, uQ[i].xy, exp(-dot(e, e) / (uP[i].z * uP[i].z)) * uQ[i].z); }
  vec4 k = texture(uK, vU); v = mix(v, vec2(0), smoothstep(.2, .7, max(k.r, k.g))); v *= exp(-uDt * .28); float s = length(v); v *= min(1., 1500. / max(s, 1.)); col = vec4(v, 0., 1.); }`;
const CURL =
  IN +
  `uniform sampler2D uV; out vec4 col; void main(){ vec2 px = 1. / vec2(textureSize(uV, 0)), h = px * uR * 2.; col = vec4((texture(uV, vU + vec2(px.x, 0)).g - texture(uV, vU - vec2(px.x, 0)).g) / h.x - (texture(uV, vU + vec2(0, px.y)).r - texture(uV, vU - vec2(0, px.y)).r) / h.y, 0., 0., 1.); }`;
const DIV =
  IN +
  `uniform sampler2D uV; uniform vec4 uBlow; out vec4 col; void main(){ vec2 px = 1. / vec2(textureSize(uV, 0)), h = px * uR * 2., e = vU * uR - uBlow.xy; col = vec4((texture(uV, vU + vec2(px.x, 0)).r - texture(uV, vU - vec2(px.x, 0)).r) / h.x + (texture(uV, vU + vec2(0, px.y)).g - texture(uV, vU - vec2(0, px.y)).g) / h.y - uBlow.w * exp(-dot(e, e) / (uBlow.z * uBlow.z)), 0., 0., 1.); }`;
const PRESS =
  IN +
  `uniform sampler2D uD, uA; out vec4 col; void main(){ ivec2 c = ivec2(gl_FragCoord.xy), m = textureSize(uA, 0) - 1; float h = uR.x / float(m.x + 1); col = vec4((texelFetch(uA, clamp(c + ivec2(1, 0), ivec2(0), m), 0).r + texelFetch(uA, clamp(c - ivec2(1, 0), ivec2(0), m), 0).r + texelFetch(uA, clamp(c + ivec2(0, 1), ivec2(0), m), 0).r + texelFetch(uA, clamp(c - ivec2(0, 1), ivec2(0), m), 0).r - h * h * texelFetch(uD, c, 0).r) * .25 * (c.y == 0 || c.y == m.y ? .6 : 1.), 0., 0., 1.); }`;
const FREE =
  IN +
  `uniform sampler2D uV, uA; out vec4 col; void main(){ vec2 px = 1. / vec2(textureSize(uV, 0)), h = px * uR * 2.; col = vec4(texture(uV, vU).rg - vec2((texture(uA, vU + vec2(px.x, 0)).r - texture(uA, vU - vec2(px.x, 0)).r) / h.x, (texture(uA, vU + vec2(0, px.y)).r - texture(uA, vU - vec2(0, px.y)).r) / h.y), 0., 1.); }`;
// warmth, carried along without going soft
const WARM =
  IN +
  `uniform sampler2D uV, uT, uK, uH; uniform vec2 uShift; uniform float uCool, uGive; uniform vec4 uP[8], uQ[8], uBlow; out vec4 col;
float sharp(vec2 uv, out float lo, out float hi){ vec2 S = vec2(textureSize(uT, 0)), p = uv * S - .5, i = floor(p), f = p - i, f2 = f * f, f3 = f2 * f, w0 = f2 - .5 * (f3 + f), w1 = 1.5 * f3 - 2.5 * f2 + 1., w3 = .5 * (f3 - f2), w2 = 1. - w0 - w1 - w3, s = w1 + w2, a = (i - .5) / S, b = (i + .5 + w2 / s) / S, c = (i + 2.5) / S; float x = texture(uT, vec2(b.x, a.y)).r * s.x * w0.y + texture(uT, vec2(a.x, b.y)).r * w0.x * s.y + texture(uT, b).r * s.x * s.y + texture(uT, vec2(c.x, b.y)).r * w3.x * s.y + texture(uT, vec2(b.x, c.y)).r * s.x * w3.y, W = s.x * w0.y + w0.x * s.y + s.x * s.y + w3.x * s.y + s.x * w3.y;
  ivec2 q = ivec2(i), m = ivec2(S) - 1; float A = texelFetch(uT, clamp(q, ivec2(0), m), 0).r, B = texelFetch(uT, clamp(q + ivec2(1, 0), ivec2(0), m), 0).r, C = texelFetch(uT, clamp(q + ivec2(0, 1), ivec2(0), m), 0).r, D = texelFetch(uT, clamp(q + 1, ivec2(0), m), 0).r; lo = min(min(A, B), min(C, D)); hi = max(max(A, B), max(C, D)); return x / W; }
void main(){ vec2 at = vU + uShift / uR, v = texture(uV, vU).rg, mid = texture(uV, vU - v * uDt * .5 / uR).rg, back = at - mid * uDt / uR; float lo, hi, T = sharp(back, lo, hi); T = clamp(T, lo, hi); if (back.x < 0. || back.x > 1. || back.y < 0. || back.y > 1.) T = 0.; T *= exp(-uDt * uCool * (1. + .7 * abs(T)));
  vec4 k = texture(uK, vU); vec4 n = texture(uH, vU); // the skin of warm air a thing wears
  vec4 e0 = n; n = min(vec4(1), n * 1.9); float skin = max(n.r, n.g); T = mix(T, n.r - n.g, min(1., skin * uDt * uGive)); T = mix(T, e0.r - e0.g, smoothstep(.12, .5, max(e0.r, e0.g))); for (int i = 0; i < 8; i++) if (uP[i].z > 0.) { vec2 e = vU * uR - uP[i].xy; float g = exp(-dot(e, e) / (uP[i].z * uP[i].z)); T = mix(T, uP[i].w, min(1., g * uQ[i].w)); } vec2 e = vU * uR - uBlow.xy; if (uBlow.w > 0.) T = mix(T, 1.7, exp(-dot(e, e) / (uBlow.z * uBlow.z)) * .7); col = vec4(T, 0., 0., 1.); }`;
const SOFT =
  IN +
  `uniform sampler2D uK; uniform vec2 uWay; out vec4 col; void main(){ vec4 c = texture(uK, vU) * .204; vec2 d = uWay / uR; for (int i = 1; i < 5; i++) { float w = i == 1 ? .18 : i == 2 ? .124 : i == 3 ? .066 : .028; c += w * (texture(uK, vU + d * float(i)) + texture(uK, vU - d * float(i))); } col = c; }`;
// sound: rings that run out and bounce off things. The steps must be small enough that uC + 2 * .06 stays under a half, or the rings turn to checks.
const RING =
  IN +
  `uniform sampler2D uS, uK; uniform vec2 uShift; uniform float uC, uKeep; uniform vec4 uHit[4]; out vec4 col; void main(){ ivec2 c = ivec2(gl_FragCoord.xy + floor(uShift * vec2(textureSize(uS, 0)) / uR + .5)), m = textureSize(uS, 0) - 1; vec2 px = 1. / vec2(m + 1); vec2 o = c.x < 0 || c.y < 0 || c.x > m.x || c.y > m.y ? vec2(0) : texelFetch(uS, c, 0).rg; float s = 0., z = 0., me = o.r, was = o.r - o.g;
  for (int i = 0; i < 4; i++) { ivec2 d = i == 0 ? ivec2(1, 0) : i == 1 ? ivec2(-1, 0) : i == 2 ? ivec2(0, 1) : ivec2(0, -1), q = c + d; vec4 k = texture(uK, vU + vec2(d) * px); vec2 w = max(k.r, k.g) > .5 ? o : q.x < 0 || q.y < 0 || q.x > m.x || q.y > m.y ? o * .3 : texelFetch(uS, q, 0).rg; s += w.r; z += w.r - w.g; }
  float n = 2. * me - o.g + uC * (s - 4. * me) + .06 * (z - 4. * was), add = 0.; n = min(40., max(-40., n * uKeep)); for (int i = 0; i < 4; i++) if (uHit[i].z > 0.) { vec2 e = vU * uR - uHit[i].xy; float d = dot(e, e) / (uHit[i].z * uHit[i].z); add += uHit[i].w * (1. - d) * exp(-d); } vec4 k = texture(uK, vU); col = max(k.r, k.g) > .5 ? vec4(0) : vec4(n + add, me * uKeep + add, 0., 1.); }`;
const THING_V = `uniform vec4 uBox; uniform vec2 uR; out vec2 vU; void main(){ vU = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 p = mix(uBox.xy, uBox.zw, vU) / uR * 2. - 1.; gl_Position = vec4(p, 0., 1.); }`,
  THING_F = `in vec2 vU; uniform sampler2D uP; uniform vec2 uHow; out vec4 col; void main(){col=vec4(texture(uP,vU).rg*uHow,0.,1.);}`;

function same(last, list) {
  if (last.length !== list.length) return false;
  for (let i = 0; i < list.length; i++) {
    const a = last[i],
      b = list[i];
    if (a[0] !== b[0] || a[2] !== b[2] || a[3] !== b[3]) return false;
    for (let j = 0; j < 4; j++) if (a[1][j] !== b[1][j]) return false;
  }
  return true;
}

export class Air {
  constructor() {
    const P = (f) => new Program(WHOLE, f);
    this.g = {
      move: P(MOVE),
      curl: P(CURL),
      div: P(DIV),
      press: P(PRESS),
      free: P(FREE),
      warm: P(WARM),
      ring: P(RING),
      soft: P(SOFT),
      thing: new Program(THING_V, THING_F),
    };
    const S = (k) => new Sheet(k);
    this.v = [S('two'), S('two')];
    this.t = [S('one'), S('one')];
    this.skin = 3.1;
    this.a = [S('one'), S('one')];
    this.s = [S('two'), S('two')];
    this.w = S('one');
    this.d = S('one');
    this.k = S('col');
    this.h = [S('col'), S('col')];
    this.time = 0;
    this.loud = 0;
    this.points = [];
    this.hits = [];
    this.blow = [0, 0, 1, 0];
    this.shift = [0, 0];
  }
  // cell: page pixels to one square of the speed grid, the warmth grid and the sound grid
  size(W, H, [cv, ct, cs]) {
    const same = this.R && this.R[0] === W && this.R[1] === H;
    this.R = [W, H];
    this.last = null;
    for (const [l, c, kind] of [
      [this.v, cv, 'two'],
      [this.a, cv, 'one'],
      [this.t, ct, 'one'],
      [this.s, cs, 'two'],
    ]) {
      const w = Math.max(2, Math.round(W / c)),
        h = Math.max(2, Math.round(H / c));
      if (l[0].w === w && l[0].h === h) continue;
      l[1].size(w, h).begin([0, 0, 0, 0]);
      const next = new Sheet(kind).size(w, h).begin([0, 0, 0, 0]); // the air in it is poured over into the new grid
      if (same && l[0].f) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, l[0].f);
        gl.blitFramebuffer(0, 0, l[0].w, l[0].h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      }
      l[0].free();
      l[0] = next;
    }
    this.w.size(W / cv, H / cv);
    this.d.size(W / cv, H / cv);
    this.k.size(W / ct, H / ct).begin([0, 0, 0, 0]);
    for (const h of this.h) h.size(W / ct / 1.5, H / ct / 1.5);
    this.cell = [cv, ct, cs];
  }
  // Temperature is one number. Motion and pressure history each need
  // two, as do the hot and cold halves of a stencil. Keep the two
  // softened silhouettes until something on the page actually moves.
  things(list) {
    if (this.last && same(this.last, list)) return;
    this.last = list;
    this.k.begin([0, 0, 0, 0]);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (const [p, box, a = 1, b = 1] of list) {
      this.g.thing.use({ uP: { t: p }, uBox: box, uR: this.R, uHow: [a, b] });
      square();
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    const e = this.skin || 2.6;
    this.h[1].begin();
    this.g.soft.use({ uR: this.R, uDt: 0, uWay: [e, 0] }, { uK: this.k.t[0] });
    cover();
    this.h[0].begin();
    this.g.soft.set({ uK: this.h[1].t[0], uWay: [0, e] });
    cover();
  }
  inject = new Float32Array(32);
  drift = new Float32Array(32);
  hitsNow = new Float32Array(16);
  quiet = new Float32Array(16);
  step(dt, rounds = 22) {
    this.time += dt;
    const g = this.g,
      R = this.R,
      sw = (l) => l.reverse(),
      base = { uR: R, uDt: dt },
      P = this.inject.fill(0),
      Q = this.drift.fill(0);
    for (let i = 0; i < Math.min(8, this.points.length); i++) {
      const p = this.points[i],
        j = i * 4;
      P[j] = p.x;
      P[j + 1] = p.y;
      P[j + 2] = p.r;
      P[j + 3] = p.t;
      Q[j] = p.vx || 0;
      Q[j + 1] = p.vy || 0;
      Q[j + 2] = p.push ?? 0;
      Q[j + 3] = p.heat ?? 1;
    }
    this.w.begin();
    g.curl.use(base, { uV: this.v[0] });
    cover();
    this.v[1].begin();
    g.move.use(base, {
      uV: this.v[0].t[0],
      uT: this.t[0].t[0],
      uW: this.w.t[0],
      uK: this.k.t[0],
      uShift: this.shift,
      uTime: this.time,
      uLift: 760,
      uP: P,
      uQ: Q,
    });
    cover();
    sw(this.v);
    this.d.begin();
    g.div.use(base, { uV: this.v[0].t[0], uBlow: this.blow });
    cover();
    g.press.use(base, { uD: this.d.t[0] });
    for (let i = 0; i < rounds; i++) {
      this.a[1].begin();
      g.press.set({ uA: this.a[0].t[0] });
      cover();
      sw(this.a);
    }
    this.v[1].begin();
    g.free.use(base, { uV: this.v[0].t[0], uA: this.a[0].t[0] });
    cover();
    sw(this.v);
    this.t[1].begin();
    g.warm.use(base, {
      uV: this.v[0].t[0],
      uT: this.t[0].t[0],
      uK: this.k.t[0],
      uH: this.h[0].t[0],
      uShift: this.shift,
      uCool: 0.2,
      uGive: 13,
      uP: P,
      uQ: Q,
      uBlow: this.blow,
    });
    cover();
    sw(this.t);
    // sound
    if (this.hits.length) this.loud = 4.5;
    if (this.loud > 0) {
      this.loud -= dt;
      const c = 640,
        n = Math.max(1, Math.ceil((c * dt) / this.cell[2] / 0.56)),
        k = ((c * dt) / n / this.cell[2]) ** 2,
        h = this.hitsNow.fill(0);
      for (let i = 0; i < Math.min(4, this.hits.length); i++) {
        const q = this.hits[i],
          j = i * 4;
        h[j] = q.x;
        h[j + 1] = q.y;
        h[j + 2] = q.r;
        h[j + 3] = q.a;
      }
      for (let i = 0; i < n; i++) {
        this.s[1].begin();
        g.ring.use(base, {
          uS: this.s[0].t[0],
          uK: this.k.t[0],
          uShift: i ? [0, 0] : this.shift,
          uC: k,
          uKeep: Math.exp((-1.3 * dt) / n),
          uHit: i ? this.quiet : h,
        });
        cover();
        sw(this.s);
      }
      if (this.loud <= 0) for (const s of this.s) s.begin([0, 0, 0, 0]);
    }
    this.hits.length = 0;
    this.shift = [0, 0];
  }
}
