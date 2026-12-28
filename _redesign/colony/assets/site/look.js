/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera side of things: soil, sky, light, and a macro lens. Everything is drawn by shaders; no pictures are loaded.
import * as T from './kit/three.min.js';
import './shape.js';
import { lowPower, sampleLimit, sceneRatio } from './surface.js';
import { warm } from './kit/warm.js';

const QUAD = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const NOISE = `float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h23(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}`;
const TILE = `${NOISE}
float tn(vec2 p,float N){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(o) h21(mod(i+o,N)+N*1.7)
return mix(mix(H(vec2(0)),H(vec2(1,0)),f.x),mix(H(vec2(0,1)),H(vec2(1)),f.x),f.y);}
float tf(vec2 p,float N){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*tn(p*N,N);a*=.5;N*=2.;}return s;}
// a bed of grains: the highest one over each point wins
void grains(vec2 p,float N,float cover,float size,float sink,inout float h,inout vec3 id){vec2 q=p*N,c=floor(q),f=fract(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec3 r=h23(mod(c+g,N)+N*3.1);if(r.z>cover)continue;vec3 r2=h23(mod(c+g,N)+N*7.7);vec2 d=g+r.xy*.8+.1-f;float a=r2.x*6.283,e=.68+.32*r2.y;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.x*=e;float R=size*(.45+.55*r2.z),an=atan(d.y,d.x);vec2 ad=abs(mat2(.77,.64,-.64,.77)*d);float l=mix(length(d),max(max(abs(d.x),abs(d.y)),(ad.x+ad.y)*.72),.62)*(1.+.05*sin(an*3.+r2.x*20.));float s=(R*R-l*l)*(.75+.25*r2.y);if(s>0.){float z=(sqrt(s)-sink*R)/N;z*=1.+.0*r2.y;if(z+r2.x*.004>h){h=z+r2.x*.004;id=vec3(r2.y,r2.z,r.z/cover);}}}}
`;
export class Look {
  constructor(canvas, { still = false } = {}) {
    const r = (this.r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: lowPower ? 'low-power' : 'high-performance',
      stencil: false,
    }));
    r.autoClear = false;
    r.toneMapping = T.NoToneMapping;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    r.info.autoReset = false;
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.quad);
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.scale = 1;
    this.samples = 4;
    this.pixels = 2600000;
    this.available = sampleLimit(r.getContext());
    this.lens = { focus: 10, blur: 0.5, exposure: 1, grain: 0.03, warm: 0, vignette: 1, haze: 0 };
    this.time = 0;
    this.still = still;
    this.gl2 = r.getContext();
    this.passes();
  }
  mat(frag, uniforms, defines = {}) {
    return new T.ShaderMaterial({
      vertexShader: QUAD,
      fragmentShader: 'varying vec2 vUv;' + frag,
      uniforms,
      defines,
      depthTest: false,
      depthWrite: false,
    });
  }
  blit(mat, target) {
    this.quad.material = mat;
    this.r.setRenderTarget(target);
    this.r.render(this.qs, this.qc);
  }

  /* soil, baked once: height, then colour, then slope */
  async bake(size = 1024, signal) {
    const RT = (type, mips) => {
      const t = new T.WebGLRenderTarget(size, size, {
        type,
        depthBuffer: false,
        wrapS: T.RepeatWrapping,
        wrapT: T.RepeatWrapping,
        minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter,
        magFilter: T.LinearFilter,
        generateMipmaps: mips,
      });
      t.texture.anisotropy = Math.min(lowPower ? 2 : 8, this.r.capabilities.getMaxAnisotropy());
      return t;
    };
    // Start the three soil programs together. Rendering is the fallback
    // when a driver has no asynchronous compiler.
    const passes = [];
    const bake = (mat, target) => {
      this.quad.material = mat;
      const ready = this.warm(this.qs, this.qc, target);
      passes.push({ mat, target, ready });
    };
    const H = RT(T.HalfFloatType, false),
      C = (this.soilC = RT(T.UnsignedByteType, true)),
      N = (this.soilN = RT(T.UnsignedByteType, true));
    bake(
      this.mat(
        TILE +
          `void main(){vec2 p=vUv;float base=(tf(p,5.)-.5)*.05;float h=base;vec3 id=vec3(-1.);float fine=h+.004*tn(p*220.,220.);h=fine;
grains(p,110.,.8,.62,.5,h,id);h-=0.;grains(p,46.,.62,.62,.42,h,id);grains(p,19.,.34,.6,.5,h,id);grains(p,8.,.16,.5,.62,h,id);
h+=.0016*tn(p*160.,160.);gl_FragColor=vec4(h,id);}`,
        {},
      ),
      H,
    );
    const t = { value: H.texture };
    bake(
      this.mat(
        TILE +
          `uniform sampler2D t;void main(){vec4 a=texture2D(t,vUv);float r=a.y,k=a.z;vec3 soil=mix(vec3(.105,.062,.036),vec3(.21,.135,.08),tf(vUv,9.)),c=soil*(.7+.5*tn(vUv*300.,300.));
if(r>=0.){vec3 g=r<.5?mix(vec3(.15,.085,.045),vec3(.3,.19,.11),k):r<.72?mix(vec3(.42,.28,.15),vec3(.55,.4,.24),k):r<.84?mix(vec3(.55,.5,.42),vec3(.72,.68,.6),k):r<.93?vec3(.3,.12,.06)*(.7+k*.6):vec3(.05,.042,.038)*(.6+k);c=g*(.72+.42*tn(vUv*420.+k*9.,420.));c=mix(c,soil,.42);}
gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),r>.72&&r<.84?1.:0.);}`,
        { t },
      ),
      C,
    );
    bake(
      this.mat(
        `uniform sampler2D t;float H(vec2 o){return texture2D(t,vUv+o/${size}.).x;}void main(){float s=${size}./2.2,h=H(vec2(0));vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))*s;vec3 n=normalize(vec3(-g,1.6));float o=0.;for(int i=0;i<16;i++){float a=float(i)*2.4,r=2.+float(i)*1.6;o+=clamp((H(vec2(cos(a),sin(a))*r)-h)*${size}./r*1.1,0.,1.);}gl_FragColor=vec4(n.xy*.5+.5,clamp(1.-o/16.*1.5,0.,1.),clamp(h*9.+.45,0.,1.));}`,
        { t },
      ),
      N,
    );
    for (const { mat, target, ready } of passes) {
      await ready;
      if (signal?.aborted) return;
      this.blit(mat, target);
      mat.dispose();
    }
    this.r.setRenderTarget(null);
    H.dispose();
    return this;
  }

  /* the meadow, far out of focus. Also the light everything reflects */
  sky(resolution) {
    const u = (this.skyU = {
      uSun: { value: new T.Vector3(0.5, 0.6, -0.6).normalize() },
      uDay: { value: 0 },
      uUnder: { value: 0 },
      uTime: { value: 0 },
      uLift: { value: 0 },
    });
    const mat = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      depthTest: true,
      uniforms: u,
      vertexShader:
        'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `${NOISE}
varying vec3 vD;uniform vec3 uSun;uniform float uDay,uUnder,uTime,uLift;
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
vec2 bokeh(vec2 p,float cover){vec2 i=floor(p),f=fract(p);float s=0.,k=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec3 r=h23(i+g);if(r.z>cover)continue;float R=.22+.5*h21(i+g+9.),d=length(g+r.xy-f);float a=smoothstep(R,R*.7,d)*(.85+.25*smoothstep(R*.4,R,d));s+=a;k=max(k,a*h21(i+g+3.));}return vec2(s,k);}
void main(){vec3 d=normalize(vD);float sun=max(dot(d,normalize(uSun)),0.),g=clamp(uDay,0.,1.),dusk=clamp(uDay-1.,0.,1.),y=d.y+uLift;
vec3 zen=mix(mix(vec3(.16,.34,.66),vec3(.24,.36,.56),g),vec3(.05,.07,.17),dusk),hor=mix(mix(vec3(.72,.82,.88),vec3(1.25,.82,.46),g),vec3(.62,.27,.2),dusk),c=mix(hor,zen,smoothstep(-.02,.62,y));
float cl=sn(d.xz/(abs(d.y)+.25)*1.7+uTime*.004);c=mix(c,mix(vec3(.95),vec3(1.3,.85,.6),g)*mix(1.,.35,dusk),smoothstep(.5,.95,cl)*smoothstep(.02,.35,y)*.55);
vec2 a=vec2(atan(d.x,d.z)*3.2,y*6.);float line=.10+.07*sn(a*vec2(1.1,0.)+4.)+.05*sn(a*vec2(3.,0.));float m=smoothstep(line+.07,line-.07,y);
vec3 grass=mix(vec3(.10,.19,.035),vec3(.34,.42,.09),sn(a*vec2(1.7,1.2)+uTime*.01));grass=mix(grass,vec3(.03,.07,.02),sn(a*2.3+7.)*.75);grass=mix(grass,grass*vec3(1.75,1.12,.5)+vec3(.12,.05,0.),g);grass*=mix(1.,.28,dusk);grass*=.6+.8*pow(sun,3.);
vec2 b=bokeh(a*vec2(3.2,2.),.34),b2=bokeh(a*vec2(5.6,3.6)+17.,.4);vec3 bc=mix(vec3(.5,.62,.16),mix(vec3(1.2,.95,.45),vec3(1.7,.95,.35),g),b.y);grass+=bc*(b.x*.10+b2.x*.09*b2.y)*(1.-.7*dusk)*(.5+2.2*pow(sun,4.));c=mix(c,grass,m);
vec3 sc=mix(vec3(1.,.9,.7),vec3(1.,.55,.2),g);c+=sc*(pow(sun,420.)*mix(34.,20.,g)+pow(sun,28.)*mix(.7,1.5,g)+pow(sun,5.)*mix(.12,.42,g))*mix(1.,.12,dusk);
vec3 low=vec3(.09,.06,.035)*(.7+.6*sn(a*1.4));c=mix(c,low,smoothstep(-.12,-.5,y));
vec3 cave=vec3(.045,.027,.017)+vec3(1.1,.76,.48)*pow(max(dot(d,normalize(vec3(-.45,.55,.7))),0.),7.)*.8+vec3(.42,.27,.17)*smoothstep(-.3,1.,d.z)*.55+vec3(.10,.06,.035)*smoothstep(-.2,1.,d.y);c=mix(c,cave,uUnder);gl_FragColor=vec4(c,1.);}`,
    });
    const dome = (this.dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), mat));
    dome.frustumCulled = false;
    dome.renderOrder = -10;
    const es = new T.Scene(),
      em = new T.Mesh(dome.geometry, mat.clone());
    em.material.uniforms = u;
    em.material.vertexShader =
      'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*20.,1.);}';
    em.frustumCulled = false;
    es.add(em);
    this.pm = new T.PMREMGenerator(this.r);
    this.envs = {};
    this.envFor = (day, under) => {
      const k = day + '/' + under;
      if (!this.envs[k]) {
        const d = u.uDay.value,
          n = u.uUnder.value;
        u.uDay.value = day;
        u.uUnder.value = under;
        this.envs[k] = this.pm.fromScene(es, 0.015, 0.1, 100, { size: resolution }).texture;
        u.uDay.value = d;
        u.uUnder.value = n;
      }
      return this.envs[k];
    };
    return dome;
  }

  passes() {
    const S = () => ({ value: null }),
      px = (this.px = { value: new T.Vector2() }),
      L = (this.U = {
        tC: S(),
        tD: S(),
        tH: S(),
        tB: S(),
        tA: S(),
        tG: S(),
        uPx: px,
        uNF: { value: new T.Vector2(0.05, 900) },
        uLens: { value: new T.Vector4(10, 1, 14, 1) },
        uDir: { value: new T.Vector2() },
        uGrade: { value: new T.Vector4() },
        uTime: { value: 0 },
        uFlash: { value: 0 },
        uAspect: { value: 1.6 },
      });
    const Z =
      'uniform sampler2D tD;uniform vec2 uNF;uniform vec4 uLens;float dist(vec2 u){float d=texture2D(tD,u).x;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}float coc(float z){float c=(z-uLens.x)/z;c=sign(c)*max(abs(c)-.012,0.);return clamp(c*uLens.y,-1.,1.)*uLens.z;}';
    this.mDown = this.mat(
      Z +
        'uniform sampler2D tC;uniform vec2 uPx;void main(){vec3 c=vec3(0.);float w=0.,k=1e3;for(int i=0;i<4;i++){vec2 u=vUv+(vec2(i&1,i>>1)-.5)*uPx;vec3 a=min(texture2D(tC,u).rgb,vec3(24.));float q=1./(1.+max(a.r,max(a.g,a.b)));c+=a*q;w+=q;k=min(k,coc(dist(u)));}gl_FragColor=vec4(c/w,k*.5);}',
      L,
    );
    this.mBlur = this.mat(
      'uniform sampler2D tH;uniform vec2 uPx;uniform vec4 uLens;void main(){vec4 c0=texture2D(tH,vUv);float s0=abs(c0.a),tot=1.,near=0.,r=RS;vec3 c=c0.rgb;float R=uLens.z*.5;vec2 px=uPx*2.;for(float a=0.;r<R;a+=2.39996323){vec4 s=texture2D(tH,vUv+vec2(cos(a),sin(a))*px*r);float z=abs(s.a);if(s.a>c0.a)z=clamp(z,0.,s0*2.);float m=smoothstep(r-.5,r+.5,z);c+=mix(c/tot,s.rgb,m);if(s.a<-.4)near+=m;tot+=1.;r+=RS/r;}gl_FragColor=vec4(c/tot,clamp(max(smoothstep(.25,.95,s0),near/tot*2.2),0.,1.));}'.replaceAll(
        'RS',
        '.85',
      ),
      L,
    );
    this.mBright = this.mat(
      'uniform sampler2D tB;uniform vec2 uPx;uniform vec4 uLens;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(tB,vUv+(vec2(i&1,i>>1)-.5)*uPx*4.).rgb,vec3(12.));c=c*.25*uLens.w;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.8,2.6,l),1.);}',
      L,
    );
    this.mGauss = this.mat(
      'uniform sampler2D tG;uniform vec2 uDir;void main(){vec3 c=texture2D(tG,vUv).rgb*.2;for(int i=1;i<6;i++){float w=exp(-float(i*i)/9.)*.2;vec2 o=uDir*float(i)*1.4;c+=(texture2D(tG,vUv+o).rgb+texture2D(tG,vUv-o).rgb)*w;}gl_FragColor=vec4(c/1.27,1.);}',
      L,
    );
    this.mFinal = this.mat(
      NOISE +
        Z +
        `uniform sampler2D tC,tB,tA,tG;uniform vec4 uGrade;uniform float uTime,uFlash,uAspect;uniform vec2 uPx;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 q=vUv-.5;float e=dot(q,q);vec2 ca=q*e*.0045;vec4 b=texture2D(tB,vUv);vec3 s=vec3(texture2D(tC,vUv+ca).r,texture2D(tC,vUv).g,texture2D(tC,vUv-ca).b);
vec3 c=mix(s,b.rgb,b.a);c=c*uLens.w+(texture2D(tG,vUv).rgb*.10+texture2D(tA,vUv).rgb*.10);c*=mix(1.,smoothstep(.95,.12,length(q*vec2(.92,1.))),.62*uGrade.z);
c=mix(c,c*vec3(1.08,1.,.86),uGrade.y);c=aces(c*1.35);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.07);c=mix(c,vec3(1.,.95,.86),uFlash);c=pow(c,vec3(1./2.2));c+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*uGrade.x*(1.15-c.g);gl_FragColor=vec4(c,1.);}`,
      L,
    );
  }
  size(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    const ratio = sceneRatio(w, h, dpr, this.scale, this.pixels, this.r.capabilities.maxTextureSize);
    const W = Math.max(2, Math.round(w * ratio)),
      H = Math.max(2, Math.round(h * ratio)),
      samples = this.available(W * H > 1800000 ? Math.min(this.samples, 2) : this.samples);
    if (W === this.W && H === this.H && this.main?.samples === samples) return;
    this.W = W;
    this.H = H;
    this.r.setSize(W, H, false);
    for (const k of ['main', 'half', 'blur', 'g1', 'g2', 'g3', 'g4']) {
      this[k]?.depthTexture?.dispose();
      this[k]?.dispose();
    }
    const mk = (d, o = {}) =>
      new T.WebGLRenderTarget(Math.max(1, Math.ceil(W / d)), Math.max(1, Math.ceil(H / d)), {
        type: T.HalfFloatType,
        depthBuffer: false,
        ...o,
      });
    this.main = mk(1, {
      depthBuffer: true,
      samples,
      depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType),
    });
    this.half = mk(2);
    this.blur = mk(2);
    this.g1 = mk(4);
    this.g2 = mk(4);
    this.g3 = mk(16);
    this.g4 = mk(16);
    this.px.value.set(1 / W, 1 / H);
    this.U.uAspect.value = W / H;
  }
  // have the card prepare new materials before they're first seen
  warm(scene, cam, to = this.main) {
    const r = this.r,
      old = r.getRenderTarget();
    r.setRenderTarget(to);
    try {
      return warm(r, scene, cam).catch(() => {});
    } finally {
      r.setRenderTarget(old);
    }
  }
  async begin(scene, cam) {
    // The small passes must be ready for the first camera frame as well.
    const list = [this.warm(scene, cam)];
    for (const mat of [this.mDown, this.mBlur, this.mBright, this.mGauss, this.mFinal]) {
      this.quad.material = mat;
      list.push(this.warm(this.qs, this.qc, mat === this.mFinal ? null : this.half));
    }
    await Promise.all(list);
  }
  render(scene, cam) {
    const U = this.U,
      l = this.lens,
      r = this.r;
    r.info.reset();
    r.setRenderTarget(this.main);
    r.clear();
    r.render(scene, cam);
    this.tris = r.info.render.triangles;
    this.calls = r.info.render.calls;
    U.uNF.value.set(cam.near, cam.far);
    U.uLens.value.set(l.focus, l.blur, this.H * 0.034, l.exposure);
    U.uGrade.value.set(this.still ? 0.012 : l.grain, l.warm, l.vignette, 0);
    U.uTime.value = this.still ? 0.5 : this.time;
    U.uFlash.value = l.haze;
    U.tC.value = this.main.texture;
    U.tD.value = this.main.depthTexture;
    this.blit(this.mDown, this.half);
    U.tH.value = this.half.texture;
    this.blit(this.mBlur, this.blur);
    U.tB.value = this.blur.texture;
    this.blit(this.mBright, this.g1);
    const go = (from, to, x, y) => {
        U.tG.value = from.texture;
        U.uDir.value.set(x, y);
        this.blit(this.mGauss, to);
      },
      a = this.g1,
      c = this.g3;
    go(a, this.g2, 1 / a.width, 0);
    go(this.g2, a, 0, 1 / a.height);
    go(a, this.g4, 1 / c.width, 0);
    go(this.g4, c, 0, 1 / c.height);
    go(c, this.g4, 2 / c.width, 0);
    go(this.g4, c, 0, 2 / c.height);
    U.tA.value = a.texture;
    U.tG.value = c.texture;
    this.blit(this.mFinal, null);
  }
}

/* ---------- materials shared by the ground, the nest and anything made of earth ---------- */
export const wind = { value: 0 };
const SOIL = `uniform sampler2D uSoilC,uSoilN;varying vec3 vW,vG;
vec3 soilN;float soilR,soilO,soilH;
void soilTap(vec2 uv,out vec3 c,out vec3 n,out float o,out float h){vec4 a=texture2D(uSoilC,uv),b=texture2D(uSoilN,uv);c=a.rgb*a.rgb;n=vec3(b.xy*2.-1.,0.);n.z=sqrt(max(.05,1.-dot(n.xy,n.xy)));o=b.z;h=b.w;}
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}`;
const FLAT = `vec3 soilAt(vec3 p,vec3 n){vec3 c1,c2,n1,n2;float o1,o2,h1,h2;vec2 u=p.xz;soilTap(u*.118,c1,n1,o1,h1);soilTap(mat2(.8,.6,-.6,.8)*u*.047+.37,c2,n2,o2,h2);float k=smoothstep(.35,.65,wn(p*.35)*.6+h2*.4);vec3 c=mix(c1,mix(c1,c2,.55),k);soilO=mix(o1,o1*mix(1.,o2,.7),k);soilH=mix(h1,h2,k*.5);vec2 t=n1.xy+n2.xy*k*.8;soilN=normalize(vec3(n.x+t.x*.95,n.y,n.z-t.y*.95));c*=.72+.56*wn(p*.14);return c;}`;
const TRI = `vec3 soilAt(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 c=vec3(0),N=vec3(0);soilO=0.;soilH=0.;vec3 a,t;float o,h;
if(w.x>.02){soilTap(p.zy*S,a,t,o,h);c+=a*w.x;N+=w.x*vec3(0.,t.y,t.x);soilO+=o*w.x;soilH+=h*w.x;}if(w.y>.02){soilTap(p.xz*S,a,t,o,h);c+=a*w.y;N+=w.y*vec3(t.x,0.,t.y);soilO+=o*w.y;soilH+=h*w.y;}if(w.z>.02){soilTap(p.xy*S,a,t,o,h);c+=a*w.z;N+=w.z*vec3(t.x,t.y,0.);soilO+=o*w.z;soilH+=h*w.z;}soilN=normalize(n+N*.95);return c*(.7+.6*wn(p*.22));}`;
// kind: 'flat' for ground seen from above, 'tri' for walls and clods
export function earth(
  look,
  {
    kind = 'flat',
    scale = 0.11,
    tint = [1, 1, 1],
    extra = '',
    head = '',
    uniforms = {},
    wet = 0,
    local = false,
    key = '',
  } = {},
) {
  const m = new T.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      uSoilC: { value: look.soilC.texture },
      uSoilN: { value: look.soilN.texture },
      uTint: { value: new T.Vector3(...tint) },
      ...uniforms,
    });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
{vec4 w=vec4(transformed,1.);vec3 g=objectNormal;
#ifdef USE_INSTANCING
${local ? 'vec4 q=instanceMatrix*w;vW=transformed*length(instanceMatrix[0].xyz)+instanceMatrix[3].xyz;g=mat3(instanceMatrix)*g;' : 'w=instanceMatrix*w;g=mat3(instanceMatrix)*g;vW=(modelMatrix*w).xyz;'}
#else
vW=(modelMatrix*w).xyz;
#endif
vG=normalize(mat3(modelMatrix)*g);}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 uTint;' +
          SOIL +
          (kind === 'flat' ? FLAT : TRI.replaceAll('S,', scale.toFixed(4) + ',')) +
          head,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nvec3 sg=normalize(vG);vec3 soil=soilAt(vW,sg)*uTint;diffuseColor.rgb*=soil;float extraO=1.;vec3 glow=vec3(0.);${extra}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor=mix(.96,.55,clamp(${wet.toFixed(2)}*(1.-soilH),0.,1.));`,
      )
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(soilN,0.)).xyz);')
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nfloat so=soilO*extraO;reflectedLight.indirectDiffuse*=so;reflectedLight.indirectSpecular*=so*so;reflectedLight.directDiffuse*=mix(1.,so,.45);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;',
      );
  };
  m.customProgramCacheKey = () => 'earth' + kind + scale + wet + local + key;
  return m;
}

// Leaves, petals, blades of grass: thin things that light comes through.
export function leafy({
  color = '#5c8a24',
  rough = 0.5,
  veins = 0,
  sway = 0,
  back = 1,
  spots = 0,
  dry = 0,
  side = T.DoubleSide,
  gloss = 0,
  key = '',
  instanceTint = true,
  cut = '',
} = {}) {
  const m = new T.MeshPhysicalMaterial({
    color,
    roughness: rough,
    side,
    clearcoat: gloss,
    clearcoatRoughness: 0.35,
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = wind;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vL;varying vec3 vP;uniform float uWind;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvL=uv;vP=position;${
          sway
            ? `{float k=uv.y*uv.y;vec4 o=vec4(0.);
#ifdef USE_INSTANCING
o=instanceMatrix[3];
#endif
float a=sin(uWind*1.1+o.x*.11+o.z*.07)+.5*sin(uWind*2.7+o.x*.4);transformed.x+=k*a*${sway.toFixed(3)};transformed.z+=k*sin(uWind*.8+o.z*.13)*${(sway * 0.6).toFixed(3)};}`
            : ''
        }`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vL;varying vec3 vP;${NOISE}float ln2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float vein(vec2 u){float x=abs(u.x-.5)*2.,m=1.-smoothstep(.012,.05,x),s=fract((u.y*9.-x*2.6)+.5),d=abs(s-.5);m=max(m,(1.-smoothstep(.02,.075,d))*.8*(1.-x*.5));float t=fract(u.x*34.+sin(u.y*60.)*.3),q=fract(u.y*52.+x*9.);float n2=fract((u.y*9.-x*2.6)*4.+.2),k=max(1.-smoothstep(.0,.16,abs(t-.5)),1.-smoothstep(0.,.16,abs(q-.5)));k=max(k,(1.-smoothstep(0.,.10,abs(n2-.5)))*.9);return max(m,.42*k);}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
${cut}float thin=1.;${veins ? `float ve=vein(vL);diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.4*ln2(vL*9.)),diffuseColor.rgb*vec3(1.3,1.22,1.)+.03,ve*${veins.toFixed(2)});thin=(1.-.62*ve)*(.72+.5*ln2(vL*vec2(23.,31.)));` : `diffuseColor.rgb*=.78+.44*ln2(vec2(vL.x*7.,vL.y*3.));diffuseColor.rgb*=.93+.12*sin(vL.x*62.);`}
${dry ? `float dr=ln2(vL*5.+3.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.12,.045),dr*${dry.toFixed(2)});` : ''}${spots ? `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.09,.02),smoothstep(.72,.8,ln2(vL*13.))*${spots.toFixed(2)});` : ''}`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float th=saturate(-dot(normal,L));vec3 c=pow(max(diffuseColor.rgb,vec3(.001)),vec3(.8))*vec3(1.15,1.2,.5);float sh=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
#endif
reflectedLight.directDiffuse+=c*directionalLights[0].color*(th*.13+.06*pow(saturate(dot(-geometryViewDir,L)*.5+.5),3.))*sh*thin*${back.toFixed(2)};}
#endif`,
      );
  };
  m.customProgramCacheKey = () => ['leafy', veins, sway, back, spots, dry, cut.length, key].join();
  return m;
}
export const dirt = { SOIL, FLAT, TRI, NOISE };
