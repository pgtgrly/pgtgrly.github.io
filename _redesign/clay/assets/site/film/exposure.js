/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture on film. While something moves there is one quick picture for each pose, and the lens is imitated afterwards.
// As soon as everything holds, the shutter stays open: samples are added up, each through another point of the lens
// and with light from another part of the room, and they fade in over the quick picture.
// The quick picture may be a small one. A sample is always full size, but a slow machine takes it in strips, so that
// whoever starts to scroll never waits for one to be finished.
import * as T from '../kit/three.min.js';
import { light, LAYER } from './stuff.js';
import { pass, target } from './skin.js';
import { halton } from './lamps.js';

const round = (u, v) => {
  // from a square to a circle, evenly
  const a = u * 2 - 1,
    b = v * 2 - 1;
  if (!a && !b) return [0, 0];
  const [r, t] =
    Math.abs(a) > Math.abs(b) ? [a, (Math.PI / 4) * (b / a)] : [b, Math.PI / 2 - (Math.PI / 4) * (a / b)];
  return [r * Math.cos(t), r * Math.sin(t)];
};
const v = new T.Vector3(),
  x = new T.Vector3(),
  y = new T.Vector3();

// half as big, with how blurred each point is: minus in front of what is sharp, plus behind it
const HALF = `uniform sampler2D a, z; uniform vec2 px; uniform vec4 lens;
float off(vec2 p) { float d = texture(z, p).r * 2. - 1., far = 2. * lens.x * lens.y / (lens.y + lens.x - d * (lens.y - lens.x)); return clamp(lens.w * (1. / lens.z - 1. / far), -1., 1.); }
void main() { vec3 c = vec3(0.); float w = 0., k = 0.; for (int i = 0; i < 4; i++) { vec2 p = vUv + (vec2(i & 1, i >> 1) - .5) * px; float o = off(p); vec3 s = texture(a, p).rgb; float q = 1. / (1. + max(s.r, max(s.g, s.b)) * .3); c += s * q; w += q; k = abs(o) > abs(k) ? o : k; } o = vec4(c / w, k); }`;
const GATHER = `uniform sampler2D a; uniform vec2 px; uniform float most;
void main() { vec4 m = texture(a, vUv); vec3 c = m.rgb; float w = 1., big = abs(m.a), n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) * 6.2832, front = 0.;
  for (int i = 0; i < 26; i++) { float r = sqrt((float(i) + .5) / 26.), t = float(i) * 2.39996 + n; vec4 s = texture(a, vUv + vec2(cos(t), sin(t)) * r * most * px); float k = abs(s.a); if (s.a > m.a) k = min(k, big * 1.6 + .02);
    float in_ = smoothstep(r - .14, r + .06, k); c += s.rgb * in_; w += in_; if (s.a < 0.) front += in_; }
  o = vec4(c / w, max(big, front / 26. * 1.6)); }`;
// the blurred parts over the sharp ones. Without smoothing by the graphics chip, edges get a little here
const LAY = `uniform sampler2D a, b; uniform vec2 px; uniform float even; void main() { vec4 s = (texture(b, vUv + px * vec2(1.5, .5)) + texture(b, vUv + px * vec2(-.5, 1.5)) + texture(b, vUv + px * vec2(-1.5, -.5)) + texture(b, vUv + px * vec2(.5, -1.5))) * .25; vec2 e = px * even; vec3 c = (texture(a, vUv + e).rgb + texture(a, vUv - e).rgb + texture(a, vUv + e * vec2(1., -1.)).rgb + texture(a, vUv - e * vec2(1., -1.)).rgb) * .25; o = vec4(mix(c, s.rgb, smoothstep(.03, .16, s.a)), 1.); }`;

export class Film {
  constructor(gl, lamps, { smooth = 4 } = {}) {
    Object.assign(this, { gl, lamps, smooth, n: 0, strips: 1, strip: 0, eye: new T.PerspectiveCamera() });
    const no = { value: null };
    this.halve = pass(HALF, {
      a: { ...no },
      z: { ...no },
      px: { value: new T.Vector2() },
      lens: { value: new T.Vector4() },
    });
    this.gather = pass(GATHER, { a: { ...no }, px: { value: new T.Vector2() }, most: { value: 1 } });
    this.lay = pass(LAY, { a: { ...no }, b: { ...no }, px: { value: new T.Vector2() }, even: { value: 0 } });
    this.mix = pass(
      'uniform sampler2D a, b; uniform float k; void main() { o = mix(texture(a, vUv), texture(b, vUv), k); }',
      { a: { ...no }, b: { ...no }, k: { value: 1 } },
    );
    this.add = pass(
      'uniform sampler2D a, b; uniform float k; void main() { o = mix(texture(a, vUv), texture(b, vUv), k); }',
      { a: { ...no }, b: { ...no }, k: { value: 1 } },
    );
  }
  // scale: how big the quick picture is, next to the finished one
  resize(w, h, scale = 1) {
    for (const t of [this.one, this.sum, this.was, this.both]) t?.dispose();
    Object.assign(this, { w, h, n: 0, one: null, sum: null, was: null, both: null });
    this.quicken(scale);
  }
  // During a scroll, only the fast picture is needed. Allocate the longer
  // exposure when the camera actually comes to rest.
  negatives() {
    const { w, h } = this;
    this.one = target(w, h, { depthBuffer: true, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    this.sum = target(w, h);
    this.was = target(w, h);

    this.one.scissorTest = true;
  }
  quicken(scale) {
    for (const t of [this.sharp, this.quick, this.half, this.wide]) t?.dispose();
    const w = Math.round(this.w * scale),
      h = Math.round(this.h * scale);
    this.sharp = target(w, h, { depthBuffer: true, samples: this.smooth });
    this.sharp.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    this.quick = target(w, h);
    this.half = target(Math.max(1, w >> 1), Math.max(1, h >> 1));
    this.wide = target(this.half.width, this.half.height);
  }
  shoot(cam, to) {
    const { gl } = this;
    cam.layers.set(LAYER.still);
    cam.layers.enable(LAYER.ghost);
    cam.layers.enable(LAYER.live);
    gl.setClearColor(0x000000, 1);
    gl.setRenderTarget(to);
    gl.render(this.lamps.scene, cam);
  }
  // one picture, now. lens: { sharp: how far away is in focus, open: how wide the lens is }
  snap(cam, lens) {
    const { gl, halve, gather, lay } = this,
      { width: w, height: h } = this.sharp;
    this.n = this.strip = 0;
    light.tick.value = 0;
    cam.updateMatrixWorld();
    this.shoot(cam, this.sharp);
    const size = lens.open * cam.projectionMatrix.elements[5] * h * 0.5, // pixels of blur for one step of 1 / distance
      most = Math.min(h * 0.035, 44);
    halve.u.a.value = this.sharp.texture;
    halve.u.z.value = this.sharp.depthTexture;
    halve.u.px.value.set(1 / w, 1 / h);
    halve.u.lens.value.set(cam.near, cam.far, lens.sharp, size / most);
    halve.run(gl, this.half);
    gather.u.a.value = this.half.texture;
    gather.u.px.value.set(1 / w, 1 / h);
    gather.u.most.value = most;
    gather.run(gl, this.wide);
    lay.u.a.value = this.sharp.texture;
    lay.u.b.value = this.wide.texture;
    lay.u.px.value.set(1 / w, 1 / h);
    lay.u.even.value = this.smooth ? 0 : 0.5;
    lay.run(gl, this.quick);
    return this.quick.texture;
  }
  // one more sample of a picture that holds still, or one strip of it. The sum so far when a sample is done, or else null
  expose(cam, lens) {
    if (!this.one) this.negatives();
    const { gl, eye, add, one } = this;
    if (!this.strip) this.focus(cam, lens);
    const from = Math.round((this.h * this.strip) / this.strips),
      to = Math.round((this.h * ++this.strip) / this.strips);
    one.scissor.set(0, from, this.w, to - from);
    this.shoot(eye, one);
    if (this.strip < this.strips) return null;
    this.strip = 0;
    add.u.a.value = this.was.texture;
    add.u.b.value = one.texture;
    add.u.k.value = 1 / ++this.n;
    add.run(gl, this.sum);
    [this.sum, this.was] = [this.was, this.sum];
    return this.was.texture;
  }
  // the next point of the lens to look through, and the next part of the room for light to come from
  focus(cam, lens) {
    const { eye } = this,
      i = this.n + 1,
      h = (b) => halton(i + 11, b),
      [a, b] = round(h(2), h(3)),
      dx = a * lens.open,
      dy = b * lens.open;
    this.lamps.stray(i + 4);
    light.tick.value = (i * 0.618) % 1;
    eye.copy(cam, false);
    eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false;
    x.setFromMatrixColumn(cam.matrixWorld, 0);
    y.setFromMatrixColumn(cam.matrixWorld, 1);
    eye.matrixWorld.copy(cam.matrixWorld);
    v.setFromMatrixPosition(cam.matrixWorld).addScaledVector(x, dx).addScaledVector(y, dy);
    eye.matrixWorld.setPosition(v);
    eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    const P = eye.projectionMatrix.elements;
    P[8] -= (P[0] * dx) / lens.sharp + ((h(5) - 0.5) * 2) / this.w;
    P[9] -= (P[5] * dy) / lens.sharp + ((h(7) - 0.5) * 2) / this.h;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  }
  // the quick picture giving way to the long exposure
  blend(tex, k) {
    if (k >= 1) return tex;
    this.both ??= target(this.w, this.h);
    const { u } = this.mix;
    u.a.value = this.quick.texture;
    u.b.value = tex;
    u.k.value = k;
    this.mix.run(this.gl, this.both);
    return this.both.texture;
  }
}
