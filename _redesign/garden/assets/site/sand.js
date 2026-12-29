/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sand. One long garden is planned once as a map of distances (to the letters, the stones, the moss, the quiet patches under text),
// and the part near you is kept as real heights: a rake writes into it, steep sides slide, and the sun is traced through it.
import * as T from './kit/three.min.js';
import { stuff, GLSL } from './kit/look.js';

export const GAP = 0.13; // between two tines
const N2 = `${GLSL.NOISE}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float cush(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h23(i+g).xy-f;d=min(d,dot(r,r));}return sqrt(max(0.,1.-d*1.15));}`;
const TOOTH = `float tooth(float x){float f=abs(fract(x)-.5)*2.;return 1.-pow(1.-f,1.65);}`;
// how high the sand lies once it has been raked. D: [edge of a letter, stone, quiet patch, moss]
const PLAN = `${TOOTH}uniform sampler2D uD;uniform vec4 uG;
vec4 far4(vec2 p){return texture2D(uD,vec2(p.x/uG.x+.5,(p.y-uG.y)/uG.z));}
vec2 plan(vec2 p){vec4 D=far4(p);float n=vn(p*1.7),n2=vn(p*9.);float swell=.22*sin(p.x*.42+p.y*.13)+.10*sin(p.x*.97-1.7+p.y*.31);
float d=min(min(D.r-.10,D.g-.02),min(D.b,D.a-.02)),ring=min(min(D.r-uG.w,D.g-GAP_*6.5),min(D.b-GAP_*2.5,D.a-GAP_*5.5));float k=smoothstep(.012,-.012,ring);
float a=tooth((p.y+swell+(n2-.5)*.012)/GAP_),b=tooth(d/GAP_+.5+(n2-.5)*.07);float amp=.046*(.86+.28*n),h=(mix(a,b,k)-.42)*amp;h+=.012*smoothstep(.05,0.,abs(ring));
h=mix(h,-.004+(vn(p*3.)-.5)*.008,smoothstep(.03,-.06,D.b));
// letters: a deep bed, the sand from it banked up on both sides, fine lines along the bottom
float in_=max(-D.r,0.),bed=min(.115,in_*1.15);h=mix(h,.018,smoothstep(.16,.02,D.r)*.8);h+=.040*exp(-pow((D.r-.035)/.035,2.))*step(-.03,D.r)*(.8+.5*n2);float inside=smoothstep(.012,-.012,D.r);h=mix(h,-bed+tooth(in_/.075)*.016*smoothstep(.05,.10,in_),inside);
float wet=smoothstep(.015,.075,in_)*(.86+.2*n);
// moss: a low hill of cushions
float e=D.a+(fb(p*2.6)-.5)*.30;if(e<.0){float up=1.-exp(e*2.2);h=.02+.30*up+.075*cush(p*3.1)*smoothstep(0.,.25,-e)+.035*cush(p*7.7+3.)+.012*cush(p*19.);wet=0.;}
return vec2(h,wet);}
float swept(vec2 p){return .92*smoothstep(.03,-.05,far4(p).r);}
vec2 raw(vec2 p){vec4 D=far4(p);float h=(fb(p*.9)-.5)*.085+(fb(p*4.3+9.)-.5)*.040;float q=cush(p*1.3+4.);h-=.02*smoothstep(.75,1.,q);h=mix(h,h*.4,smoothstep(.1,-.1,D.b));float e=D.a+(fb(p*2.6)-.5)*.30;return e<0.?plan(p):vec2(h,0.);}`.replaceAll(
  'GAP_',
  GAP.toFixed(3),
);

export class Sand {
  constructor(look, { soft = false, spare = false } = {}) {
    this.spare = spare;
    this.look = look;
    this.soft = soft;
    this.u = {
      uS: { value: null },
      uD: { value: null },
      uW: { value: new T.Vector4(1, 1, 0.01, 0.01) },
      uG: { value: new T.Vector4(1, 0, 1, 0.5) },
      uSnow: { value: 0 },
      uFront: { value: new T.Vector4(-99, 0, 0, 0) },
      uSunH: { value: new T.Vector3(0.7, 0.3, 0.5) },
      uSeas: { value: 0 },
      uRim: { value: new T.Vector4(0, 0, -9, 0) },
      uSpark: { value: 1 },
      uFar: { value: -1e4 },
      uPT: { value: null },
      uPB: { value: new T.Vector4() },
    };
    {
      const t = (this.u.uPT.value = new T.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1));
      t.needsUpdate = true;
    }
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.scene = new T.Scene();
    this.stamps = [];
    this.busy = 0;
    this.box = null;
  }
  /* the plan of the whole garden: every shape is stamped as a distance, and the nearest wins */
  map(shapes, width, z0, length, letters) {
    const res = this.spare ? 0.052 : 0.04,
      W = Math.round(width / res),
      H = Math.min(4096, Math.round(length / res));
    const t = (this.dist ??= new T.WebGLRenderTarget(W, H, {
      type: T.HalfFloatType,
      depthBuffer: false,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: false,
    }));
    t.setSize(W, H);
    this.u.uD.value = t.texture;
    this.u.uG.value.set(width, z0, length, letters);
    const n = shapes.length,
      A = new Float32Array(n * 4),
      B = new Float32Array(n * 4);
    shapes.forEach((s, i) => {
      A.set(s.slice(0, 4), i * 4);
      B.set(s.slice(4, 8), i * 4);
    });
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InstancedBufferAttribute(A, 4));
    g.setAttribute('b', new T.InstancedBufferAttribute(B, 4));
    g.instanceCount = n;
    // kinds: 0 a stroke (from, to, half width), 1 a quiet patch, 2 a flat stone, 3 a round stone, 4 moss. The last three: middle, half size, corner or angle
    const m = new T.ShaderMaterial({
        uniforms: this.u,
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: T.CustomBlending,
        blendEquation: 103,
        blendSrc: T.OneFactor,
        blendDst: T.OneFactor,
        vertexShader:
          'attribute vec4 a,b;varying vec2 q;varying vec4 A,B;uniform vec4 uG;void main(){A=a;B=b;vec2 lo,hi;if(b.x<.5){lo=min(a.xy,a.zw)-1.5;hi=max(a.xy,a.zw)+1.5;}else{vec2 r=vec2(b.x>1.5?max(a.z,a.w):a.z,b.x>1.5?max(a.z,a.w):a.w)+2.;lo=a.xy-r;hi=a.xy+r;}q=mix(lo,hi,position.xy*.5+.5);gl_Position=vec4(q.x/uG.x*2.,(q.y-uG.y)/uG.z*2.-1.,0.,1.);}',
        fragmentShader:
          'varying vec2 q;varying vec4 A,B;float bx(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}void main(){vec4 o=vec4(9.);if(B.x<.5){vec2 d=A.zw-A.xy,e=q-A.xy;float t=clamp(dot(e,d)/max(dot(d,d),1e-6),0.,1.);o.r=length(e-d*t)-B.y;}else{vec2 p=q-A.xy;float c=cos(B.z),s=sin(B.z);if(B.x>1.5)p=mat2(c,-s,s,c)*p;if(B.x<1.5)o.b=bx(p,A.zw,B.y);else if(B.x<2.5)o.g=bx(p,A.zw,B.y);else{float l=length(p/A.zw),k=(l-1.)*min(A.z,A.w);k=l>1.?length(p)-length(p)/l:k;if(B.x<3.5)o.g=k;else o.a=k;}}gl_FragColor=o;}',
      }),
      me = new T.Mesh(g, m);
    me.frustumCulled = false;
    this.scene.clear();
    this.scene.add(me);
    const r = this.look.r;
    r.setRenderTarget(t);
    r.setClearColor(0xffffff, 1);
    const c = r.getContext();
    c.colorMask(true, true, true, true);
    c.clearColor(9, 9, 9, 9);
    c.clear(c.COLOR_BUFFER_BIT);
    r.setClearColor(0, 1);
    r.render(this.scene, this.cam);
    r.setRenderTarget(null);
    this.scene.clear();
    g.dispose();
    m.dispose();
    this.z0 = null;
  }
  /* the heights near you. The texture goes round like a drum: a row leaves at one end and the next comes in at the other */
  size(wide, deep, texel) {
    const W = Math.min(2048, Math.round(wide / texel)),
      H = Math.min(2048, Math.round(deep / texel));
    const mk = (format) =>
      new T.WebGLRenderTarget(W, H, {
        type: T.HalfFloatType,
        format,
        depthBuffer: false,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        wrapT: T.RepeatWrapping,
        generateMipmaps: false,
      });
    if (this.a && this.a.width === W && this.a.height === H && this.wide === wide && this.deep === deep)
      return;
    this.a?.dispose();
    this.b?.dispose();
    this.a = mk(T.RGBAFormat);
    // Only height and compaction move during a slide. Keep the slower
    // snow cover on the ground itself and copy just the two active channels.
    this.b = mk(T.RGFormat);
    this.wide = wide;
    this.deep = deep;
    this.W = W;
    this.H = H;
    this.u.uS.value = this.a.texture;
    this.u.uW.value.set(wide, deep, wide / W, deep / H);
    this.z0 = null;
    if (!this.mLay) {
      const VS =
          'uniform vec4 uR;uniform vec4 uW;uniform float uTurn;varying vec2 q;void main(){q=mix(uR.xy,uR.zw,position.xy*.5+.5);gl_Position=vec4(q.x/uW.x*2.,(q.y/uW.y-uTurn)*2.-1.,0.,1.);}',
        U = (o) => ({ ...this.u, uR: { value: new T.Vector4() }, uTurn: { value: 0 }, ...o });
      const M = (f, o = {}, x = {}) =>
        new T.ShaderMaterial({
          uniforms: U(o),
          vertexShader: VS,
          fragmentShader: 'varying vec2 q;' + f,
          depthTest: false,
          depthWrite: false,
          ...x,
        });
      this.mLay = M(
        N2 +
          PLAN +
          'uniform float uRaked;void main(){vec2 h=uRaked>.5?plan(q):raw(q);gl_FragColor=vec4(h,uRaked>.5?swept(q):0.,1.);}',
        { uRaked: { value: 1 } },
      );
      this.mCopy = M(
        'uniform sampler2D uS;uniform vec4 uW;void main(){gl_FragColor=texture2D(uS,vec2(q.x/uW.x+.5,q.y/uW.y));}',
      );
      // steeper than sand can stand, and it slides
      this.mSlide = M(
        `uniform sampler2D uT;uniform vec4 uW;${N2}void main(){vec2 c=vec2(q.x/uW.x+.5,q.y/uW.y),e=uW.zw/uW.xy;vec4 s=texture2D(uT,c);float m=0.;for(int i=0;i<8;i++){vec2 o=vec2(i==0||i==4||i==5?1.:i==1||i==6||i==7?-1.:0.,i==2||i==4||i==6?1.:i==3||i==5||i==7?-1.:0.);float L=length(o*uW.zw),d=texture2D(uT,c+o*e).r-s.r,k=L*(.60+.25*h21(floor(q/uW.zw)+o));m+=sign(d)*max(abs(d)-k,0.)*(i<4?.14:.09);}gl_FragColor=vec4(m,-s.g*.0015,0.,0.);}`,
        { uT: { value: null } },
        { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor },
      );
      const B = {
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.SrcAlphaFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      };
      this.g = new T.PlaneGeometry(2, 2);
      this.quad = new T.Mesh(this.g, this.mLay);
      this.quad.frustumCulled = false;
      // marks: [x, z, angle, length] [half width, kind, strength, seed]. kinds: 0 rake, 1 paw, 2 rings from a bang, 3 smooth it, 4 one groove, 5 put it right again, 6 a ridge over somebody under the snow
      const n = 200,
        g = new T.InstancedBufferGeometry();
      g.setAttribute(
        'position',
        new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
      );
      g.setIndex([0, 1, 2, 0, 2, 3]);
      this.sA = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      this.sB = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      g.setAttribute('a', this.sA);
      g.setAttribute('b', this.sB);
      g.instanceCount = 0;
      this.sg = g;
      const mark = (this.mMark = new T.ShaderMaterial({
        uniforms: U({}),
        depthTest: false,
        depthWrite: false,
        ...B,
        vertexShader:
          'attribute vec4 a,b;uniform vec4 uW;uniform float uTurn;varying vec2 q,l;varying vec4 A,B;void main(){A=a;B=b;float L=b.y>1.5&&b.y<3.5?a.w:a.w*.5+b.x*(b.y<.5?.12:1.);l=vec2(position.x*b.x*1.25,position.y*L*(b.y>1.5&&b.y<3.5?1.25:1.));if(b.y>1.5&&b.y<3.5)l=position.xy*b.x;vec2 d=vec2(sin(a.z),cos(a.z)),r=vec2(d.y,-d.x);q=a.xy+r*l.x+d*l.y;gl_Position=vec4(q.x/uW.x*2.,(q.y/uW.y-uTurn)*2.-1.,0.,1.);}',
        fragmentShader:
          N2 +
          PLAN +
          `varying vec2 l;varying vec2 q;varying vec4 A,B;void main(){vec4 D=far4(q);float k=B.y,al=0.,h=0.,w=0.,b=0.;float solid=smoothstep(.03,-.03,D.a);
if(k<.5){float e=abs(l.x)/B.x;al=smoothstep(1.12,1.02,e)*B.z;float t=tooth(l.x/${GAP.toFixed(3)}+.5);h=(t-.48)*.058*(.9+.2*vn(q*5.))+.026*smoothstep(.86,1.04,e)*(.6+.8*vn(q*7.));w=.34*(1.-t);b=1.-.45*t;}
else if(k<1.5){vec2 p=l/B.x;float d=length(p-vec2(0.,-.18))-.42;for(int i=0;i<4;i++){float a=(float(i)-1.5)*.52;d=min(d,length(p-vec2(sin(a)*.70,cos(a)*.62))-.19);}al=smoothstep(.30,.0,d)*.95;h=d<0.?-.045:.016*exp(-d*7.);w=d<0.?.45:0.;b=d<0.?.5:-.05;}
else if(k<2.5){float r=length(l);al=smoothstep(B.x,B.x-.12,r)*smoothstep(A.w-.7,A.w-.3,r)*B.z*smoothstep(-.02,.10,D.b)*smoothstep(.02,.2,D.r)*smoothstep(-.02,.06,D.g);h=(tooth(r/${(GAP * 1.35).toFixed(3)})-.42)*.066;b=1.;}
else if(k<3.5){float r=length(l)/B.x;al=smoothstep(1.,.6,r)*B.z;h=(vn(q*6.)-.5)*.02;}
else if(k<4.5){float e=abs(l.x)/B.x;al=smoothstep(1.2,.9,e);h=mix(-.07,.03,smoothstep(.5,1.,e))*B.z;w=(1.-smoothstep(.5,.9,e))*.3;b=mix(.55,-.08,smoothstep(.5,1.,e));}
else if(k<5.5){vec2 p=plan(q);al=smoothstep(1.,.88,abs(l.x)/B.x)*B.z;h=p.x;w=p.y;b=swept(q);}
else{float e=abs(l.x)/B.x;al=smoothstep(1.,.75,e)*smoothstep(-.05,.10,D.b);h=-.03;b=-.62*(1.-e*e)*(.5+vn(q*6.));}
if(k<1.5||(k>3.5&&k<4.5))al*=mix(k<.5?.16:.6,1.,smoothstep(-.05,.10,D.b));al*=1.-solid;gl_FragColor=vec4(h,w,b,al);}`,
      }));
      this.marks = new T.Mesh(g, mark);
      this.marks.frustumCulled = false;
    }
  }
  each(mesh, z0, z1) {
    const { deep } = this,
      r = this.look.r;
    for (let k = Math.floor(z0 / deep); k <= Math.floor((z1 - 1e-6) / deep); k++) {
      mesh.material.uniforms.uTurn.value = k;
      mesh.material.uniformsNeedUpdate = true;
      r.render(this.scene, this.cam);
    }
  }
  draw(mat, target, x0, z0, x1, z1) {
    if (z1 <= z0) return;
    const r = this.look.r;
    this.scene.clear();
    this.quad.material = mat;
    this.scene.add(this.quad);
    mat.uniforms.uR.value.set(x0, z0, x1, z1);
    r.setRenderTarget(target);
    this.each(this.quad, z0, z1);
  }
  lay(z0, z1, raked) {
    this.mLay.uniforms.uRaked.value = +raked;
    const w = this.wide / 2;
    this.draw(this.mLay, this.a, -w, z0, w, z1);
  }
  // z: the row in the middle. front: as far as the wide rake has come
  move(z, front) {
    const lo = z - this.deep * 0.52,
      hi = lo + this.deep;
    const put = (a, b) => {
      const f = Math.min(b, Math.max(a, front));
      this.lay(a, f, true);
      this.lay(f, b, false);
    };
    if (this.z0 == null || Math.abs(lo - this.z0) > this.deep * 0.98) {
      put(lo, hi);
      this.front = front;
    } else {
      if (lo > this.z0) put(this.z0 + this.deep, hi);
      else if (lo < this.z0) put(lo, this.z0);
      if (front > this.front) this.lay(Math.max(lo, this.front), Math.min(hi, front), true);
      if (front < this.front) this.lay(Math.max(lo, front), Math.min(hi, this.front), false);
      this.front = front;
    }
    this.z0 = lo;
  }
  mark(x, z, angle, length, half, kind, k = 1, seed = 0) {
    if (this.z0 == null || z < this.z0 + 0.3 || z > this.z0 + this.deep - 0.3) return;
    if (this.stamps.length < 200) this.stamps.push([x, z, angle, length, half, kind, k, seed]);
    const R = length + half + 0.4,
      b = this.box;
    this.box =
      b && this.busy > 0
        ? [Math.min(b[0], x - R), Math.min(b[1], z - R), Math.max(b[2], x + R), Math.max(b[3], z + R)]
        : [x - R, z - R, x + R, z + R];
    this.busy = 1.1;
  }
  step(dt) {
    const n = this.stamps.length,
      r = this.look.r;
    if (n) {
      this.stamps.forEach((s, i) => {
        this.sA.setXYZW(i, s[0], s[1], s[2], s[3]);
        this.sB.setXYZW(i, s[4], s[5], s[6], s[7]);
      });
      this.sA.needsUpdate = this.sB.needsUpdate = true;
      this.sg.instanceCount = n;
      this.scene.clear();
      this.scene.add(this.marks);
      r.setRenderTarget(this.a);
      this.each(this.marks, this.box[1], this.box[3]);
      this.stamps.length = 0;
    }
    if (this.busy > 0 && this.box) {
      this.busy -= dt;
      const w = this.wide / 2,
        lo = this.z0,
        [x0, z0, x1, z1] = [
          Math.max(-w, this.box[0]),
          Math.max(lo, this.box[1]),
          Math.min(w, this.box[2]),
          Math.min(lo + this.deep, this.box[3]),
        ];
      if (x1 > x0)
        for (let i = 0; i < (this.soft ? 1 : 3); i++) {
          this.draw(this.mCopy, this.b, x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1);
          this.mSlide.uniforms.uT.value = this.b.texture;
          this.draw(this.mSlide, this.a, x0, z0, x1, z1);
        }
    }
    r.setRenderTarget(null);
  }
  // new snow covers old marks, but not the words
  settle(k) {
    if (!this.mFill)
      this.mFill = new T.ShaderMaterial({
        uniforms: { ...this.u, uR: { value: new T.Vector4() }, uTurn: { value: 0 }, uK: { value: 0 } },
        vertexShader: this.mCopy.vertexShader,
        fragmentShader:
          'varying vec2 q;uniform float uK;' +
          N2 +
          PLAN +
          'void main(){gl_FragColor=vec4(1.,1.,mix(1.-uK,1.,smoothstep(.04,-.02,far4(q).r)),1.);}',
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.ZeroFactor,
        blendDst: 202,
      });
    this.mFill.uniforms.uK.value = k;
    const w = this.wide / 2;
    this.draw(this.mFill, this.a, -w, this.z0, w, this.z0 + this.deep);
    this.look.r.setRenderTarget(null);
  }
  // what it looks like
  // under words a shadow is never more than half as deep
  skin(tile) {
    const m = stuff(tile, {
      map: 'flat',
      scale: 0.55,
      rough: 1,
      bump: 0.62,
      vary: 0.1,
      uniforms: this.u,
      key: 'sand',
      head: `${N2}uniform sampler2D uS,uD;uniform vec4 uW,uG,uFront,uRim;uniform float uSnow,uSeas,uSpark;uniform vec3 uSunH;uniform float uFar;uniform sampler2D uPT;uniform vec4 uPB;float gS;vec4 gD;
// how far it is to the pond, if there is one
float pondAt(vec2 p){vec2 q=(p-uPB.xy)*uPB.zw;return uPB.z<=0.||q.x<0.||q.y<0.||q.x>1.||q.y>1.?.5:texture2D(uPT,q).r-.5;}
float lvl(vec2 p){return -.075+uSnow*.21+(vn(p*.8)-.5)*.05*(1.-uSnow*.4)+(vn(p*3.1)-.5)*.018;}
vec2 h0(vec2 p){vec4 t=texture2D(uS,vec2(p.x/uW.x+.5,p.y/uW.y));float h=t.r,f=p.y-uFront.x;if(abs(f-.16)<.5)h+=uFront.y*exp(-pow((f-.17-.05*vn(p*2.))/.12,2.))*(.7+.6*vn(p*4.));return vec2(h,t.b);}
float hs(vec2 p){vec2 v=h0(p);float h=v.x;if(uSnow>.002){float l=lvl(p)-v.y*.20,k=clamp(.5+.5*(h-l)/.022,0.,1.);h=mix(l,h,k)+.022*k*(1.-k);}return h;}`,
      extra: `{vec2 P=W.xz,e=uW.zw*1.1;float pd=pondAt(P);if(pd<-.012)discard;vec4 s0=texture2D(uS,vec2(P.x/uW.x+.5,P.y/uW.y));gD=texture2D(uD,vec2(P.x/uG.x+.5,(P.y-uG.y)/uG.z));float H=hs(P),hr=h0(P).x,a1=hs(P+vec2(e.x,0.)),a2=hs(P-vec2(e.x,0.)),b1=hs(P+vec2(0.,e.y)),b2=hs(P-vec2(0.,e.y));vec2 g=vec2((a1-a2)/(2.*e.x),(b1-b2)/(2.*e.y))*smoothstep(.11,.035,max(fwidth(P.x),fwidth(P.y)));float outer=max(smoothstep(uW.x*.5-.35,uW.x*.5-.1,abs(P.x)),smoothstep(uFar+.25,uFar-.15,P.y+fb(vec2(P.x*.8,3.))*1.6));
float fz=fb(P*2.6),ms=max(outer,smoothstep(.02,-.05,gD.a+(fz-.5)*.30)),sn=uSnow>.002?smoothstep(-.004,.010,lvl(P)-s0.b*.20-hr):0.;
// grains: each its own colour, and here and there one that throws the light back
vec2 gp=P*46.;vec3 gr=h23(floor(gp)+3.),gr2=h23(floor(P*23.+7.));c*=.86+.30*gr.x;c=mix(c,c*vec3(.60,.53,.48),step(.965,gr2.y)*smoothstep(.5,.3,length(fract(P*23.+7.)-.5))*.7);c=mix(c,vec3(.95,.92,.86)*.8,step(.955,gr.z)*.55);
c*=mix(1.,.40,clamp(s0.g,0.,1.));c*=.90+.2*vn(P*.45);rough=mix(rough,.62,s0.g);
vec3 gn=n-G;n=normalize(vec3(-g.x,1.,-g.y)+gn*mix(mix(1.,.5,s0.g),1.6,ms)*(1.-sn*.75));
// moss
if(ms>.001){float q=vn(P*31.),q2=vn(P*11.);vec3 mo=mix(vec3(.050,.074,.018),vec3(.185,.225,.055),clamp((H-.06)*2.4+(q-.5)*.55+(q2-.5)*.5,0.,1.));float aut=smoothstep(1.6,2.3,uSeas)*smoothstep(3.7,3.,uSeas);mo=mix(mo,mo*vec3(1.45,.95,.6),aut*.75);c=mix(c,mo*(.65+.8*gr.x),ms);n=normalize(n+(h23(floor(P*52.))-.5)*.9*ms*(1.-sn));rough=mix(rough,.95,ms);}
// damp by the water
{float k=smoothstep(.16,-.01,pd+(q0.z-.5)*.05);c*=1.-.52*k;rough=mix(rough,.5,k*(1.-ms));}
// snow lies in the grooves first
if(sn>.001){vec3 w=vec3(.80,.86,.94)*(.94+.10*vn(P*24.));c=mix(c,w,sn);rough=mix(rough,.72,sn);n=normalize(n+(gr-.5)*.10*sn);}
float sp=step(.988,h21(floor(P*90.)))*pow(max(0.,1.-length(fract(P*90.)-.5)*2.),2.);glow+=uSpark*sp*(sn*vec3(.55,.62,.75)+(1.-sn)*(1.-ms)*vec3(.55,.46,.32))*step(.72,fract(h21(floor(P*90.)+3.)+dot(cameraPosition.xz,vec2(.7,.9))));
// the hollows get less sky, and the low sun is followed back through the ridges
float av=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472+gr.x;av+=hs(P+vec2(cos(a),sin(a))*(.035+.035*mod(float(i),2.)));}o=clamp(1.-(av/6.-H)*17.,.22,1.12);
float sh=0.,t=.014;for(int i=0;i<13;i++){vec2 q=P+uSunH.xz*t;sh=max(sh,(hs(q)-H-uSunH.y*t)/(.006+t*.10));t*=1.36;}gS=1.-clamp(sh,0.,1.);gS=mix(gS,1.,.12*sn);h=.5;}`,
    });
    m.specularIntensity = 0.35;
    const old = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => {
      old(sh);
      sh.fragmentShader = sh.fragmentShader.replace(
        'reflectedLight.directDiffuse*=mix(1.,sP.y,.45);',
        'reflectedLight.directDiffuse*=gS;reflectedLight.directSpecular*=gS*.5;\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse=max(reflectedLight.directDiffuse,smoothstep(.05,-.18,gD.b)*.58*BRDF_Lambert(diffuseColor.rgb)*directionalLights[0].color*saturate(dot(normal,directionalLights[0].direction)));\n#endif\n',
      );
    };
    m.customProgramCacheKey = () => 'garden-sand';
    return m;
  }
}
export const grain = (look) =>
  look.tile({
    size: 1024,
    bump: 1.1,
    dark: 0.8,
    height: 'h=.0008*tf(p*1.,6.);grains(p,150.,.96,.62,.25,h,id);grains(p+.37,210.,.9,.6,.3,h,id);',
    colour:
      'c=mix(vec3(.63,.50,.345),vec3(.84,.715,.54),id.x);c=mix(c,vec3(.46,.35,.25),step(.90,id.y)*.6);c=mix(c,vec3(.90,.83,.72),step(.88,id.z)*.5);c*=.90;rough=.92-.1*id.z;',
  });
