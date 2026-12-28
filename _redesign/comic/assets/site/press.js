/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The press. Scenes are modelled in the round, but nothing is shaded: each panel is drawn as an inker would, with swelling contour lines, solid blacks that
// feather out into strokes, and three flat colours laid down as dots, each plate a little out of place, on cheap paper.
import { compileScene } from './linking.js';
import * as T from './kit/three.min.js';
import { CORNERS, FLAT, INK, LAY, PAPER, PAPER_CORNERS, PLACED, SAY, WINDOWS } from './glsl.js';
import { S } from './pen.js';

const light = document.documentElement.hasAttribute('data-low-power');
const SHADOWS = light ? 512 : 1024; // pixels across the shadow map
const PAPER_SIZE = 512;
const FAR_SUN = 12; // how far away the light stands
const BLACKS = [0.27, 0.47]; // how dark a side has to be before it is all ink, and before the first strokes
const xy = (x, y) => new T.Vector2(x, y);
const val = (value) => ({ value });
const over = (uniforms, vertexShader, fragmentShader, more) =>
  new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader,
    fragmentShader,
    ...more,
  });

export class Press {
  constructor(canvas) {
    this.light = light;
    const r = (this.r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      stencil: false,
    }));
    r.autoClear = false;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.toneMapping = T.NoToneMapping;
    r.setClearColor(0, 0);
    r.info.autoReset = false;
    this.tris = this.calls = 0;
    this.#stage();
    this.#inker();
    this.#printer();
  }

  /* one sheet to print on, and the sun with its shadows */
  #stage() {
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.sheet = new T.Scene().add(this.quad);
    this.over = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.sun = new T.OrthographicCamera(-3, 3, 3, -3, 1, 26);
    this.aim = new T.Vector3();
    this.shadows = new T.WebGLRenderTarget(SHADOWS, SHADOWS, {
      depthTexture: new T.DepthTexture(SHADOWS, SHADOWS, T.UnsignedIntType),
      magFilter: T.NearestFilter,
      minFilter: T.NearestFilter,
    });
    S.tS.value = this.shadows.depthTexture;
    this.dark = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexShader:
        'void main(){mat4 M=modelMatrix;\n#ifdef USE_INSTANCING\nM=modelMatrix*instanceMatrix;\n#endif\ngl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
    });
  }

  /* from what the pen wrote down to a printed panel */
  #inker() {
    this.U = {
      tA: val(null),
      tB: val(null),
      tC: val(null),
      uRes: val(xy(1, 1)),
      uFull: val(xy(1, 1)),
      uOrg: val(xy(0, 0)),
      uS: val(1),
      uSeed: val(0),
      uPitch: val(4.4), // from one dot to the next
      uLine: val(2.2),
      uP: val(Array.from({ length: CORNERS }, () => xy(0, 0))),
      uN: val(Array(WINDOWS).fill(0)),
      uSt: val(Array(WINDOWS).fill(1)),
      uB: val(xy(...BLACKS)),
      uNight: val(0),
      uInk: val(new T.Vector4(1, 1, 1, 1)), // which of the four plates are in
      uBorder: val(1.7),
    };
    this.ink = over(this.U, FLAT, INK, { glslVersion: '300 es' });
  }

  /* paper, panels laid on it, balloons */
  #printer() {
    this.paper = new T.WebGLRenderTarget(PAPER_SIZE, PAPER_SIZE, {
      wrapS: T.RepeatWrapping,
      wrapT: T.RepeatWrapping,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.stock = over({}, PAPER_CORNERS, PAPER, { depthWrite: true });
    this.W = {
      tT: val(null),
      tP: val(this.paper.texture),
      uRect: val(new T.Vector4()),
      uView: val(xy(1, 1)),
      uOrg: val(xy(0, 0)),
      uS: val(1),
      uMode: val(0),
      uTail: val(new T.Vector4()),
      uSize: val(xy(1, 1)),
      uCol: val(new T.Vector3()),
      uPitch: this.U.uPitch,
      uSeed: val(0),
      uShow: val(1),
    };
    this.laid = over(this.W, PLACED, LAY, { transparent: true });
    this.said = over(this.W, PLACED, SAY, { transparent: true });
  }
  async prepare() {
    // Start the paper, ink, shadow and speech programs together, before the first print.
    this.quad.material = [this.stock, this.ink, this.laid, this.said, this.dark];
    await compileScene(this.r, this.sheet, this.over);
    this.#blit(this.stock, this.paper);
    this.r.setRenderTarget(null);
  }
  #blit(material, to) {
    this.quad.material = material;
    this.r.setRenderTarget(to);
    this.r.render(this.sheet, this.over);
  }
  size(w, h, s) {
    // Every pixel in the book has up to three ink layers, plus the
    // depth pass and the final print. Bound them together on large screens.
    s = Math.min(s, Math.sqrt((light ? 780000 : 2380000) / (w * h)));
    if (this.w === w && this.h === h && this.s === s) return;
    if (this.g && (this.g.width > w * s * 1.28 || this.g.height > h * s * 1.28)) {
      this.g.dispose();
      this.g = null;
    }
    Object.assign(this, { w, h, s });
    this.r.setSize(Math.round(w * s), Math.round(h * s), false);
  }

  /* draw one panel. v: { scene, cam, w, h (page pixels), m (how far things may stick out), polys, x, y (place on the page), stage, sun, span, at } */
  draw(v) {
    const W = Math.max(8, Math.round((v.w + v.m * 2) * this.s));
    const H = Math.max(8, Math.round((v.h + v.m * 2) * this.s));
    if (!v.tex || v.tex.width !== W || v.tex.height !== H) {
      v.tex?.dispose();
      v.tex = new T.WebGLRenderTarget(W, H, { depthBuffer: false });
    }
    const G = this.#notes(W, H);
    this.r.info.reset();
    this.#shine(v);
    this.#write(v, G);
    this.#cut(v, G, W, H);
    this.#blit(this.ink, v.tex);
    this.r.setRenderTarget(null);
  }
  // where the pen writes: colour, shape, light. One set for all panels, as big as the biggest
  #notes(W, H) {
    let G = this.g;
    if (!G || G.width < W || G.height < H) {
      G?.dispose();
      G = this.g = new T.WebGLRenderTarget(Math.max(W, G?.width || 0), Math.max(H, G?.height || 0), {
        count: 3,
        type: T.UnsignedByteType,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
        depthBuffer: true,
      });
      G.textures[1].type = T.HalfFloatType;
      G.textures[0].minFilter = G.textures[0].magFilter = T.LinearFilter;
    }
    G.viewport.set(0, 0, W, H);
    return G;
  }
  // the scene as the sun sees it, without what throws no shadow
  #shine({ scene, sun = [0.5, 0.8, 0.6], span = 3.2, at = [0, 1, 0], shade = 1 }) {
    const L = this.sun;
    S.uSun.value.set(...sun).normalize();
    L.left = L.bottom = -span;
    L.right = L.top = span;
    this.aim.set(...at);
    L.position.copy(S.uSun.value).multiplyScalar(FAR_SUN).add(this.aim);
    L.lookAt(this.aim);
    L.updateProjectionMatrix();
    L.updateMatrixWorld(true);
    S.uLM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse.copy(L.matrixWorld).invert());
    S.uShade.value = shade;
    const away = [];
    scene.traverseVisible((o) => o.userData.noCast && away.push(o));
    away.forEach((o) => (o.visible = false));
    scene.overrideMaterial = this.dark;
    this.r.setRenderTarget(this.shadows);
    this.r.clear();
    this.r.render(scene, L);
    scene.overrideMaterial = null;
    away.forEach((o) => (o.visible = true));
  }
  #write(v, G) {
    const { r } = this;
    const c = v.cam;
    c.aspect = v.w / v.h;
    c.setViewOffset(v.w, v.h, -v.m, -v.m, v.w + v.m * 2, v.h + v.m * 2);
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    r.setRenderTarget(G);
    r.setClearColor(0, 0);
    r.clear();
    r.render(v.scene, c);
    this.tris += r.info.render.triangles;
    this.calls += r.info.render.calls;
  }
  // the panel's outline, or the outlines of the windows it is cut into, and how far each is printed
  #cut(v, G, W, H) {
    const { U } = this;
    [U.tA.value, U.tB.value, U.tC.value] = G.textures;
    U.uRes.value.set(W, H);
    U.uFull.value.set(G.width, G.height);
    U.uOrg.value.set(v.x - v.m, v.y - v.m);
    U.uS.value = this.s;
    U.uSeed.value = v.seed || 0;
    U.uLine.value = v.line || 2.2;
    U.uNight.value = v.night || 0;
    U.uBorder.value = v.border ?? 1.7;
    U.uB.value.set(...(v.blacks || BLACKS));
    const many = U.uN.value.fill(0);
    let k = 0;
    v.polys.slice(0, WINDOWS).forEach((p, i) => {
      many[i] = p.length;
      U.uSt.value[i] = v.stages ? v.stages[i] : (v.stage ?? 1);
      for (const q of p) U.uP.value[k++].set(q[0] + v.m, q[1] + v.m);
    });
  }

  /* put the panels and balloons together. ox, oy: where the canvas is on the page */
  begin(ox, oy) {
    this.r.setRenderTarget(null);
    this.r.clear();
    this.W.uView.value.set(this.w, this.h);
    this.W.uOrg.value.set(ox, oy);
    this.W.uS.value = this.s;
    this.from = [ox, oy];
  }
  #place(b, material) {
    const [ox, oy] = this.from;
    this.W.uRect.value.set(b.x - b.m - ox, b.y - b.m - oy, b.w + b.m * 2, b.h + b.m * 2);
    this.quad.material = material;
    this.r.render(this.sheet, this.over);
  }
  lay(v) {
    this.W.tT.value = v.tex.texture;
    this.#place(v, this.laid);
  }
  say(b) {
    const { W } = this;
    W.uSize.value.set(b.w, b.h);
    W.uMode.value = b.mode;
    W.uTail.value.set(...(b.tail || [0, 0, 0, 0]));
    W.uCol.value.set(...(b.col || [0, 0, 0]));
    W.uSeed.value = b.seed || 0;
    W.uShow.value = b.show ?? 1;
    this.#place(b, this.said);
  }
}
