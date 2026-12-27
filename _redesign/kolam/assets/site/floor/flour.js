/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flour on a floor. The floor is cut into sheets, each a picture seen from above: red, green and blue are the powder's colour, alpha is
// how high it lies. Whatever is poured goes to every sheet it touches, and the heights add up, so lines cross with a bump.
import * as T from '../kit/three.min.js';

const PLACE =
  'uniform vec4 uTile;uniform float uTpm;vec4 put(vec2 p){return vec4((p.x-uTile.x)/uTile.z,-(p.y-uTile.y)/uTile.w,0.,1.);}';
const NOISE = `float h1(float n){return fract(sin(n*127.1)*43758.5453);}float s1(float s){float f=floor(s),t=s-f;t=t*t*(3.-2.*t);return mix(h1(f),h1(f+1.),t);}
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
// loose grains: how high the grain is that covers this place, if one does. many: the chance that there is one
float grains(vec2 p,float size,float many){vec2 g=p/size,c=floor(g);float o=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(float(i),float(j));vec3 r=h3(k);if(r.z>many)continue;float d=length(g-k-.15-.7*r.xy)/(.42+.30*fract(r.z*91.));o=max(o,1.-d*d);}return max(o,0.);}`;
const GRAIN_V = `attribute vec3 position;attribute vec4 grain;varying vec4 vC;${PLACE}void main(){vC=grain;gl_Position=put(position.xy);gl_PointSize=max(1.1,position.z*uTpm);}`;
const GRAIN_F =
  'precision highp float;varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vC.a*(1.-smoothstep(.35,1.,r));if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);}';
const LINE_V = `attribute vec2 position;attribute vec2 side;attribute float along;uniform float uW;varying vec2 vP;varying float vV,vS;${PLACE}void main(){vV=side.x!=0.||side.y!=0.?1.:0.;float k=along<0.?-1.:1.;vV=k*uW*4.2;vS=abs(along);vP=position+side*vV;gl_Position=put(vP);}`;
// a line of flour across its width: a mound with a crumbling edge, thick and thin along the way, and grains that rolled further
const LINE_F = `precision highp float;varying vec2 vP;varying float vV,vS;uniform float uW,uSeed,uTpm;uniform vec3 uC;${NOISE}
void main(){float q=s1(vS*19.+uSeed),q2=s1(vS*5.3+uSeed*3.),w=uW*(.66+.44*q+.34*q2),off=(s1(vS*12.+uSeed+50.)-.5)*uW*.55,d=abs(vV-off)/w;float gs=max(.00125,1.9/uTpm);vec3 r=h3(floor(vP/gs*1.3));
float mound=sqrt(max(0.,1.-d*d*.55)),core=1.-smoothstep(.86,1.10,d+(r.x-.5)*.55);float many=exp(-max(d-.75,0.)*2.1)*.72*step(d,3.6)+.05*step(d,4.)*step(.45,s1(vS*31.+uSeed*7.));
float g=max(grains(vP,gs*1.35,many),grains(vP+.37,gs*.95,many*.8));float a=max(core*(.42+.50*mound+.12*(r.y-.5)),g*.52);if(a<.05)discard;gl_FragColor=vec4(uC*(.86+.14*r.z),a);}`;
const FILL_V = `attribute vec2 position;attribute vec3 color;varying vec3 vC;varying vec2 vP;${PLACE}void main(){vC=color;vP=position;gl_Position=put(position);}`;
const FILL_F = `precision highp float;varying vec3 vC;varying vec2 vP;uniform float uTpm,uMany;${NOISE}void main(){float gs=max(.0015,2./uTpm);vec3 r=h3(floor(vP/gs));if(r.x>uMany)discard;gl_FragColor=vec4(vC*(.84+.26*r.y),.50+.42*r.z);}`;
const SHAPE_V = `attribute vec2 position;varying vec2 vP;${PLACE}void main(){vP=position;gl_Position=put(position);}`;
const FIXED = 213; // three's number for "constant alpha", which this small build of it does not name

// how it lands on what is there already (k: how high one layer lies), and how it is taken up again
const land = (base, k) => ({
  ...base,
  blendSrc: T.SrcAlphaFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  blendSrcAlpha: FIXED,
  blendDstAlpha: T.OneFactor,
  blendAlpha: k,
});
const lift = (base) => ({
  ...base,
  blendSrc: T.ZeroFactor,
  blendDst: T.OneFactor,
  blendSrcAlpha: T.ZeroFactor,
  blendDstAlpha: T.OneMinusSrcAlphaFactor,
});

// a flat oblong as geometry, for everything that fills or empties a shape
export function oblong([x0, z0, x1, z1]) {
  const g = new T.BufferGeometry(),
    P = new Float32Array([x0, z0, x1, z0, x1, z1, x0, z0, x1, z1, x0, z1]);
  g.setAttribute('position', new T.BufferAttribute(P, 2));
  g.boundingSphere = new T.Sphere();
  return g;
}
export class Flour {
  constructor(look, max = 60000) {
    this.look = look;
    this.max = max;
    this.tiles = [];
    this.shared = { uTile: { value: new T.Vector4(0, 0, 1, 1) }, uTpm: { value: 1000 } };
    const g = (this.g = new T.BufferGeometry());
    this.P = new Float32Array(max * 3);
    this.C = new Float32Array(max * 4);
    g.setAttribute('position', new T.BufferAttribute(this.P, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('grain', new T.BufferAttribute(this.C, 4).setUsage(T.DynamicDrawUsage));
    this.n = 0;
    const base = {
      depthTest: false,
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
    };
    this.pour = new T.RawShaderMaterial({
      ...land(base, 0.2),
      uniforms: this.shared,
      vertexShader: GRAIN_V,
      fragmentShader: GRAIN_F,
    });
    this.take = new T.RawShaderMaterial({
      ...lift(base),
      uniforms: this.shared,
      vertexShader: GRAIN_V,
      fragmentShader: GRAIN_F,
    });
    this.ink = {
      ...this.shared,
      uW: { value: 0.004 },
      uSeed: { value: 1 },
      uC: { value: new T.Vector3(1, 1, 1) },
    };
    this.line = new T.RawShaderMaterial({
      ...land(base, 0.66),
      uniforms: this.ink,
      vertexShader: LINE_V,
      fragmentShader: LINE_F,
    });
    this.unline = new T.RawShaderMaterial({
      ...lift(base),
      uniforms: this.ink,
      vertexShader: LINE_V,
      fragmentShader: LINE_F,
    });
    this.many = { value: 0.94 };
    this.fill = new T.RawShaderMaterial({
      ...land(base, 0.42),
      uniforms: { ...this.shared, uMany: this.many },
      vertexShader: FILL_V,
      fragmentShader: FILL_F,
    });
    this.pts = new T.Points(g, this.pour);
    this.pts.frustumCulled = false;
    this.s = new T.Scene();
    this.s.add(this.pts);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.any = new T.Mesh(g, this.line);
    this.any.frustumCulled = false;
    this.as = new T.Scene();
    this.as.add(this.any);
    // powder shaken through a stencil: the picture says what colour goes where, chance says which grains have landed so far
    this.mask = new T.ShaderMaterial({
      ...land(base, 0.2),
      uniforms: {
        ...this.shared,
        t: { value: null },
        uN: { value: new T.Vector4() },
        uS: { value: new T.Vector2(1, 1) },
        uQ: { value: new T.Vector4(0, 0, 1, 1) },
      },
      vertexShader: `varying vec2 vUv;uniform vec4 uQ;${PLACE}void main(){vUv=uv;gl_Position=put(vec2(position.x*uQ.z+uQ.x,-position.y*uQ.w+uQ.y));}`,
      fragmentShader: `varying vec2 vUv;uniform sampler2D t;uniform vec4 uN;uniform vec2 uS;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=floor(gl_FragCoord.xy/uN.w),o=vec2(h(c+uN.x),h(c+uN.x+7.7))-.5;vec4 m=texture2D(t,vUv+o*abs(o)*uN.z*9./uS);if(h(c*1.7+uN.x*3.1)>uN.y*m.a*(.35+.65*h(floor(c/3.)+uN.x)))discard;gl_FragColor=vec4(m.rgb/max(m.a,.01)*(.84+.28*h(c+3.)),.50+.50*h(c+9.));}`,
    });
    // the same, but only along the line, as wide as a hand reaches
    this.brushU = {
      ...this.shared,
      uW: { value: 0.01 },
      t: { value: null },
      uQ: { value: new T.Vector4(0, 0, 1, 1) },
      uN: { value: new T.Vector4() },
    };
    this.near = new T.RawShaderMaterial({
      ...land(base, 0.24),
      uniforms: this.brushU,
      vertexShader: LINE_V,
      fragmentShader: `precision highp float;varying vec2 vP;varying float vV,vS;uniform sampler2D t;uniform vec4 uQ,uN;uniform float uW,uTpm;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=floor(gl_FragCoord.xy/uN.w),o=vec2(h(c+uN.x),h(c+uN.x+7.7))-.5;vec2 q=(vP+o*abs(o)*uN.z*.009-uQ.xy)/uQ.zw;vec4 m=texture2D(t,vec2(.5+.5*q.x,.5-.5*q.y));float far=smoothstep(4.2,3.,abs(vV)/uW);if(h(c*1.7+uN.x*3.1)>uN.y*far*m.a*(.6+.4*h(floor(c/3.)+uN.x)))discard;gl_FragColor=vec4(m.rgb/max(m.a,.01)*(.84+.28*h(c+3.)),.55+.45*h(c+9.));}`,
    });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mask);
    this.quad.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.quad);
    this.only = null; // while something is drawn that moves: the one sheet it goes on
    this.#moving(base);
  }
  // what a drawing that moves needs: a piece of a picture, a clean piece of stone, and the floor as it was before
  #moving(base) {
    const frag = this.near.fragmentShader
      .replace('float far=smoothstep(4.2,3.,abs(vV)/uW);', '')
      .replace('uN.y*far*m.a', 'uN.y*m.a')
      .replace('varying float vV,vS;', '');
    this.part = new T.RawShaderMaterial({
      ...land(base, 0.24),
      uniforms: this.brushU,
      vertexShader: SHAPE_V,
      fragmentShader: frag,
    });
    this.clean = new T.RawShaderMaterial({
      ...lift(base),
      uniforms: this.shared,
      vertexShader: SHAPE_V,
      fragmentShader: 'precision highp float;varying vec2 vP;void main(){gl_FragColor=vec4(1.);}',
    });
    this.backU = { ...this.shared, t: { value: null }, uQ: { value: new T.Vector4(0, 0, 1, 1) } };
    this.back = new T.RawShaderMaterial({
      ...base,
      transparent: false,
      blending: T.NoBlending,
      uniforms: this.backU,
      vertexShader: SHAPE_V,
      fragmentShader:
        'precision highp float;varying vec2 vP;uniform sampler2D t;uniform vec4 uQ;void main(){vec2 q=(vP-uQ.xy)/uQ.zw;gl_FragColor=texture2D(t,vec2(.5+.5*q.x,.5-.5*q.y));}',
    });
  }
  /* the sheets. x, z: the middle; w, h: the size, all in metres. tpm: dots of the picture in a metre */
  tile(x, z, w, h, tpm, small = T.LinearMipmapLinearFilter) {
    const W = Math.max(4, Math.min(4096, Math.round(w * tpm))),
      H = Math.max(4, Math.min(4096, Math.round(h * tpm))),
      rt = new T.WebGLRenderTarget(W, H, {
        depthBuffer: false,
        type: T.UnsignedByteType,
        minFilter: small,
        magFilter: T.LinearFilter,
        wrapS: T.ClampToEdgeWrapping,
        wrapT: T.ClampToEdgeWrapping,
        generateMipmaps: false,
        anisotropy: 4,
      }),
      t = {
        rt,
        x,
        z,
        w,
        h,
        pw: W,
        ph: H,
        tpm: W / w,
        x0: x - w / 2,
        x1: x + w / 2,
        z0: z - h / 2,
        z1: z + h / 2,
        dirty: true,
      };
    this.tiles.push(t);
    this.blank(t);
    return t;
  }
  // a second copy of a part of a sheet, dot for dot. What stays goes on both; what moves goes on the first alone
  twin(t, x0, z0, x1, z1) {
    const kx = t.pw / t.w,
      kz = t.ph / t.h,
      a = Math.max(0, Math.round((x0 - t.x0) * kx)),
      b = Math.min(t.pw, Math.round((x1 - t.x0) * kx)),
      c = Math.max(0, Math.round((z0 - t.z0) * kz)),
      d = Math.min(t.ph, Math.round((z1 - t.z0) * kz));
    return this.tile(
      t.x0 + (a + b) / 2 / kx,
      t.z0 + (c + d) / 2 / kz,
      (b - a) / kx,
      (d - c) / kz,
      t.tpm,
      T.LinearFilter,
    );
  }
  // what lies on one sheet, laid on another as well: all of it, or as much as is inside a box
  copy(from, to, box = [-1e9, -1e9, 1e9, 1e9]) {
    const now = [
      Math.max(box[0], from.x0, to.x0),
      Math.max(box[1], from.z0, to.z0),
      Math.min(box[2], from.x1, to.x1),
      Math.min(box[3], from.z1, to.z1),
    ];
    if (now[0] >= now[2] || now[1] >= now[3]) return;
    const g = (this.transfer ??= oblong(now));
    const a = g.attributes.position,
      [x, z, X, Z] = now;
    a.setXY(0, x, z);
    a.setXY(1, X, z);
    a.setXY(2, X, Z);
    a.setXY(3, x, z);
    a.setXY(4, X, Z);
    a.setXY(5, x, Z);
    a.needsUpdate = true;
    this.sharp(from, true); // so that it can be read before it was ever made smaller
    this.backU.t.value = from.rt.texture;
    this.backU.uQ.value.set(from.x, from.z, from.w / 2, from.h / 2);
    this.only = to;
    this.#over(g, now, this.back);
    this.only = null;
  }
  drop() {
    for (const t of this.tiles) t.rt.dispose();
    this.tiles.length = 0;
  }
  blank(t) {
    const r = this.look.r;
    r.setRenderTarget(t.rt);
    r.setClearColor(0xffffff, 0);
    r.clear();
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
    t.dirty = true;
  }
  clear() {
    for (const t of this.tiles) this.blank(t);
  }
  // smaller copies of a sheet, for when it is seen from far away
  shrink(t) {
    const r = this.look.r,
      gl = r.getContext(),
      tex = r.properties.get(t.rt.texture).__webglTexture;
    if (!tex) return;
    r.state.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    r.state.unbindTexture();
    t.dirty = false;
  }
  // seen at its own size or larger, a sheet needs no smaller copies
  sharp(t, on) {
    if (t.sharp === on) return;
    const r = this.look.r,
      gl = r.getContext(),
      tex = r.properties.get(t.rt.texture).__webglTexture;
    if (!tex) return;
    t.sharp = on;
    r.state.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, on ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    r.state.unbindTexture();
  }
  fineAt(x, z) {
    const t = this.tiles.find((t) => x >= t.x0 && x <= t.x1 && z >= t.z0 && z <= t.z1);
    return Math.max(1, (t ? t.tpm : 900) / 620);
  }
  // draw something into every sheet that this part of the floor belongs to
  each(x0, z0, x1, z1, scene) {
    const r = this.look.r,
      u = this.shared;
    for (const t of this.only ? [this.only] : this.tiles) {
      if (x1 < t.x0 || x0 > t.x1 || z1 < t.z0 || z0 > t.z1) continue;
      u.uTile.value.set(t.x, t.z, t.w / 2, t.h / 2);
      u.uTpm.value = t.tpm;
      r.setRenderTarget(t.rt);
      r.render(scene, this.cam);
      t.dirty = true;
    }
    r.setRenderTarget(null);
  }
  wipe(x0, z0, x1, z1) {
    this.send();
    for (const t of this.tiles) {
      const l = Math.max(0, Math.floor(((x0 - t.x0) / t.w) * t.pw)),
        m = Math.min(t.pw, Math.ceil(((x1 - t.x0) / t.w) * t.pw)),
        a = Math.max(0, Math.floor(((t.z1 - z1) / t.h) * t.ph)),
        b = Math.min(t.ph, Math.ceil(((t.z1 - z0) / t.h) * t.ph));
      if (b <= a || m <= l) continue;
      t.rt.scissor.set(l, a, m - l, b - a);
      t.rt.scissorTest = true;
      this.blank(t);
      t.rt.scissorTest = false;
      t.rt.scissor.set(0, 0, t.pw, t.ph);
    }
  }
  /* grains, one at a time: place, width in millimetres, how solid, colour */
  add(x, z, size, a, r, g, b) {
    if (this.n >= this.max) this.send();
    const i = this.n++,
      p = i * 3,
      c = i * 4;
    this.P[p] = x;
    this.P[p + 1] = z;
    this.P[p + 2] = size * 0.001;
    this.C[c] = r;
    this.C[c + 1] = g;
    this.C[c + 2] = b;
    this.C[c + 3] = a;
  }
  to(take = false) {
    this.send();
    this.pts.material = take ? this.take : this.pour;
    this.lifting = take;
    return this;
  }
  send() {
    if (!this.n) return;
    const g = this.g;
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    for (let i = 0; i < this.n; i++) {
      const x = this.P[i * 3],
        z = this.P[i * 3 + 1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (z < z0) z0 = z;
      if (z > z1) z1 = z;
    }
    for (const a of [g.attributes.position, g.attributes.grain]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * a.itemSize);
      a.needsUpdate = true;
    }
    g.setDrawRange(0, this.n);
    this.n = 0;
    this.each(x0 - 0.01, z0 - 0.01, x1 + 0.01, z1 + 0.01, this.s);
  }
  // a length of line that is already laid out as geometry
  run(geometry, from, to, box, { w, seed = 1, c = WHITE, lift = false } = {}) {
    this.send();
    const u = this.ink;
    u.uW.value = w;
    u.uSeed.value = seed;
    u.uC.value.set(...c);
    geometry.setDrawRange(from * 6, (to - from) * 6);
    this.any.geometry = geometry;
    this.any.material = lift ? this.unline : this.line;
    this.each(box[0] - w * 5, box[1] - w * 5, box[2] + w * 5, box[3] + w * 5, this.as);
  }
  // colour that follows the line: only what lies within reach of the part from a to b
  brush(geometry, from, to, box, pic, reach, seed) {
    this.send();
    const u = this.brushU,
      fine = this.fineAt(pic.x, pic.z);
    u.uW.value = reach / 4.2;
    u.t.value = pic.tex;
    u.uQ.value.set(pic.x, pic.z, pic.w / 2, pic.h / 2);
    geometry.setDrawRange(from * 6, (to - from) * 6);
    this.any.geometry = geometry;
    this.any.material = this.near;
    for (let i = 0; i < 2; i++) {
      u.uN.value.set(((seed + i * 5) * 13.7) % 97, 0.97, 0.9, Math.max(1, Math.round(fine * 0.8)));
      this.each(box[0] - reach, box[1] - reach, box[2] + reach, box[3] + reach, this.as);
    }
  }
  tint(geometry, from, to, box, many = 0.94) {
    this.send();
    this.many.value = many;
    geometry.setDrawRange(from, to - from);
    this.any.geometry = geometry;
    this.any.material = this.fill;
    this.each(...box, this.as);
  }
  // The moving figures share a larger sheet of triangles. Draw only this pose.
  clearShape(geometry, box, count) {
    this.#over(geometry, box, this.clean, count);
  }
  // pour the part of a picture that lies inside a flat shape
  pourShape(geometry, box, pic, seed) {
    const u = this.brushU,
      fine = this.fineAt(pic.x, pic.z);
    u.t.value = pic.tex;
    u.uQ.value.set(pic.x, pic.z, pic.w / 2, pic.h / 2);
    for (let i = 0; i < 2; i++) {
      u.uN.value.set(((seed + i * 5) * 13.7) % 97, 0.97, 0.5, Math.max(1, Math.round(fine * 0.8)));
      this.#over(geometry, box, this.part);
    }
  }
  #over(geometry, box, material, count = Infinity) {
    this.send();
    geometry.setDrawRange(0, count);
    this.any.geometry = geometry;
    this.any.material = material;
    this.each(...box, this.as);
  }
  // through a stencil. pic: { tex, x, z, w, h } in metres. amount: the chance that a grain lands this time
  shake(pic, amount, seed, loose = 1.2) {
    this.send();
    const u = this.mask.uniforms,
      fine = this.fineAt(pic.x, pic.z);
    u.t.value = pic.tex;
    u.uQ.value.set(pic.x, pic.z, pic.w / 2, pic.h / 2);
    u.uS.value.set(pic.w * fine * 620, pic.h * fine * 620);
    u.uN.value.set((seed * 13.7) % 97, amount, loose * fine, Math.max(1, Math.round(fine * 0.8)));
    this.each(pic.x - pic.w / 2, pic.z - pic.h / 2, pic.x + pic.w / 2, pic.z + pic.h / 2, this.qs);
  }
}

const WHITE = [1, 0.985, 0.95];
// a strip along a row of points [x, z, ...], for the line shader. along is negative on the left side
function ribbon(capacity, moving) {
  const g = new T.BufferGeometry();
  g.boundingSphere = new T.Sphere();
  const alloc = (id, size) => {
    const array = new Float32Array(capacity * size * 2);
    const a = new T.BufferAttribute(array, size);
    if (moving) a.setUsage(T.DynamicDrawUsage);
    g.setAttribute(id, a);
    return array;
  };
  const I = new (capacity * 2 > 65535 ? Uint32Array : Uint16Array)((capacity - 1) * 6);
  for (let i = 0, k = 0; i < capacity - 1; i++, k += 2) {
    const j = i * 6;
    I[j] = k;
    I[j + 1] = I[j + 4] = k + 1;
    I[j + 2] = I[j + 3] = k + 2;
    I[j + 5] = k + 3;
  }
  g.setIndex(new T.BufferAttribute(I, 1));
  return {
    g,
    P: alloc('position', 2),
    N: alloc('side', 2),
    S: alloc('along', 1),
    L: new Float32Array(capacity),
    n: 0,
    box: [],
  };
}
// The long path stays on the floor. The pen only needs one ribbon for
// every moving outline, including the wick, elbows, paws and tail.
let pen;
export function stroke(p, s0 = 0) {
  const n = p.length / 2;
  if (!pen || pen.L.length < n) {
    pen?.g.dispose();
    pen = ribbon(2 ** Math.ceil(Math.log2(Math.max(64, n))), true);
  }
  return strip(p, s0, pen);
}
export function strip(p, s0 = 0, draw = ribbon(p.length / 2, false)) {
  const n = (draw.n = p.length / 2),
    { P, N, S, L, box } = draw;
  box[0] = box[1] = 1e9;
  box[2] = box[3] = -1e9;
  let s = s0 + 1e-4;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1),
      b = Math.min(n - 1, i + 1),
      dx = p[b * 2] - p[a * 2],
      dz = p[b * 2 + 1] - p[a * 2 + 1],
      l = Math.hypot(dx, dz) || 1,
      x = p[i * 2],
      z = p[i * 2 + 1];
    if (i) s += Math.hypot(x - p[i * 2 - 2], z - p[i * 2 - 1]);
    L[i] = s - s0;
    box[0] = Math.min(box[0], x);
    box[1] = Math.min(box[1], z);
    box[2] = Math.max(box[2], x);
    box[3] = Math.max(box[3], z);
    const j = i * 4;
    P[j] = P[j + 2] = x;
    P[j + 1] = P[j + 3] = z;
    N[j] = N[j + 2] = -dz / l;
    N[j + 1] = N[j + 3] = dx / l;
    S[i * 2] = -s;
    S[i * 2 + 1] = s;
  }
  if (draw === pen) {
    for (const a of Object.values(draw.g.attributes)) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, 2 * n * a.itemSize);
      a.needsUpdate = true;
    }
  }
  return draw;
}
// a line somebody draws by letting flour run out between finger and thumb. pts: [x, z, ...] in metres
export class Line {
  constructor(pts, { closed = true, w = 0.01, c = WHITE, seed = 1 } = {}) {
    if (closed) {
      pts = Array.from(pts);
      pts.push(pts[0], pts[1]);
    }
    this.p = pts;
    this.w = w;
    this.c = c;
    this.seed = seed;
    const n = pts.length / 2,
      L = (this.L = new Float32Array(n));
    for (let i = 1; i < n; i++)
      L[i] = L[i - 1] + Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]);
    this.m = n - 1;
    this.len = L[n - 1];
    this.k = 0;
  }
  at(s, o = [0, 0, 0, 0]) {
    const L = this.L;
    let i = this.k;
    if (s < L[i]) i = 0;
    while (i < this.m - 1 && L[i + 1] < s) i++;
    this.k = i;
    const t = Math.min(1, Math.max(0, (s - L[i]) / (L[i + 1] - L[i] || 1))),
      x = this.p[i * 2],
      z = this.p[i * 2 + 1],
      dx = this.p[i * 2 + 2] - x,
      dz = this.p[i * 2 + 3] - z,
      l = Math.hypot(dx, dz) || 1;
    o[0] = x + dx * t;
    o[1] = z + dz * t;
    o[2] = dx / l;
    o[3] = dz / l;
    return o;
  }
  // pour the part from a to b, lengths along the line
  pour(f, a, b) {
    if (b - a < 1e-5) return;
    const q = [],
      o = this.at(a);
    q.push(o[0], o[1]);
    const L = this.L;
    for (let i = 1; i < this.m; i++)
      if (L[i] > a + 1e-6 && L[i] < b - 1e-6) q.push(this.p[i * 2], this.p[i * 2 + 1]);
    const e = this.at(b);
    q.push(e[0], e[1]);
    const s = stroke(q, a);
    f.run(s.g, 0, s.n - 1, s.box, { w: this.w * 0.34, seed: this.seed, c: this.c, lift: f.lifting });
  }
}
// a pinch dropped in one place
export function pinch(f, x, z, size = 0.008, c = WHITE, n = 70, rand = Math.random) {
  const k = f.fineAt(x, z);
  n = Math.round(n * k * k);
  for (let i = 0; i < n; i++) {
    const a = rand() * 6.2832,
      d = size * Math.sqrt(-2 * Math.log(rand() + 1e-6)) * 0.33,
      t = 0.86 + 0.14 * rand();
    f.add(x + Math.cos(a) * d, z + Math.sin(a) * d, 2.6 + rand() * 1.6, 0.6, c[0] * t, c[1] * t, c[2] * t);
  }
}
