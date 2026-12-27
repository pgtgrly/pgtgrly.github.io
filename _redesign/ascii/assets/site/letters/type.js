/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A camera that sees in letters. The place is drawn small and never shown; each cell of the page looks at its own bit of it
// and picks a sign.
import * as T from '../kit/three.min.js';
import { DAY, NIGHT } from '../inks.js';
import { body, loaded } from '../faces.js';
import { code, fount } from './fount.js';
import { LINES, SLOTS } from './kinds.js';
import { CELL, PAPER, PRINT, PRINTED, SX, SY } from './shaders.js';

await loaded;

const hex = (s) => {
  const n = parseInt(s.slice(1), 16);
  return new T.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
const fours = (n) => ({ value: Array.from({ length: n }, () => new T.Vector4()) });
const uniforms = () => ({
  tA: { value: null },
  tB: { value: null },
  tC: { value: null },
  tText: { value: null },
  tLine: { value: null },
  tOver: { value: null },
  tAtlas: { value: null },
  uCells: { value: new T.Vector2() },
  uCell: { value: new T.Vector2() },
  uRes: { value: new T.Vector2() },
  uH: { value: 0 }, // what is left over under the last row
  uTime: { value: 0 },
  uFront: { value: 0 },
  uRain: { value: 0 },
  uAspect: { value: 1.8 },
  uSlot: fours(SLOTS),
  uHole: fours(8),
  uHoleA: { value: new Float32Array(8) },
  uTyping: { value: new T.Vector3(-1, 0, 0) }, // the page being typed, and the line and place it has got to
  uBang: { value: 99 },
  uBangP: { value: new T.Vector2() },
  uRing: fours(4),
  uPaper: { value: [hex(DAY.paper), hex(NIGHT.paper)] },
  uInk: { value: [...DAY.ink, ...NIGHT.ink].map(hex) },
});
const alone = (geometry, material) => {
  const scene = new T.Scene();
  const o = new T.Mesh(geometry, material);
  o.frustumCulled = false;
  scene.add(o);
  return scene;
};
const NEAREST = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false };
const ALL_OVER = 'precision highp float;in vec3 position;void main(){gl_Position=vec4(position,1.);}';

export class Type {
  constructor(canvas, { keep }) {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no WebGL 2');
    const r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: keep,
    });
    r.autoClear = false;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.info.autoReset = false;
    r.debug.onShaderError = (gl, program, vertex, fragment) => {
      console.info(gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment));
      this.broken = true;
    };
    this.r = r;
    this.U = uniforms();
    this.atlas = document.createElement('canvas');
    this.pages = [];
    this.programs();
  }
  programs() {
    const raw = (vertexShader, fragmentShader, more = {}) =>
      new T.RawShaderMaterial({
        glslVersion: '300 es',
        vertexShader,
        fragmentShader,
        uniforms: this.U,
        depthTest: false,
        depthWrite: false,
        ...more,
      });
    const whole = new T.BufferGeometry();
    whole.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    );
    const cell = new T.InstancedBufferGeometry();
    cell.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3),
    );
    cell.setIndex([0, 1, 2, 0, 2, 3]);
    this.quads = cell;
    this.choose = alone(whole, raw(ALL_OVER, CELL));
    this.paper = alone(whole, raw(ALL_OVER, PAPER));
    this.print = alone(
      cell,
      raw(PRINT, PRINTED, {
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      }),
    );
    this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  // Request the three printing passes, the place and its shadow map together.
  prepare({ scene, depth }, camera) {
    const shade = alone(this.quads, depth);
    return Promise.all([
      this.r.compileAsync(scene, camera),
      this.r.compileAsync(shade, camera),
      ...[this.choose, this.paper, this.print].map((page) => this.r.compileAsync(page, this.flat)),
    ]);
  }
  get software() {
    const gl = this.r.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const card = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    return /swiftshader|llvmpipe|software|basic render/i.test(card);
  }
  // all the words, as one long line of signs; each page keeps where its own begin
  texts(list) {
    const all = [];
    this.pages = list.map((s) => {
      const signs = [...`${s.replace(/\s+/g, ' ').trim()}  `].map(code);
      const at = all.length;
      all.push(...signs);
      return { signs, at, n: signs.length, width: -1 };
    });
    const high = Math.ceil(all.length / 1024);
    const data = new Uint8Array(1024 * high);
    data.set(all);
    this.U.tText.value?.dispose();
    this.U.tText.value = new T.DataTexture(data, 1024, high, T.RedFormat);
    this.U.tText.value.needsUpdate = true;
    this.line ??= new Uint8Array((LINES + 1) * SLOTS * 4);
    this.U.tLine.value ??= new T.DataTexture(this.line, LINES + 1, SLOTS);
    this.U.tLine.value.needsUpdate = true;
    this.pages.forEach(({ at, n }, i) => {
      const o = (i * (LINES + 1) + LINES) * 4;
      this.line.set([at >> 8, at & 255, n >> 8, n & 255], o);
    });
  }
  // sets a page to a width, breaking lines between words
  wrap(i, width) {
    const p = this.pages[i];
    if (!p || p.width === width) return;
    p.width = width;
    let k = 0;
    for (let l = 0; l < LINES; l++) {
      while (p.signs[k % p.n] === 0 && k % p.n) k++;
      const s = k % p.n;
      const most = Math.min(width, p.n - s);
      let n = most;
      if (s + most < p.n && p.signs[s + most] !== 0) {
        while (n > 0 && p.signs[s + n - 1] !== 0) n--;
        if (n < width * 0.4) n = most;
      }
      n = Math.min(255, Math.max(1, n));
      const o = (i * (LINES + 1) + l) * 4;
      const a = p.at + s;
      this.line[o] = a >> 8;
      this.line[o + 1] = a & 255;
      this.line[o + 2] = n;
      k = s + n >= p.n ? 0 : s + n;
    }
    this.U.tLine.value.needsUpdate = true;
  }
  // how long a line of a page is, as it is set now
  long(i, line) {
    return this.line[(i * (LINES + 1) + line) * 4 + 2];
  }
  // across: how many signs fit on a line
  size(w, h, dpr, across) {
    const { r, U } = this;
    const X = Math.round(w * dpr);
    const Y = Math.round(h * dpr);
    const cw = Math.max(4, Math.round(X / across));
    const key = [X, Y, cw].join();
    if (this.key === key) return;
    this.key = key;
    const ch = Math.round(cw * 1.8);
    const cols = Math.ceil(X / cw);
    const rows = Math.ceil(Y / ch);
    Object.assign(this, { X, Y, cw, ch, cols, rows, dpr });
    r.setPixelRatio(1);
    r.setSize(X, Y, false);
    U.uRes.value.set(X, Y);
    U.uCell.value.set(cw, ch);
    U.uCells.value.set(cols, rows);
    U.uH.value = Y - rows * ch;
    U.uAspect.value = ch / cw;
    if (this.scene) {
      this.scene.setSize(cols * SX, rows * SY);
      this.cells.setSize(cols, rows);
    } else {
      this.scene = new T.WebGLRenderTarget(cols * SX, rows * SY, { count: 2, ...NEAREST });
      this.cells = new T.WebGLRenderTarget(cols, rows, { depthBuffer: false, ...NEAREST });
      [U.tA.value, U.tB.value] = this.scene.textures;
      U.tC.value = this.cells.texture;
    }
    this.quads.instanceCount = cols * rows;
    this.over = new Uint8Array(cols * rows * 4);
    U.tOver.value?.dispose();
    U.tOver.value = new T.DataTexture(this.over, cols, rows);
    U.tOver.value.needsUpdate = true;
    fount(this.atlas, cw, ch, body);
    U.tAtlas.value?.dispose();
    const signs = new T.CanvasTexture(this.atlas);
    signs.flipY = false;
    signs.generateMipmaps = false;
    signs.minFilter = signs.magFilter = T.LinearFilter;
    signs.colorSpace = T.NoColorSpace;
    U.tAtlas.value = signs;
  }
  // words said out loud, straight onto the page
  shout(list) {
    this.over.fill(0);
    for (const { x, y, text, ink = 2 } of list) {
      const x0 = Math.round(x - text.length / 2);
      const y0 = Math.round(y);
      for (let i = -1; i <= text.length; i++) {
        if (x0 + i < 0 || x0 + i >= this.cols || y0 < 0 || y0 >= this.rows) continue;
        const o = (y0 * this.cols + x0 + i) * 4;
        this.over[o] = code(text[i] || ' ') || 127;
        this.over[o + 1] = ink;
      }
    }
    this.U.tOver.value.needsUpdate = true;
  }
  draw(scene, cam) {
    const { r } = this;
    r.info.reset();
    r.setRenderTarget(this.scene);
    r.clear(true, true, false);
    r.render(scene, cam);
    this.tris = r.info.render.triangles;
    r.setRenderTarget(this.cells);
    r.render(this.choose, this.flat);
    r.setRenderTarget(null);
    r.render(this.paper, this.flat);
    r.render(this.print, this.flat);
  }
}
