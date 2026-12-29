/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The trench. A height map of loose sand over packed earth over rock, as long as the page. Sand is never lost while you work: a brush carries it, a trowel loosens earth into it, and it runs downhill when it is too steep.
import { compileScene } from '../linking.js';
import * as T from '../kit/three.min.js';

export const NS = 8,
  NT = 20;
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)),
  stage = new T.Scene(),
  eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quad.frustumCulled = false;
stage.add(quad);
export const pass = (r, m, to) => {
  quad.material = m;
  r.setRenderTarget(to);
  r.render(stage, eye);
};
export const flat = (frag, uniforms) =>
  new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 v;' + frag,
  });
export const target = (w, h, o = {}) =>
  new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    format: T.RGBAFormat,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: false,
    generateMipmaps: false,
    ...o,
  });

export const HASH = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}`;
// noise is worked out once, into a picture that repeats: its value, its two slopes, and a rougher kind
export const NOISE = `${HASH}uniform sampler2D uNz;vec3 nd(vec2 p){return textureLod(uNz,p/128.,0.).xyz;}float vn(vec2 p){return textureLod(uNz,p/128.,0.).x;}float fb(vec2 p){return textureLod(uNz,p/128.,0.).w;}`;
export async function noisePicture(r, materials) {
  const t = target(1024, 1024, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }),
    m = flat(
      `${HASH}vec3 nn(vec2 p,float w){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f),j=mod(i+1.,w);i=mod(i,w);float a=h1(i),b=h1(vec2(j.x,i.y)),c=h1(vec2(i.x,j.y)),e=h1(j);return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}void main(){vec2 p=v*128.;gl_FragColor=vec4(nn(p,128.),nn(p+.37,128.).x*.5+nn(p*2.+.71,256.).x*.25+nn(p*4.+.13,512.).x*.125+nn(p*8.,1024.).x*.0625);}`,
      {},
    );
  // Compile the ground, depth and light passes in the same batch as the noise.
  const passes = new T.Scene();
  for (const mat of [m, ...materials]) passes.add(new T.Mesh(quad.geometry, mat));
  await compileScene(r, passes, eye);
  pass(r, m, t);
  r.setRenderTarget(null);
  m.dispose();
  return t.texture;
}
// the steps between one layer and the next, the paper tags, and which layer a place is in
export const LAND = `uniform vec2 uPage;uniform float uCell;uniform vec4 uStep[${NS}];uniform vec4 uTag[${NT}];uniform vec4 uTagA[${NT}];
float lev(float y){float z=0.;for(int i=0;i<${NS};i++){vec4 s=uStep[i];z-=s.y*smoothstep(-s.z,s.z,y-s.x);}return z;}
float face(float y){float z=0.;for(int i=0;i<${NS};i++){vec4 s=uStep[i];z+=s.y>0.?smoothstep(s.z*1.15,s.z*.8,abs(y-s.x)):0.;}return clamp(z,0.,1.);}
float layer(vec2 p){float k=0.;for(int i=0;i<${NS};i++){vec4 s=uStep[i];if(s.y>0.)k+=smoothstep(-1.,1.,p.y-s.x+sin(p.x*.013+s.x)*3.);}return k;}
vec2 tagAt(int i,vec2 p){vec4 a=uTagA[i];vec2 d=p-uTag[i].xy;return vec2(d.x*a.x+d.y*a.y,-d.x*a.y+d.y*a.x);}
float tagD(int i,vec2 q){vec2 h=uTag[i].zw,d=abs(q)-h;float b=max(d.x,d.y),c=(-q.x+abs(q.y)-h.x-h.y+17.)*.7071;return max(b,c);}
float tags(vec2 p){float m=1e4;for(int i=0;i<${NT};i++){vec4 g=uTag[i];if(g.z<1.)continue;vec2 d=abs(p-g.xy)-g.zw-60.;if(max(d.x,d.y)>0.){m=min(m,60.+max(d.x,d.y));continue;}m=min(m,tagD(i,tagAt(i,p)));}return m;}`;
export const pick = (n) =>
  `float ${n}(float k){float o=u_${n}[0];for(int i=1;i<${NS};i++)o=mix(o,u_${n}[i],clamp(k-float(i-1),0.,1.));return o;}`;

export class Ground {
  constructor(r, W, D, cell, land) {
    Object.assign(this, { r, W, D, cell });
    const w = (this.w = Math.ceil(W / cell)),
      h = (this.h = Math.ceil(D / cell));
    this.S = [target(w, h), target(w, h)];
    this.tmp = target(w, h);
    this.B = target(w, h);
    this.raw = target(w, h, {
      depthBuffer: true,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    });
    const u = (this.u = {
      ...land,
      uS: { value: null },
      uB: { value: this.B.texture },
      uRaw: { value: this.raw.texture },
      px: { value: new T.Vector2(1 / w, 1 / h) },
      uDt: { value: 0 },
      uT: { value: 0 },
      uOpen: { value: new Float32Array(NS).fill(-1e4) },
      uTalus: { value: 0.66 * cell },
      uP: { value: new T.Vector4() },
      uDir: { value: new T.Vector2() },
      uR: { value: 30 },
      uF: { value: 1 },
      uMode: { value: 0 },
      uSeed: { value: 0 },
      uUp: { value: 1 },
    });
    const head = `uniform sampler2D uS,uB,uRaw;uniform vec2 px,uDir;uniform vec4 uP;uniform float uDt,uT,uTalus,uR,uF,uSeed,uUp;uniform int uMode;uniform float uOpen[${NS}];uniform float u_sandy[${NS}],u_earth[${NS}],u_rough[${NS}],u_cover[${NS}];${NOISE}${LAND}${pick('sandy')}${pick('earth')}${pick('rough')}${pick('cover')}vec2 pg(vec2 v){return vec2(v.x,1.-v.y)*uPage;}float rests(float b){return b<0.?-1.-b:b;}`; // sand that rests on a paper tag is marked by a minus, and does not stay long
    // rock, what lies on it, and where sand and earth would rest if nobody touched them
    this.mBed = flat(
      `${head}void main(){vec2 p=pg(v);vec4 m=texture2D(uRaw,v);float k=layer(p),near=textureLod(uRaw,v,4.3).a,td=tags(p),fl=smoothstep(4.,46.,td),fc=face(p.y);
float rock=((fb(p*.011+k*3.)-.5)*15.+(fb(p*.045+k)-.5)*5.)*rough(k)*mix(.25,1.,fl);vec2 q=p*vec2(.012,.02)+fb(p*.02)*.7;rock-=2.6*smoothstep(.05,.0,abs(vn(q*1.7+k*5.)-.5))*rough(k)*fl;rock*=1.-.92*smoothstep(.01,.2,near)*step(rough(k),.58);rock-=k<.5?13.*smoothstep(.02,.3,near)*fl:0.;float bed=m.a>.5?max(rock,m.r):rock;if(td<0.)bed=max(bed,2.4);
float cl=1.-.95*smoothstep(.03,.22,near)*step(3.5,k)*step(k,4.5);float w=sandy(k)*(1.-.85*fc)*cl,a=fb(p*.0052+11.+k*2.),d=smoothstep(.5,.74,a);float z=rock+w*(.3+.9*fb(p*.016+k))+w*1.6*d*mix(1.,k<.5?.12:.6,smoothstep(.1,.4,near));z=mix(rock-6.+7.*smoothstep(.62,.8,fb(p*.03+3.))*step(td,0.)*step(-9.,td),z,smoothstep(-2.,34.,td));
float zd=rock+cl*earth(k)*(.55+.9*fb(p*.021+5.+k))*mix(1.,.5,near)*(1.-.9*fc);zd=mix(rock-2.,zd,fl);float g=max(0.,zd-bed);float rest=max(0.,z-bed-g);gl_FragColor=vec4(bed,rock,td<0.?-1.-rest:rest,g);}`,
      u,
    );
    this.mInit = flat(
      `${head}void main(){vec2 p=pg(v);vec4 b=texture2D(uB,v);float k=layer(p);float c=b.b<0.?0.:cover(k)*(.55+.9*fb(p*.02+k))*(1.-face(p.y));float lift=b.r-b.g;gl_FragColor=vec4(rests(b.b)+max(0.,c-max(0.,lift-c*.6)*.35),b.a,0.,1.);}`,
      u,
    );
    this.mSettle = flat(
      `${head}void main(){vec4 s=texture2D(uS,v),b=texture2D(uB,v);vec2 p=pg(v);float h=s.r+s.g+b.r+lev(p.y),o=0.,n=0.;for(int i=0;i<4;i++){vec2 e=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);vec2 w=v+e*px;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)continue;vec4 s2=texture2D(uS,w),b2=texture2D(uB,w);float d=(h-(s2.r+s2.g+b2.r+lev(p.y-e.y*uCell)));float f=clamp((abs(d)-uTalus)*.21,0.,4.);if(d>0.)o+=min(f,s.r*.24);else n+=min(f,s2.r*.24);}
float r=s.r-o+n;if(uDt>0.){float k=layer(p);int i=int(k+.5);float f=uOpen[i],x=f-p.x-(fb(p*.012)-.5)*260.;float w=smoothstep(0.,120.,x)*smoothstep(620.,420.,x);float q=rests(b.b);r=mix(r,q,1.-exp(-uDt*17.*w));if(b.b<0.)r=min(r,q);if(uUp<0.)r=max(0.,r-uDt*(1.+7.*vn(p*.05+uT*.4)));float g=smoothstep(.5,.72,fb(p*.0045+vec2(uT*.03,-uT*.012)));r+=(q-r)*(1.-exp(-uDt*.045*g));s.b*=exp(-uDt*.05);s.a=min(1.,s.a+uDt*.012*g);}gl_FragColor=vec4(max(0.,r),s.gba);}`,
      u,
    );
    // one touch of a hand or a foot. New sand here came from "o", and a tool spreads what it lifts
    this.mHand = flat(
      `${head}
float mask(vec2 q){vec2 d=q-uP.xy;float r=length(d)/uR;if(uMode==0){float x=dot(d,vec2(-uDir.y,uDir.x)),y=dot(d,uDir);float b=smoothstep(1.,.72,abs(x)/uR)*smoothstep(1.,.3,abs(y)/(uR*.62));return b*(.25+1.05*vn(vec2(x*.42+uSeed,3.)))*uF;}
if(uMode==1){float x=dot(d,vec2(-uDir.y,uDir.x))/uR,y=dot(d,uDir)/uR;return smoothstep(1.,.85,abs(x)*1.5+max(-y,y*.7))*uF;}
if(uMode==3){vec2 f=vec2(dot(d,vec2(-uDir.y,uDir.x)),dot(d,uDir))/uR;float m=0.;for(int i=-1;i<2;i++){float a=float(i)*.62;vec2 t=vec2(sin(a),cos(a));float s=clamp(dot(f,t),-.12,.92+(i==0?.12:0.));m=max(m,smoothstep(.2,.1,length(f-t*s)-.05+.09*s));}return m*uF;}
return exp(-r*r*2.4)*uF*(uMode==4?1.:.55+.8*vn(q*.05+uSeed));}
void main(){vec4 s=texture2D(uS,v);vec2 q=pg(v),o=q;
if(uMode==7 || uMode==8){
  // The still edition shows the final sweep of the brush in one pass.
  vec4 b=texture2D(uB,v);
  if(b.b>=0.){
    float edge=1.-smoothstep(.89,1.,abs(q.y-uP.y)/uR);
    float grain=vn(q*.019+uSeed);
    s.r=mix(s.r,uMode==7?.05*grain:max(s.r,8.+9.*grain),edge);
  }
  gl_FragColor=s;
  return;
}
float J=1.;if(uMode==0||uMode==1){o=uP.xy+(q-uDir*uR*(uMode==1?1.25:.95)-uP.xy)/1.32;J=.574;}else if(uMode==3){o=uP.xy+(q-uP.xy)/1.7;J=.346;}else{o=uP.xy+(q-uP.xy)/1.5;J=.444;}
float m=mask(q);vec2 ov=vec2(o.x,uPage.y-o.y)/uPage;vec4 s2=texture2D(uS,ov);float m2=mask(o);
if(uMode==6){vec4 b=texture2D(uB,v);float left=1.-uF*smoothstep(1.,.62,length(q-uP.xy)/uR);s.r*=left;if(b.r>b.g+.3)s.g*=left;
else if(uP.z>0.)s.g=mix(b.a,s.g,left);}else if(uMode==5){s.r+=uF*uP.z*exp(-dot(q-uP.xy,q-uP.xy)/(uR*uR));}else{float keep=uMode==3?.72:1.;float take=min(s.r,s.r*m*keep),give=s2.r*m2*keep*J;if(uMode==1||uMode==4){float dg=min(s.g,uP.z*m),dg2=min(s2.g,uP.z*m2);s.g-=dg;give+=dg2*J*1.15;s.b=max(s.b,min(1.,m*1.4)*step(.02,dg));}if(uMode==3){s.g=max(0.,s.g-1.2*m);}s.r+=give-take;s.a*=1.-min(1.,max(m,m2*.8)*1.1);}
gl_FragColor=vec4(max(0.,s.r),s.gba);}`,
      u,
    );
    this.mCopy = flat('uniform sampler2D uS;void main(){gl_FragColor=texture2D(uS,v);}', {
      uS: { value: null },
    });
    this.box = [0, 0, w, h];
  }
  // heights of everything that lies still
  bake(scene, cam, tall) {
    const r = this.r;
    r.setRenderTarget(this.raw);
    r.setClearColor(0, 0);
    r.clear();
    const was = scene.overrideMaterial;
    scene.overrideMaterial = tall;
    r.render(scene, cam);
    scene.overrideMaterial = was;
    pass(r, this.mBed, this.B);
    r.setRenderTarget(null);
  }
  begin() {
    for (const s of this.S) pass(this.r, this.mInit, s);
    this.u.uS.value = this.S[0].texture;
    this.r.setRenderTarget(null);
  }
  clip(t, on, x0 = 0, y0 = 0, x1 = 0, y1 = 0) {
    t.scissorTest = on;
    if (on) t.scissor.set(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
  }
  // modes: 7 and 8 clear or refill the visible trench in the still edition.
  // modes: 0 brush, 1 trowel, 2 breath, 3 foot, 4 blast, 5 pour, 6 a wind that takes the sand along, and the earth on a find
  touch(mode, x, y, dx, dy, R, f, dig = 0) {
    const u = this.u,
      c = this.cell,
      // The clearing brush has no displacement or blur beyond its rim.
      e = mode === 6 || mode >= 7 ? R + c : R * (mode === 1 || mode === 0 ? 2.7 : 2.9),
      l = Math.hypot(dx, dy) || 1,
      x0 = mode >= 7 ? 0 : Math.max(0, Math.floor((x - e) / c)),
      x1 = mode >= 7 ? this.w : Math.min(this.w, Math.ceil((x + e) / c)),
      y0 = Math.max(0, Math.floor((this.D - y - e) / c)),
      y1 = Math.min(this.h, Math.ceil((this.D - y + e) / c));
    if (x1 <= x0 || y1 <= y0) return;
    u.uMode.value = mode;
    u.uP.value.set(x, y, dig, 0);
    u.uDir.value.set(dx / l, dy / l);
    u.uR.value = R;
    u.uF.value = f;
    u.uSeed.value = this.seed ?? 0;
    u.uS.value = this.S[0].texture;
    this.clip(this.tmp, true, x0, y0, x1, y1);
    pass(this.r, this.mHand, this.tmp);
    this.mCopy.uniforms.uS.value = this.tmp.texture;
    this.clip(this.S[0], true, x0, y0, x1, y1);
    pass(this.r, this.mCopy, this.S[0]);
    this.clip(this.S[0], false);
    this.clip(this.tmp, false);
  }
  settle(dt, y0, y1, times = 3) {
    const u = this.u,
      c = this.cell,
      a = Math.max(0, Math.floor((this.D - y1) / c)),
      b = Math.min(this.h, Math.ceil((this.D - y0) / c));
    u.uT.value += dt;
    for (let i = 0; i < times; i++) {
      u.uDt.value = i ? 0 : dt;
      u.uS.value = this.S[0].texture;
      const t = this.S[1];
      this.clip(t, true, 0, a, this.w, b);
      pass(this.r, this.mSettle, t);
      this.clip(t, false);
      this.S.reverse();
    }
    u.uS.value = this.S[0].texture;
  }
  dispose() {
    for (const t of [...this.S, this.tmp, this.B, this.raw]) t.dispose();
    for (const m of [this.mBed, this.mInit, this.mSettle, this.mHand, this.mCopy]) m.dispose();
  }
}
