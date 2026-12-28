/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything in the room is made of, and how it goes wrong. Light is always worked out for the room at rest; only then is the room bent. So shadows and sunlight stay where they were, whatever the furniture does.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { HW, HT, ZB, ZF, SUN, WIN } from './light.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  v4 = (x = 0, y = 0, z = 0, w = 0) => new T.Vector4(x, y, z, w),
  list = (n, f) => ({ value: Array.from({ length: n }, f) });
/* the numbers every surface reads */
export const U = {
  uT: { value: 0 },
  uS: { value: 0 },
  uInk: { value: 0 },
  uEye: { value: v3() },
  uFlow: { value: 0 },
  uRun: { value: 0 },
  uClimb: { value: 0 },
  uGrow: { value: 0 },
  uPour: { value: 0 },
  uLace: { value: 0 },
  uPuff: { value: 0 },
  uLamp: { value: v4() },
  uLit: { value: 1 },
  uWarm: { value: 1 },
  uSea: { value: 0 },
  uEnd: { value: 0 },
  uMany: { value: 1 }, // how many letters are drawn side by side in uLetters
  uFly: { value: 0 }, // how much the rug would like to leave
  uTv: { value: v4() },
  uEyes: { value: v4(0, 0, 1, 0) },
  uShown: { value: 0 },
  uChannel: { value: 0 },
  uPict: { value: null },
  uBreath: { value: 0 },
  uTwist: { value: 0 },
  uLong: { value: 0 },
  uCurl: { value: 0 },
  uRound: { value: 0 },
  uOut: { value: 0 },
  uHub: { value: v4(0, 1, -0.8, 1.8) },
  uSwim: { value: 0 },
  uHot: list(4, () => v4(0, -9, 0, 0)),
  uRing: list(6, () => v4(0, 0, -99, 0)),
  uPal: list(6, () => v3(0.5, 0.5, 0.5)),
  uFace: list(4, () => v4(0, 1, 0.3, 0)),
  uTurn: list(4, () => v4()),
  uObs: list(6, () => v3(0, 0, 0.02)),
  uRug: { value: v4() },
  uPic: { value: v4() },
  uYaw: { value: 0 },
  uFieldAt: { value: v4(-2.9, 0.4, 5.8, 2.7) },
  uField: { value: null },
  uLetters: { value: null },
  uFaceT: { value: null },
  uNz: { value: null },
  uR: { value: null },
  uG: { value: null },
  uB: { value: null },
  uSunT: { value: null },
  uSunM: { value: new T.Matrix4() },
};
// smooth noise that repeats, four kinds at once, small enough to make on the spot
export function speckle(N = 256) {
  const d = new Uint8Array(N * N * 4),
    r = rng(3);
  for (let c = 0; c < 4; c++) {
    const f = new Float32Array(N * N);
    for (const [cells, amp] of [
      [8, 0.5],
      [16, 0.27],
      [32, 0.15],
      [64, 0.08],
    ]) {
      const g = Float32Array.from({ length: cells * cells }, r),
        s = cells / N;
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const x = i * s,
            y = j * s,
            a = x | 0,
            b = y | 0,
            u = x - a,
            v = y - b,
            p = u * u * (3 - 2 * u),
            q = v * v * (3 - 2 * v),
            G = (m, n) => g[(n % cells) * cells + (m % cells)];
          f[j * N + i] +=
            amp *
            ((G(a, b) * (1 - p) + G(a + 1, b) * p) * (1 - q) +
              (G(a, b + 1) * (1 - p) + G(a + 1, b + 1) * p) * q);
        }
    }
    let lo = 9,
      hi = -9;
    for (const v of f) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    for (let i = 0; i < f.length; i++) d[i * 4 + c] = ((f[i] - lo) / (hi - lo)) * 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const F = (n) => Number(n).toFixed(4),
  SHARED = `precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DShadow;
uniform float uT,uS,uInk,uFlow,uRun,uClimb,uGrow,uPour,uLace,uPuff,uLit,uWarm,uBreath,uTwist,uLong,uCurl,uRound,uOut,uSwim,uYaw,uSea,uEnd,uMany,uFly,uShown,uChannel;uniform vec3 uEye,uPal[6],uObs[6];uniform vec4 uHot[4],uRing[6],uFace[4],uTurn[4],uRug,uPic,uFieldAt,uHub,uLamp,uTv,uEyes;
uniform sampler2D uPict,uField,uLetters,uFaceT,uNz;uniform sampler3D uR,uG,uB;uniform sampler2DShadow uSunT;uniform mat4 uSunM;
const float HW=${F(HW)},HT=${F(HT)},ZB=${F(ZB)},ZF=${F(ZF)};const vec3 SUN=vec3(${SUN.map(F)});
float heat(vec3 W){float h=0.;for(int i=0;i<4;i++){vec3 d=W-uHot[i].xyz;h+=uHot[i].w*exp(-dot(d,d)*1.9);}return h;}
// curtains: folds, and the faces behind them. x is across the wall, y up; g is start, end and a number of its own
float faces(vec2 q,out float m){m=0.;float h=0.;for(int i=0;i<4;i++){vec4 f=uFace[i];if(f.w<.004)continue;vec2 p=(q-f.xy)/f.z;if(abs(p.x)>1.05||abs(p.y)>1.36)continue;vec2 u=vec2(p.x/2.1+.5,p.y/2.72+.5);vec4 a=texture2D(uFaceT,u);u-=uTurn[i].xy*a.r*vec2(.42,.3);a=texture2D(uFaceT,u);h+=(a.r+a.g*uTurn[i].z+a.b*uTurn[i].w)*f.z*f.w*.62;m=max(m,a.a*f.w);}return h;}
float cloth(vec2 q,vec3 g,out float m){float u=(q.x-g.x)/(g.y-g.x),top=smoothstep(1.9,2.44,q.y),k=floor((g.y-g.x)*9.+.5),a=mix(.036,.020,top),b=(q.y-1.2)*(.5+.35*sin(g.z*4.));float w=u*k*6.2832+sin(q.y*1.7+g.z*2.)*.5*(1.-top)+sin(uT*.5+q.y*1.1+g.z)*.22*(1.-top);float f=sin(w)+.28*sin(w*2.03+b)+.22*sin(w*.51+g.z+b*2.);float h=a*f;float F=faces(q,m);return h*(1.-.86*m)+F;}
`;
const WARP = `
vec3 inside(vec3 p,float th){float R=uHub.w;vec3 q=(p-uHub.xyz)/R;float n=dot(q,q);vec3 X=2.*q/(n+1.);float w=(n-1.)/(n+1.),c=cos(th),s=sin(th),z=X.z*c-w*s;w=X.z*s+w*c;X.z=z;return uHub.xyz+R*X/max(1.-w,.045);}
vec3 warp(vec3 p){
float A=uBreath,b=sin(uT*1.02-length(p.xy-vec2(-.2,1.9))*.8),wz=smoothstep(1.5,0.,p.z-ZB),wl=smoothstep(1.3,0.,p.x+HW),wr=smoothstep(1.3,0.,HW-p.x),wc=smoothstep(1.1,0.,HT-p.y),wf=exp(-p.y*1.1);
vec3 o=vec3(0.);o.z+=A*wz*(.75*b+.8*sin(p.x*1.7+uT*.31)*sin(p.y*2.2-uT*.27));o.x+=A*(wl-wr)*(.6*sin(uT*1.02-p.z*.9-1.)+.7*sin(p.z*1.9+uT*.29)*sin(p.y*2.1+uT*.23));o.y+=A*(-wc*(.7+.6*sin(p.x*1.6+p.z*1.2+uT*.4))+wf*.75*sin(p.x*1.9+p.z*1.3-uT*.62));
o.xy+=uSwim*vec2(sin(p.y*2.4+p.z*1.1+uT*.43),.7*sin(p.x*2.1-p.z*.9+uT*.37));
for(int i=0;i<4;i++){vec4 h=uHot[i];if(h.w<.003)continue;vec3 d=p-h.xyz,e=normalize(uEye-h.xyz);float g=h.w*exp(-dot(d,d)*2.6);o+=e*g*.13*(.6+.4*sin(uT*1.3+float(i)));o+=cross(e,d)*g*.42*sin(uT*.55+float(i)*2.);}
p+=o;
vec3 C=vec3(0.,1.42,0.);
if(uRound>0.){vec2 q=(p.xy-C.xy)/vec2(HW,HT*.5);float m=max(abs(q.x),abs(q.y)),l=max(length(q),1e-4);p.xy=mix(p.xy,C.xy+q*(m/l)*1.72,uRound);}
float s=2.7-p.z;if(s>0.){s*=1.+uLong*smoothstep(0.,5.2,s);p.z=2.7-s;float a=uTwist*s*(.5+.5*smoothstep(0.,3.,s)),c=cos(a),n=sin(a);p.xy=C.xy+mat2(c,n,-n,c)*(p.xy-C.xy);if(uCurl>.002){float r=1./uCurl,t=max(s-1.7,0.)*uCurl,e=r-p.y;if(t>0.){p.y=r-e*cos(t);p.z=2.7-1.7-e*sin(t);}}}
if(uOut>.0005)p=inside(p,uOut);
return p;}
`;
const VERT = (mat, shadow) => `${SHARED}${shadow ? '' : WARP}
varying vec3 vW,vN,vC,vM;varying vec2 vT;varying vec4 vL;uniform mat4 uMis;
#ifdef HASC
attribute vec3 color,aM;
#endif
#ifdef LEAF
attribute vec4 aLeaf;
#endif
#ifdef CURTAIN
attribute vec3 aM;
#endif
void main(){vec3 p=position,n=normal;vT=uv;vC=vec3(1.);vM=vec3(.6,0.,0.);vL=vec4(0.);
#ifdef HASC
vC=color;vM=aM;
#endif
#ifdef CURTAIN
vM=aM;
#endif
#ifdef LEAF
float g=aLeaf.x<0.?1.:smoothstep(aLeaf.x,aLeaf.x+.16,uGrow);vL=aLeaf;p.y+=(sin(uT*.8+aLeaf.y*40.)*.03+(1.-g)*.5)*p.z*p.z;p*=g*(1.+.35*uS*(.5+.5*sin(uT*.6+aLeaf.y*20.)));vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*n);
#else
vec4 w=modelMatrix*vec4(p,1.);n=normalize(mat3(modelMatrix)*n);
#endif
#ifdef CURTAIN
{float m;w.x+=cloth(w.zy,aM,m);}
#endif
#ifdef RUG
{vec2 e=abs(w.xz-uRug.xy)/uRug.zw;float k=smoothstep(.62,1.,max(e.x,e.y))*uFly;w.y+=k*(.05+.035*sin(uT*2.3+w.x*5.)+.03*sin(uT*1.7-w.z*6.));}
#endif
#ifdef PUFF
w.xyz+=n*uPuff*(.5+.5*sin(uT*.95))*.035*smoothstep(.15,.5,w.y);
#endif
vW=w.xyz;vN=n;${shadow ? 'gl_Position=projectionMatrix*viewMatrix*w;' : 'gl_Position=projectionMatrix*viewMatrix*vec4(warp((uMis*w).xyz),1.);'}}`;
const FRAG = (mat, surface) => `${SHARED}
varying vec3 vW,vN,vC,vM;varying vec2 vT;varying vec4 vL;uniform vec3 uTint;uniform float uOwn;
vec4 nz(vec2 p){return texture2D(uNz,p*.125);}
vec3 pal(float i){int k=int(mod(i,6.));return uPal[k];}
float line(float s,float w){float f=fwidth(s);return smoothstep(w+f,w-f*.5,abs(fract(s)-.5));}
vec3 bands(float s){float i=floor(s),f=s-i,w=clamp(fwidth(s)*1.3,.015,1.);vec3 c=mix(pal(i),pal(i+1.),smoothstep(1.-w,1.,f));vec3 m=(uPal[0]+uPal[1]+uPal[2]+uPal[3]+uPal[4]+uPal[5])/6.;return mix(c,m,smoothstep(.45,1.3,fwidth(s)));}
vec3 irr(vec3 W,vec3 N){vec3 p=vec3((W.x+HW)/(2.*HW),W.y/HT,(W.z-ZB)/(ZF-ZB));vec4 n=vec4(1.,N);return max(vec3(dot(texture(uR,p),n),dot(texture(uG,p),n),dot(texture(uB,p),n)),vec3(.004));}
float dapple(vec2 q){float a=texture2D(uNz,q*.9+vec2(uT*.0021,uT*.0013)).r,b=texture2D(uNz,q*1.9-vec2(uT*.0034,.2)).g;return mix(.34,1.,smoothstep(.36,.60,a*.65+b*.42));}
vec3 sun(vec3 W,vec3 N,float st){vec4 c=uSunM*vec4(W+N*.014,1.);vec3 q=c.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec3(0.);float bt=(W.x+HW)/SUN.x,by=W.y-SUN.y*bt,bz=W.z-SUN.z*bt;if(by>2.4||by<.6||bz>1.6)return vec3(0.);float z=q.z-.0012,e=.0016,k=st*.0075*(1.+.4*sin(uT*.5+W.y*3.));vec3 s=vec3(0.);float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))*6.283;for(int i=0;i<4;i++){vec2 o=vec2(cos(a+float(i)*1.571),sin(a+float(i)*1.571))*e*(i<2?.6:1.3);if(k<.0004)s+=texture(uSunT,vec3(q.xy+o,z));else{s.r+=texture(uSunT,vec3(q.xy+o-vec2(k,k*.4),z));s.g+=texture(uSunT,vec3(q.xy+o,z));s.b+=texture(uSunT,vec3(q.xy+o+vec2(k,k*.4),z));}}return s*.25*dapple(c.xy)*uWarm*vec3(3.7,3.2,2.42);}
float win(vec2 q,vec4 w,float b){vec2 a=smoothstep(w.xy-b,w.xy+b,q)*smoothstep(w.zw+b,w.zw-b,q);float m=1.;if(b<.12){vec2 f=(q-w.xy)/(w.zw-w.xy)*vec2(4.,3.);vec2 g=abs(fract(f+.5)-.5);m=1.-(1.-smoothstep(.0,.05+b*2.,min(g.x,g.y)))*(1.-b*8.);}return a.x*a.y*max(m,.2);}
// what a shiny thing sees: the box of the room, its windows, and the light on its walls
vec3 face(vec3 W,vec3 R,float t,int ax){vec3 h=W+R*t,n=vec3(0.),c=vec3(.55,.58,.44);if(ax==0)n.x=-sign(R.x);else if(ax==1){n.y=-sign(R.y);c=R.y>0.?vec3(.8,.77,.68):vec3(.34,.19,.09);}else n.z=-sign(R.z);h=clamp(h,vec3(-HW,0.,ZB),vec3(HW,HT,ZF));return c*irr(h+n*.15,n);}
vec3 room(vec3 W,vec3 R,float rough){vec3 v=(vec3(R.x>0.?HW:-HW,R.y>0.?HT:0.,R.z>0.?ZF:ZB)-W)/(R+sign(R)*1e-4);float t=min(v.x,min(v.y,v.z));vec3 h=W+R*t;int ax=t==v.x?0:t==v.y?1:2;float t2=ax==0?min(v.y,v.z):ax==1?min(v.x,v.z):min(v.x,v.y);vec3 L=face(W,R,t,ax);float k=.5*smoothstep(.04+rough*1.1,0.,(t2-t)/max(t,.05));if(k>.01)L=mix(L,face(W,R,t2,t2==v.x?0:t2==v.y?1:2),k);if(t==v.x&&R.x<0.){float b=.012+rough*t*.45;L=mix(L,vec3(3.4,3.9,4.3)*uWarm,max(win(h.zy,vec4(${WIN[0].z0 + 0.28},${WIN[0].y0},${WIN[0].z1 - 0.3},${WIN[0].y1}),b),win(h.zy,vec4(${WIN[1].z0 + 0.2},${WIN[1].y0},${WIN[1].z1 - 0.25},${WIN[1].y1}),b)));}return L;}
// the rug's pattern, which goes on past its edges and up whatever stands on it
float rugS(vec3 W){vec2 x=W.xz-uRug.xy;x.y*=1.45;float h=W.y*1.1,r=length(x)+h,a=atan(x.y,x.x);float s=r+.085*cos(a*10.+sin(r*3.)*uS)*smoothstep(.08,.5,r);s+=.05*uS*sin(a*5.-uT*.4+r*6.);return s/.118;}
vec3 rugC(float s,float st){float i=floor(s),f=s-i,w=clamp(fwidth(s)*1.2,.02,1.);vec3 K[6]=vec3[6](vec3(.50,.10,.03),vec3(.76,.62,.40),vec3(.66,.30,.05),vec3(.10,.035,.02),vec3(.72,.20,.035),vec3(.80,.68,.46));int k=int(mod(i,6.)),j=int(mod(i+1.,6.));vec3 c=mix(K[k],K[j],smoothstep(1.-w,1.,f));c=mix(c,vec3(.55,.28,.14),smoothstep(.5,1.4,fwidth(s)));return mix(c,bands(s),st);}
float rugD(vec2 q){vec2 d=abs(q-uRug.xy)-uRug.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float climb(vec3 W){float d=max(rugD(W.xz),0.);return uClimb*1.35-W.y-d*4.4+(nz(vec2(atan(W.z-uRug.y,W.x-uRug.x)*3.,W.y*4.)).r-.5)*.34*uClimb;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
${mat === 'screen' ? SCREEN : ''}
void main(){vec3 W=vW,G=normalize(vN),N=G,V=normalize(uEye-W);float st=clamp(uS+heat(W)*uOwn,0.,1.2);vec3 c=uTint,glow=vec3(0.),thru=vec3(0.);float rough=.6,dull=1.,metal=0.,f0=.04,own=1.,cutS=0.,flatK=smoothstep(.45,1.05,st)*uInk;float I=0.;bool inked=false;
{${surface}}
vec3 E=irr(W+G*.06,N),S=sun(W,G,st)*max(dot(N,-SUN),0.);vec3 lp=uLamp.xyz-W;float ld=dot(lp,lp);vec3 LL=vec3(1.,.55,.22)*uLit*uLamp.w*(.35+.65*max(dot(N,lp)/sqrt(ld+1e-4),0.))/(ld*16.+.22);vec3 D=E+S+LL;
if(!inked&&flatK>.002){float s=lum(D)*2.1+W.y*4.6+nz(W.xy*1.1+W.zy*.8+uT*.02).r*3.-uFlow*.7;I=s;c=mix(c,bands(s),flatK*own);}
// light falls into flat steps as the inks take over
float q=lum(D),qs=q*3.,qf=(floor(qs)+smoothstep(.35,.65,fract(qs)))/3.;D=mix(D,D*(.34+qf*.55)/max(q,.02),flatK*.55);D=mix(D,vec3(.62),flatK*.30);
vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.)*(1.-rough*.75)*dull;vec3 F=mix(vec3(f0),c,metal);F+=(1.-F)*fr;vec3 col=c*(1.-metal)*D+room(W+G*.02,R,rough)*F*(1.-.6*flatK)*(.3+.7*dull);
{vec3 H=normalize(V-SUN);float a=max(rough*rough,.012),nh=max(dot(N,H),0.),d=nh*nh*(a*a-1.)+1.;col+=S*F*min(a*a/(3.14*d*d),40.)*.35;}
col+=glow+thru*c;gl_FragColor=vec4(max(col,0.),1.);}`;

/* corduroy: u counts along the cloth, X is the way across its ribs. The rug's pattern climbs up it */
const CORDUROY = `float s=u/.0125,w=fwidth(s),rb=.5+.5*sin(s*6.2832);rb=mix(rb,.5,smoothstep(.35,.9,w));c=vec3(.62,.29,.035)*(.50+.62*rb)*(.86+.28*nz(W.xy*3.+W.z).r);N=normalize(N+X*cos(s*6.2832)*.35*(1.-smoothstep(.2,.7,w)));rough=.9;f0=.02;dull=0.;float ed=pow(1.-max(dot(G,V),0.),3.);c+=vec3(.25,.12,.03)*ed;
{float f=climb(W);if(uClimb>.01&&f>-.06){float s=rugS(W);float k=smoothstep(0.,.02,f);c=mix(c,rugC(s,smoothstep(.45,1.,st))*(.7+.4*rb),k);c=mix(c,vec3(.95,.70,.30),smoothstep(.022,.0,abs(f))*.85);inked=k>.5;}}`;
/* the television's glass. uTv: how warm it is, how far the picture has slipped, snow, the picture of an app (1 fills the glass, 0 sits in its corner).
   uEyes: where they look, how open, how glad */
const SCREEN = `
float eyes(vec2 r){vec2 p=vec2(abs(r.x-uEyes.x*.3)-.37,r.y-uEyes.y*.2);vec2 d=abs(p)-vec2(mix(.15,.045,uEyes.z),.24*uEyes.z);float o=length(max(d,0.))+min(max(d.x,d.y),0.)-.055;vec2 h=p+vec2(0.,.12);float g=max(abs(length(h)-.2)-.055,-.03-h.y);return mix(o,g,uEyes.w);}
vec3 tube(vec2 q,float st){vec2 r=q;r.y=mod(r.y+1.25+uTv.y*2.5,2.5)-1.25;r.x+=(uTv.z*.5+.02*st)*(nz(vec2(q.y*7.,uT*5.)).r-.5);
float L=length(r);vec3 g=mix(vec3(.010,.055,.060),vec3(.035,.17,.165),smoothstep(1.5,.1,L));g=mix(g,bands(L*4.2-uFlow*2.4)*.42,max(smoothstep(.3,.7,st)*.75,smoothstep(.25,.9,uTv.w)));
float big=smoothstep(0.,1.,uTv.w),z=mix(.40,1.15,big);vec2 c=mix(vec2(.74,-.66),vec2(0.),big),u=(r-c)/z*.5+.5;float mark=u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:texture2D(uPict,u).r*uShown;
vec3 e;for(int i=0;i<3;i++){float d=eyes(r+vec2((float(i)-1.)*.022*(1.+2.*uTv.z),0.));e[i]=smoothstep(.02,-.02,d)+.35*exp(-max(d,0.)*9.);}
g+=vec3(1.,.74,.36)*e*1.15*(1.-big);g=mix(g,vec3(1.,.90,.66)*mix(.45,1.2,big),mark);
float bar=smoothstep(.10,.0,abs(r.y+1.25));g*=1.-.9*bar;return g;}`;
/* one for each kind of thing: sets c, rough, N and so on. st is how strange it is right here */
const SURF = {
  wall: `vec2 X=vT;vec4 a=nz(X*.8+vec2(uT*.018,0.)),b=nz(X*.55-vec2(0.,uT*.015)+5.);vec2 Q=X+(vec2(a.r,b.g)-.5)*.42*st*st;vec2 fu=(Q-uFieldAt.xy)/uFieldAt.zw,fc=clamp(fu,.004,.996);float e=-texture2D(uField,fc).r;e=length(vec2(max(e,0.),length((fu-fc)*uFieldAt.zw)))+min(e,0.);
// other centres open between the lines and the lines go round them
for(int i=0;i<7;i++){float k=float(i);vec2 o=vec2(-3.9+k*1.28+.14*sin(k*7.),i==1||i==5?.62:.42+.25*sin(k*5.1));if(i>3)o=vec2(-4.6+(k-4.)*4.6+(i==5?-3.1:0.),1.55+.5*sin(k*3.));float g=smoothstep(.25+.05*k,.95+.05*k,st);float d=length((Q-o)*vec2(1.,1.25))+(1.-g)*1.6-.03;float h=clamp(.5+.5*(e-d)/.16,0.,1.);e=mix(e,d,h)-.16*h*(1.-h);}
for(int i=0;i<6;i++){float t=uT-uRing[i].z;if(t>6.||t<0.)continue;float d=length(X-uRing[i].xy)-t*.75;e+=.055*exp(-d*d*26.)*exp(-t*.45);}
float pitch=mix(.072,.085,st),s=e/pitch-uFlow+(a.b-.5)*st*.6;I=s;inked=true;float w=fwidth(s),f=fract(s*.5),tri=smoothstep(.0,w*.5+.012,f)*smoothstep(.5+w*.5+.012,.5,f);tri=mix(tri,.5,smoothstep(.4,1.2,w));
vec3 A=vec3(.405,.430,.300),B=vec3(.520,.545,.395);c=mix(A,B,tri);c*=.94+.12*nz(X*5.).r;float fib=nz(X*vec2(60.,9.)).g;c*=.97+.06*fib;rough=.82;
float reach=smoothstep(-.10,.22,st*2.6-.42-max(e,0.)*.62);float k=reach*smoothstep(.10,.55,st);vec3 ink=bands(s);
for(int i=0;i<6;i++){float t=uT-uRing[i].z;if(t>6.||t<0.)continue;float d=abs(length(X-uRing[i].xy)-t*.75);float g=smoothstep(.17,.09,d)*exp(-t*.5);c=mix(c,uPal[int(uRing[i].w)],g*.62*(1.-k));}
c=mix(c,ink*(.96+.08*fib),k);
{vec2 p=X-uPic.xy;float y=-p.y-uPic.w,len=uPour*3.2;if(y>-.02&&uPour>.01){float hw=uPic.z*(.93+.10*y)+.035*sin(y*7.-uT*1.1)+.05*(nz(vec2(y*1.2-uT*.25,p.x*.4)).r-.5),en=smoothstep(.01,-.01,abs(p.x)-hw)*smoothstep(.03,-.03,y-len-.12*sin(p.x*9.)-.08*sin(p.x*21.+1.));float ws=p.x*11.+1.8*nz(vec2(p.x*2.2,y*.7-uT*.22)).g+.3*sin(y*5.-uT*1.3);vec3 wc=mix(mix(vec3(.02,.20,.26),vec3(.05,.36,.40),smoothstep(.3,.7,fract(ws*.5))),vec3(.80,.78,.62),smoothstep(.40,.47,abs(fract(ws)-.5))*.8);c=mix(c,wc,en);rough=mix(rough,.18,en);}}
flatK*=k;if(uLace>.001){float l=fract(s*.5),z=uLace*.62*smoothstep(.0,.5,e);if(l<z)discard;c*=.55+.45*smoothstep(0.,.05,l-z);}`,
  letter: `float d=texture2D(uField,(vT-uFieldAt.xy)/uFieldAt.zw).r;inked=true;float w=max(fwidth(d),.0015);float k=smoothstep(.10,.6,st);float s=(d+.012*k*sin(vT.y*9.+uT*.7)*sin(vT.x*7.-uT*.5))/.021-uFlow*1.3*k;vec3 P0=vec3(.085,.022,.012),P1=vec3(.72,.165,.022),P2=vec3(.88,.45,.06),P3=vec3(.95,.87,.70);c=mix(P0,P1,smoothstep(.014-w,.014+w,d));c=mix(c,P2,smoothstep(.030-w,.030+w,d));c=mix(c,P3,smoothstep(.046-w,.046+w,d));vec3 ink=bands(s+3.);float keep=smoothstep(.052,.075,d);vec3 lit=mix(P3,vec3(.93,.86,.66),.5);c=mix(c,mix(mix(P0,ink,smoothstep(.010-w,.010+w,d)),lit,keep),k);rough=.30;f0=.05;flatK*=.55;I=s;own=0.;`,
  floor: `vec2 X=vT;float m=smoothstep(.05,.75,st),psi=X.x;for(int i=0;i<6;i++){vec2 d=X-uObs[i].xy;float a=uObs[i].z*uObs[i].z*4.;psi-=m*a*d.x/max(dot(d,d),a*.6);}float z=X.y-uRun;psi+=m*.20*(nz(vec2(psi*.55,z*.16)).r-.5)+m*.04*sin(z*2.2+psi*4.);
float pw=.142,pi=floor(psi/pw),pf=fract(psi/pw),sd=fract(sin(pi*91.7)*437.3),bz=(z+sd*7.)/1.9,bi=floor(bz),bs=fract(sin(pi*37.+bi*71.)*913.1);float sm=1.-m;vec2 g=vec2(psi,z*.5+bs*13.*step(m,.5));
float kz=fract(bz)-.2-.6*bs,ku=pf-.3-.4*fract(bs*7.);vec2 kp=vec2(ku*pw,kz*1.9*.42);float kd=length(kp),kn=step(.42,fract(bs*13.7))*exp(-kd*kd*900.);
float gr=nz(vec2(psi*30.+bs*9.,z*.55)).r,gf=nz(vec2(psi*130.+bs*3.,z*2.4)).g,cat=psi/pw*3.4+2.6*nz(vec2(psi*2.6+bs*5.,z*.34+bs*3.)).b+kn*3.4;float ring=.5+.5*sin(cat*6.2832);ring=mix(ring,.5,smoothstep(.3,1.,fwidth(cat)*3.));
c=mix(vec3(.225,.105,.043),vec3(.44,.235,.105),gr*.75+.25*ring);c*=.74+.34*gf;c*=mix(1.,.80+.42*bs,sm);c=mix(c,vec3(.055,.022,.012),kn*.8*sm);rough=.30+.16*gr;f0=.045;
float gap=smoothstep(.0,.010,min(pf,1.-pf)*pw/.14-.004),end=smoothstep(.0,.0016,min(fract(bz),1.-fract(bz))*1.9/2.);c*=mix(1.,.30+.70*gap*end,sm);
float L=psi*9.5+2.1*nz(vec2(psi*1.1,z*.20)).r+.9*nz(vec2(psi*3.,z*.5)).g+kn*2.;I=L;float r=smoothstep(.40,.95,st);vec3 water=bands(L);vec3 wd=mix(vec3(.10,.035,.014),vec3(.60,.32,.13),smoothstep(.25,.75,fract(L)));c=mix(c,wd,m*(1.-r)*.72);c=mix(c,water,r);inked=true;float hx=nz(vec2(psi*5.,z*.9-uT*.02)).r-.5,hz=nz(vec2(psi*3.+4.,z*1.3)).g-.5;N=normalize(N+vec3(hx,0.,hz)*(.02+.30*m));rough=mix(rough,.10,m*.8);
if(m>.02){vec2 ce=vec2(floor(psi/.62),floor(z/1.15)),fr2=vec2(fract(psi/.62),fract(z/1.15))-.5;float h=fract(sin(dot(ce,vec2(12.9,78.2)))*4375.5);if(h>.62){vec2 p=(fr2-vec2(h-.8,0.)*.6)*vec2(.62,1.15);p=vec2(p.y,p.x);float open=m*(.5+.5*smoothstep(.94,.80,sin(uT*.42+h*60.)));float al=.075*open*(1.-pow(abs(p.x)/.17,2.));float a=smoothstep(.004,-.004,abs(p.y)-al)*step(abs(p.x),.17);float ir=length(p-vec2(.03*sin(uT*.31+h*9.),0.));vec3 ec=mix(vec3(.80,.66,.42),pal(floor(h*31.)),smoothstep(.066,.060,ir));ec=mix(ec,vec3(.02,.01,.01),smoothstep(.030,.026,ir));ec*=.8+.4*smoothstep(.0,.05,al-abs(p.y));c=mix(c*(1.-.7*smoothstep(.03,0.,abs(abs(p.y)-al))*step(abs(p.x),.17)*m),ec,a*m);}}
{float f=climb(W);if(uClimb>.01&&f>-.05){float s=rugS(W);float k=smoothstep(0.,.02,f);c=mix(c,rugC(s,smoothstep(.42,.95,st))*(.62+.42*nz(W.xz*38.).r+.22*nz(W.xz*vec2(90.,82.)).g),k);rough=mix(rough,.95,k);dull=1.-k;N=normalize(mix(N,G,k));c=mix(c,vec3(.85,.62,.25),smoothstep(.02,.0,abs(f))*.8);}}
flatK=r;if(uLace>.001){float l=fract(L*.5),z=uLace*.55*smoothstep(1.6,-.5,W.z);if(l<z)discard;}`,
  rug: `float s=rugS(W)-uFlow*smoothstep(.1,.5,st);inked=true;I=s;c=rugC(s,smoothstep(.42,.95,st));float bd=-rugD(W.xz);vec3 bc=mix(vec3(.10,.035,.02),vec3(.76,.62,.40),smoothstep(.0,.004,abs(bd-.075)-.012));c=mix(c,bc,(1.-smoothstep(.108,.112,bd))*(1.-smoothstep(.05,.5,st)));float pile=nz(W.xz*38.).r,p2=nz(W.xz*vec2(90.,82.)).g;c*=.62+.42*pile+.22*p2;N=normalize(N+vec3(pile-.5,0.,p2-.5)*.5);rough=.95;f0=.02;dull=0.;`,
  cloth: `float cy=cos(uYaw),sy=sin(uYaw);vec3 X=vec3(cy,0.,-sy);float ax=abs(dot(G,X)),u=ax>.72?dot(W,vec3(sy,0.,cy)):dot(W,X);if(ax>.72)X=vec3(sy,0.,cy);${CORDUROY}`,
  // the same cloth on something that walks about: its ribs are counted on the thing itself
  cord: `float u=vT.x;vec3 X=normalize(dFdx(W)*dFdx(u)+dFdy(W)*dFdy(u)+vec3(1e-9));${CORDUROY}`,
  curtain: `float m,m1;vec2 q=W.zy;float e=.006,h=cloth(q,vM,m),hx=cloth(q+vec2(e,0.),vM,m1),hy=cloth(q+vec2(0.,e),vM,m1);N=normalize(vec3(1.,-(hx-h)/e,-(hy-h)/e));bool back=dot(V,vec3(1.,0.,0.))<0.;if(back)N=-N;G=N;float wv=nz(q*vec2(80.,70.)).r;c=vec3(.72,.42,.17)*(.86+.2*wv);float hem=smoothstep(.012,.008,abs(q.y-.12));c*=1.-.3*hem;rough=.88;f0=.02;dull=0.;
float ws=max(win(q,vec4(${WIN[0].z0},${WIN[0].y0},${WIN[0].z1},${WIN[0].y1}),.13),win(q,vec4(${WIN[1].z0},${WIN[1].y0},${WIN[1].z1},${WIN[1].y1}),.13));float dep=clamp(h*9.+.55,.12,1.);thru=vec3(1.10,.86,.52)*ws*(.30+.75*dep)*uWarm*(1.-.35*m);c*=.78+.62*clamp(dot(N,normalize(vec3(.55,.45,.72))),0.,1.)+.25*m;I=h*24.+q.y*2.-uFlow;inked=true;float k=smoothstep(.45,1.,st)*uInk;float s=mix(h*30.,(h+.02)*26./max(.3,1.),1.)+q.y*1.2-uFlow*.8;c=mix(c,bands(s),k);flatK=k*.6;thru*=1.-.4*k;`,
  leaf: `float a=abs(vT.x),y=vT.y;if(dot(G,V)<0.){G=-G;N=G;}float mid=smoothstep(.055,.02,a*(1.2-y)),vs=y*8.5-a*2.2,vn=smoothstep(.09,.02,abs(fract(vs)-.5)*(1.+3.*a))*.6;c=mix(vec3(.030,.115,.030),vec3(.075,.215,.050),nz(vT*vec2(1.5,3.)+vL.y*9.).r);c*=.8+.5*fract(vL.y*17.);c=mix(c,vec3(.24,.36,.12),max(mid,vn*.45));N=normalize(N+vec3(0.,1.,0.)*(fract(vs)-.5)*.16);rough=.34;f0=.045;thru=vec3(.55,.85,.18)*sun(W,-SUN,st)*max(dot(-G,-SUN),0.)*.55;
float k=smoothstep(.14,.60,st+.25*step(0.,vL.x));float ed=1.-a;float s=min(ed*.9,y*2.4)*4.2-uFlow*1.4+vL.y*6.;vec3 ink=bands(s);{vec2 p=vec2((fract(vs+.0)-.5)*2.,a*1.15-.10);float w2=.62*sin(3.1416*pow(clamp(p.y,0.,1.),.62));float in2=smoothstep(.06,-.02,abs(p.x)-w2)*step(0.,p.y)*step(p.y,1.);float rb=smoothstep(.10,.04,abs(p.x));vec3 k2=mix(pal(floor(vs)+2.),pal(floor(vs)+4.),rb);ink=mix(ink,k2,in2*.9);}c=mix(c,ink,k*.88);inked=true;flatK=k*uInk*.5;`,
  stem: `if(vT.y>-.5&&vT.y>uGrow)discard;c=vT.y<-.5?vec3(.10,.16,.05):vec3(.12,.20,.06);rough=.6;float s=vT.y*46.-uFlow*2.;if(vT.y>-.5){c=mix(c,bands(s),smoothstep(.2,.8,st));inked=true;}`,
  wood: `float gr=nz(vec2(vT.x*26.+W.y*3.,vT.y*1.6)).r,gf=nz(vec2(vT.x*110.,vT.y*6.)).g,ct=vT.x*22.+2.4*nz(vec2(vT.x*4.,vT.y*.9)).b;float rg=.5+.5*sin(ct*6.28);rg=mix(rg,.5,smoothstep(.2,.7,fwidth(ct)));c=mix(vec3(.125,.048,.018),vec3(.30,.135,.050),gr*.7+.3*rg)*(.8+.35*gf);rough=.26+.12*gr;f0=.05;{float m=smoothstep(.2,.8,st);float s=vT.x*26.+2.*nz(vec2(vT.x*3.,vT.y*1.2-uRun*.6)).r;vec3 wd=mix(vec3(.13,.045,.016),vec3(.52,.27,.11),smoothstep(.3,.7,fract(s)));c=mix(c,wd,m*.8);}
{float f=climb(W);if(uClimb>.01&&f>-.05){float s=rugS(W);float k=smoothstep(0.,.02,f);c=mix(c,rugC(s,smoothstep(.45,1.,st)),k);rough=mix(rough,.85,k);inked=k>.5;}}`,
  screen: `vec2 q=(vT-.5)*vec2(2.3,2.);vec3 g=tube(q,st);float n=fract(sin(dot(floor(q*vec2(44.,36.)),vec2(12.99,78.23))+floor(uT*18.)*1.7)*43758.55);g=mix(g,vec3(.62,.66,.60)*n,uTv.z*.8);float s=vT.y*88.,w=fwidth(s);g*=1.-.34*(.5+.5*sin(s*6.2832))*(1.-smoothstep(.3,.8,w));g*=smoothstep(1.55,.75,length(q*vec2(.92,1.)));c=vec3(.012,.016,.015);glow=g*uTv.x;rough=.07;f0=.055;inked=true;flatK=0.;`,
  gloss: `c=vC;rough=vM.x;metal=vM.y;glow=vC*vM.z;own=.75;`,
  plain: `c=vC*(.95+.08*nz(W.xz*3.+W.y*4.).r);rough=.42;f0=.045;`,
  ceil: `c=vec3(.80,.76,.66)*(.97+.05*nz(W.xz*7.).r);rough=.9;float r=length((W.xz-vec2(-.3,-.2))*vec2(1.,.9)),a=atan(W.z+.2,W.x+.3);float s=r*7.+.9*sin(a*6.+r*2.-uT*.2)*st-uFlow+1.4*nz(W.xz*.7+uT*.012).r*st;I=s;inked=true;float k=smoothstep(.28,.8,st);c=mix(c,bands(s),k);flatK=k*uInk;if(uLace>.001){float l=fract(s*.5),z=uLace*.72;if(l<z)discard;c*=.55+.45*smoothstep(0.,.05,l-z);}`,
  shade: `float r=fract(atan(W.x-uLamp.x,W.z-uLamp.z)*13.)-.5;c=vec3(.86,.72,.48);rough=.9;glow=vec3(1.5,.82,.34)*uLit*(.50+.35*smoothstep(.13,.0,abs(W.y-uLamp.y-.01)))*(.90+.2*abs(r));`,
  tea: `vec2 p=W.xz;c=vec3(.23,.07,.012);rough=.05;f0=.06;N=normalize(N+vec3(sin(p.x*160.+uT*1.9),0.,cos(p.y*140.-uT*1.6))*(.04+.2*st));`,
  tile: `if(uChannel>.5){
  c=uChannel<1.5?vec3(.66,.048,.018):uChannel<2.5?vec3(.074,.028,.56):vec3(.022,.28,.39);
  glow=.32*c;
  if(vT.x>-.5) {
    vec2 q=vT-.5;
    float rad=length(q);
    float shape=texture2D(uPict,vT).r;
    float disk=1.-smoothstep(.45,.47,rad);
    c=mix(c,c*.29,disk);
    float foil=smoothstep(.43,.44,rad)*(1.-smoothstep(.448,.454,rad));
    float grain=.5+.5*sin(12.*q.x-5.*q.y-uT*1.7);
    vec3 gold=vec3(.98,.62,.19)+vec3(.1,.34,.61)*grain;
    c=mix(c,gold,max(shape,foil));
    glow+=gold*(shape*.92+foil*.34);
  }
  rough=.19;f0=.063;inked=true;
}else{c=uTint;rough=.22;f0=.05;if(vT.x>-.5){float d=texture2D(uLetters,vec2(vT.x/uMany,vT.y)).r,w=max(fwidth(d),.004);c=mix(c,vec3(.018,.045,.16),smoothstep(-w,w,d));}own=.35;}`,
  art: `vec2 p=vT;float hz=.46+.02*sin(uT*.3);vec3 sky=mix(vec3(.93,.62,.25),vec3(.60,.70,.62),smoothstep(hz,1.,p.y));float sd=length((p-vec2(.63,.66))*vec2(1.45,1.));sky=mix(sky,vec3(.90,.30,.07),smoothstep(.105,.10,sd));float hl=hz+.10+.07*sin(p.x*6.+1.)+.03*sin(p.x*15.);sky=mix(sky,vec3(.25,.33,.18),smoothstep(.004,-.004,p.y-hl));float hm=hz+.05+.05*sin(p.x*4.+3.);sky=mix(sky,vec3(.12,.22,.13),smoothstep(.004,-.004,p.y-hm));float dpt=(hz-p.y),ws=p.x*9.+1.6*nz(vec2(p.x*2.,p.y*3.+uT*(.04+.2*uPour))).r+3.*dpt*sin(uT*.5+p.x*5.);float wv=sin((p.y*46./(1.+dpt*3.))+1.3*sin(p.x*9.+uT*.7)+uT*(.6+uPour));vec3 sea=mix(vec3(.02,.20,.26),vec3(.05,.36,.40),.5+.5*wv);sea=mix(sea,vec3(.80,.78,.62),smoothstep(.82,.95,wv));vec3 fall=mix(mix(vec3(.02,.20,.26),vec3(.05,.36,.40),smoothstep(.3,.7,fract(ws*.5))),vec3(.80,.78,.62),smoothstep(.40,.47,abs(fract(ws)-.5))*.8);sea=mix(sea,fall,uPour*smoothstep(.1,.42,dpt));c=mix(sky,sea,smoothstep(.003,-.003,p.y-hz));c*=.9+.15*nz(p*30.).r;rough=.5;inked=true;flatK*=.2;`,
};
// the garden outside, out of focus, then something else
SURF.out = `vec2 p=W.zy;float a=nz(p*.9).r,b=nz(p*2.3+3.).g;vec3 sky=mix(vec3(1.9,2.0,1.8),vec3(.75,1.25,1.95),smoothstep(1.0,3.0,p.y));vec3 gr=mix(vec3(.10,.28,.05),vec3(.75,1.0,.22),smoothstep(.3,.72,a*.6+b*.45));vec3 o=mix(gr,sky,smoothstep(.40,.62,a*.5+(p.y-.5)*.22+b*.12));vec3 sea=mix(vec3(.02,.22,.30),vec3(.10,.62,.60),smoothstep(.2,2.8,p.y)+.3*(a-.5));sea+=vec3(.5,.7,.5)*pow(nz(p*vec2(1.7,.9)+vec2(uT*.02,uT*.011)).r,5.)*2.;vec2 f=vec2(fract((p.x*.6+uT*.045))-.5,(p.y-1.55-.25*sin(uT*.21))*1.7);float fd=length(f*vec2(1.,2.1))-.10,tl=max(abs(f.y)-(-.10-f.x)*.7,abs(f.x+.16)-.06);sea=mix(sea,vec3(.95,.34,.07),smoothstep(.02,-.01,min(fd,tl)));o=mix(o,sea*1.3,uSea);float s=a*7.+p.y*2.-uFlow*.45;o=mix(o,mix(bands(s),vec3(.55,.42,.30),.35)*1.1,uInk*uS*(1.-uSea));gl_FragColor=vec4(o*mix(1.,.8,uS)*uWarm,1.);return;`;
const DEF = {
  gloss: { HASC: 1 },
  plain: { HASC: 1 },
  curtain: { CURTAIN: 1 },
  leaf: { LEAF: 1 },
  cloth: { PUFF: 1 },
  rug: { RUG: 1 },
};
export function skin(mat, { mis = new T.Matrix4(), tint = [1, 1, 1], own = 1 } = {}) {
  const defines = { ...(DEF[mat] || {}) },
    uniforms = { ...U, uMis: { value: mis }, uTint: { value: v3(...tint) }, uOwn: { value: own } },
    side = T.DoubleSide;
  const m = new T.ShaderMaterial({
    defines,
    uniforms,
    side,
    vertexShader: VERT(mat),
    fragmentShader: FRAG(mat, SURF[mat]),
  });
  m.name = mat;
  const cut = mat === 'stem' ? 'if(vT.y>-.5&&vT.y>uGrow)discard;' : '';
  m.dark = new T.ShaderMaterial({
    defines,
    uniforms,
    side,
    vertexShader: VERT(mat, true),
    fragmentShader: `${SHARED}varying vec2 vT;void main(){${cut}gl_FragColor=vec4(1.);}`,
  });
  return m;
}
/* behind everything, for when the walls open */
export const BEHIND = `${SHARED}varying vec2 vUv;uniform float uAsp;vec4 nz(vec2 p){return texture2D(uNz,p*.125);}vec3 pal(float i){int k=int(mod(i,6.));return uPal[k];}void main(){vec2 p=(vUv-.5)*vec2(uAsp,1.)*2.6;for(int i=0;i<3;i++){vec4 a=nz(p*.8+vec2(uT*.02,-uT*.013)+float(i)*3.);p+=(a.xy-.5)*1.5;}float s=p.x*1.6+p.y*2.3+nz(p*.6).b*4.-uFlow*.6,i=floor(s),f=s-i,w=clamp(fwidth(s)*1.4,.02,1.);vec3 c=mix(pal(i),pal(i+1.),smoothstep(1.-w,1.,f));gl_FragColor=vec4(c*(.62+.25*f),1.);}`;
