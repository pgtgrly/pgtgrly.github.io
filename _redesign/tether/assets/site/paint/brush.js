/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brush. Takes a rough coloured drawing (the guide) and paints it over with thousands of strokes of gouache:
// broad ones first, then finer ones only where there is something to say. Edges stay a little dry and ragged.
const SEG = 8; // straight bits in one stroke
const TONE = 0.05; // how much single bristles differ

const VERT = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D guide, flow;
uniform vec2 size; uniform vec4 dab; // length, width, wander, how closely it follows shapes
uniform vec3 pick; // the least detail worth a stroke, the share of strokes laid regardless, colour jitter
uniform float seed; uniform int first;
out vec2 at; out vec2 uv; flat out vec3 plain; flat out vec3 paint; flat out vec4 own;
uint mixup(uint n){ n ^= n >> 16; n *= 0x7feb352du; n ^= n >> 15; n *= 0x846ca68bu; n ^= n >> 16; return n; }
float rnd(uint n){ return float(mixup(n) >> 8) / 16777216.; }
vec3 look(vec2 p, float lod){ vec4 c = textureLod(guide, p / size, lod); return c.rgb / max(c.a, .02); }
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec2 way(vec2 p){
  vec2 f = textureLod(flow, p / size, 0.).xy * 2. - 1.; f = normalize(f + 1e-4);
  float e = max(3., dab.y * .7), l = log2(max(1., dab.y * .5));
  vec2 g = vec2(lum(look(p + vec2(e, 0), l)) - lum(look(p - vec2(e, 0), l)), lum(look(p + vec2(0, e), l)) - lum(look(p - vec2(0, e), l)));
  vec2 t = vec2(-g.y, g.x); float m = length(t); t /= max(m, 1e-5); t *= dot(t, f) < 0. ? -1. : 1.;
  return normalize(mix(f, t, smoothstep(.02, .1, m) * dab.w));
}
void main(){
  uint id = uint(gl_InstanceID + first), k = mixup(id * 7u + uint(seed * 977.));
  vec2 p = vec2(float(id * 3242174889u + k / 9999u) , float(id * 2447445414u)) / 4294967296. ;
  p = (p * 1.06 - .03 + (vec2(rnd(k + 1u), rnd(k + 2u)) - .5) * .004) * size;
  float big = log2(dab.y) + .6, small = max(0., log2(dab.y) - 1.2);
  vec4 here = textureLod(guide, p / size, small);
  vec3 fine = here.rgb / max(here.a, .02), wide = look(p, big + 1.2);
  float worth = distance(fine, wide);
  bool lay = here.a > .35 && (worth > pick.x || rnd(k + 3u) < pick.y);
  float half_ = float(${SEG}) * .5, i = float(gl_VertexID / 2), side = float(gl_VertexID % 2) * 2. - 1.;
  float len = dab.x * (.65 + .7 * rnd(k + 4u)), wid = dab.y * (.7 + .6 * rnd(k + 5u));
  float turn = (rnd(k + 6u) - .5) * dab.z; mat2 R = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  float flip = rnd(k + 7u) < .5 ? -1. : 1.;
  vec2 q = p, d = R * way(p) * flip; float steps = abs(i - half_), dirn = i < half_ ? -1. : 1.;
  for (float s = 0.; s < steps; s++) { q += d * dirn * len / float(${SEG}); vec2 w = R * way(q) * flip; d = normalize(d + w * sign(dot(w, d) + .001)); }
  at = q + vec2(-d.y, d.x) * side * wid * .5;
  uv = vec2(i / float(${SEG}), side);
  plain = fine; float a = rnd(k + 8u) - .5, b = rnd(k + 9u) - .5;
  paint = fine * (1. + a * pick.z) + vec3(b, a * .2, -b) * pick.z * .28;
  own = vec4(rnd(k + 10u), rnd(k + 11u), len / wid, wid);
  gl_Position = lay ? vec4(at / size * 2. - 1., 0, 1) : vec4(9, 9, 9, 1);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D guide, bristle; uniform vec2 size; uniform vec4 lay; // how dry, how strong, colour difference it may cross, rag of the outer edge
in vec2 at; in vec2 uv; flat in vec3 plain; flat in vec3 paint; flat in vec4 own; out vec4 o;
void main(){
  float hair = texture(bristle, vec2(uv.x * own.z * .045 + own.x, uv.y * .5 * clamp(own.w / 90., .12, 1.) + own.y)).r;
  float ends = min(uv.x * own.z * 1.4, (1. - uv.x) * own.z * 1.1);
  float load = 1. - lay.x * smoothstep(.25, 1., uv.x);
  float body = load - pow(abs(uv.y), 4.) * .75 - (1. - smoothstep(0., 1., ends)) * .8;
  float a = smoothstep(.0, .22, body - (1. - hair) * (.35 + lay.x * .75) + .12);
  vec4 g = textureLod(guide, at / size, 1.);
  float cross_ = distance(g.rgb / max(g.a, .02), plain);
  a *= 1. - smoothstep(lay.z, lay.z * 1.9, cross_ + (hair - .5) * lay.z * .5);
  float rim = textureLod(guide, at / size, lay.w).a;
  a *= smoothstep(.42, .6, rim + (hair - .5) * .5);
  a *= lay.y;
  o = vec4(clamp(paint * (1. + (hair - .5) * ${(TONE * 2).toFixed(3)}), 0., 1.) * a, a);
}`;

// What lies under the strokes: the guide itself, thin, a little inside the edge, so that no bare canvas shows.
const UNDER_V = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`;
const UNDER_F = `#version 300 es
precision highp float; uniform sampler2D guide; uniform vec2 size; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy / size; vec4 g = textureLod(guide, p, 0.); o = vec4(g.rgb / max(g.a, .02), 1) * smoothstep(.7, .95, textureLod(guide, p, 1.5).a); }`;

import { linked } from '../linking.js';
const make = (gl, vs, fs) => {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  linked(gl, p, () => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  });
  const at = {};
  return { p, u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) };
};
export { make as program };

/** Hair marks: long along the stroke, fine across it. */
const bristles = (gl) => {
  const N = 256;
  let s = 9;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const sum = new Float32Array(N * N);
  for (const [ax, ay, k] of [
    [4, 32, 0.8],
    [8, 84, 1],
    [16, 128, 0.7],
    [64, 128, 0.35],
  ]) {
    const v = Float32Array.from({ length: ax * ay }, rnd);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * ax;
        const fy = (y / N) * ay;
        const [ix, iy] = [Math.floor(fx), Math.floor(fy)];
        const e = (t) => t * t * (3 - 2 * t);
        const [u, w] = [e(fx - ix), e(fy - iy)];
        const g = (a, b) => v[((b + ay) % ay) * ax + ((a + ax) % ax)];
        sum[y * N + x] +=
          k *
          ((g(ix, iy) * (1 - u) + g(ix + 1, iy) * u) * (1 - w) +
            (g(ix, iy + 1) * (1 - u) + g(ix + 1, iy + 1) * u) * w);
      }
  }
  const lo = 0.72;
  const hi = 2.13;
  const out = Uint8Array.from(sum, (v) => Math.max(0, Math.min(255, ((v - lo) / (hi - lo)) * 255)));
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return t;
};

export const texture = (gl, src, { mips = true, flip = false } = {}) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  return t;
};

export class Painter {
  constructor(gl) {
    this.gl = gl;
    this.prog = make(gl, VERT, FRAG);
    this.under = make(gl, UNDER_V, UNDER_F);
    this.hair = bristles(gl);
    this.none = gl.createVertexArray();
    this.fields = new Map();
  }

  // One small direction field for each of the four kinds of brush, shared
  // by all the pictures. Only the red and green channels carry a direction.
  field(flow) {
    if (this.fields.has(flow)) return this.fields.get(flow);
    const { gl } = this,
      fw = 96,
      fh = 64;
    const dirs = new Uint8Array(fw * fh * 2);
    for (let y = 0, at = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const a = flow(x / (fw - 1), y / (fh - 1));
        dirs[at++] = 128 + 127 * Math.cos(a);
        dirs[at++] = 128 + 127 * Math.sin(a);
      }
    }
    const dir = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, dir);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, fw, fh, 0, gl.RG, gl.UNSIGNED_BYTE, dirs);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.fields.set(flow, dir);
    return dir;
  }

  /**
   * guide: a canvas. flow(x, y) in 0…1: the way the hand moves there, as an angle.
   * passes: [{ long, wide, count, wander, follow, worth, anyway, vary, dry, strong, cross, rag }], sizes in pixels of the guide.
   * Gives back { tex, w, h, left }. The picture is there at once, thinly; `more(picture, strokes)` paints on until `left` is 0.
   */
  begin({ guide, flow, passes, seed = 1 }) {
    const { gl } = this;
    const [w, h] = [guide.width, guide.height];
    const src = texture(gl, guide);
    const dir = this.field(flow);
    const out = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, out);
    gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA8, w, h);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(this.none);
    gl.disable(gl.BLEND);
    gl.useProgram(this.under.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.uniform1i(this.under.u('guide'), 0);
    gl.uniform2f(this.under.u('size'), w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, out);
    gl.generateMipmap(gl.TEXTURE_2D);
    return {
      tex: out,
      w,
      h,
      fb,
      src,
      dir,
      passes,
      seed,
      pass: 0,
      laid: 0,
      left: passes.reduce((n, p) => n + p.count, 0),
    };
  }

  /** Lay up to `most` strokes more. */
  more(job, most = Infinity) {
    const { gl, prog } = this;
    if (!job.left) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, job.fb);
    gl.viewport(0, 0, job.w, job.h);
    gl.bindVertexArray(this.none);
    gl.useProgram(prog.p);
    [job.src, job.dir, this.hair].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.uniform1i(prog.u('guide'), 0);
    gl.uniform1i(prog.u('flow'), 1);
    gl.uniform1i(prog.u('bristle'), 2);
    gl.uniform2f(prog.u('size'), job.w, job.h);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const pass = job.pass;
    for (let room = most; room > 0 && job.pass < job.passes.length;) {
      const p = job.passes[job.pass];
      const n = Math.min(room, p.count - job.laid);
      gl.uniform1f(prog.u('seed'), job.seed + job.pass * 13.7);
      gl.uniform1i(prog.u('first'), job.laid);
      gl.uniform4f(prog.u('dab'), p.long, p.wide, p.wander ?? 0.5, p.follow ?? 0.8);
      gl.uniform3f(prog.u('pick'), p.worth ?? 0, p.anyway ?? 1, p.vary ?? 0.08);
      gl.uniform4f(prog.u('lay'), p.dry ?? 0.5, p.strong ?? 1, p.cross ?? 0.2, p.rag ?? 1.5);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, n);
      job.laid += n;
      job.left -= n;
      room -= n;
      if (job.laid >= p.count) {
        job.pass++;
        job.laid = 0;
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, job.tex);
    if (job.pass !== pass) gl.generateMipmap(gl.TEXTURE_2D);
    if (job.left) return;
    gl.deleteFramebuffer(job.fb);
    gl.deleteTexture(job.src);
    job.src = job.dir = job.fb = null;
  }

  drop(job) {
    const { gl } = this;
    for (const t of [job.tex, job.src]) if (t) gl.deleteTexture(t);
    if (job.fb) gl.deleteFramebuffer(job.fb);
  }
}
