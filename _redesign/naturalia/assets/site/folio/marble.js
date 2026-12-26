/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The endpaper, floated live. Colours are let fall on a bath one drop after another and push each other aside; then combs are drawn
// through them. A liquid like this can be run backwards: for every place of the paper one asks where it was before each stroke.
import { program } from './gl.js';
import { dice, smooth } from './sums.js';

const DROPS = 58;
const INKS = ['#7d2030', '#23395a', '#e7a63a', '#f2e6c8', '#2e6b60', '#1f1a1c'];
const FALL = 0.055; // seconds from one drop to the next
const COMB = [1.3, 1.2, 1.5]; // seconds each comb takes
const FIELD = 3; // dots of the bath to one of the map that remembers what the visitor has drawn

const V = `out vec2 vK; void main() { vK = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(vK * 2. - 1., 0., 1.); }`;
// where every place has been moved from by the stylus
const FIELD_F = `
in vec2 vK; out vec4 o; uniform sampler2D uField; uniform vec4 uStroke; uniform float uWide, uReach;
void main() { vec2 p = vK * vec2(uWide, 1.), a = uStroke.xy, m = uStroke.zw; float h = clamp(dot(p - a, m) / max(dot(m, m), 1e-9), 0., 1.), d = length(p - a - m * h) / uReach;
  vec2 back = m * 1.0 / (1. + d * d * d); o = texture(uField, (p - back) / vec2(uWide, 1.)) + vec4(-back, 0., 0.); }`;
const BATH_F = `
in vec2 vK; out vec4 o; uniform sampler2D uField; uniform vec4 uDrops[${DROPS}]; uniform vec3 uInks[${INKS.length}], uCombs; uniform float uWide, uFine; uniform vec2 uDot;
float tines(float x, float s) { return abs(mod(x + s * .5, s) - s * .5); }
vec3 bath(vec2 p) {
  p += texture(uField, p / vec2(uWide, 1.)).xy;
  // backwards: the fine comb across, then the wide one down and up
  if (uCombs.z > 0.) { float d = tines(p.y + .006, uFine); p.x += uCombs.z * .16 / (1. + d / (uFine * .16)); p.x += uCombs.z * .012 * sin(p.y * 9.); }
  if (uCombs.y > 0.) { float d = tines(p.x + .075, .15); p.y += uCombs.y * .3 / (1. + d / .022); }
  if (uCombs.x > 0.) { float d = tines(p.x, .15); p.y -= uCombs.x * .3 / (1. + d / .022); }
  for (int i = ${DROPS - 1}; i >= 0; i--) { vec4 w = uDrops[i]; if (w.z <= 0.) continue; vec2 d = p - w.xy; float q = dot(d, d), r = w.z * w.z; if (q < r) { return uInks[int(w.w)] * (.96 + .06 * smoothstep(.5, 1., q / r)); } p = w.xy + d * sqrt(1. - r / q); }
  return uInks[3]; }
void main() { vec2 p = vK * vec2(uWide, 1.); vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += bath(p + (vec2(i & 1, i >> 1) - .5) * .5 * uDot * vec2(uWide, 1.)); o = vec4(c * .25, 1.); }`;

export class Marble {
  constructor(press) {
    const { gl } = press;
    Object.assign(this, { press, gl, clock: -1, calm: false, w: 0, h: 0 });
    this.floats = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    this.bath = program(gl, V, BATH_F);
    this.map = program(gl, V, FIELD_F);
    const r = dice(31);
    // small ones last; the same colour never twice running
    this.drops = Array.from({ length: DROPS }, (_, i) => [
      r(),
      0.02 + 0.96 * r(),
      (0.21 - 0.11 * (i / DROPS)) * (0.7 + 0.6 * r()),
      [0, 1, 2, 3, 4, 3, 0, 5][i % 8],
    ]);
    this.inks = new Float32Array(
      INKS.flatMap((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)),
    );
    this.data = new Float32Array(DROPS * 4);
  }
  target(w, h, float) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const fine = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, w, h, fine };
  }
  // rect: where it lies on the page. D: dots to a point
  measure(rect, D) {
    this.rect = rect;
    const k = Math.min(D, 1.5);
    const [w, h] = [Math.round(rect[2] * k), Math.round(rect[3] * k)];
    if (w === this.w && h === this.h) return;
    [this.w, this.h, this.wide] = [w, h, rect[2] / rect[3]];
    for (const o of [this.out, ...(this.fields ?? [])])
      if (o) (this.gl.deleteTexture(o.t), this.gl.deleteFramebuffer(o.f));
    this.out = this.target(w, h);
    this.fields = this.floats
      ? [0, 1].map(() => this.target(Math.ceil(w / FIELD), Math.ceil(h / FIELD), true))
      : null;
    if (this.fields && !this.fields[0].fine) this.fields = null;
    this.stale = true;
  }
  finish() {
    this.clock = 99;
    this.stale = true;
  }
  get ends() {
    return DROPS * FALL + 0.7 + COMB[0] + COMB[1] + COMB[2];
  }
  tick(dt) {
    if (this.clock < 0 || this.clock > this.ends + 0.2) return this.stale;
    this.clock += dt;
    this.stale = true;
    return true;
  }
  // the visitor's stylus, from here to there, in parts of its height
  draw(ax, ay, bx, by) {
    if (!this.fields || this.clock < this.ends) return false;
    const { gl, press } = this;
    const { p, at } = this.map;
    const [from, to] = this.fields;
    gl.useProgram(p);
    gl.bindVertexArray(press.empty);
    gl.disable(gl.BLEND);
    gl.uniform1i(at.uField, 0);
    press.bind(0, from.t);
    gl.uniform4f(at.uStroke, ax, ay, bx - ax, by - ay);
    gl.uniform1f(at.uWide, this.wide);
    gl.uniform1f(at.uReach, 0.028);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
    gl.viewport(0, 0, to.w, to.h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.fields.reverse();
    this.stale = true;
    return true;
  }
  float() {
    if (!this.stale || !this.out) return false;
    this.stale = false;
    const { gl, press, clock } = this;
    const { p, at } = this.bath;
    const step = this.wide;
    this.drops.forEach(([x, y, r, ink], i) => {
      const k = Math.max(0, 1 - Math.exp(-Math.max(0, clock - i * FALL) * 3.2));
      this.data.set([x * step, y, r * k * Math.min(1, Math.sqrt(step / 1.5) * 1.1), ink], i * 4);
    });
    let at0 = DROPS * FALL + 0.7;
    const combs = COMB.map((long) => smooth(at0, (at0 += long), clock));
    gl.useProgram(p);
    gl.bindVertexArray(press.empty);
    gl.disable(gl.BLEND);
    gl.uniform1i(at.uField, 0);
    press.bind(0, this.fields?.[0].t ?? press.blank);
    gl.uniform4fv(at.uDrops, this.data);
    gl.uniform3fv(at.uInks, this.inks);
    gl.uniform3f(at.uCombs, ...combs);
    gl.uniform1f(at.uWide, this.wide);
    gl.uniform1f(at.uFine, 24 / this.rect[3]);
    gl.uniform2f(at.uDot, 1 / this.out.w, 1 / this.out.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.out.f);
    gl.viewport(0, 0, this.out.w, this.out.h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }
}
