// A sea of dry spores. Air comes up through it and keeps it flowing like water; when the air stops, it sets, waves and all.
import * as T from './kit/three.min.js';
import { clamp, mix, rng } from './kit/shape.js';

// the swell: long leaning ridges, the same sums here and on the graphics chip. [kx, kz, height, speed, bend, how often it bends, start]
const WAVES = [[.118, .046, .86, .52, 1.5, .031, .4], [.205, -.098, .50, .74, 1.2, .052, 2.1], [.33, .235, .30, 1.02, 1.1, .083, 4.4], [.66, -.42, .15, 1.45, .9, .16, 1.2], [1.25, .52, .068, 2.0, .8, .29, 3.3]], f = v => v.toFixed(4);
export const SWELL = `float ridge(float a){float v=.5+.5*sin(a+.55*sin(a));return v*v;}
float swell(vec2 p,float t){float m=.72+.34*sin(p.x*.023+1.3*sin(p.y*.019))*sin(p.y*.027+.7),h=0.;${WAVES.map(([x, z, a, s, b, w, o]) => `h+=${f(a)}*ridge(${f(x)}*p.x+${f(z)}*p.y+${f(b)}*sin(${f(w)}*p.y-${f(w * .7)}*p.x+${f(o)})+${f(s)}*t+${f(o)});`).join('')}return (h-.62)*m*uSwell;}`;
const ridge = a => { const v = .5 + .5 * Math.sin(a + .55 * Math.sin(a)); return v * v; };
export function swell(x, z, t, k = 1) { const m = .72 + .34 * Math.sin(x * .023 + 1.3 * Math.sin(z * .019)) * Math.sin(z * .027 + .7); let h = 0; for (const [a, b, c, s, d, w, o] of WAVES) h += c * ridge(a * x + b * z + d * Math.sin(w * z - w * .7 * x + o) + s * t + o); return (h - .62) * m * k; }

// the seas, one after another along x: [shade, light, what glows through a crest]
export const GAP = 340, SEAS = [['#04543a', '#1fc07a', '#7dffa0'], ['#8a3a04', '#ffab2e', '#ffd86a'], ['#8e1f4a', '#ff7d92', '#ffc2a8'], ['#15124a', '#5a55d8', '#a9b4ff'], ['#7f9fa4', '#f1fbf6', '#ffffff']];
const lin = h => { const c = new T.Color(h); return new T.Vector3(c.r, c.g, c.b); };

export class Sea {
  constructor(w, { span = 72 } = {}) {
    this.w = w; this.span = span; this.t = 40; this.air = 1; this.drift = new T.Vector2(); this.hits = Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0)); this.hit = 0; this.mid = new T.Vector2();
    const RT = () => new T.WebGLRenderTarget(w.phone ? 256 : 384, w.phone ? 256 : 384, { type: T.HalfFloatType, depthBuffer: false, magFilter: T.LinearFilter, minFilter: T.LinearFilter }); this.a = RT(); this.b = RT();
    const u = this.u = { uFlow: { value: 0 }, uSwell: { value: 1 }, uDrift: { value: this.drift }, uWake: { value: this.a.texture }, uMid: { value: this.mid }, uSpan: { value: span }, uAir: { value: 1 }, uClock: w.time, uShade: { value: SEAS.map(s => lin(s[0])) }, uLight: { value: SEAS.map(s => lin(s[1])) }, uGlow: { value: SEAS.map(s => lin(s[2])) }, uEye: { value: new T.Vector3() }, uSunD: w.look.U.uSunD, uBack: { value: 1 }, uSpark: { value: 1 }, uRing: { value: new T.Vector4(0, 0, 0, 0) }, uRingK: { value: 0 } };
    // the ship's furrow, craters and rings, kept in a small moving map: height, and how freshly it was turned over
    this.trail = w.look.mat(`uniform sampler2D t;uniform vec2 uShift;uniform vec4 uHull,uHit[8];uniform float uDt,uSpan,uGo,uSeed;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 u=vUv+uShift;vec4 a=vec4(0.);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec2 e=vec2(1./384.,0.);a=texture2D(t,u)*.4+(texture2D(t,u+e)+texture2D(t,u-e)+texture2D(t,u+e.yx)+texture2D(t,u-e.yx))*.15;}a.x*=exp(-uDt*.42);a.y*=exp(-uDt*.33);
vec2 p=(vUv-.5)*uSpan-uHull.xy,d=vec2(p.x*uHull.z+p.y*uHull.w,-p.x*uHull.w+p.y*uHull.z);float hw=2.35*sqrt(clamp(1.-pow(abs(d.x)/8.4,2.6),0.,1.)),inside=smoothstep(.5,-.5,abs(d.y)-hw)*step(abs(d.x),8.4),n=h2(floor(vUv*384.)+uSeed);
float k=1.-exp(-uDt*9.);a.x=mix(a.x,-.62,inside*k);a.y=mix(a.y,1.,inside*k);float bow=exp(-pow((abs(d.y)-hw-.75-.10*(8.4-d.x))*1.1,2.))*smoothstep(-8.,5.,d.x)*smoothstep(10.5,7.5,d.x);a.x=mix(a.x,.62*uGo*(.75+.5*n),bow*k*.9*uGo);a.y=max(a.y,bow*uGo*.8);
for(int i=0;i<8;i++){vec4 H=uHit[i];if(H.w<=0.)continue;float r=length((vUv-.5)*uSpan-H.xy),R=H.z;a.x+=H.w*(-.95*exp(-r*r/(R*R*.35))+.55*exp(-pow((r-R*1.05)/(R*.34),2.)))*(.8+.4*n);a.y=max(a.y,exp(-r*r/(R*R*2.2)));}
a.x=clamp(a.x,-1.6,1.4);gl_FragColor=a;}`, { t: { value: null }, uShift: { value: new T.Vector2() }, uHull: { value: new T.Vector4(0, 0, 1, 0) }, uHit: { value: this.hits }, uDt: { value: 0 }, uSpan: u.uSpan, uGo: { value: 1 }, uSeed: { value: 0 } });
    // a fan of points that travels with the camera, close together near it
    const N = w.phone ? 190 : 320, M = w.phone ? 170 : 260, P = new Float32Array((N + 1) * (M + 1) * 3), I = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const o = (j * (N + 1) + i) * 3, a = (i / N * 2 - 1), k = j / M; P[o] = Math.sign(a) * Math.pow(Math.abs(a), 1.25) * 1.95; P[o + 1] = k ? .5 * Math.pow(2600 / .5, k ** .92) : 0; } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(I);
    const head = `uniform float uFlow,uSwell,uSpan,uAir,uClock,uBack,uSpark;uniform vec2 uDrift,uMid;uniform sampler2D uWake;${SWELL}vec4 wake(vec2 p){vec2 u=(p-uMid)/uSpan+.5;vec2 e=smoothstep(.5,.42,abs(u-.5));return texture2D(uWake,u)*e.x*e.y;}`;
    const face = this.face = { value: new T.Vector2(0, 1) }, m = new T.MeshStandardMaterial({ roughness: .92, metalness: 0, side: T.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, u, { uFace: face });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vS;uniform vec3 uEye;uniform vec2 uFace;${head}`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', `float an=position.x;vec2 fd=vec2(uFace.x*cos(an)-uFace.y*sin(an),uFace.x*sin(an)+uFace.y*cos(an));vec2 sp=uEye.xz+fd*position.y;float sh=swell(sp,uFlow)+wake(sp).x;vec3 transformed=vec3(sp.x,sh,sp.y);vS=transformed;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vS;uniform vec4 uRing;uniform float uRingK;uniform vec3 uShade[5],uLight[5],uGlow[5],uSunD;${head}vec3 sN,sG;float sK,sL,sW;
vec3 h33(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h33(i).x,h33(i+vec2(1,0)).x,f.x),mix(h33(i+vec2(0,1)).x,h33(i+vec2(1)).x,f.x),f.y);}
void sea(out vec3 col){vec2 p=vS.xz,g=p+uDrift;vec2 dx=dFdx(p),dy=dFdy(p);float fa=length(dx),fb=length(dy),foot=clamp(sqrt(fa*fb),.0012,8.),far=length(vS-cameraPosition);
float e=clamp(foot*1.2,.04,3.);float h=swell(p,uFlow);vec2 G=vec2(swell(p+vec2(e,0),uFlow)-h,swell(p+vec2(0,e),uFlow)-h)/e;vec4 w0=wake(p);float ew=max(.22,e);G+=vec2(wake(p+vec2(ew,0)).x-wake(p-vec2(ew,0)).x,wake(p+vec2(0,ew)).x-wake(p-vec2(0,ew)).x)/(2.*ew);
// small ripples the air leaves, and grains, always about as big as a pixel or two so it never turns to plastic
float q=g.x*2.6+1.6*vn(g*.55)+.8*vn(g*1.7),rp=smoothstep(.5,.03,foot)*(.35+.65*vn(g*.23+3.));G.x+=cos(q*2.4)*.16*rp;G.y+=sin(q*1.3+g.y*1.9)*.07*rp;G+=(vec2(vn(g*7.),vn(g*7.+9.))-.5)*.30*smoothstep(.2,.01,foot);
float l=log2(foot*1.35/.004),l0=max(0.,floor(l)),lf=clamp(l-l0,0.,1.),s0=.004*exp2(l0);vec3 a=h33(floor(g/s0)),b=h33(floor(g/(s0*2.))+17.),r=mix(a,b,lf);float pick=mix(a.z,b.z,lf);
// which sea this grain belongs to: where two meet, the grains are mixed
float z=p.x/${GAP}.+(vn(p*.03)-.5)*.10+(vn(p*.21)-.5)*.035,zi=clamp(floor(z+.5),0.,4.);{float edge=fract(z+.5),b0=zi;if(edge>.93&&zi<4.&&pick<smoothstep(.93,1.07,edge))zi=b0+1.;if(edge<.07&&zi>0.&&pick>smoothstep(-.07,.07,edge))zi=b0-1.;}
{float rr=length(p-uRing.xy)*(1.+.10*vn(p*.09))+(pick-.5)*4.;if(rr<uRing.w&&rr>uRing.z)zi=uRingK;}
int k=int(zi+.5);vec3 A=k==0?uShade[0]:k==1?uShade[1]:k==2?uShade[2]:k==3?uShade[3]:uShade[4],B=k==0?uLight[0]:k==1?uLight[1]:k==2?uLight[2]:k==3?uLight[3]:uLight[4];sG=k==0?uGlow[0]:k==1?uGlow[1]:k==2?uGlow[2]:k==3?uGlow[3]:uGlow[4];
float crest=smoothstep(-.35,.95,h+w0.x);col=mix(A,B,clamp(.16+.42*crest+(r.x-.5)*.55+w0.y*.10,0.,1.));col*=.80+.45*r.y;
sW=(k==3?1.:.0)*w0.y*w0.y*(.25+1.2*r.y);vec3 n=normalize(vec3(-G.x,1.,-G.y));vec3 V=normalize(cameraPosition-vS);sN=normalize(n+(r-.5)*vec3(.34,.1,.34));
float thru=pow(max(dot(-V,uSunD),0.),3.);sK=thru*(.10+1.25*pow(crest,2.2))*clamp(.35-dot(n.xz,uSunD.xz)*1.6,0.,1.5)*uBack;
vec3 gn=normalize(n+(vec3(a.y,b.x,a.x)-.5)*1.7),Hv=normalize(V+uSunD);sL=pow(max(dot(gn,Hv),0.),90.)*step(.55,b.y)*9.*uSpark*smoothstep(260.,20.,far)+pow(max(dot(n,Hv),0.),14.)*.35*uSpark;}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 sc;sea(sc);diffuseColor.rgb=sc;').replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(sN,0.)).xyz);')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{float sh=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
#endif
reflectedLight.directDiffuse+=directionalLights[0].color*sh*(sG*diffuseColor.rgb*sK*1.6+sG*sK*.10+mix(vec3(1.),sG,.55)*sL*.10);reflectedLight.directDiffuse+=sG*sW*.32;reflectedLight.directSpecular*=.25;reflectedLight.indirectSpecular*=.35;}`);
    }; const o = this.mesh = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; w.scene.add(o); o.onBeforeRender = (_, __, c) => { u.uEye.value.setFromMatrixPosition(c.matrixWorld); const e = c.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; face.value.set(-e[8] / l, -e[10] / l); };
    this.loose = this.grains(w.phone ? 9000 : 30000);
  }
  // loose grains hopping along the top: they stream off the crests, and drop when the air stops
  grains(n) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const r = rng(5), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n; this.reach = { value: 60 };
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.u, uReach: this.reach, uDim: this.dim = { value: 1 } }, vertexShader: `attribute vec4 aS;uniform float uFlow,uSwell,uClock,uReach,uAir,uSpan;uniform vec2 uDrift,uMid;uniform sampler2D uWake;uniform vec3 uEye,uSunD,uLight[5],uGlow[5];varying vec2 vU;varying vec4 vC;${SWELL}
void main(){vU=position.xy;float near=aS.w*aS.w;float R=uReach*mix(.16,1.,near);vec2 p=aS.xy*R*2.-uDrift*(1.6+aS.z*1.4);p=mod(p-uEye.xz,R*2.)-R+uEye.xz;float h=swell(p,uFlow),c=smoothstep(.25,1.1,h),hop=(.05+.5*c*aS.z+1.1*c*c*aS.z*aS.z*aS.z)*uAir*(.35+.65*abs(sin(uClock*(1.+aS.w)+aS.x*60.)));vec2 e=(p-uMid)/uSpan+.5;if(all(greaterThan(e,vec2(.05)))&&all(lessThan(e,vec2(.95))))h+=texture2D(uWake,e).x;vec4 v=viewMatrix*vec4(p.x,h+hop+.01,p.y,1.);float s=mix(.007,.022,aS.z*aS.x)*(1.+R*.030);v.xy+=position.xy*s;gl_Position=projectionMatrix*v;
int k=int(clamp(floor(p.x/${GAP}.+.5),0.,4.));vec3 L=k==0?uLight[0]:k==1?uLight[1]:k==2?uLight[2]:k==3?uLight[3]:uLight[4],G=k==0?uGlow[0]:k==1?uGlow[1]:k==2?uGlow[2]:k==3?uGlow[3]:uGlow[4];float b=pow(max(dot(normalize(v.xyz),(viewMatrix*vec4(uSunD,0.)).xyz),0.),5.);float d=length(vec2(p-uEye.xz));vC=vec4(mix(L*.55,G*1.5,b*.9),(.25+.75*c)*smoothstep(R,R*.7,d)*smoothstep(.4,1.4,-v.z)*(.35+.65*uAir));}`,
      fragmentShader: 'uniform float uDim;varying vec2 vU;varying vec4 vC;void main(){float d=length(vU);gl_FragColor=vec4(vC.rgb*uDim,vC.a*smoothstep(1.,.55,d));}' }); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; this.w.scene.add(o); return o;
  }
  at(x, z) { return swell(x, z, this.t, this.u.uSwell.value); }
  slope(x, z, e = 1.5) { return [(this.at(x + e, z) - this.at(x - e, z)) / (2 * e), (this.at(x, z + e) - this.at(x, z - e)) / (2 * e)]; }
  splash(x, z, r = 1, k = 1) { const h = this.hits[this.hit++ % 8]; h.set(x, z, r, k); h.new = 1; }
  // ship: { x, z, yaw, go }. go: how fast it's sailing, 0 to 1
  update(dt, ship) {
    const u = this.u, a = this.air; this.t += dt * a * 1.05; this.drift.x += dt * a * 2.6; u.uFlow.value = this.t; u.uAir.value = a; const nx = ship.x, nz = ship.z, U = this.trail.uniforms, dx = nx - this.mid.x, dz = nz - this.mid.y; this.mid.set(nx, nz);
    U.t.value = this.a.texture; U.uShift.value.set((dx + dt * a * 3.4) / this.span, dz / this.span); if (Math.abs(dx) + Math.abs(dz) > this.span * .6) U.uShift.value.set(9, 9); U.uHull.value.set(0, 0, Math.cos(ship.yaw), -Math.sin(ship.yaw)); U.uDt.value = dt * mix(.12, 1, a); U.uGo.value = ship.go * a; U.uSeed.value = Math.floor(this.w.t * 6) % 50;
    for (const h of this.hits) if (h.new) { h.x -= nx; h.y -= nz; } this.w.look.blit(this.trail, this.b); for (const h of this.hits) { h.w = 0; h.new = 0; } [this.a, this.b] = [this.b, this.a]; u.uWake.value = this.a.texture;
  }
}
