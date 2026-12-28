/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pencil drawing about the size of your thumbnail that can stand anywhere on the desk. It is drawn anew a dozen times a second.
// Straight on the page it is only pencil; anywhere else it is on its own bit of paper, torn out round the edge.
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { stuff } from './kit/look.js';
import { Drawing, INK_HEAD, inkU, U, RUB, GREY } from './pen.js';
const { hypot, min } = Math;

const SIZE = 4.2, // the bit of paper, in the figure's own measure, and where its lower edge is
  LOW = -0.9,
  CELL = (SIZE / 0.1).toFixed(1), // squares, when everything is drawn in squares
  GRAIN = (SIZE * 9).toFixed(1),
  DRAWN = `{int s=styleAt(uAt);vec4 A=uA[s],B=uB[s];if(A.z>.5)c=uPap[s]*1.25;vec2 uu=vT;vec3 k;float m;float gr=tooth(W.xy*A.y);if(B.x>.5){uu=(floor(vT*${CELL})+.5)/${CELL};k=textureLod(tMe,uu,2.6).rgb;float a=max(k.r,max(k.g,k.b));m=step(.22,a);}else{k=textureLod(tMe,uu,A.w*1.4).rgb;float a=max(k.r,max(k.g,k.b));m=1.-exp(-a*1.75);float t=(gr-.5)*A.x*.6;m=clamp(m*smoothstep(-.1+t*.8,.4+t*1.3,m)*1.05,0.,1.);}float top=max(k.r,max(k.g,k.b));vec3 u=k/max(top,1e-3);if(A.z>.5)c=mix(c,vec3(.93,.95,1.),m);else c*=exp(-u*m*2.75);}`,
  TORN = `{vec2 q=vT+(vec2(vn(vT*${GRAIN}),vn(vT.yx*${GRAIN}+5.))-.5)*.011*uTorn;if(uB[styleAt(uAt)].x>.5)q=(floor(vT*${CELL})+.5)/${CELL};float a=textureLod(tMe,q,.6).a*uFade;diffuseColor.a=smoothstep(.35,.65,a);if(diffuseColor.a<.02)discard;}`;

export class Figure {
  constructor(look, scene, D, { still, size = 1, seed = 5, parts = [] }) {
    Object.assign(this, { hs: size, still, look, D, parts });
    Object.assign(this, { x: 0, y: 0, z: 0, face: 1, v: 0, t: 0, beat: 0, spin: 0, shown: 1, lift: 0 });
    Object.assign(this, { pose: 'idle', torn: 0, tear: 0 });
    this.made = 1; // how much of the figure is there: less than 1 while it is being drawn or rubbed out
    this.tip = [0, 0]; // where the pencil is while it is being drawn
    const pixels = look.compact ? 320 : 512;
    this.pen = new Drawing({ max: 1700, local: 1, seed, cm: SIZE / pixels });
    this.scene = new T.Scene();
    this.scene.add(this.pen.mesh());
    this.cam = new T.OrthographicCamera(-SIZE / 2, SIZE / 2, LOW + SIZE, LOW, -5, 5);
    this.rt = new T.WebGLRenderTarget(pixels, pixels, {
      type: T.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.mesh = this.paper(scene, D);
  }
  paper(scene, D) {
    const u = (this.u = {
        tMe: { value: this.rt.texture },
        uTorn: { value: 0 },
        uAt: { value: new T.Vector2() },
        uFade: { value: 1 },
      }),
      m = stuff(D.paperT, {
        map: 'tri',
        scale: 0.16,
        tint: [0.95, 0.945, 0.92],
        vary: 0,
        bump: 0.5,
        local: true,
        head: INK_HEAD + 'uniform sampler2D tMe;uniform float uTorn,uFade;uniform vec2 uAt;',
        uniforms: { ...inkU(), ...u },
        key: 'me',
        extra: DRAWN,
      }),
      old = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      old(s);
      s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', TORN);
    };
    m.alphaToCoverage = true;
    const mesh = new T.Mesh(new T.PlaneGeometry(SIZE, SIZE), m);
    mesh.geometry.translate(0, LOW + SIZE / 2, 0);
    mesh.receiveShadow = true;
    mesh.customDepthMaterial = new T.MeshDepthMaterial({
      map: this.rt.texture,
      alphaTest: 0.5,
      side: T.DoubleSide,
    });
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    scene.add(mesh);
    return mesh;
  }
  // clears what is under a stroke, and makes the paper reach that far
  rub(pts, w) {
    this.pen.line(pts, { w, kind: RUB, taper: 0, seed: 0, dt: 0 });
  }
  // the same for something small and round
  spot(x, y, r) {
    this.rub(
      [
        [x - r * 0.88, y],
        [x + r * 0.88, y],
      ],
      r * 1.76,
    );
  }
  // a filled shape: a wide line down its middle, from end to end, takes everything away, its edge is drawn on top
  shape(edge, middle, w, o = {}) {
    this.rub(middle, w);
    this.pen.line([...edge, edge[0]], { w: 0.06, taper: 0, press: 1.25, ink: GREY, ...o });
  }
  // everything drawn from here on belongs to one part, and is drawn in that part's turn
  part(name) {
    this.close();
    this.now = this.parts.indexOf(name);
    this.from = this.pen.n;
    this.pen.clock = 0;
  }
  close() {
    const p = this.pen,
      k = this.now;
    if (!(k >= 0) || this.made >= 1) return;
    const all = p.clock || 1,
      S = p.d.length / (p.max || 1);
    for (let i = this.from; i < p.n; i++)
      for (const o of [12, 13]) p.d[i * S + o] = (k + (p.d[i * S + o] / all) * 0.98) / this.parts.length;
  }
  draw(force) {
    const beat = Math.floor(this.t * 15) + (this.made < 1 ? this.made * 60 : 0);
    if (beat === this.beat && !force) return;
    this.beat = beat;
    const p = this.pen.clear();
    p.boil = this.still ? 0 : 1;
    p.speed = this.made < 1 ? 1 : 0;
    if (this.still) p.r = () => 0.43;
    this.now = -1;
    this.sketch(p);
    this.close();
    p.send();
    if (this.made < 1) this.find();
    p.mat.uniforms.uPad.value = 0.03 + 0.06 * this.torn;
    p.t = this.made < 1 ? this.made : 1e6;
    const r = this.look.r;
    r.setRenderTarget(this.rt);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.scene, this.cam);
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
  }
  // the stroke that is being drawn just now, and how far along it the pencil has got
  find() {
    const p = this.pen,
      S = p.d.length / (p.max || 1);
    let best = -1;
    for (let i = 0; i < p.n; i++) {
      const t0 = p.d[i * S + 12];
      if (p.d[i * S + 11] !== RUB && t0 <= this.made && t0 > best) {
        const o = i * S,
          k = clamp((this.made - t0) / Math.max(1e-5, p.d[o + 13] - t0));
        best = t0;
        this.tip = [mix(p.d[o], p.d[o + 2], k), mix(p.d[o + 1], p.d[o + 3], k)];
      }
    }
  }
  // the pencil's place on the desk while the figure is being drawn
  at() {
    return [this.x + this.tip[0] * this.hs, this.y + this.tip[1] * this.hs];
  }
  settle(dt) {
    this.torn += clamp(this.tear - this.torn, -dt * 2.2, dt * 2.2);
  }
  place() {
    const m = this.mesh,
      k = this.torn,
      b = U.uBlast.value;
    m.position.set(this.x, this.y, this.z + 0.012 + 0.16 * k + this.lift * 0.5 * k);
    m.castShadow = k > 0.3;
    this.u.uTorn.value = k;
    this.u.uAt.value.set(this.x, this.y + 0.8);
    this.u.uFade.value = this.shown;
    m.visible = this.shown > 0.02 && this.made > 0.002;
    m.rotation.z = this.spin;
    m.scale.set(this.hs, this.hs, 1);
    this.pen.mat.uniforms.uLocal.value = hypot(this.x - b.x, this.y + 0.8 - b.y) < b.z ? 2 : 1;
  }
}

// an elbow or a knee: from a to b with two bones as long as l, bent to one side
export const joint = (ax, ay, bx, by, l, side) => {
  const dx = bx - ax,
    dy = by - ay,
    L = min(hypot(dx, dy), l * 2 - 0.001) || 0.001,
    h = Math.sqrt(Math.max(0, l * l - (L * L) / 4)),
    k = hypot(dx, dy) || 1;
  return [
    ax + ((dx / k) * L) / 2 - (dy / k) * h * side,
    ay + ((dy / k) * L) / 2 + (dx / k) * h * side,
    ax + (dx / k) * L,
    ay + (dy / k) * L,
  ];
};
export { DRAWN };
