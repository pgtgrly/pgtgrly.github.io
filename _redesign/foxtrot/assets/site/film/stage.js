/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stage: the table that turns, the lamp, the camera, the sheet of glass with the drawings, and the clock they all keep.
// Lengths on the glass are in units; 200 of a drawing's own units make one.
import { compileScene } from '../linking.js';
import * as T from '../kit/three.min.js';
import { fetched } from '../kit/fetch.js';
import { town } from '../town/land.js';
import { rig } from '../town/rig.js';
import { angle } from '../town/places.js';
import { all, card, cast, noises, sky } from './stuff.js';
import { Lens } from './lens.js';
import { Pen } from '../draw/ink.js';

export const GLASS = 9.4; // how far from the middle of the table the glass hangs: over the middle of the street
export const DRAWN = 200;

export class Stage {
  constructor(canvas) {
    const gl = (this.gl = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    }));
    gl.toneMapping = T.NoToneMapping;
    gl.outputColorSpace = T.LinearSRGBColorSpace;
    gl.autoClear = true;
    gl.setClearColor(0x000000, 1);
    this.canvas = canvas;
    all.noise.value = noises();
    this.scene = new T.Scene();
    const mesh = (g) => {
        const m = new T.Mesh(g, card);
        m.frustumCulled = false;
        this.scene.add(m);
        return m;
      },
      { slices, clock } = town();
    this.slices = slices.map(mesh);
    this.clock = mesh(clock); // the tower on the hill
    this.rig = mesh(rig()); // what stands round the table: only seen from far away
    this.rig.visible = false;
    this.scene.add(sky);
    this.tris = 0;
    const context = gl.getContext(),
      ext = context.getExtension('WEBGL_debug_renderer_info');
    const basic = /swiftshader|llvmpipe|software|basic render/i.test(
      context.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : context.RENDERER),
    );
    const small = basic || (navigator.deviceMemory ?? 8) <= 4 || matchMedia('(pointer:coarse)').matches;
    const SHADE = small ? 1024 : 2048;
    this.pixels = basic ? 870000 : small ? 1650000 : 2650000;
    this.shade = new T.WebGLRenderTarget(SHADE, SHADE, { depthBuffer: true });
    this.shade.depthTexture = new T.DepthTexture(SHADE, SHADE, T.UnsignedIntType);
    this.shade.depthTexture.compareFunction = 515; // nearer or as near
    this.shade.depthTexture.minFilter = this.shade.depthTexture.magFilter = T.LinearFilter;
    all.shade.value = this.shade.depthTexture;
    // the big lamp, high on the left, sees the front of the table
    const l = (this.lamp = new T.OrthographicCamera(-7.4, 7.4, 6.2, -6.2, 1, 40)),
      to = new T.Vector3(0, 0.6, 5.2);
    l.position.copy(to).addScaledVector(all.toLamp.value, 18);
    l.lookAt(to);
    l.updateMatrixWorld();
    l.updateProjectionMatrix();
    all.lamp.value.multiplyMatrices(l.projectionMatrix, l.matrixWorldInverse);
    this.cam = new T.PerspectiveCamera(26, 1, 2, 60);
    this.cam.matrixWorldAutoUpdate = true;
    this.lens = new Lens(gl, all.noise.value, small ? 0 : 4);
    this.glass = document.createElement('canvas');
    this.pen = new Pen(this.glass.getContext('2d'));
    this.cel = null;
  }
  resize(w, h, dpr) {
    const { gl } = this;
    dpr = Math.min(dpr, Math.sqrt(this.pixels / Math.max(1, w * h)));
    if (this.w === w && this.h === h && this.dpr === dpr) return;
    Object.assign(this, { w, h, dpr });
    gl.setSize(w * dpr, h * dpr, false);
    this.glass.width = Math.round(w * dpr);
    this.glass.height = Math.round(h * dpr);
    this.cel?.dispose();
    this.cel = new T.CanvasTexture(this.glass);
    Object.assign(this.cel, {
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: true,
      premultiplyAlpha: true,
      colorSpace: T.NoColorSpace,
    });
    this.lens.resize(Math.round(w * dpr), Math.round(h * dpr), dpr);
  }
  // unit: pixels for one unit on the glass; feet: where the ground is on the glass, down from the top (0 to 1);
  // eye: how high the camera is; away: how far from the glass; x: how far to the side it has gone
  frame({ unit, feet, eye = 1.5, away = 8.2, x = 0 }) {
    Object.assign(this, { unit, feet, x, eye, away });
    all.away.value = away;
    const { cam, w, h } = this,
      n = cam.near,
      k = n / away / unit,
      horizon = feet * h - eye * unit;
    cam.position.set(x, eye, GLASS + away);
    cam.updateMatrixWorld();
    cam.projectionMatrix.makePerspective(
      (-w / 2) * k,
      (w / 2) * k,
      horizon * k,
      (horizon - h) * k,
      n,
      cam.far,
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    sky.material.uniforms.horizon.value.set(1 - horizon / h, x * 0.03);
    sky.material.uniforms.size.value.set(w, h);
    // the painted cloth hangs behind the table; from far away one sees where it ends
    const far = away / (GLASS + away + 11),
      near = 15 - away; // how much closer than that we are: then the cloth must fill the window

    sky.material.uniforms.cloth.value.set(
      0.5 + ((-15 - 3 * near - x) * far * unit) / w,
      0.5 + ((15 + 3 * near - x) * far * unit) / w,
      1 - feet + ((eye + (8.2 + near - eye) * far) * unit) / h,
    );
  }
  // where a point of the miniature is on the glass, in the units of the drawings. k: at which place; x: along the street, y: up,
  // z: how far from the middle of the table; there: as if that place had arrived. Also how much smaller things are there
  seen(k, x, y, z, there) {
    const d = there ? 0 : angle(k) + all.turn.value,
      X = x * Math.cos(d) + z * Math.sin(d),
      Z = z * Math.cos(d) - x * Math.sin(d),
      s = this.away / (GLASS + this.away - Z);
    return [(this.x + (X - this.x) * s) * DRAWN, -(this.eye + (y - this.eye) * s) * DRAWN, s];
  }
  // Prepare each pass against its actual target. The lamp sees a single
  // material instead of the town's paint, so give it a mesh of its own.
  async warm() {
    const { gl, shade, lens } = this;
    const target = gl.getRenderTarget();
    const shadow = new T.Scene();
    shadow.add(new T.Mesh(this.clock.geometry, cast));
    try {
      gl.setRenderTarget(shade);
      const lamp = compileScene(gl, shadow, this.lamp);
      gl.setRenderTarget(lens.set);
      await Promise.allSettled([
        lamp,
        compileScene(gl, this.scene, this.cam),
        lens.corner.warm(gl, lens.dirt),
        lens.small.warm(gl, lens.half),
        lens.soft.warm(gl, lens.h1),
        lens.print.warm(gl, null),
      ]);
      await fetched(gl, this.scene, this.cam, { main: lens.set });
    } finally {
      gl.setRenderTarget(target);
    }
  }
  // draw(pen) puts everybody on the glass. turn: how far the table has turned
  shoot(turn, draw, tracing, to) {
    all.turn.value = turn;
    const { gl, glass, pen, dpr, w, h, unit, feet, slices, scene } = this,
      c = pen.ctx;
    this.tris = 0;
    slices.forEach((m, i) => {
      const a = ((i + 0.5) / slices.length) * Math.PI * 2 + turn;
      m.visible = Math.cos(a) > -0.35;
      if (m.visible) this.tris += m.geometry.index.count / 3;
    });
    sky.visible = false;
    scene.overrideMaterial = cast;
    gl.setRenderTarget(this.shade);
    gl.clear();
    gl.render(scene, this.lamp);
    scene.overrideMaterial = null;
    sky.visible = true;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, glass.width, glass.height);
    pen.m = [1, 0, 0, 1, 0, 0];
    pen.kept.length = 0;
    pen.seed = 0;
    pen.tracing = tracing;
    pen.push((w * dpr) / 2 - this.x * unit * dpr, feet * h * dpr, 0, (unit * dpr) / DRAWN);
    draw(pen);
    pen.pop();
    this.cel.needsUpdate = true;
    this.lens.print.u.frame.value = tracing % 64;
    this.lens.shoot(scene, this.cam, this.cel, to);
  }
}
