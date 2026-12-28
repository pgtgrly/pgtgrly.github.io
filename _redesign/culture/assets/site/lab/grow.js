/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sheet of jelly and what lives on it. Every dot is a patch of cells: it can fill an empty neighbour, and pass on its kind, its colour and how much further it may go. Shapes come out of that alone.
import * as T from '../kit/three.min.js';
import { draw } from '../marks.js';
import { GLSL } from '../kit/look.js';
export const SIDE = 9.4,
  KIND = { dome: 1, beads: 2, rings: 3, branch: 4, fan: 5, mat: 6, lawn: 7 };
// what light looks like after it has come up through each of them
export const INK = {
  red: 0,
  violet: 1,
  gold: 2,
  teal: 3,
  coral: 4,
  indigo: 5,
  lime: 6,
  pink: 7,
  cream: 8,
  sky: 9,
  orange: 10,
  ice: 11,
  flame: 12,
};
const PAL = [
  [0.78, 0.02, 0.06],
  [0.3, 0.05, 0.56],
  [0.98, 0.6, 0.02],
  [0.01, 0.46, 0.4],
  [0.97, 0.3, 0.2],
  [0.05, 0.13, 0.6],
  [0.5, 0.74, 0.06],
  [0.95, 0.2, 0.5],
  [0.95, 0.83, 0.6],
  [0.1, 0.52, 0.84],
  [0.98, 0.36, 0.02],
  [0.8, 0.9, 0.92],
  [0.94, 0.1, 0.004],
];
const GLOW = [
  [1, 0.06, 0.1],
  [0.62, 0.16, 1],
  [1, 0.62, 0.05],
  [0.02, 1, 0.72],
  [1, 0.3, 0.18],
  [0.14, 0.3, 1],
  [0.62, 1, 0.1],
  [1, 0.16, 0.6],
  [1, 0.8, 0.5],
  [0.08, 0.62, 1],
  [1, 0.36, 0.03],
  [0.06, 0.72, 1],
  [1, 0.2, 0.02],
];
const arr = (n, a) =>
  `const vec3 ${n}[13]=vec3[13](${a.map((c) => `vec3(${c.map((v) => v.toFixed(3)).join()})`).join()});`;
const HEAD = `${GLSL.NOISE}uniform sampler2D tS,tF;uniform vec2 px;uniform float uG,uSeed,uT;uniform vec3 uWall[6];uniform int uWalls;const float SIDE=${SIDE.toFixed(2)};
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
float inside(vec2 P){float m=-9.;for(int i=0;i<uWalls;i++)m=max(m,uWall[i].z-length(P-uWall[i].xy));return m;}
#define A(o) texture2D(tS,vUv+(o)*px)
`;
// x: how thick, y: kind, z: how many more steps it may spread, w: colour number, and after the point its own family
const STEP =
  HEAD +
  `uniform float uTough;
void main(){vec2 P=(vUv-.5)*SIDE;if(inside(P)<0.){gl_FragColor=vec4(0.);return;}vec4 s=A(vec2(0.)),f=texture2D(tF,vUv);vec3 r=h23(gl_FragCoord.xy+vec2(uSeed*17.13,uSeed*31.7));
if(s.y>.5){float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)if(x!=0||y!=0)m+=A(vec2(x,y)).x;m*=.125;float e=max(s.z,0.)/uG,k=s.y,l=fract(s.w),cap,rate=.035,soft=.12;
if(k<1.5)cap=.32+.52*smoothstep(-.02,.2,e);else if(k<2.5){cap=.3+.55*sqrt(clamp(e/.2,0.,1.));soft=.3;}else if(k<3.5){float L=.07+.16*l;cap=.2+.22*smoothstep(0.,.5,e)+.3*smoothstep(.1,.75,fract(e/L));rate=.05;soft=.04;}else if(k<4.5){cap=.2+.5*smoothstep(0.,1.6,e);soft=.05;}else if(k<5.5)cap=.34+.34*smoothstep(0.,.35,e);else if(k<6.5)cap=.42+.4*smoothstep(0.,.25,e);else cap=.17+.1*fb(P*3.);
s.x+=rate*(cap-s.x);s.x=mix(s.x,m,soft);if(f.y>.35&&floor(s.w)!=uTough){s.x-=.05+.05*r.x;if(s.x<.03)s=vec4(0.);}gl_FragColor=s;return;}
s=vec4(0.);if(f.y<.2){int i=int(r.x*8.);vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):i==3?vec2(0,-1):i==4?vec2(1,1):i==5?vec2(-1,1):i==6?vec2(1,-1):vec2(-1,-1);float dl=length(d);vec4 t=A(d);
if(t.y>.5&&t.x>.07&&t.z>0.){float k=t.y,p=k<1.5?.42:k<2.5?.34:k<3.5?.85*step(.42,fract(uT*.42)):k<4.5?.9:k<5.5?.62:k<6.5?.5:.95;p/=dl;if(k<3.5||k>4.5&&k<6.5){float m=0.;for(int j=0;j<10;j++){float a=float(j)*.6283+.3;m+=step(.5,A(vec2(cos(a),sin(a))*3.1).y);}p*=m<3.?.03:m<4.?.4:1.35;}bool ok=r.y<p;
if(ok&&k>3.5&&k<4.5&&t.z<uTough+1e4){float m=0.;for(int j=0;j<10;j++){float a=float(j)*.6283;m+=step(.5,A(vec2(cos(a),sin(a))*3.6).y);}ok=m<=2.+step(.93,r.z);}
if(ok){vec2 u=-d/dl,v=vec2(-u.y,u.x);for(int j=-1;j<=1;j++){vec4 q=A(u*3.2+v*float(j)*2.);if(q.y>.5&&(abs(q.y-k)>.5||(k<4.5||k>5.5)&&abs(q.w-t.w)>.004))ok=false;}}
if(ok)s=vec4(.05,k,t.z-dl*(k>3.5&&k<4.5?.8+.4*vn(P*7.+t.w*9.):.86+.28*vn(P*2.6+t.w*9.)),t.w);}}
gl_FragColor=s;}`;
// x: what is left of the dead, y: something they can't live with, z and w: a pulse that runs from cell to cell and then has to rest
const FEEL =
  HEAD +
  `uniform vec4 uBlast,uPoke;void main(){vec2 P=(vUv-.5)*SIDE;vec4 f=texture2D(tF,vUv),s=A(vec2(0.));if(inside(P)<0.){gl_FragColor=vec4(0.);return;}
#define F(o) texture2D(tF,vUv+(o)*px)
vec4 a=F(vec2(1,0)),b=F(vec2(-1,0)),c=F(vec2(0,1)),d=F(vec2(0,-1));float near=0.;vec4 g=F(vec2(2,2)),h=F(vec2(-2,2)),i=F(vec2(2,-2)),j=F(vec2(-2,-2));
f.x*=.994;if(f.y>.35&&s.y>.5)f.x=min(1.,f.x+.05);f.y=mix(f.y,(a.y+b.y+c.y+d.y)*.25,.5)*.982;float l=length(P-uBlast.xy);if(uBlast.w>0.)f.y=max(f.y,smoothstep(uBlast.z,uBlast.z-.25,l+.35*(fb(P*2.4)-.5))*uBlast.w);
if(s.y>.5){float U=f.z,V=f.w,lap=(a.z+b.z+c.z+d.z)*.5+(g.z+h.z+i.z+j.z)*.5-4.*U;U+=.045*U*(1.-U)*(U-(V+.035)/.72)/.02+lap*.1;V+=.045*(f.z-V)*.34;f.z=clamp(U,0.,1.);f.w=clamp(V,0.,1.);if(uPoke.w>0.&&length(P-uPoke.xy)<uPoke.z)f.z=1.;}else{f.z*=.8;f.w*=.97;}
gl_FragColor=f;}`;
// A stencil on the wet sheet. Different dyes meet in the middle and grow a lip at the edge.
// Once this pass has run it is the same jelly as in the other dishes.
const STENCIL =
  HEAD +
  `
uniform sampler2D tInk;
uniform vec3 uDye;
float ink(vec2 p){return texture2D(tInk,p).a;}
void main(){
 vec2 P=(vUv-.5)*SIDE;
 float l=length(P),q=fb(P*3.4);
 vec2 J=vUv+.003*(vec2(q,fb(P*4.1+8.))-.5);
 vec3 h=h23(floor(P*9.+.75*vn(P*6.)));
 if(inside(P)<.08){gl_FragColor=vec4(0.);return;}
 if(ink(J)>.45){
   vec2 D=vec2(.012,0.);
   float m=min(min(ink(J+D),ink(J-D)),min(ink(J+D.yx),ink(J-D.yx)));
   bool lip=m<.45;
   float shade=P.y*.24+q+.18*h.x;
   float dye=lip ? uDye.z : shade>.55 ? uDye.x : uDye.y;
   float family=floor(12.*h.y)/16.;
   gl_FragColor=vec4(.36+.19*q,lip?2.:6.,(lip?.07:.12)*uG,dye+family);
 }else{
   float d=abs(l-4.17);
   gl_FragColor=(d<.12 && h.z>.68)?vec4(.24,2.,(.065+.06*h.x)*uG,uDye.z+h.y*.8):vec4(0.);
 }
}`;
const SOW =
  HEAD +
  `uniform vec4 uSeg[80];uniform int uN;uniform float uKind,uInk,uLin,uRad,uReach;void main(){vec4 s=A(vec2(0.));vec2 P=(vUv-.5)*SIDE;if(uKind<.5){gl_FragColor=length(P-uSeg[0].xy)<uRad?vec4(0.):s;return;}if(s.y>.5||inside(P)<.04){gl_FragColor=s;return;}
float m=9.,w=0.,al=0.,run=0.;for(int i=0;i<uN;i++){vec4 g=uSeg[i];vec2 d=g.zw-g.xy,q=P-g.xy;float t=clamp(dot(q,d)/max(dot(d,d),1e-6),0.,1.),l=length(q-d*t);if(l<m){m=l;w=float(i);al=dot(d,d)<1e-5?atan(q.y,q.x)*.36+9.:run+t*length(d);}run+=length(d);}
if(uKind>6.5){vec3 h=h23(floor(gl_FragCoord.xy/3.));if(m<uRad&&h.x<.05)s=vec4(.09,uKind,uReach*uG,uInk+uLin);gl_FragColor=s;return;}
float rough=.88+.24*vn(P*7.+uLin*7.);if(m<uRad*rough){float l=uKind>1.5&&uKind<2.5?floor(h21(vec2(w,uLin*31.))*30.)/32.:uKind>4.5&&uKind<5.5?floor(h21(vec2(floor(al/.1+.6*vn(P*7.)),uLin*9.))*30.)/32.:uLin,z=uReach*uG;if(uKind>1.5&&uKind<2.5)z*=.8+.42*h21(vec2(w*3.1,uLin*17.));s=vec4(.09,uKind,z,uInk+l);}gl_FragColor=s;}`;
// what the eye gets. Crowds of cells pull themselves into smooth drops, so where they are is softened first and then given a clean edge; thin branches are kept as they are
const LOOKUP = `${arr('PAL', PAL)}${arr('GLO', GLOW)}int pick(vec4 s){int i=int(s.w);if(s.y>4.5&&s.y<5.5){float l=fract(s.w);int j=l<.34?0:l<.67?1:2;i=i==6?(j==0?6:j==1?3:2):(j==0?0:j==1?7:10);}return i;}`;
const WHERE =
  HEAD +
  LOOKUP +
  `uniform float uThin;void main(){vec4 s=A(vec2(0.));bool b=s.y>3.5&&s.y<4.5;if(s.y<.5||b!=(uThin>.5)){gl_FragColor=vec4(0.);return;}gl_FragColor=vec4(-log(PAL[pick(s)]*(.9+.2*fract(s.w))),1.);}`;
const FORM =
  HEAD +
  `void main(){vec4 s=A(vec2(0.));gl_FragColor=s.y>.5?vec4(s.x,max(s.z,0.)/uG,s.y>5.5&&s.y<6.5?1.:0.,1.):vec4(0.);}`;
const SOFT =
  'uniform sampler2D tG;uniform vec2 uDir;void main(){vec4 c=texture2D(tG,vUv);float w=1.;for(int i=1;i<7;i++){float g=exp(-float(i*i)*.085);c+=(texture2D(tG,vUv+uDir*float(i))+texture2D(tG,vUv-uDir*float(i)))*g;w+=2.*g;}gl_FragColor=c/w;}';
const COAT =
  HEAD +
  `uniform vec3 uWave;uniform sampler2D tW,tN,tH;void main(){vec2 P=(vUv-.5)*SIDE;vec4 w=texture2D(tW,vUv),t=texture2D(tN,vUv),f=texture2D(tH,vUv);float o=max(f.a,.001),h=f.x/o,e=f.y/o,mat=f.z/o;
float m=smoothstep(.40,.56,w.a),dome=sqrt(clamp((w.a-.40)/.56,0.,1.)),H=dome*(.16+h*1.02);vec3 c=w.rgb/max(w.a,.001);
if(mat>.3){float q=fb(P*2.1+7.)*1.5+.4*fb(P*4.3),r=abs(sin(q*17.+fb(P*5.)*2.6)),k=mat*smoothstep(.0,.16,e);H*=1.-.5*k*pow(1.-r,1.6);H+=k*.1*r;}
// pigment is uneven: deeper in the middle, in faint bands
c*=.7+.55*smoothstep(0.,.22,e)+.05*sin(e*64.)+.3*(fb(P*3.1)-.5)+.1*(vn(P*27.)-.5);H*=1.+.05*(vn(P*9.)-.5);
// A pulse in the colour travels to the poles, round the dish, or from top to bottom.
if(uWave.x>0. && m>.1){
 float phase=uWave.x<1.5 ? length(vec2(abs(P.x)-1.8,P.y-2.3)) :
    uWave.x<2.5 ? atan(P.y,P.x+.0001)*(-1.25) : P.y;
 float band=.5+.5*cos(phase*3.2+uWave.y*4.2+.5*vn(P*4.));
 float ridge=pow(band,8.)*(.3+.7*uWave.z);
 H*=1.+.24*ridge;
 c*=1.-.36*ridge;
}
float mb=smoothstep(.10,.42,t.a),Hb=mb*(.1+.3*h);vec3 cb=t.rgb/max(t.a,.001);float O=max(m,mb);gl_FragColor=vec4(mix(cb,c,m/max(m+mb*(1.-m),.001))*O,max(H*m,Hb));}`;
const SHINE =
  HEAD +
  LOOKUP +
  `uniform float uGlow;void main(){vec3 c=vec3(0.);float W=0.,h=0.;vec4 f=texture2D(tF,vUv);if(uGlow<.5){gl_FragColor=vec4(0.,0.,0.,f.x);return;}for(int q=0;q<13;q++){float t=float(q),R=sqrt(t/12.)*2.2,a=t*2.39996;vec4 s=A(vec2(cos(a),sin(a))*R);float g=exp(-R*R*.3);W+=g;if(s.y>.5){c+=g*GLO[pick(s)]*(.85+.3*fract(s.w));h+=g*s.x;}}gl_FragColor=vec4(c/W*(.17+.95*f.z)*(.35+h/W),f.x);}`;

export class Culture {
  constructor(w, { n = 1024, walls = [[0, 0, 4.52]], tough = -1 } = {}) {
    this.w = w;
    this.n = n;
    this.seed = 1;
    this.t = 0;
    this.quiet = 0;
    const { look } = w,
      RT = (filter, mips) =>
        new T.WebGLRenderTarget(n, n, {
          type: T.HalfFloatType,
          depthBuffer: false,
          minFilter: mips ? T.LinearMipmapLinearFilter : filter,
          magFilter: filter,
          generateMipmaps: !!mips,
        });
    this.S = RT(T.NearestFilter);
    this.F = RT(T.LinearFilter);
    this.A = RT(T.LinearFilter, 1);
    this.B = RT(T.LinearFilter, 1);
    // A dish owns its current culture and fluid, plus the finished relief and glow.
    // Every pass writes its whole target, so dishes of the same size can take
    // turns with the spare targets. The spare fluid also holds the broad wash.
    const shared = (w.scratchJelly ??= new Map());
    if (!shared.has(n)) {
      shared.set(n, {
        S: RT(T.NearestFilter),
        F: RT(T.LinearFilter),
        blur: Array.from({ length: 3 }, () => RT(T.LinearFilter)),
      });
    }
    this.pool = shared.get(n);
    for (const t of [this.S, this.F, this.A, this.B]) {
      look.r.setRenderTarget(t);
      look.r.setClearColor(0, 0);
      look.r.clear();
    }
    look.r.setClearColor(0, 1);
    const W = Array.from({ length: 6 }, (_, i) => new T.Vector3(...(walls[i] || [0, 0, 0])));
    this.walls = walls;
    this.u = {
      tS: { value: null },
      tF: { value: null },
      px: { value: new T.Vector2(1 / n, 1 / n) },
      uG: { value: n / SIDE },
      uSeed: { value: 1 },
      uT: { value: 0 },
      uWall: { value: W },
      uWalls: { value: walls.length },
      uTough: { value: tough },
      uWave: { value: new T.Vector3() },
      uBlast: { value: new T.Vector4(0, 0, 0, 0) },
      uPoke: { value: new T.Vector4(0, 0, 0.12, 0) },
      uSeg: { value: Array.from({ length: 80 }, () => new T.Vector4()) },
      uN: { value: 0 },
      uKind: { value: 1 },
      uInk: { value: 0 },
      uLin: { value: 0 },
      uRad: { value: 0.05 },
      uReach: { value: 0.2 },
    };
    const mk = (f, o = {}) => look.mat(f, { ...this.u, ...o });
    this.mS = mk(STEP);
    this.mF = mk(FEEL);
    this.mW = mk(SOW);
    this.mP = mk(WHERE, { uThin: { value: 0 } });
    this.mQ = mk(FORM);
    this.mG = look.mat(SOFT, { tG: { value: null }, uDir: { value: new T.Vector2() } });
    this.mA = mk(COAT, { tW: { value: null }, tN: { value: null }, tH: { value: null } });
    this.mB = mk(SHINE, { uGlow: { value: 0 } });
  }
  pass(m, field) {
    const { u, w } = this;
    u.tS.value = this.S.texture;
    u.tF.value = this.F.texture;
    u.uSeed.value = this.seed = (this.seed + 1) % 509;
    const next = this.pool[field];
    w.look.blit(m, next);
    this.pool[field] = this[field];
    this[field] = next;
  }
  // The studio switches dishes even while a fuse is burning. Remove both the old colour and its wake.
  clean() {
    const r = this.w.look.r;
    r.setRenderTarget(this.F);
    r.setClearColor(0, 0);
    r.clear();
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
    this.u.uWave.value.set(0, 0, 0);
    this.u.uBlast.value.w = this.u.uPoke.value.w = 0;
    this.wipe();
  }
  stencil(app, turn = 0) {
    if (!this.stencilPass) {
      const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
      this.ink = c.getContext('2d');
      this.stencilPass = this.w.look.mat(STENCIL, {
        ...this.u,
        tInk: { value: new T.CanvasTexture(c) },
        uDye: { value: new T.Vector3() },
      });
    }
    const { uDye, tInk } = this.stencilPass.uniforms;
    this.ink.clearRect(0, 0, 512, 512);
    draw(this.ink, app, 256, 256, 386);
    tInk.value.needsUpdate = true;
    const [mode, a, b, edge] = {
      attract: [1, 'red', 'coral', 'indigo'],
      orbit: [2, 'violet', 'indigo', 'pink'],
      pour: [3, 'teal', 'sky', 'gold'],
    }[app.motion] ?? [2, 'pink', 'violet', 'teal'];
    uDye.value.set(INK[turn ? edge : a], INK[turn ? a : b], INK[turn ? b : edge]);
    this.u.uWave.value.set(mode, 0, 1);
    this.pass(this.stencilPass, 'S');
    this.fresh = true;
    this.quiet = 0;
  }
  // segs: [[x0, y0, x1, y1], ...] on the jelly, x to the right and y away from you
  sow(segs, { kind = 'dome', ink = 'red', family = 0, rad = 0.05, reach = 0.15 } = {}) {
    const { u } = this;
    this.quiet = 0;
    u.uKind.value = KIND[kind];
    u.uInk.value = INK[ink];
    u.uLin.value = Math.floor((family % 1) * 30) / 32;
    u.uRad.value = rad;
    u.uReach.value = reach;
    for (let i = 0; i < segs.length; i += 80) {
      const part = segs.slice(i, i + 80);
      part.forEach((s, j) => u.uSeg.value[j].set(...s));
      u.uN.value = part.length;
      this.pass(this.mW, 'S');
    }
    this.fresh = true;
  }
  wipe(x = 0, y = 0, r = 99) {
    this.quiet = 0;
    this.u.uKind.value = 0;
    this.u.uSeg.value[0].set(x, y, x, y);
    this.u.uRad.value = r;
    this.pass(this.mW, 'S');
    this.fresh = true;
  }
  poke(x, y, r = 0.14) {
    this.u.uPoke.value.set(x, y, r, 1);
    this.quiet = Math.min(this.quiet, 1100);
  }
  // when nothing has been spread for a while there is nothing left to grow, so it rests
  step(k = 1, dt = 1 / 30) {
    const { u } = this;
    if (u.uBlast.value.w > 0) this.quiet = 0;
    if (this.quiet > 1700) return;
    this.quiet += k;
    for (let i = 0; i < k; i++) {
      this.t += dt;
      u.uT.value = this.t;
      this.pass(this.mS, 'S');
      this.pass(this.mF, 'F');
      u.uPoke.value.w = 0;
    }
    this.fresh = true;
  }
  // the glow is only worked out once the lights are going down
  coat() {
    const glow = this.w.dark > 0.001 ? 1 : 0;
    if (!this.fresh && glow === this.mB.uniforms.uGlow.value) return;
    this.fresh = false;
    this.mB.uniforms.uGlow.value = glow;
    const { u, w } = this;
    u.tS.value = this.S.texture;
    u.tF.value = this.F.texture;
    const [a, b, c] = this.pool.blur,
      d = this.pool.F,
      G = this.mG,
      k = this.n / 1152 / this.n,
      blur = (from, to, x, y) => {
        G.uniforms.tG.value = from.texture;
        G.uniforms.uDir.value.set(x, y);
        w.look.blit(G, to);
      };
    this.mP.uniforms.uThin.value = 0;
    w.look.blit(this.mP, d);
    blur(d, a, k * 1.15, 0);
    blur(a, d, 0, k * 1.15);
    this.mP.uniforms.uThin.value = 1;
    w.look.blit(this.mP, a);
    blur(a, b, k * 0.34, 0);
    blur(b, a, 0, k * 0.34);
    w.look.blit(this.mQ, b);
    blur(b, c, k * 0.7, 0);
    blur(c, b, 0, k * 0.7);
    this.mA.uniforms.tW.value = d.texture;
    this.mA.uniforms.tN.value = a.texture;
    this.mA.uniforms.tH.value = b.texture;
    w.look.blit(this.mA, this.A);
    w.look.blit(this.mB, this.B);
    w.look.r.setRenderTarget(null);
  }
}
