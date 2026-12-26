/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamps, and one big map of what each of them sees. Things that stand still are drawn into a map that is kept;
// whatever moves is drawn over a copy of it, once for each pose.
import * as T from '../kit/three.min.js';
import { light, met, shade, BOUNCE, LAYER } from './stuff.js';

const SEES = 40; // pixels across, for the look at what a lamp lights and passes on
const WAYS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 0, 1],
  [0, 0, -1],
  [0, -1, 0],
];
// where each view is on the map, in units
const PLACE = {
  key: [0, 0, 2],
  rim: [2, 0, 1],
  star: [
    [3, 0, 0.5],
    [3.5, 0, 0.5],
    [3, 0.5, 0.5],
    [3.5, 0.5, 0.5],
    [2, 1, 0.5],
  ],
  dome: [
    [3, 1, 1],
    [0, 2, 1],
    [1, 2, 1],
    [2, 2, 1],
    [3, 2, 1],
  ],
};
// the round of the sky in five parts: how high, which way round, and how much of the whole
const PARTS = [
  [0.5, 1, -0.75, 0],
  [0.5, 1, 0, 0.75],
  [0.04, 0.5, -0.75, -0.25],
  [0.04, 0.5, -0.25, 0.25],
  [0.04, 0.5, 0.25, 0.75],
].map(([lo, hi, from, to]) => ({ lo, hi, from, to, share: (hi - lo) * (to - from) }));

export const halton = (i, b) => {
  let f = 1,
    r = 0;
  for (; i > 0; i = Math.floor(i / b)) r += (f /= b) * (i % b);
  return r;
};
const v = new T.Vector3(),
  tint = new T.Color();
// how bright an ordinary room with one big soft window is, in one direction
export const indoors = (d, out) => {
  const k = d.x * -0.55 + d.y * 0.62 + d.z * 0.56,
    box = Math.max(0, Math.min(1, (k - 0.72) / 0.22)),
    cool = Math.max(0, Math.min(1, (d.x * 0.85 + d.y * 0.3 + d.z * 0.42 - 0.55) / 0.4));
  return out.setRGB(
    0.07 + 1.25 * box + 0.12 * cool,
    0.06 + box + 0.17 * cool,
    0.055 + 0.72 * box + 0.25 * cool,
  );
};

// a number out of a picture with 16 bits for each
const f = (h) => {
  const e = (h >> 10) & 31,
    m = h & 1023,
    v = e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * (m / 1024);
  return h & 32768 ? -v : v;
};
export class Lamps {
  constructor(gl, { unit = 768 } = {}) {
    const make = () => {
      const t = new T.WebGLRenderTarget(unit * 4, unit * 3, {
        format: T.RedFormat,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
      });
      t.depthTexture = new T.DepthTexture(unit * 4, unit * 3, T.UnsignedIntType);
      t.scissorTest = true;
      return t;
    };
    Object.assign(this, { gl, unit, kept: make(), now: make(), strayed: false, on: 1 });
    this.none = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.none.needsUpdate = true;
    this.key = new T.PerspectiveCamera(40, 1, 1, 20);
    this.rim = new T.PerspectiveCamera(40, 1, 1, 20);
    this.star = WAYS.map(() => new T.PerspectiveCamera(90, 1, 0.05, 12));
    this.dome = PARTS.map(() => new T.OrthographicCamera(-1, 1, 1, -1, 0, 4));
    this.sees = new T.WebGLRenderTarget(SEES, SEES, {
      count: 3,
      type: T.HalfFloatType,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    });
    const rect = (u, [x, y, s]) => u.set(x / 4, y / 3, s / 4, s / 3);
    rect(light.keyR.value, PLACE.key);
    rect(light.rimR.value, PLACE.rim);
    PLACE.star.forEach((p, i) => rect(light.starR.value[i], p));
    PLACE.dome.forEach((p, i) => rect(light.domeR.value[i], p));
    this.points = [];
  }
  /* rig: { key, rim, flame, day, sky, fill, heart, reach }. key and rim: { at, to, wide, size, power, tone }, flame: { at, size, power, tone } */
  set(scene, rig) {
    this.scene = scene;
    this.rig = rig;
    for (const [name, l] of [
      ['key', rig.key],
      ['rim', rig.rim],
    ]) {
      const eye = this[name];
      eye.fov = l.wide;
      eye.position.set(...l.at);
      eye.near = 1;
      eye.far = l.far ?? 20;
      eye.lookAt(...l.to);
      eye.updateProjectionMatrix();
      eye.updateMatrixWorld();
      light[`${name}M`].value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
      light[`${name}At`].value.set(...l.at, eye.far);
      eye.getWorldDirection(v);
      light[`${name}To`].value.set(...v, Math.cos((l.wide * Math.PI) / 360));
    }
    light.blur.value.set(
      (rig.key.size ?? 0.6) / (2 * Math.tan((rig.key.wide * Math.PI) / 360)),
      rig.flame?.soft ?? 0.02,
    );
    this.flame(rig.flame?.at);
    PARTS.forEach((p, i) => this.aim(i, 0.5, 0.5));
    this.power();
    this.keep();
  }
  // the big lamp turned to something else. What it lights there is one patch, which passes light on
  swing(to, normal, tone) {
    const { key } = this,
      { maps } = light;
    this.rig.key.to = to;
    key.lookAt(...to);
    key.updateMatrixWorld();
    light.keyM.value.multiplyMatrices(key.projectionMatrix, key.matrixWorldInverse);
    key.getWorldDirection(v);
    light.keyTo.value.set(...v, light.keyTo.value.w);
    const { scene } = this,
      was = scene.overrideMaterial;
    scene.overrideMaterial = shade;
    this.view(this.kept, key, PLACE.key, LAYER.still, true);
    scene.overrideMaterial = was;
    maps.value = this.now.depthTexture;
    this.points.forEach((p, i) => {
      if (p.power !== 'key') return;
      Object.assign(p, { at: to, to: normal, tone: tone.map((c) => c / 3), many: 1, near: 0.4, all: [] });
      this.pass(i, p);
    });
  }
  // the flame can be carried about
  flame(at) {
    if (!at) return;
    light.starAt.value.set(...at, 12);
    this.star.forEach((eye, i) => {
      const [x, y, z] = WAYS[i];
      eye.up.set(0, i === 4 ? 0 : 1, i === 4 ? 1 : 0);
      eye.position.set(...at);
      eye.lookAt(at[0] + x, at[1] + y, at[2] + z);
      eye.updateMatrixWorld();
      light.starM.value[i].multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    });
  }
  // how much each lamp gives. `on` dims the whole set
  power(on = this.on) {
    this.on = on;
    const { key, rim, flame, fill, day = 0.5 } = this.rig,
      glow = this.glow ?? 1;
    light.keyC.value.setRGB(...key.tone).multiplyScalar(key.power * on);
    light.rimC.value.setRGB(...rim.tone).multiplyScalar(rim.power * on);
    if (flame)
      light.starC.value.setRGB(...flame.tone).multiplyScalar(flame.power * glow * (flame.own ? 1 : on));
    else light.starC.value.setRGB(0, 0, 0);
    light.fill.value.setRGB(...(fill ?? [0.03, 0.022, 0.018])).multiplyScalar(on);
    this.day = day * on;
    this.dome.forEach((_, i) => this.sky(i));
    this.points.forEach((p, i) => this.pass(i, p));
  }
  aim(i, a, b) {
    const p = PARTS[i],
      { heart, reach } = this.rig,
      c = p.lo + (p.hi - p.lo) * a,
      t = (p.from + (p.to - p.from) * b) * Math.PI,
      q = Math.sqrt(1 - c * c),
      eye = this.dome[i];
    v.set(Math.sin(t) * q, c, Math.cos(t) * q);
    eye.left = eye.bottom = -reach;
    eye.right = eye.top = reach;
    eye.far = reach * 4;
    eye.updateProjectionMatrix();
    eye.position.set(...heart).addScaledVector(v, reach * 2);
    eye.up.set(0, 0, -1);
    eye.lookAt(...heart);
    eye.updateMatrixWorld();
    light.domeM.value[i].multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    light.domeTo.value[i].set(v.x, v.y, v.z, reach * 4);
  }
  sky(i) {
    const d = light.domeTo.value[i],
      out = light.domeC.value[i];
    (this.rig.sky ?? indoors)(d, out);
    out.multiplyScalar(PARTS[i].share * this.day);
  }
  view(target, eye, [x, y, s], layer, clear) {
    const { gl, unit } = this;
    target.viewport.set(x * unit, y * unit, s * unit, s * unit);
    target.scissor.copy(target.viewport);
    eye.layers.set(layer);
    gl.autoClear = clear;
    gl.setRenderTarget(target);
    gl.render(this.scene, eye);
    gl.autoClear = true;
  }
  // every view, or only those in `some`
  views(target, layer, clear) {
    const { scene } = this,
      was = scene.overrideMaterial;
    scene.overrideMaterial = shade;
    this.view(target, this.key, PLACE.key, layer, clear);
    this.view(target, this.rim, PLACE.rim, layer, clear);
    if (this.rig.flame) this.star.forEach((eye, i) => this.view(target, eye, PLACE.star[i], layer, clear));
    this.dome.forEach((eye, i) => this.view(target, eye, PLACE.dome[i], layer, clear));
    scene.overrideMaterial = was;
  }
  keep() {
    this.home();
    this.views(this.kept, LAYER.still, true);
    this.fresh();
    this.look();
  }
  // a new pose: what stands still from the kept map, and what moved on top
  fresh() {
    this.home();
    const { gl, unit } = this,
      x = gl.getContext(),
      fb = (t) => gl.properties.get(t).__webglFramebuffer;
    if (!fb(this.now)) gl.initRenderTarget(this.now);
    gl.setRenderTarget(null);
    gl.state.bindFramebuffer(x.READ_FRAMEBUFFER, fb(this.kept));
    gl.state.bindFramebuffer(x.DRAW_FRAMEBUFFER, fb(this.now));
    gl.state.setScissorTest(false);
    x.blitFramebuffer(0, 0, unit * 4, unit * 3, 0, 0, unit * 4, unit * 3, x.DEPTH_BUFFER_BIT, x.NEAREST);
    gl.state.bindFramebuffer(x.READ_FRAMEBUFFER, null);
    gl.state.bindFramebuffer(x.DRAW_FRAMEBUFFER, null);
    this.views(this.now, LAYER.live, false);
    light.maps.value = this.now.depthTexture;
  }
  // the light of the room from the five usual directions again
  home() {
    if (!this.strayed) return;
    this.strayed = false;
    PARTS.forEach((_, i) => (this.aim(i, 0.5, 0.5), this.sky(i)));
    this.points.forEach((p, i) => this.pass(i, p));
  }
  // for one more exposure: light from a direction nobody has looked in yet
  stray(n) {
    const i = n % PARTS.length,
      j = Math.floor(n / PARTS.length) + 3;
    this.strayed = true;
    this.aim(i, halton(j, 2), halton(j, 3));
    this.sky(i);
    const { scene } = this,
      eye = this.dome[i];
    scene.overrideMaterial = shade;
    this.view(this.now, eye, PLACE.dome[i], LAYER.still, true);
    this.view(this.now, eye, PLACE.dome[i], LAYER.live, false);
    scene.overrideMaterial = null;
    this.points.forEach((p, k) => {
      const one = p.all[Math.floor(halton(n * 3 + k * 7 + 5, 5) * p.all.length)] ?? null;
      if (one) this.pass(k, { ...one, many: p.all.length, near: 0.09 });
    });
  }
  // which places the lamps light, and what colour of light those pass on
  look() {
    const { gl, scene, rig } = this,
      read = [0, 1, 2].map(() => new Uint16Array(SEES * SEES * 4)),
      take = (eye, cells, flux, power) => {
        light.maps.value = this.none;
        eye.layers.set(LAYER.still);
        eye.layers.enable(LAYER.live);
        gl.setClearColor(0x000000, 0);
        gl.setRenderTarget(this.sees);
        gl.render(scene, eye);
        read.forEach((to, i) => gl.readRenderTargetPixels(this.sees, 0, 0, SEES, SEES, to, undefined, i));
        return cells.map(([x0, y0, x1, y1]) => {
          const all = [];
          for (let y = Math.floor(y0 * SEES); y < y1 * SEES; y++)
            for (let x = Math.floor(x0 * SEES); x < x1 * SEES; x++) {
              const o = (y * SEES + x) * 4;
              if (f(read[0][o + 3]) < 0.5) {
                all.push(null);
                continue;
              }
              const k = flux(((x + 0.5) / SEES) * 2 - 1, ((y + 0.5) / SEES) * 2 - 1);
              all.push({
                at: [0, 1, 2].map((c) => f(read[2][o + c])),
                to: [0, 1, 2].map((c) => f(read[1][o + c])),
                tone: [0, 1, 2].map((c) => f(read[0][o + c]) * k),
                power,
              });
            }
          const lit = all.filter(Boolean),
            sum = (key) =>
              [0, 1, 2].map((c) =>
                lit.reduce(
                  (s, p) => s + p[key][c] * (key === 'tone' ? 1 : p.tone[0] + p.tone[1] + p.tone[2]),
                  0,
                ),
              ),
            whole = lit.reduce((s, p) => s + p.tone[0] + p.tone[1] + p.tone[2], 0) || 1,
            at = sum('at').map((q) => q / whole),
            spread =
              lit.reduce((s, p) => s + Math.hypot(...p.at.map((q, c) => q - at[c])), 0) / (lit.length || 1),
            to = sum('to'),
            l = Math.hypot(...to) || 1;
          return {
            at,
            to: to.map((q) => q / l),
            tone: sum('tone'),
            many: 1,
            near: Math.max(0.2, spread * spread),
            power,
            all,
          };
        });
      },
      half = [
        [0, 0, 0.5, 0.5],
        [0.5, 0, 1, 0.5],
        [0, 0.5, 1, 1],
      ],
      tan = Math.tan((rig.key.wide * Math.PI) / 360),
      edge = Math.cos((rig.key.wide * Math.PI) / 360),
      cone = (x, y) => {
        const c = 1 / Math.sqrt(1 + (x * x + y * y) * tan * tan),
          k = Math.max(0, Math.min(1, (c - edge) / ((1 - edge) * 0.55)));
        return ((4 * tan * tan) / (SEES * SEES)) * c * c * c * k * k * (3 - 2 * k);
      },
      round = (x, y) => (4 / (SEES * SEES)) * Math.pow(1 + x * x + y * y, -1.5);
    const dressed = [];
    scene.traverseVisible((o) => {
      if (!o.isMesh) return;
      dressed.push([o, o.material]);
      o.material = met(o.material);
    });
    if (rig.flame) {
      const s = this.star,
        one = [[0, 0, 1, 1]];
      this.points = [
        ...take(this.key, [...half, [0.25, 0.25, 0.75, 0.75]].slice(0, 3), cone, 'key'),
        ...[4, 0, 1, 2, 3].flatMap((i) => take(s[i], one, round, 'star')),
      ];
    } else
      this.points = take(
        this.key,
        [0, 1].flatMap((j) => [0, 1, 2, 3].map((i) => [i / 4, j / 2, (i + 1) / 4, (j + 1) / 2])),
        cone,
        'key',
      );
    for (const [o, m] of dressed) o.material = m;
    this.points = this.points.slice(0, BOUNCE);
    light.maps.value = this.now.depthTexture;
    this.points.forEach((p, i) => this.pass(i, p));
  }
  pass(i, p) {
    const c = p.power === 'key' ? light.keyC.value : light.starC.value;
    light.passP.value[i].set(...p.at, p.near);
    light.passN.value[i].set(...p.to);
    tint.setRGB(...p.tone).multiplyScalar(p.many * 1.15);
    light.passC.value[i].copy(tint).multiply(c);
  }
}
