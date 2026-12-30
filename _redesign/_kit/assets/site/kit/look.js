/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera side of every world: light, sky, air and a real lens. Everything is worked out by shaders; no pictures are loaded.
import * as T from './three.min.js';
import { clamp } from './shape.js';
import { lowPower, sampleLimit, sceneRatio } from '../surface.js';
import { compileScene, prepared } from '../linking.js';
import { fetched } from './fetch.js';
import { warm } from './warm.js';

const QUAD = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const NOISE = `float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h23(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}`;
const TILE = `${NOISE}
float tn(vec2 p,float N){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(o) h21(mod(i+o,N)+N*1.7)
return mix(mix(H(vec2(0)),H(vec2(1,0)),f.x),mix(H(vec2(0,1)),H(vec2(1)),f.x),f.y);}
float tf(vec2 p,float N){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*tn(p*N,N);a*=.5;N*=2.;}return s;}
// cracked cells: distance to the edge, distance to the middle, and a number for each cell
vec3 cells(vec2 p,float N){vec2 q=p*N,c=floor(q),f=fract(q);vec2 mr,mg;float md=8.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec3 o=h23(mod(c+g,N)+N*2.3);vec2 r=g+o.xy*.8+.1-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=o.z;}}float e=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y);vec2 r=g+h23(mod(c+g,N)+N*2.3).xy*.8+.1-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(e,sqrt(md),id);}
// a bed of grains: the highest one over each point wins
void grains(vec2 p,float N,float cover,float size,float sink,inout float h,inout vec3 id){vec2 q=p*N,c=floor(q),f=fract(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec3 r=h23(mod(c+g,N)+N*3.1);if(r.z>cover)continue;vec3 r2=h23(mod(c+g,N)+N*7.7);vec2 d=g+r.xy*.8+.1-f;float a=r2.x*6.283,e=.68+.32*r2.y;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.x*=e;float R=size*(.45+.55*r2.z),an=atan(d.y,d.x);vec2 ad=abs(mat2(.77,.64,-.64,.77)*d);float l=mix(length(d),max(max(abs(d.x),abs(d.y)),(ad.x+ad.y)*.72),.62)*(1.+.05*sin(an*3.+r2.x*20.));float s=(R*R-l*l)*(.75+.25*r2.y);if(s>0.){float z=(sqrt(s)-sink*R)/N;z*=1.+.0*r2.y;if(z+r2.x*.004>h){h=z+r2.x*.004;id=vec3(r2.y,r2.z,r.z/cover);}}}}
`;
export const GLSL = { NOISE, TILE };
// Colour, depth and post-processing surfaces belong to one GPU context.
const buffers = ['main', 'half', 'blur', 'g1', 'g2', 'g3', 'g4', 'ao', 'ao2', 'lit', 'ray', 'ray2'];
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
    // Whatever is drawn first finds the tiles made, see tile()
    const render = r.render;
    this.bakes = [];
    r.render = (scene, cam) => {
      if (this.bakes.length) this.bake();
      render.call(r, scene, cam);
    };
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.quad);
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    // Keep this decision fixed over rotation. Changing the face size of a
    // sky would also change the program all its reflective materials use.
    this.low = lowPower;
    this.compact = lowPower || Math.min(innerWidth, innerHeight) < 700 || navigator.deviceMemory <= 4;
    this.scale = 1;
    this.available = sampleLimit(r.getContext());
    this.samples = 4;
    this.time = 0;
    this.still = still;
    // what the photographer can change. ao: [reach, strength, how far away it stops]; fog: [r, g, b, thickness]; low, high: tint of the shadows and of the lights
    this.lens = {
      focus: 10,
      blur: 0.5,
      exposure: 1,
      grain: 0.03,
      warm: 0,
      vignette: 1,
      haze: 0,
      ao: [1, 1, 80],
      fog: [0.6, 0.7, 0.8, 0],
      fogBase: 0,
      fogFall: 0.05,
      fogSun: 0.5,
      fogSky: 400,
      rays: 0,
      sat: 1.07,
      glow: 1,
      lift: 0,
      low: [1, 1, 1],
      high: [1, 1, 1],
    };
    this.passes();
    canvas.addEventListener('webglcontextlost', () => {
      this.lost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      // Three has a new context now. Disposing an old target would send
      // its old handles to this one, even on a much later window resize.
      this.lost = false;
      this.available = sampleLimit(r.getContext());
      this.effectsReady = false;
      for (const key of buffers) this[key] = null;
      for (const name of ['tC', 'tD', 'tG', 'tO', 'tR', 'tH', 'tB', 'tA']) this.U[name].value = null;
      if (this.w != null) this.size(this.w, this.h, this.dpr);
    });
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

  /* A surface, baked once into a square that repeats. "height" sets h (and may set id) from p, 0 to 1 across. "colour" sets c, linear, and rough, from p, h, id.
     Its programs go to the driver at once and it is drawn with the first picture that follows, so the programs of many tiles are made side by side. */
  tile({ size = this.compact ? 768 : 1024, height, colour, bump = 1, dark = 1, head = '' }) {
    if (this.low) size = Math.min(512, size);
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
        t.texture.anisotropy = Math.min(this.low ? 2 : 8, this.r.capabilities.getMaxAnisotropy());
        return t;
      },
      H = RT(T.HalfFloatType, false),
      C = RT(T.UnsignedByteType, true),
      N = RT(T.UnsignedByteType, true),
      t = { value: H.texture };
    const steps = [
      [
        this.mat(
          TILE +
            head +
            `void main(){vec2 p=vUv;float h=0.;vec3 id=vec3(0.);${height}\ngl_FragColor=vec4(h,id);}`,
          {},
        ),
        H,
      ],
      [
        this.mat(
          TILE +
            head +
            `uniform sampler2D t;void main(){vec2 p=vUv;vec4 a=texture2D(t,p);float h=a.x,rough=.8;vec3 id=a.yzw,c=vec3(.5);${colour}\ngl_FragColor=vec4(sqrt(clamp(c,0.,1.)),rough);}`,
          { t },
        ),
        C,
      ],
      // one program for the bumps of all tiles
      [
        (this.mBump ??= this.mat(
          'uniform sampler2D t;uniform vec3 uS;float H(vec2 o){return texture2D(t,vUv+o/uS.x).x;}void main(){float s=uS.x/2.2*uS.y,h=H(vec2(0));vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))*s;vec3 n=normalize(vec3(-g,1.6));float o=0.;for(int i=0;i<16;i++){float a=float(i)*2.4,r=2.+float(i)*1.6;o+=clamp((H(vec2(cos(a),sin(a))*r)-h)*uS.x/r*1.1,0.,1.);}gl_FragColor=vec4(n.xy*.5+.5,clamp(1.-o/16.*1.5*uS.z,0.,1.),clamp(h*9.+.45,0.,1.));}',
          { t: { value: null }, uS: { value: new T.Vector3() } },
        )),
        N,
        { t: H.texture, uS: new T.Vector3(size, bump, dark) },
      ],
    ];
    this.sent(steps);
    const job = { steps, H };
    this.bakes.push(job);
    return {
      c: C.texture,
      n: N.texture,
      dispose: () => {
        const i = this.bakes.indexOf(job);
        if (i >= 0) {
          this.bakes.splice(i, 1);
          for (const [material] of steps) if (material !== this.mBump) material.dispose();
        }
        C.dispose();
        N.dispose();
      },
    };
  }
  // give the driver the programs of a tile, without a wait
  sent(steps) {
    const { r, quad } = this,
      [target, before] = [r.getRenderTarget(), quad.material];
    for (const [material, to] of steps) {
      quad.material = material;
      r.setRenderTarget(to);
      r.compile(this.qs, this.qc);
    }
    quad.material = before;
    r.setRenderTarget(target);
  }
  // draw the tiles that are waiting
  bake() {
    const { r, quad, bakes } = this,
      [target, before] = [r.getRenderTarget(), quad.material];
    this.bakes = [];
    for (const { steps, H } of bakes) {
      for (const [material, to, values = {}] of steps) {
        for (const key in values) material.uniforms[key].value = values[key];
        this.blit(material, to);
        if (material !== this.mBump) material.dispose();
      }
      H.dispose();
    }
    quad.material = before;
    r.setRenderTarget(target);
  }

  /* The sky, which is also the light everything reflects. "extra" may repaint c for a direction d. */
  sky({ extra = '', head = '', uniforms = {} } = {}) {
    const C = (r, g, b) => ({ value: new T.Vector3(r, g, b) }),
      u = (this.skyU = {
        uSun: C(0.5, 0.6, -0.6),
        uZen: C(0.12, 0.28, 0.6),
        uHor: C(0.7, 0.8, 0.9),
        uLow: C(0.2, 0.18, 0.15),
        uDisc: C(12, 11, 9),
        uGlow: C(0.5, 0.4, 0.25),
        uCloud: { value: new T.Vector4(0.45, 1, 0.004, 1) },
        uCloudC: C(1, 1, 1),
        uCloudD: C(0.5, 0.55, 0.62),
        uStars: { value: 0 },
        uMoon: C(0, 0, 0),
        uMoonD: C(-0.4, 0.5, -0.75),
        uTime: { value: 0 },
        ...uniforms,
      });
    const frag = `${NOISE}varying vec3 vD;uniform vec3 uSun,uZen,uHor,uLow,uDisc,uGlow,uCloudC,uCloudD,uMoon,uMoonD;uniform vec4 uCloud;uniform float uStars,uTime;
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}float sf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*sn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
${head}
void main(){vec3 d=normalize(vD),S=normalize(uSun);float y=d.y,s=max(dot(d,S),0.);vec3 c=mix(uHor,uZen,pow(clamp(y,0.,1.),.55));c+=uGlow*(pow(s,6.)*.5+pow(s,40.)*1.4)*(1.-.5*clamp(y,0.,1.));
if(uStars>0.&&y>-.05){vec3 a=abs(d);vec2 q=(a.y>a.x&&a.y>a.z?d.xz/d.y:a.x>a.z?d.yz/d.x+7.:d.xy/d.z+13.)*90.;vec2 i=floor(q);vec3 r=h23(i);float m=length(fract(q)-.2-.6*r.xy);c+=uStars*vec3(.8+.4*r.x,.95,1.2-.4*r.x)*smoothstep(.14*r.z+.02,0.,m)*pow(r.z,9.)*14.*(.75+.25*sin(uTime*3.+r.x*60.))*smoothstep(-.02,.2,y);}
float mo=dot(d,normalize(uMoonD));c+=uMoon*(smoothstep(.99965,.9998,mo)*(.75+.3*sf(d.xy*70.))*6.+pow(max(mo,0.),300.)*.5+pow(max(mo,0.),18.)*.05);c+=uDisc*(smoothstep(.9994,.99985,s)+pow(s,700.)*.35);
if(y>0.){vec2 q=d.xz/(y+.12)*uCloud.y+uTime*uCloud.z;float n=sf(q*.9+sf(q*.5)*.7),k=1.-uCloud.x*.62,a=smoothstep(k-.12,k+.22,n)*smoothstep(0.,.16,y)*uCloud.w,l=clamp((n-sf((q+S.xz*.16)*.9+sf(q*.5)*.7))*3.+.5,0.,1.);c=mix(c,mix(uCloudD,uCloudC,l)+uGlow*pow(s,8.)*1.2,a);}
c=mix(c,uLow,smoothstep(.0,-.09,y));${extra}
gl_FragColor=vec4(max(c,0.),1.);}`;
    const dome = (this.dome = new T.Mesh(
      new T.SphereGeometry(1, 48, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: u,
        vertexShader:
          'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
        fragmentShader: frag,
      }),
    ));
    dome.frustumCulled = false;
    dome.renderOrder = -10;
    const em = new T.Mesh(
      dome.geometry,
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: u,
        vertexShader:
          'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*20.,1.);}',
        fragmentShader: frag.replace('uDisc*(', 'uDisc*.06*('),
      }),
    );
    em.frustumCulled = false;
    this.es = new T.Scene();
    this.es.add(em);
    this.pm = new T.PMREMGenerator(this.r);
    this.envs = new Map();
    return dome;
  }
  // the light for one hour, made the first time it is needed
  envFor(key) {
    const cached = this.envs;
    let e = cached.get(key);
    if (e) cached.delete(key);
    else {
      const limit = this.compact ? 5 : 8;
      if (cached.size >= limit) {
        const [k, old] = cached.entries().next().value;
        cached.delete(k);
        old.dispose();
      }
      e = this.pm.fromScene(this.es, 0.02, 0.1, 100, { size: this.compact ? 128 : 256 });
    }
    cached.set(key, e);
    return e.texture;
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
        tO: S(),
        tR: S(),
        uInv: { value: new T.Matrix4() },
        uCam: { value: new T.Matrix4() },
        uFog: { value: new T.Vector4(0.6, 0.7, 0.8, 0) },
        uFogH: { value: new T.Vector4(0, 0.05, 0.5, 400) },
        uSunD: { value: new T.Vector3(0, 1, 0) },
        uSunC: { value: new T.Vector3(1, 0.8, 0.6) },
        uSunS: { value: new T.Vector3(0.5, 0.5, 0) },
        uAO: { value: new T.Vector4(1, 1, 60, 1) },
        uTone: { value: new T.Vector4(1.07, 1, 0, 0) },
        uLow: { value: new T.Vector3(1, 1, 1) },
        uHigh: { value: new T.Vector3(1, 1, 1) },
      });
    const Z =
      'uniform sampler2D tD;uniform vec2 uNF;uniform vec4 uLens;float dist(vec2 u){float d=texture2D(tD,u).x;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}float coc(float z){float c=(z-uLens.x)/z;c=sign(c)*max(abs(c)-.012,0.);return clamp(c*uLens.y,-1.,1.)*uLens.z;}';
    const V =
      'uniform sampler2D tD;uniform mat4 uInv,uCam;vec3 at(vec2 u){vec4 v=uInv*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return v.xyz/v.w;}';
    // soft shade where things meet, worked out from depth alone
    this.mAO = this.mat(
      V +
        `uniform vec2 uPx;uniform vec4 uAO;uniform float uAspect;void main(){vec3 p=at(vUv);if(-p.z>uAO.z||texture2D(tD,vUv).x>.99999){gl_FragColor=vec4(1.);return;}vec2 e=uPx*1.5;vec3 a=at(vUv+vec2(e.x,0.))-p,b=p-at(vUv-vec2(e.x,0.)),c=at(vUv+vec2(0.,e.y))-p,d=p-at(vUv-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float R=uAO.x,s=clamp(R*uAO.w/-p.z,uPx.y*4.,.16),o=0.,r0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;for(int i=0;i<14;i++){float t=r0+float(i)*2.39996,k=sqrt((float(i)+.5)/14.)*s;vec3 q=at(vUv+vec2(cos(t)/uAspect,sin(t))*k)-p;float l=dot(q,q);o+=max(0.,dot(q,n)-.03*R)/(l+.02*R*R)*R*max(0.,1.-l/(R*R));}
gl_FragColor=vec4(vec3(mix(clamp(1.-o*uAO.y*.17,0.,1.),1.,smoothstep(uAO.z*.6,uAO.z,-p.z))),1.);}`,
      L,
    );
    this.mSoft = this.mat(
      Z +
        'uniform sampler2D tG;uniform vec2 uDir;void main(){float z=dist(vUv),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=vUv+uDir*float(i);float k=exp(-float(i*i)*.16)*max(.001,1.-abs(dist(u)-z)/(z*.03));s+=texture2D(tG,u).x*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}',
      L,
    );
    // air: the shade above, then fog that lies low and catches the sun
    this.mAir = this.mat(
      V +
        `uniform sampler2D tC,tO;uniform vec4 uFog,uFogH;uniform vec3 uSunD,uSunC;void main(){float z=texture2D(tD,vUv).x;vec3 c=texture2D(tC,vUv).rgb,w=mat3(uCam)*at(vUv);float L=length(w);w/=L;if(z<.99999)c*=texture2D(tO,vUv).x;else L=uFogH.w;
if(uFog.a>0.){float k=uFogH.y,y=clamp(k*(uCam[3].y-uFogH.x),-4.,20.),e=clamp(k*w.y*L,-12.,30.),f=uFog.a*exp(-y)*(abs(e)>1e-3?(1.-exp(-e))/e:1.)*L;c=mix(c,mix(uFog.rgb,uSunC,clamp(pow(max(dot(w,uSunD),0.),7.)*uFogH.z,0.,1.)),1.-exp(-min(f,20.)));}gl_FragColor=vec4(c,1.);}`,
      L,
    );
    this.mRays = this.mat(
      'uniform sampler2D tC,tD;uniform vec3 uSunS;void main(){vec2 d=(uSunS.xy-vUv)/40.,u=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))));vec3 s=vec3(0.);float w=1.;for(int i=0;i<40;i++){if(texture2D(tD,u).x>.99999)s+=min(texture2D(tC,u).rgb,vec3(6.))*w;w*=.965;u+=d;}gl_FragColor=vec4(s/40.*uSunS.z,1.);}',
      L,
    );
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
        `uniform sampler2D tC,tB,tA,tG,tR;uniform vec4 uGrade,uTone;uniform vec3 uLow,uHigh;uniform float uTime,uFlash,uAspect;uniform vec2 uPx;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 q=vUv-.5;float e=dot(q,q);vec2 ca=q*e*.0045;vec4 b=texture2D(tB,vUv);vec3 s=vec3(texture2D(tC,vUv+ca).r,texture2D(tC,vUv).g,texture2D(tC,vUv-ca).b);
vec3 c=mix(s,b.rgb,b.a)+texture2D(tR,vUv).rgb;c=c*uLens.w+(texture2D(tG,vUv).rgb+texture2D(tA,vUv).rgb)*.10*uTone.y;c*=mix(1.,smoothstep(.95,.12,length(q*vec2(.92,1.))),.62*uGrade.z);
c=mix(c,c*vec3(1.08,1.,.86),uGrade.y);c=aces(c*1.35);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uTone.x);c*=mix(uLow,uHigh,smoothstep(0.,.75,l));c=max(c+uTone.z*(1.-c),0.);c=mix(c,vec3(1.,.95,.86),uFlash);c=pow(c,vec3(1./2.2));c+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*uGrade.x*(1.15-c.g);gl_FragColor=vec4(c,1.);}`,
      L,
    );
  }
  size(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    if (this.lost) return;
    // The multisampled depth and colour buffers cost far more than the
    // visible canvas. Bound *all* passes, even on high-DPI external displays.
    const budget = this.pixels ?? (this.compact ? 2000000 : 3000000);
    const ratio = sceneRatio(w, h, dpr, this.scale, budget, this.r.capabilities.maxTextureSize);
    const W = Math.max(2, Math.round(w * ratio)),
      H = Math.max(2, Math.round(h * ratio));
    const samples = this.available(W * H > 1800000 ? Math.min(2, this.samples) : this.samples);
    if (this.W === W && this.H === H && this.main?.samples === samples) return;
    this.W = W;
    this.H = H;
    this.r.setSize(W, H, false);
    for (const k of buffers) {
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
    this.ao = mk(2, { type: T.UnsignedByteType });
    this.ao2 = mk(2, { type: T.UnsignedByteType });
    this.lit = mk(1);
    this.ray = mk(4);
    this.ray2 = mk(4);
    this.px.value.set(1 / W, 1 / H);
    this.U.uAspect.value = W / H;
  }
  // have the card prepare new materials before they're first seen
  warm(scene, cam, extra = []) {
    const r = this.r;
    const target = r.getRenderTarget();
    const before = this.quad.material;
    r.setRenderTarget(this.main);
    try {
      const tasks = [warm(r, scene, cam)];
      if (this.bakes.length) {
        const of = ({ steps }) => steps.map(([m]) => r.properties.get(m).currentProgram?.program);
        tasks.push(prepared(r.getContext(), this.bakes.flatMap(of).filter(Boolean)));
      }
      // The first full-screen pass can otherwise block on a shader query
      // behind all of the geometry and shadows we have just drawn. Compile
      // these programs in the same batch, without submitting any draws.
      if (!this.effectsReady) {
        this.quad.material = [
          this.mAir,
          this.mDown,
          this.mBlur,
          this.mBright,
          this.mGauss,
          this.mFinal,
          ...extra,
        ];
        if (this.lens.ao[1] > 0) this.quad.material.push(this.mAO, this.mSoft);
        if (this.lens.rays > 0) this.quad.material.push(this.mRays);
        tasks.push(warm(r, this.qs, this.qc));
        this.effectsReady = true;
      }
      return Promise.all(tasks)
        .then(() => this.fetch(scene, cam))
        .catch((e) => console.info('Not everything could be made ready.', e));
    } finally {
      this.quad.material = before;
      r.setRenderTarget(target);
    }
  }
  // The programs of a few things in a scene, for the lamps that are lit in it at this moment
  link(things, scene, cam) {
    const { r } = this,
      target = r.getRenderTarget();
    r.setRenderTarget(this.main);
    try {
      const few = { traverse: (f) => things.forEach((o) => o.traverse(f)), traverseVisible() {} };
      return compileScene(r, few, cam, scene);
    } finally {
      r.setRenderTarget(target);
    }
  }
  // Behind the loader everything in the scene goes to the card, see fetch.js
  async fetch(scene, cam) {
    if (!window.loading?.spare() || lowPower || !this.main) return;
    this.fetched ??= new WeakSet();
    await fetched(this.r, scene, cam, { main: this.main, seen: this.fetched, over: () => this.lost });
  }
  // Behind the loader nobody sees the picture. While a world is still at work there, the card has better things to do. Whoever
  // draws only when something has changed gets the last picture that was asked for once the work is over. The others draw
  // their own by then.
  later(scene, cam) {
    const first = !this.owed;
    this.owed = [scene, cam];
    let left = 4;
    const again = () => {
      if (!this.owed || this.lost) return;
      if (window.loading.busy) left = 4;
      if (left-- > 0) requestAnimationFrame(again);
      else this.render(...this.owed);
    };
    if (first) requestAnimationFrame(again);
  }
  render(scene, cam) {
    if (window.loading?.busy && !this.still) return this.later(scene, cam);
    this.owed = null;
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
    U.uTone.value.set(l.sat, l.glow, l.lift, 0);
    U.uLow.value.set(...l.low);
    U.uHigh.value.set(...l.high);
    U.tC.value = this.main.texture;
    U.tD.value = this.main.depthTexture;
    U.uInv.value.copy(cam.projectionMatrixInverse);
    U.uCam.value.copy(cam.matrixWorld);
    const go = (mat, from, to, x, y) => {
      U.tG.value = from.texture;
      U.uDir.value.set(x, y);
      this.blit(mat, to);
    };
    if (l.ao[1] > 0) {
      U.uAO.value.set(l.ao[0], l.ao[1], l.ao[2], 0.5 * cam.projectionMatrix.elements[5]);
      this.blit(this.mAO, this.ao);
      go(this.mSoft, this.ao, this.ao2, 1 / this.ao.width, 0);
      go(this.mSoft, this.ao2, this.ao, 0, 1 / this.ao.height);
    } else {
      r.setRenderTarget(this.ao);
      r.setClearColor(0xffffff, 1);
      r.clear();
      r.setClearColor(0, 1);
    }
    U.tO.value = this.ao.texture;
    U.uFog.value.set(...l.fog);
    U.uFogH.value.set(l.fogBase, l.fogFall, l.fogSun, l.fogSky);
    this.blit(this.mAir, this.lit);
    U.tC.value = this.lit.texture;
    let k = 0;
    if (l.rays > 0) {
      const s = (this.sunS ||= new T.Vector3());
      s.copy(U.uSunD.value).multiplyScalar(100).add(cam.position).project(cam);
      const f = Math.max(Math.abs(s.x), Math.abs(s.y));
      if (s.z < 1) {
        k = l.rays * clamp(1.9 - f);
        U.uSunS.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, k);
      }
    }
    if (k > 0) {
      this.blit(this.mRays, this.ray);
      go(this.mGauss, this.ray, this.ray2, 1 / this.ray.width, 0);
      go(this.mGauss, this.ray2, this.ray, 0, 1 / this.ray.height);
    } else {
      r.setRenderTarget(this.ray);
      r.clear();
    }
    U.tR.value = this.ray.texture;
    this.blit(this.mDown, this.half);
    U.tH.value = this.half.texture;
    this.blit(this.mBlur, this.blur);
    U.tB.value = this.blur.texture;
    this.blit(this.mBright, this.g1);
    const a = this.g1,
      c = this.g3,
      G = this.mGauss;
    go(G, a, this.g2, 1 / a.width, 0);
    go(G, this.g2, a, 0, 1 / a.height);
    go(G, a, this.g4, 1 / c.width, 0);
    go(G, this.g4, c, 0, 1 / c.height);
    go(G, c, this.g4, 2 / c.width, 0);
    go(G, this.g4, c, 0, 2 / c.height);
    U.tA.value = a.texture;
    U.tG.value = c.texture;
    this.blit(this.mFinal, null);
  }
}

/* A material made of a baked tile. map 'tri' wraps any shape from three sides, 'flat' looks straight down, 'uv' follows the mesh. "extra" can change c, n (world), o, h and glow at a point W with face normal G. */
export function stuff(
  tile,
  {
    map = 'tri',
    scale = 0.25,
    tint = [1, 1, 1],
    metal = 0,
    rough = 1,
    bump = 1,
    wet = 0,
    vary = 0.3,
    local = false,
    extra = '',
    head = '',
    vert = '',
    vhead = '',
    uniforms = {},
    key = '',
    side = T.FrontSide,
    coat = 0,
    sheen = null,
    colours = false,
  } = {},
) {
  const m = new T.MeshPhysicalMaterial({
    roughness: 0.8,
    metalness: metal,
    side,
    clearcoat: coat,
    clearcoatRoughness: 0.12,
    vertexColors: colours,
  });
  if (sheen) {
    m.sheen = 1;
    m.sheenColor = new T.Color(...sheen);
    m.sheenRoughness = 0.5;
  }
  // Its numbers are uniforms: things that differ in nothing else share one program, and a phone links those one by one
  const f = (v) => Number(Number(v).toFixed(4)),
    sizes = { value: new T.Vector4(f(scale), f(scale * 0.37), f(scale * 1.4), f(scale * 0.9)) },
    looks = { value: new T.Vector4(f(bump), f(vary), f(rough), f(wet)) },
    tap = (uv, w, n) => `if(${w}>.02){tap(${uv},a,t,q);c+=a*${w};N+=${w}*${n};q0+=q*${w};}`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      uTc: { value: tile.c },
      uTn: { value: tile.n },
      uTint: { value: new T.Vector3(...tint) },
      uSizes: sizes,
      uLooks: looks,
      ...uniforms,
    });
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vW,vG;varying vec2 vT;varying float vK;' + vhead,
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
{vec4 w=vec4(transformed,1.);vec3 g=objectNormal;vT=uv;vK=0.;
#ifdef USE_INSTANCING
vK=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.72)))*43758.5);${local ? 'vW=transformed*length(instanceMatrix[0].xyz)+vK*40.;' : 'w=instanceMatrix*w;g=mat3(instanceMatrix)*g;vW=(modelMatrix*w).xyz;'}
#else
vW=${local ? 'transformed' : '(modelMatrix*w).xyz'};
#endif
vG=${local ? 'normalize(g)' : 'normalize(mat3(modelMatrix)*g)'};}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vW,vG;varying vec2 vT;varying float vK;uniform sampler2D uTc,uTn;uniform vec3 uTint;uniform vec4 uSizes,uLooks;vec3 sN;vec4 sP;vec3 glow=vec3(0.);
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}
void tap(vec2 u,out vec3 c,out vec2 t,out vec3 q){vec4 a=texture2D(uTc,u),b=texture2D(uTn,u);c=a.rgb*a.rgb;t=(b.xy*2.-1.)*uLooks.x;q=vec3(a.w,b.z,b.w);}
${head}
vec3 surface(vec3 W,vec3 G){vec3 c=vec3(0.),N=vec3(0.),q0=vec3(0.),a,q;vec2 t;${map === 'tri' ? `vec3 w=pow(abs(G),vec3(5.));w/=w.x+w.y+w.z;${tap('W.zy*uSizes.x', 'w.x', 'vec3(0.,t.y,t.x)')}${tap('W.xz*uSizes.x+.31', 'w.y', 'vec3(t.x,0.,t.y)')}${tap('W.xy*uSizes.x+.67', 'w.z', 'vec3(t.x,t.y,0.)')}` : map === 'flat' ? `tap(W.xz*uSizes.x,a,t,q);c=a;N=vec3(t.x,0.,-t.y);q0=q;tap(mat2(.8,.6,-.6,.8)*W.xz*uSizes.y+.4,a,t,q);float k=smoothstep(.35,.65,wn(W*uSizes.z));c=mix(c,a,k*.6);N+=vec3(t.x,0.,-t.y)*k*.7;q0=mix(q0,q,k*.5);` : `tap(vT*uSizes.x,a,t,q);c=a;vec3 e1=dFdx(W),e2=dFdy(W);vec2 d1=dFdx(vT),d2=dFdy(vT);vec3 X=normalize(e1*d2.y-e2*d1.y+1e-9),Y=normalize(e2*d1.x-e1*d2.x+1e-9);N=X*t.x+Y*t.y;q0=q;`}
c*=uTint*(1.+uLooks.y*(wn(W*uSizes.w+vK*9.)*2.-1.));float o=q0.y,h=q0.z,rough=q0.x*uLooks.z;vec3 n=normalize(G+N);${extra}
sN=n;sP=vec4(rough,o,h,0.);return c;}`,
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nvec3 sG=normalize(vG);if(!gl_FrontFacing)sG=-sG;diffuseColor.rgb*=surface(vW,sG);',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor=clamp(mix(sP.x,.08,clamp(uLooks.w*(1.15-sP.z),0.,1.)),.03,1.);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        local
          ? '{vec3 a=normalize(vG),b=normalize(sN);normal=normalize(normal+(b-a)-normal*dot(b-a,a));}'
          : 'normal=normalize((viewMatrix*vec4(sN,0.)).xyz);',
      )
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=sP.y;reflectedLight.indirectSpecular*=sP.y*sP.y;reflectedLight.directDiffuse*=mix(1.,sP.y,.45);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;',
      );
  };
  m.defines = { ...m.defines, USE_UV: '' };
  m.customProgramCacheKey = () => ['stuff', map, local, key, extra, head, vert, vhead].join('\n');
  return m;
}
