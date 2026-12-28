/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing side: one flat, three-tone, isometric look for everything in the kingdom.
import * as T from '../kit/three.min.js';

export const MAP = { x: -56, z: -70, size: 128, n: 512 }; // the whole world, and how finely it is measured (4 to a tile)
const n = MAP.n;
export const high = new Float32Array(n * n),
  walk = new Float32Array(n * n),
  info = new Uint8Array(n * n * 4),
  deck = new Uint8Array(n * n); // how high things stand, how high feet stand, and [shore, lamps, road, scratch]
const hb = new Uint8Array(n * n),
  tex = (d, f, filter) => {
    const t = new T.DataTexture(d, n, n, f, T.UnsignedByteType);
    t.minFilter = t.magFilter = filter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    return t;
  };
const texH = tex(hb, T.RedFormat, T.NearestFilter),
  texM = tex(info, T.RGBAFormat, T.LinearFilter);
export const cell = (x, z) => {
  const i = Math.floor(((x - MAP.x) / MAP.size) * n),
    j = Math.floor(((z - MAP.z) / MAP.size) * n);
  return i < 0 || j < 0 || i >= n || j >= n ? -1 : i + j * n;
};
export const heightAt = (x, z) => high[cell(x, z)] || 0,
  groundAt = (x, z) => walk[cell(x, z)] || 0;
export function stamp(x0, z0, x1, z1, h, feet = false) {
  const s = n / MAP.size,
    a = Math.max(0, Math.round((x0 - MAP.x) * s)),
    b = Math.min(n, Math.round((x1 - MAP.x) * s)),
    c = Math.max(0, Math.round((z0 - MAP.z) * s)),
    d = Math.min(n, Math.round((z1 - MAP.z) * s));
  for (let j = c; j < d; j++)
    for (let i = a; i < b; i++) {
      const k = i + j * n;
      high[k] = Math.max(high[k], h);
      if (feet) walk[k] = h;
      if (feet === 'deck') deck[k] = 1;
    }
}
export function lamp(x, z, r = 5, v = 1) {
  const s = n / MAP.size,
    cx = (x - MAP.x) * s,
    cz = (z - MAP.z) * s,
    R = r * s;
  for (let j = Math.max(0, (cz - R) | 0); j < Math.min(n, cz + R); j++)
    for (let i = Math.max(0, (cx - R) | 0); i < Math.min(n, cx + R); i++) {
      const d = 1 - Math.hypot(i - cx, j - cz) / R;
      if (d > 0) {
        const k = (i + j * n) * 4 + 1;
        info[k] = Math.min(255, info[k] + 200 * v * d * d);
      }
    }
}
export function road(pts, w = 1.1) {
  const s = n / MAP.size;
  for (let q = 1; q < pts.length; q++) {
    const [ax, az] = pts[q - 1],
      [bx, bz] = pts[q],
      L = Math.hypot(bx - ax, bz - az),
      m = Math.ceil(L * 3);
    for (let t = 0; t <= m; t++) {
      const cx = (ax + ((bx - ax) * t) / m - MAP.x) * s,
        cz = (az + ((bz - az) * t) / m - MAP.z) * s,
        R = (w + 0.5) * s;
      for (let j = Math.max(0, (cz - R) | 0); j < cz + R; j++)
        for (let i = Math.max(0, (cx - R) | 0); i < cx + R; i++) {
          const d = (w + 0.25 - Math.hypot(i - cx, j - cz) / s) * 2;
          if (d > 0) {
            const k = (i + j * n) * 4 + 2;
            info[k] = Math.max(info[k], Math.min(255, d * 255));
          }
        }
    }
  }
}
export function measured() {
  // after the land has changed: how far the sea is from the shore
  const D = new Float32Array(n * n),
    F = 1e6;
  for (let i = 0; i < n * n; i++) {
    D[i] = walk[i] > 0.05 && !deck[i] ? 0 : F;
    hb[i] = Math.min(255, high[i] * 10);
  }
  const pass = (a, b, w) => {
    if (D[b] + w < D[a]) D[a] = D[b] + w;
  };
  for (let j = 1; j < n - 1; j++)
    for (let i = 1; i < n - 1; i++) {
      const k = i + j * n;
      pass(k, k - 1, 1);
      pass(k, k - n, 1);
      pass(k, k - n - 1, 1.414);
      pass(k, k - n + 1, 1.414);
    }
  for (let j = n - 2; j; j--)
    for (let i = n - 2; i; i--) {
      const k = i + j * n;
      pass(k, k + 1, 1);
      pass(k, k + n, 1);
      pass(k, k + n + 1, 1.414);
      pass(k, k + n - 1, 1.414);
    }
  for (let i = 0; i < n * n; i++) info[i * 4] = Math.min(255, ((D[i] * MAP.size) / n) * 16);
  texH.needsUpdate = texM.needsUpdate = true;
}
export const touched = () => {
  for (let i = 0; i < n * n; i++) hb[i] = Math.min(255, high[i] * 10);
  texH.needsUpdate = texM.needsUpdate = true;
};

const v3 = () => new T.Vector3(),
  v4 = () => new T.Vector4();
export const U = {
  uT: { value: 0 },
  uSun: { value: new T.Vector3(0.09, 0.72, 0.66).normalize() },
  uLight: { value: v3() },
  uShade: { value: v3() },
  uDeep: { value: v3() },
  uShoal: { value: v3() },
  uFoam: { value: v3() },
  uNight: { value: 0 },
  uSnow: { value: 0 },
  uPx: { value: 0.03 },
  uH: { value: texH },
  uM: { value: texM },
  uMap: { value: v3().set(MAP.x, MAP.z, MAP.size) },
  uDark: { value: null },
  uDarkM: { value: new T.Matrix4() },
  uDarkS: { value: 1 / 2048 },
  uBorn: { value: [9e9, 9e9, 9e9, 9e9, 0, 0] },
  uBurn: { value: Array.from({ length: 6 }, v4) },
  uRain: { value: Array.from({ length: 4 }, v4) },
  uRing: { value: v4().set(0, 0, -99, 0) },
};
const HEAD = `precision highp float; uniform float uT,uNight,uPx,uDarkS; uniform vec3 uSun,uLight,uShade,uDeep,uShoal,uFoam,uMap; uniform sampler2D uH,uM,uDark; uniform mat4 uDarkM; uniform vec4 uBurn[6],uRain[4],uRing;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float hAt(vec2 p){return texture2D(uH,(p-uMap.xy)/uMap.z).r*25.5;}
float sun(vec3 W,vec3 n){vec4 q=uDarkM*vec4(W+n*.09+uSun*.05,1.);vec3 s=q.xyz*.5+.5;if(s.x<.002||s.y<.002||s.x>.998||s.y>.998)return 1.;float a=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i==0||i==2?-.5:.5,i<2?-.5:.5))*uDarkS;a+=step(s.z-.0009,texture2D(uDark,s.xy+o).r);}return a*.25;}
float cloudy(vec2 p){return smoothstep(.6,.66,vn(p*.055+vec2(uT*.03,uT*.012))*.7+.3*vn(p*.17-uT*.02));}
`;
const VERT = `attribute vec3 tint; attribute vec4 aux; attribute float part; uniform float uT,uBorn[6]; varying vec3 W,N,C,P,S; varying vec4 X; varying float G;
void turn(inout vec3 p,float h,float a){float y=p.y-h,z=p.z;p.y=h+y*cos(a)-z*sin(a);p.z=y*sin(a)+z*cos(a);}
void main(){ mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vec3 s=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz)),p=position; float born=aux.y,t,kind=floor(aux.x+.01);
if(born>=1000.)t=uT-(born-2000.);else{int i=int(floor(born/100.));float b=0.;for(int k=0;k<6;k++)if(k==i)b=uBorn[k];t=uT-b-mod(born,100.);}
float drop=0.;G=part; if(kind<1.5){float k=clamp(t/(born>=1000.?1.1:.4),0.,1.);G=k;if(born>=1000.){k=1.-pow(1.-k,3.);drop=-(1.-k)*9.;if(t<=0.)drop=-900.;}else drop=.55*sin(k*3.1416)*(1.-k)-.22*(1.-k);}
else if(kind<19.5){float k=clamp(t/.55,0.,1.)-1.;k=1.+2.7*k*k*k+1.7*k*k;if(t<=0.)k=0.;p*=vec3(mix(.4,1.,k),k,mix(.4,1.,k));if(t<=0.)drop=-900.;}
if(part>2.5&&part<4.5){float mode=floor(aux.w*.1),ph=aux.w-mode*10.,o=p.x<0.?-1.:1.; // people: legs and arms
 if(part<3.5)turn(p,.25,mode==3.?-1.45:mode<.5?.62*sin(ph)*o:0.);else turn(p,.57,mode<.5?-.6*sin(ph)*o:mode==1.?(o>0.?-1.7-1.*sin(ph):-.95):mode==2.?-2.75+.3*sin(ph+o):mode==3.?-.75:mode==4.?-1.35:-.12); }
vec4 w=M*vec4(p,1.);w.y+=drop; if(aux.w!=0.&&(kind<19.5||kind>20.5)){float a=uT*1.4+w.x*.35+w.z*.3;w.xz+=abs(aux.w)*(aux.w<0.?1.-p.y:max(p.y,0.))*s.y*vec2(sin(a)+.4*sin(a*2.7),.6*cos(a*.8));}
W=w.xyz;N=mat3(M)*(normal/(s*s));C=tint;X=aux;P=position;S=s;gl_Position=projectionMatrix*viewMatrix*w; }`;
// kinds: 0 land, 1 beach, 2 plain, 3 stone, 4 roof, 5 window, 6 wood, 7 leaves, 8 lamp, 9 flag, 10 hedge, 11 glazed tile, 12 snowy roof, 13 letters, 14 stone that walks, 20 person, 21 puff, 22 fire, 23 cloud, 24 creature, 25 cloud under words, 26 painted sign or sail, hardly shaded
const FRAG =
  HEAD +
  `varying vec3 W,N,C,P,S; varying vec4 X; varying float G;
float line(float a,float w){float f=fwidth(a);return 1.-smoothstep(w,w+f*1.2,abs(fract(a+.5)-.5))*1.;}
void main(){ vec3 n=normalize(N),c=C; float kind=floor(X.x+.01),face=0.,nl=dot(n,uSun),up=n.y,al=abs(n.x)>abs(n.z)?W.z:W.x,far=smoothstep(.05,.13,uPx),sh=sun(W,n),glow=0.,ao=1.;
vec4 m=texture2D(uM,(W.xz-uMap.xy)/uMap.z);
if(kind==13.){ // letters big enough to read from the sea: the front always in the sun, the sides always deep
  float ax=mod(X.z,2.),pl=floor(X.z*.5+.01);face=up>.5?2.:(ax<.5?n.z:n.x)>.5?1.:3.;if(face==2.)c=pl<.5?vec3(1.,.97,.86):pl<1.5?vec3(1.,.95,.86):vec3(.97,.98,1.);if(face==3.)c=pl<.5?vec3(.33,.29,.62):pl<1.5?vec3(.07,.13,.36):vec3(.17,.08,.27); }
if(kind<1.5){ if(up>.5){ float a=vn(W.xz*.42)+.35*vn(W.xz*1.9);c*=a>.82?1.07:a<.42?.93:1.;vec2 q=abs(fract(W.xz)-.5);c*=1.+.035*(1.-far)*(mod(floor(W.x)+floor(W.z),2.)*2.-1.);
   if(kind<.5&&far<1.){vec2 g=W.xz*3.1;float r=hash(floor(g));vec2 f=fract(g)-.5;float b=step(.9,r)*step(abs(f.x+f.y),.13)*step(abs(f.x-f.y),.42);c=mix(c,c*(r>.95?1.22:.8),b*(1.-far));}
   float rd=smoothstep(.42,.5,m.b),ed=smoothstep(.2,.3,m.b);vec3 rc=mix(vec3(.93,.83,.66),C,.12);float co=vn(W.xz*5.);c=mix(c,c*.86,ed*(1.-rd));c=mix(c,rc*(co>.62?1.05:co<.3?.93:1.),rd);
   if(G<1.){float r=hash(floor(W.xz)+3.),v=vn(W.xz*2.7);vec3 b=vec3(.62,.57,.60)*(.9+.2*r)*(v>.74?1.1:v<.3?.86:1.);c=mix(b,c,smoothstep(.1,.6,G));} }
  else { float y=W.y+.35*vn(vec2(al*.9,3.)),k=floor(y*1.25);vec3 e=mix(vec3(.55,.40,.38),C,.22);e=mix(e,vec3(.80,.62,.48),.5*hash(vec2(k,7.)));c=e*(.92+.16*hash(vec2(floor(al*1.1+k*.5),k)));c=mix(c,C*.86,step(P.y*S.y+.18*vn(vec2(al*4.,1.)),1e9)*step(S.y-P.y*S.y,.16+.14*vn(vec2(al*3.,W.y*0.)))); } }
else if((kind==3.||kind==13.)&&up<.5){ float r=W.y*2.2,k=floor(r),bx=al*1.05+.5*mod(k,2.);float l=max(line(r,.045),line(bx,.028));float t=hash(vec2(floor(bx),k));c*=1.+(t>.86?-.09:t<.1?.06:0.)*(1.-far);c*=1.-.13*l*(1.-far); }
else if(kind==14.){ vec3 q=abs(P-vec3(0.,.5,0.));float u=q.x>.495?P.z*S.z:P.x*S.x;if(q.y<.495){float r=P.y*S.y*2.6,k=floor(r),bx=u*1.5+.5*mod(k,2.);c*=1.-.13*max(line(r,.05),line(bx,.035))*(1.-far);float t=hash(vec2(floor(bx),k));c*=1.+(t>.86?-.08:t<.12?.07:0.)*(1.-far);} }
else if(kind>3.5&&kind<4.5){ float r=W.y*3.4,k=floor(r);c*=1.-.16*line(r,.08)*(1.-far);float t=hash(vec2(floor(al*2.4+.5*mod(k,2.)),k));c*=1.+(t>.8?.1:t<.2?-.08:0.)*(1.-far); }
else if(kind>11.5&&kind<12.5){ if(up>.2)c=mix(c,vec3(.95,.97,1.),smoothstep(.18,.24,P.y+.12*vn(vec2(al*2.,W.y)))); }
else if(kind>4.5&&kind<5.5){ float on=step(hash(vec2(X.z,3.)),uNight*1.1-.02);vec2 q=vec2(al*2.,W.y*2.);c=mix(vec3(.18,.22,.38),vec3(1.,.78,.36),on);glow=on;c*=1.-.35*line(P.y*2.+.5,.06); }
else if(kind>5.5&&kind<6.5){ c*=1.-.14*line((up>.5?W.x+W.z:W.y)*2.6,.06)*(1.-far); }
else if(kind>6.5&&kind<7.5){ float a=vn(W.xy*2.3+W.z*1.7);c*=a>.62?1.1:a<.35?.88:1.; }
else if(kind>7.5&&kind<8.5){ glow=uNight; }
else if(kind>9.5&&kind<10.5){ float a=vn(vec2(al*3.2,W.y*3.2)+W.xz*.6),b=vn(vec2(al*7.,W.y*7.));c*=a>.6?1.16:a<.38?.8:1.;c*=.94+.12*step(.5,b);if(b>.86&&up<.5)c=mix(c,vec3(.98,.62,.68),.9*(1.-far)); }
else if(kind==20.&&G>.5){ float r=X.z; if(G<1.5)c=r<.34?vec3(.96,.79,.65):r<.67?vec3(.74,.49,.34):vec3(.50,.31,.22);else if(G<2.5){float h=fract(r*7.3);c=h<.3?vec3(.18,.14,.18):h<.55?vec3(.42,.24,.16):h<.75?vec3(.86,.62,.28):h<.88?vec3(.72,.30,.18):C;}else if(G<3.5)c=fract(r*5.1)<.5?vec3(.20,.22,.36):vec3(.42,.30,.28);else if(G<4.5)c=C*.86;else c=vec3(.12,.1,.16); }
else if(kind>10.5&&kind<11.5){ vec3 q=abs(P-vec3(0,.5,0));float e=up>.5?max(q.x,q.z):abs(n.x)>.5?max(q.y,q.z):max(q.y,q.x);c*=1.-.12*smoothstep(.42,.46,e); }
if(kind<19.5&&kind!=7.){ // the soft dark where things meet
  vec2 q=W.xz+n.xz*.2;float o=0.;for(int i=0;i<8;i++){float a=float(i)*.785+.4,r=i-(i/2)*2==0?.45:1.1;float h=hAt(q+vec2(cos(a),sin(a))*r);o+=clamp((h-W.y-.05)*.9,0.,1.)*(r<.6?1.:.6);}ao=1.-.62*clamp(o/6.4,0.,1.);if(up<.5)ao*=mix(.74,1.,smoothstep(-.05,1.1,W.y-hAt(W.xz+n.xz*.5))); }
if(kind==2.||kind==3.||kind==6.||kind==11.||kind==4.||kind==14.){ // a bright worn edge along the top, the way it would be painted
  float ed=(1.-P.y)*S.y,w=uPx*1.1+.012;if(up<.5&&kind!=4.)c=mix(c,c*1.2+.05,1.-smoothstep(w*.7,w*1.3,ed));if(up>.5){vec2 q=(.5-abs(P.xz))*S.xz;if(kind!=4.)c=mix(c,c*1.1+.03,(1.-smoothstep(w*.7,w*1.3,min(q.x,q.y))));} }
float tone=.5*smoothstep(-.03,.08,nl)+.5*smoothstep(.3,.6,nl); if(kind==7.||kind>22.5)tone=.35*smoothstep(-.35,-.28,nl)+.4*smoothstep(.12,.2,nl)+.25*smoothstep(.62,.7,nl); if(kind>24.5)tone=.93+.07*smoothstep(.6,.9,nl);if(kind>25.5)tone=.8+.2*smoothstep(.0,.5,nl); if(kind==21.)tone=.5+.5*smoothstep(.1,.3,nl);if(kind==13.){tone=face==3.?.6:1.;sh=face==3.?1.:max(sh,.82);ao=mix(1.,ao,.5);}
if(kind<20.5)sh=min(sh,1.-.45*cloudy(W.xz)*(1.-uNight)); if(kind>22.5&&kind<23.5)sh=max(sh,.6);if(kind>24.5)sh=kind>25.5?max(sh,.74):1.;
vec3 a=mix(uShade,uLight,tone*sh);if(up<.5&&nl<.1)a*=.94+.08*clamp(W.y*.08,0.,1.);
c*=a*mix(vec3(1.),mix(uShade*1.05,vec3(1.),.55),1.-ao)*mix(.8,1.,ao);
if(uNight>.01&&kind<23.5){float d=m.g*uNight;c+=C*vec3(.86,.52,.22)*min(d,.8)*(up>.5?1.:.8)*smoothstep(9.,0.,W.y-hAt(W.xz+n.xz)); }
if(kind<19.5||kind==20.)for(int i=0;i<6;i++){vec4 b=uBurn[i];if(b.w>0.){float e=uT-b.w,d=length(W.xz-b.xy)+1.1*(vn(W.xz*1.3)-.5),k=smoothstep(b.z,b.z-.8,d)*smoothstep(0.,.5,e)*(1.-smoothstep(9.,14.,e));c=mix(c,c*vec3(.2,.17,.2),k);float r=b.z*smoothstep(0.,1.2,e);c+=vec3(1.4,.5,.08)*(1.-smoothstep(3.,8.,e))*smoothstep(.5,.0,abs(d-r))*step(0.,e);c+=vec3(1.,.35,.05)*k*(1.-smoothstep(2.,8.,e))*step(.66,vn(W.xz*3.+W.y*2.+uT*.7));}}
for(int i=0;i<4;i++){vec4 b=uRain[i];if(b.w>0.&&kind<20.5){float e=uT-b.w,k=smoothstep(b.z,b.z-2.,length(W.xz-b.xy)+vn(W.xz)*2.)*smoothstep(0.,1.,e)*(1.-smoothstep(5.,9.,e));c*=mix(vec3(1.),vec3(.62,.7,.86),k);if(up>.5){vec2 g=W.xz*1.6;vec2 id=floor(g);float ph=fract(uT*1.6+hash(id));float rr=length(fract(g)-.5);c+=k*.35*smoothstep(.06,.0,abs(rr-ph*.45))*(1.-ph);}}}
{float e=uT-uRing.z;if(e>0.&&e<4.){float d=length(W.xz-uRing.xy),r=e*uRing.w;c+=vec3(1.,.55,.2)*smoothstep(1.6,0.,abs(d-r))*(1.-e/4.)*.8;}}
if(glow>0.)c=mix(c,kind>7.5?mix(vec3(1.,.90,.58),vec3(1.,.60,.24),smoothstep(.1,1.,P.y))*(abs(n.x)>.5?.88:1.):vec3(1.,.8,.4),glow);
if(kind==22.){c=C*1.25;}
gl_FragColor=vec4(c,1.); }`;
export const stuff = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG });
const dark = new T.ShaderMaterial({
  uniforms: U,
  vertexShader: VERT,
  fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  colorWrite: false,
  side: T.DoubleSide,
});
export const sea = new T.Mesh(
  new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2),
  new T.ShaderMaterial({
    uniforms: U,
    vertexShader:
      'varying vec3 W;void main(){W=position+modelMatrix[3].xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}',
    fragmentShader:
      HEAD +
      `varying vec3 W;
void main(){ vec2 p=W.xz,q=(p-uMap.xy)/uMap.z;vec4 m=texture2D(uM,clamp(q,0.,1.));float d=m.r*16.;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)d=16.;float born=0.;
float w=.5*vn(p*.5+uT*.12)+.5*vn(p*1.1-uT*.16),e=d+w*1.5-.75;vec3 c=mix(uShoal,uDeep,smoothstep(.4,7.5,e));c=mix(c,mix(uShoal,vec3(1.),.22),1.-smoothstep(.9,1.1,e+.5*sin(uT*.6+w*3.)*.4));
float f=0.;for(int i=0;i<3;i++){float k=fract(uT*.07+float(i)/3.);float r=mix(5.2,.35,k);f=max(f,smoothstep(.13+uPx,.05,abs(e-r)*(1.+1.2*(1.-k)))*smoothstep(0.,.3,k)*smoothstep(.36,.5,vn(p*.7+float(i)*9.)+.25*k));}
f=max(f,smoothstep(.42,.3,d+.18*sin(uT*1.1+p.x*1.3+p.y)));
float sh=sun(W,vec3(0,1,0))*(1.-.4*cloudy(p)*(1.-uNight));c=mix(c,uFoam,f*.92);
vec2 g=vec2(p.x-p.y,(p.x+p.y))*vec2(.45,.62);vec2 id=floor(g),fr=fract(g)-.5;float r=hash(id),ph=fract(uT*.1+r*7.);float dash=smoothstep(.055+uPx*.4,.02,abs(fr.y+.05*sin(fr.x*9.)))*smoothstep(.32,.24,abs(fr.x))*step(.8,r)*sin(ph*3.1416);c=mix(c,uFoam,dash*.34*smoothstep(2.,6.,d)*(1.-smoothstep(.09,.16,uPx)));
c=mix(c*mix(uShade*.75+.28,vec3(1.),.35),c,sh);c+=vec3(1.,.6,.24)*m.g*uNight*(.6+.5*step(.55,vn(vec2((p.x+p.y)*2.6+uT*.6,(p.x-p.y)*.5))));
for(int i=0;i<4;i++){vec4 b=uRain[i];if(b.w>0.){float e=uT-b.w,k=smoothstep(b.z,b.z-2.,length(p-b.xy))*smoothstep(0.,1.,e)*(1.-smoothstep(4.,7.,e));c*=mix(vec3(1.),vec3(.7,.76,.88),k);vec2 g=p*1.4,i2=floor(g);float ph=fract(uT*1.5+hash(i2));c+=k*.4*smoothstep(.06,0.,abs(length(fract(g)-.5)-ph*.45))*(1.-ph);}}
gl_FragColor=vec4(c,1.); }`,
  }),
);

/* the shapes, all standing on the ground at 0, one unit big */
const lift = (g) => g.translate(0, 0.5, 0),
  prism = (() => {
    const P = [
        [-0.5, 0, 0.5],
        [0.5, 0, 0.5],
        [0, 1, 0.5],
        [0.5, 0, -0.5],
        [-0.5, 0, -0.5],
        [0, 1, -0.5],
        [0.5, 0, 0.5],
        [0.5, 0, -0.5],
        [0, 1, -0.5],
        [0.5, 0, 0.5],
        [0, 1, -0.5],
        [0, 1, 0.5],
        [-0.5, 0, -0.5],
        [-0.5, 0, 0.5],
        [0, 1, 0.5],
        [-0.5, 0, -0.5],
        [0, 1, 0.5],
        [0, 1, -0.5],
      ],
      g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3));
    g.computeVertexNormals();
    return g;
  })();
export const SHAPES = {
  box: lift(new T.BoxGeometry()),
  gable: prism,
  pyr: (() => {
    const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed();
    g.computeVertexNormals();
    return lift(g);
  })(),
  cone: lift(new T.ConeGeometry(0.5, 1, 14, 1)),
  can: lift(new T.CylinderGeometry(0.5, 0.5, 1, 14, 1)),
  disc: lift(new T.CylinderGeometry(0.5, 0.5, 1, 64, 1)),
  ball: new T.IcosahedronGeometry(0.5, 3),
  puff: new T.IcosahedronGeometry(0.5, 2),
  bead: new T.IcosahedronGeometry(0.5, 1),
  who: (() => {
    const a = [],
      add = (g, part, round) => {
        const q = g.index ? g.toNonIndexed() : g,
          n = q.attributes.position.count;
        q.deleteAttribute('uv');
        q.computeVertexNormals();
        q.setAttribute('part', new T.BufferAttribute(new Float32Array(n).fill(part), 1));
        a.push(q);
      },
      box = (x, y, z, w, h, d) => new T.BoxGeometry(w, h, d).translate(x, y, z); // one small person: 0 clothes, 1 skin, 2 hair, 3 legs, 4 arms, 5 eyes
    add(new T.CylinderGeometry(0.1, 0.2, 0.4, 9, 1).translate(0, 0.4, 0), 0);
    for (const s of [-1, 1]) {
      add(box(s * 0.085, 0.12, 0.01, 0.11, 0.25, 0.14), 3);
      add(box(s * 0.185, 0.43, 0, 0.09, 0.3, 0.11), 4);
      add(box(s * 0.06, 0.755, 0.148, 0.036, 0.06, 0.03), 5);
    }
    add(new T.IcosahedronGeometry(0.16, 1).translate(0, 0.75, 0), 1);
    add(new T.IcosahedronGeometry(0.178, 1).scale(1, 0.86, 1).translate(0, 0.8, -0.04), 2);
    return T.mergeGeometries(a);
  })(),
};
for (const g of Object.values(SHAPES)) {
  g.deleteAttribute('uv');
  if (!g.attributes.normal) g.computeVertexNormals();
}
SHAPES.ball = smooth(SHAPES.ball);
SHAPES.puff = smooth(SHAPES.puff);
SHAPES.bead = smooth(SHAPES.bead);
function smooth(g) {
  const p = g.attributes.position,
    N = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i));
    N[i * 3] = p.getX(i) / l;
    N[i * 3 + 1] = p.getY(i) / l;
    N[i * 3 + 2] = p.getZ(i) / l;
  }
  g.setAttribute('normal', new T.BufferAttribute(N, 3));
  return g;
}

const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  A = v3(),
  B = v3(),
  K = new T.Color();
export const hex = (c) => {
  K.set(c);
  return [K.r, K.g, K.b].map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
}; // colours stay as they were picked
export class Bag {
  // lots of one shape
  constructor(shape, max, live = false) {
    this.mesh = new T.InstancedMesh(SHAPES[shape].clone(), stuff, max);
    this.max = max;
    this.n = 0;
    this.mesh.frustumCulled = false;
    this.t = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.x = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    if (live) [this.mesh.instanceMatrix, this.t, this.x].forEach((a) => a.setUsage(T.DynamicDrawUsage));
    this.mesh.geometry.setAttribute('tint', this.t);
    this.mesh.geometry.setAttribute('aux', this.x);
    this.mesh.count = 0;
  }
  set(i, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
    this.mesh.setMatrixAt(
      i,
      M.compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), B.set(sx, sy, sz)),
    );
    return this;
  }
  look(i, c, kind = 2, born = 0, glow = 0, sway = 0) {
    this.t.array.set(c, i * 3);
    const a = this.x.array;
    a[i * 4] = kind;
    a[i * 4 + 1] = born;
    a[i * 4 + 2] = glow;
    a[i * 4 + 3] = sway;
    return this;
  }
  add(x, y, z, sx, sy, sz, c, kind, born, ry, glow, sway, rx, rz) {
    if (this.n >= this.max) return -1;
    const i = this.n++;
    this.set(i, x, y, z, sx, sy, sz, ry, rx, rz).look(i, c, kind, born, glow, sway);
    this.mesh.count = this.n;
    return i;
  }
  sent() {
    this.mesh.instanceMatrix.needsUpdate = this.t.needsUpdate = this.x.needsUpdate = true;
    return this;
  }
}
export class Island {
  // everything that stands still in one place, sorted by shape so it can be drawn in a few goes
  constructor(id, now = null) {
    this.id = id;
    this.now = now;
    this.list = {};
    this.group = new T.Group();
  } // an island comes up when it is first seen; what you build comes up when you build it
  put(shape, x, y, z, sx, sy, sz, c, kind = 2, delay = 0, o = {}) {
    (this.list[shape] ??= []).push([
      x,
      y,
      z,
      sx,
      sy,
      sz,
      typeof c === 'string' ? hex(c) : c,
      kind,
      this.now == null ? this.id * 100 + Math.min(99, delay) : 2000 + this.now + delay,
      o.ry || 0,
      o.glow ?? Math.random(),
      o.sway || 0,
      o.rx || 0,
      o.rz || 0,
    ]);
  }
  done() {
    for (const [s, l] of Object.entries(this.list)) {
      const b = new Bag(s, l.length);
      for (const a of l) b.add(...a);
      this.group.add(b.sent().mesh);
    }
    this.list = {};
    return this.group;
  }
}

/* the picture: a true isometric camera, and a second look from the sun for the shadows */
export class Eye {
  constructor(canvas, soft) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.outputColorSpace = T.LinearSRGBColorSpace;
    this.r.autoClear = false;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 900);
    this.lit = new T.OrthographicCamera(-1, 1, 1, -1, 1, 700);
    const gl = this.r.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    this.soft = /llvmpipe|swiftshader|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.SM = this.soft ? 768 : soft ? 1024 : 1536;
    this.budget = soft ? 1550000 : 2450000;
    this.rt = new T.WebGLRenderTarget(this.SM, this.SM, {
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    });
    this.rt.depthTexture = new T.DepthTexture(this.SM, this.SM, T.UnsignedIntType);
    U.uDark.value = this.rt.depthTexture;
    U.uDarkS.value = 1 / this.SM;
    this.to = v3();
    this.half = 20;
    this.off = [0, 0];
  }
  size(w, h, s) {
    s = Math.min(
      s,
      Math.sqrt(this.budget / Math.max(1, w * h)),
      this.r.capabilities.maxTextureSize / Math.max(w, h),
    );
    if (this.w === w && this.h === h && this.s === s) return;
    this.s = s;
    this.w = w;
    this.h = h;
    this.r.setDrawingBufferSize(w, h, s);
  }
  aim() {
    const c = this.cam,
      a = this.w / this.h,
      h = this.half;
    Object.assign(c, { left: -h * a, right: h * a, top: h, bottom: -h });
    c.position.copy(this.to).add(
      A.set(1, Math.SQRT2 * Math.tan(Math.PI / 6), 1)
        .normalize()
        .multiplyScalar(300),
    );
    c.up.set(0, 1, 0);
    c.lookAt(this.to);
    c.setViewOffset(this.w, this.h, this.off[0] * this.w, this.off[1] * this.h, this.w, this.h);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    U.uPx.value = (2 * h) / this.h;
  }
  draw(scene, shadows = true) {
    const r = this.r;
    if (shadows) {
      const h = this.half,
        a = this.w / this.h,
        R = Math.min(130, Math.max(h * a, h * 1.75) * 1.12 + 6),
        l = this.lit,
        step = (2 * R) / this.SM;
      Object.assign(l, { left: -R, right: R, top: R, bottom: -R });
      l.updateProjectionMatrix();
      l.position.copy(U.uSun.value).multiplyScalar(300).add(this.to);
      l.lookAt(this.to);
      l.updateMatrixWorld(); // hold the shadows still while the view slides
      A.setFromMatrixColumn(l.matrixWorld, 0);
      B.setFromMatrixColumn(l.matrixWorld, 1);
      const x = l.position.dot(A),
        y = l.position.dot(B);
      l.position
        .addScaledVector(A, Math.round(x / step) * step - x)
        .addScaledVector(B, Math.round(y / step) * step - y);
      l.updateMatrixWorld();
      l.matrixWorldInverse.copy(l.matrixWorld).invert();
      U.uDarkM.value.multiplyMatrices(l.projectionMatrix, l.matrixWorldInverse);
      sea.visible = false;
      scene.overrideMaterial = dark;
      U.uDark.value = null;
      r.setRenderTarget(this.rt);
      r.clear();
      r.render(scene, l);
      U.uDark.value = this.rt.depthTexture;
      scene.overrideMaterial = null;
      r.setRenderTarget(null);
      sea.visible = true;
    }
    r.clear();
    r.render(scene, this.cam);
  }
  ray(x, y, o = v3(), d = v3()) {
    o.set((x / this.w) * 2 - 1, 1 - (y / this.h) * 2, -1).unproject(this.cam);
    d.set(0, 0, -1).transformDirection(this.cam.matrixWorld);
    return [o, d];
  }
  spot(x, y) {
    const [o, d] = this.ray(x, y);
    let t = (24 - o.y) / d.y;
    for (; t < 900; t += 0.12) {
      const X = o.x + d.x * t,
        Y = o.y + d.y * t,
        Z = o.z + d.z * t;
      if (Y <= 0 || Y <= heightAt(X, Z)) return { x: X, y: Math.max(0, Y), z: Z };
    }
    return null;
  }
  on(x, y, z, o = v3()) {
    o.set(x, y, z).project(this.cam);
    return [((o.x + 1) / 2) * this.w, ((1 - o.y) / 2) * this.h];
  }
}
const FR = new T.Matrix4(),
  LO = new T.Matrix4();
export const VIEW = { r: new T.Vector3(1, 0, -1).normalize(), d: null, u: null };
VIEW.d = new T.Vector3(1, Math.SQRT2 * Math.tan(Math.PI / 6), 1).normalize();
VIEW.u = VIEW.d.clone().cross(VIEW.r).normalize();
export class Pen {
  // everything that moves is drawn afresh each time, out of the same shapes
  constructor(scene, room) {
    this.bags = {};
    for (const [s, k] of Object.entries(room)) {
      const b = (this.bags[s] = new Bag(s, k, true));
      scene.add(b.mesh);
    }
    this.list = Object.values(this.bags);
    this.home();
  }
  wipe() {
    for (const b of this.list) b.n = 0;
    this.home();
  }
  home() {
    FR.identity();
    return this;
  }
  // stand in a frame of somebody else's making
  on(matrix) {
    FR.copy(matrix);
    return this;
  }
  at(x, y, z, ry = 0, s = 1, rx = 0, rz = 0) {
    FR.compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), B.set(s, s, s));
    return this;
  }
  put(shape, x, y, z, sx, sy, sz, c, kind = 2, ry = 0, rx = 0, rz = 0, sway = 0, glow = 0.5) {
    const b = this.bags[shape];
    if (b.n >= b.max) return this;
    const i = b.n++;
    LO.compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), B.set(sx, sy, sz)).premultiply(FR);
    b.mesh.setMatrixAt(i, LO);
    b.look(i, c, kind, 1000, glow, sway);
    return this;
  }
  span(shape, o, X, Y, Z, sx, sy, sz, c, kind = 2) {
    const b = this.bags[shape];
    if (b.n >= b.max) return this;
    const i = b.n++;
    LO.makeBasis(X, Y, Z)
      .scale(B.set(sx, sy, sz))
      .setPosition(o);
    b.mesh.setMatrixAt(i, LO);
    b.look(i, c, kind, 1000);
    return this;
  }
  sent() {
    for (const b of this.list) {
      b.mesh.count = b.n;
      b.mesh.visible = b.n > 0;
      if (!b.n) continue;
      for (const a of [b.mesh.instanceMatrix, b.t, b.x]) {
        a.clearUpdateRanges?.();
        a.addUpdateRange?.(0, b.n * a.itemSize);
        a.needsUpdate = true;
      }
    }
  }
}
export { T };
