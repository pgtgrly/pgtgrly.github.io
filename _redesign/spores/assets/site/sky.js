/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sky over the spores. The clouds are real volumes, marched through once for each sea and kept as a wide picture of light, shade and cover; the moon is a solid ball with ground on it.
import * as T from './kit/three.min.js';
import { bake } from './prepare.js';
import { GLSL } from './kit/look.js';
import { rng, mix } from './kit/shape.js';

const D = Math.PI / 180,
  WIDE = 42 * D,
  HIGH = 32 * D; // the picture covers 42 degrees each way and 32 up. Beyond that it is mirrored
// three-dimensional noise out of one small picture, and the billows clouds are made of
export function speckle() {
  const n = 256,
    a = new Uint8Array(n * n * 2),
    r = rng(3);
  for (let i = 0; i < n * n; i++) a[i * 2] = r() * 256;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) a[(y * n + x) * 2 + 1] = a[(((y - 17) & 255) * n + ((x - 37) & 255)) * 2];
  const t = new T.DataTexture(a, n, n, T.RGFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = t.minFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const N3 = `uniform sampler2D tN;float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,17.)*i.z+f.xy;vec2 g=textureLod(tN,(u+.5)/256.,0.).yx;return mix(g.x,g.y,f.z);}`;

const CLOUD = (
  steps,
  oct,
  lights,
) => `${GLSL.NOISE}${N3}uniform vec4 uB[34];uniform int uN;uniform vec3 uS;uniform vec4 uHi;const float SIG=5.;
float bil(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*abs(n3(p)*2.-1.);p=p*2.13+vec3(3.1,7.7,1.9);a*=.52;}return s;}
float body(vec3 p){float d=1e3;for(int i=0;i<uN;i++){vec3 q=p-uB[i].xyz;q.y*=q.y>0.?1.:2.1;float e=length(q)-uB[i].w,h=clamp(.5+.5*(d-e)/.5,0.,1.);d=mix(d,e,h)-.5*h*(1.-h);}return d;}
float dens(vec3 p,int n,out float d0){d0=body(p);if(d0>.75)return 0.;float b=bil(p*.62+7.,n),d=d0-(b-.16)*1.9;d=max(d,(1.05-p.y)*1.3+(b-.3)*.9);return clamp(-d*2.6,0.,1.);}
void main(){float ax=(vUv.x-.5)*${(WIDE * 2).toFixed(5)},el=(vUv.y*1.02-.02)*${HIGH.toFixed(5)};vec3 d=vec3(sin(ax)*cos(el),sin(el),-cos(ax)*cos(el));float t=14.,tr=1.,r0=h21(gl_FragCoord.xy),far=0.,w=0.;vec2 c=vec2(0.);
for(int i=0;i<${steps};i++){vec3 p=d*t;float d0,q=dens(p,${oct},d0);if(q>.004){float ds=.10*(.6+.035*t),tau=0.,l=.10,x;vec3 s=p;for(int j=0;j<${lights};j++){s+=uS*l;tau+=dens(s,${Math.max(2, oct - 1)},x)*l;l*=2.;}float L=exp(-tau*SIG)+.42*exp(-tau*SIG*.16)*(1.-.5*exp(-q*5.)),A=(.30+.70*smoothstep(.9,6.,p.y))*(.35+.65*exp(min(d0,0.)*1.1)),a=1.-exp(-q*SIG*ds);c+=tr*a*vec2(L,A);far+=tr*a*t;w+=tr*a;tr*=1.-a;if(tr<.02)break;t+=ds*(.92+.16*r0);}else t+=clamp(d0-.72,.16,9.)*(.85+.3*r0);if(t>125.)break;}
float al=1.-tr,ae=w>0.?1.-exp(-max(far/w-22.,0.)*.012):0.;
if(d.y>.02&&uHi.x>0.){vec2 q=d.xz/(d.y+.10)*uHi.y;float a=n3(vec3(q*.5,3.))*1.6,f=0.,k=.5;vec2 z=q*vec2(1.,2.8)+a;for(int i=0;i<5;i++){f+=k*n3(vec3(z,float(i)*5.));z=z*2.07+3.;k*=.5;}float g=smoothstep(.46,.86,f+.16*n3(vec3(q*1.3,9.)))*uHi.x*smoothstep(.02,.22,d.y);c+=tr*g*vec2(.95,.8);ae=mix(ae,.15,tr*g/max(al+tr*g,.001));al+=tr*g;}
al*=smoothstep(-.012,.012,d.y);if(al<=.0)c=vec2(0.);gl_FragColor=vec4(c/1.42*smoothstep(-.012,.012,d.y),ae*al,al)+(h21(gl_FragCoord.xy+9.)-.5)/255.;}`;

const LUNA = `${GLSL.NOISE}${N3}vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
void main(){vec2 q=(vUv*2.-1.)*1.02;float l=dot(q,q);vec3 n=l<1.?vec3(q,sqrt(1.-l)):vec3(q/sqrt(l),0.);float h=0.,al=.5,f=1.7;vec3 wob=vec3(n3(n*9.),n3(n*9.+20.),n3(n*9.+40.))-.5;
float m=n3(n*1.5+vec3(4.2,1.,7.))*.6+n3(n*3.1+2.)*.3+n3(n*7.)*.14,sea=smoothstep(.47,.60,m);h-=sea*.022;al-=sea*.23;
for(int o=0;o<6;o++){vec3 off=vec3(float(o)*11.3+2.),p=n*f+off,i=floor(p);for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=i+vec3(x,y,z),r=h33(g);vec3 c=(g+.1+.8*r-off)/f;float k=length(c);if(abs(k-1.)>.5/f)continue;vec3 r2=h33(g+31.);if(r2.x<(o<2?.35:.2))continue;c/=k;float R=(.10+.34*r2.y*r2.y)/f*1.25,e=distance(n+wob*R*.30,c)/R;if(e>3.4)continue;
float fresh=1.-(o<2?sea*.4:sea*.75),bowl=e<1.?-(1.-e*e)*.62:0.,rim=exp(-pow((e-1.)*(e<1.?5.5:2.6),2.))*.30,peak=o<3?exp(-e*e*26.)*.26:0.;h+=R*(bowl+rim+peak)*fresh;al+=(e<1.?-.03:.0)+rim*.10*fresh;if(r2.z>.86&&o>0&&o<4){float a=atan(dot(cross(c,vec3(.3,.9,.2)),n-c),dot(vec3(.3,.9,.2),n-c));al+=.20*exp(-max(e-1.,0.)*.9)*(.35+.65*pow(n3(vec3(a*4.,float(o),r2.y*9.)),2.));}}f*=1.95;}
h+=(n3(n*40.)-.5)*.0035+(n3(n*90.)-.5)*.0016;gl_FragColor=vec4(h,al+(n3(n*26.)-.5)*.10,0.,1.);}`;
const LUNN = (size) =>
  `uniform sampler2D t;float H(vec2 o){return texture2D(t,vUv+o/${size}.).x;}void main(){vec4 a=texture2D(t,vUv);vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))*${(size / 4.08).toFixed(1)};gl_FragColor=vec4(clamp(-g*.42+.5,0.,1.),clamp(a.y,0.,1.),clamp(a.x*6.+.6,0.,1.));}`;

const SKY = (
  disc,
) => `${GLSL.NOISE}varying vec3 vD;uniform vec3 uSun,uZen,uHor,uLow,uDisc,uGlow,uCloudC,uCloudD,uMnC,uMnL,uUp;uniform vec4 uMn,uPull;uniform float uStars,uTime,uK,uSharp;uniform sampler2D tA,tB,tM,tF;
vec4 pan(sampler2D t,vec2 u){return texture2D(t,u);}
void main(){vec3 d=normalize(vD),S=normalize(uSun);float y=d.y,yy=max(y,0.),s=max(dot(d,S),0.),ax=atan(d.x,-d.z);vec3 c=mix(uHor,uZen,1.-exp(-yy*uSharp));
c+=uGlow*(exp(-yy*7.)*pow(s,3.)*.7+pow(s,20.)*.9+pow(s,160.)*1.6)*(1.-.4*yy);
if(uStars>0.&&y>-.05){vec3 a=abs(d);vec2 q=(a.y>a.x&&a.y>a.z?d.xz/d.y:a.x>a.z?d.yz/d.x+7.:d.xy/d.z+13.)*90.;vec2 i=floor(q);vec3 r=h23(i);float m=length(fract(q)-.2-.6*r.xy);c+=uStars*vec3(.8+.4*r.x,.95,1.2-.4*r.x)*smoothstep(.14*r.z+.02,0.,m)*pow(r.z,9.)*14.*smoothstep(-.02,.2,y);}
c+=uDisc*${disc ? '(smoothstep(.99965,.9999,s)+pow(s,900.)*.30)' : '.06*smoothstep(.9994,.99985,s)'};
{vec3 m=normalize(uMn.xyz),e=normalize(cross(m,vec3(0.,1.,0.))),f=cross(e,m);float R=uMn.w,z0=dot(d,m);vec2 q=vec2(dot(d,e),dot(d,f))/(R*max(z0,.2));float l=length(q);if(z0>.2){c+=uMnC*.045*exp(-max(l-1.,0.)*3.2)*step(1.,l);
if(l<1.){float z=sqrt(1.-l*l);vec4 t=texture2D(tM,q/1.02*.5+.5);vec3 k=normalize(vec3(q,z)+vec3((t.xy-.5)*2.6*(.35+.65*z),0.)),n=e*k.x+f*k.y-m*k.z,g=e*q.x+f*q.y-m*z;float nl=dot(n,uMnL),li=smoothstep(-.02,.30,nl)*(.45+.65*max(nl,0.))*smoothstep(-.12,.10,dot(g,uMnL));vec3 a=(t.z*.95+.30)*(uMnC*li+uUp*(.06+.40*clamp(-n.y*.9+.10,0.,1.))+uZen*.10)*mix(.72,1.,smoothstep(0.,.5,z));
a=mix(a,c,.05+.70*exp(-yy*17.));c=mix(c,a,smoothstep(1.,.993,l));}}
// it is heavy enough to draw the sea up after it: thin turning threads of spores between the horizon and the moon
if(uPull.w>0.&&z0>0.&&y>-.02){float mx=atan(m.x,-m.z),top=asin(m.y)-R*.80,t=clamp(yy/max(top,.02),0.,1.),wd=R*(.075+.95*exp(-t*13.)+.10*exp(-t*3.)+.34*pow(t,7.)),bend=R*.13*sin(t*4.2+uTime*.12)*(1.-t)*t*4.;float k=(ax-mx-bend)/wd;if(abs(k)<2.4&&y<top+R*.2){float tw=asin(clamp(k*.8,-1.,1.)),a=texture2D(tF,vec2(tw*.16+t*.30+uTime*.020,t*.55-uTime*.055)).r,b=texture2D(tF,vec2(tw*.42-t*.7-uTime*.03,t*1.3-uTime*.10)).r,v=exp(-k*k*1.5)*smoothstep(.24,.74,a*.62+b*.44)*(.55+.9*exp(-t*3.))*smoothstep(1.12,.80,yy/max(top,.02));float side=clamp(.55-.45*k*sign(dot(uMnL,e)+.0001)*-1.,0.,1.);c=mix(c,uPull.rgb*(.40+1.25*side),clamp(v*1.35*uPull.w,0.,.95));}}}
if(y>-.02){vec2 u=vec2(ax/${(WIDE * 2).toFixed(5)}+.5+uTime*.00022,(asin(clamp(y,-1.,1.))/${HIGH.toFixed(5)}+.02)/1.02);float cut=smoothstep(1.,.86,u.y);vec4 p=uK<=0.?texture2D(tA,u):uK>=1.?texture2D(tB,u):mix(texture2D(tA,u),texture2D(tB,u),uK);p*=cut;vec3 k=uCloudC*p.r*1.42*(1.+1.6*pow(s,6.))+uCloudD*p.g*1.42+uGlow*p.a*pow(s,10.)*.8;float ae=p.a>0.?p.b/p.a:0.;k=mix(k,mix(uHor,uZen,.10)*p.a,ae*.80);c=c*(1.-p.a)+k;}
c=mix(c,uHor+uGlow*pow(s,4.)*.5,.55*exp(-yy*46.));c=mix(c,uLow,smoothstep(.0,-.05,y));gl_FragColor=vec4(max(c,0.),1.);}`;

// banks of cloud, laid out by eye. [degrees across, how far off, half width, top, heads, seed]
export const BANKS = [
  {
    hi: [0.16, 0.5],
    b: [
      [-16.5, 36, 4.6, 6.4, 13, 1],
      [-3.5, 58, 5.2, 4.6, 7, 9],
      [21, 44, 4.6, 4.4, 8, 4],
      [6.5, 84, 8, 4.4, 6, 7],
    ],
  },
  {
    hi: [0.22, 0.5],
    b: [
      [-3, 38, 4.4, 5.4, 10, 12],
      [30, 34, 4.6, 7.0, 11, 5],
      [-26, 60, 7, 4.6, 7, 9],
      [12, 90, 12, 4.6, 6, 3],
    ],
  },
  {
    hi: [0.2, 0.7],
    b: [
      [21, 30, 3.8, 6.0, 11, 21],
      [7, 66, 7.0, 5.6, 7, 8],
      [-24, 36, 5.2, 7.6, 11, 2],
    ],
  },
  {
    hi: [0.3, 0.6],
    b: [
      [-22, 36, 6.0, 6.6, 10, 6],
      [19, 40, 6.0, 6.0, 9, 11],
      [0, 80, 14, 5, 8, 4],
    ],
  },
  {
    hi: [0.16, 0.8],
    b: [
      [-4, 50, 5.6, 6.2, 9, 15],
      [25, 32, 4.4, 7.4, 11, 14],
      [-30, 40, 5.6, 7.2, 8, 18],
      [11, 92, 10, 4.6, 6, 13],
    ],
  },
];
function heads(bank, tall) {
  // each bank is a heap of balls: wide and low at the foot, fewer and higher in the middle
  const out = [];
  for (const [az, dist, half, top, n, seed] of bank) {
    const r = rng(seed * 7 + 1),
      a = az * (tall ? 0.62 : 1) * D;
    for (let i = 0; i < n; i++) {
      const q = i / Math.max(1, n - 1),
        up = Math.pow(q, 1.25),
        sp = (1 - up * 0.8) * half * (tall ? 0.75 : 1),
        R = (mix(1.75, 1.05, q) * (0.8 + 0.5 * r()) * half) / 4.4,
        s = (r() * 2 - 1) * sp,
        y = mix(1.2 + R * 0.35, top - R, up) * (0.88 + 0.16 * r()),
        z = dist + (r() - 0.5) * half * 0.9;
      out.push(new T.Vector4(Math.sin(a) * z + Math.cos(a) * s, y, -Math.cos(a) * z + Math.sin(a) * s, R));
    }
  }
  return out.slice(0, 34);
}

export class Sky {
  constructor(w, { tall = false, few = false } = {}) {
    const look = w.look,
      C = () => ({ value: new T.Vector3() }),
      U = look.skyU;
    this.w = w;
    this.tall = tall;
    this.few = few;
    this.maps = [];
    const tN = (this.tN = { value: speckle() });
    // a square of soft noise that repeats: plain, billowed, streaked, and one number for each dot
    const F = (this.F = new T.WebGLRenderTarget(256, 256, {
      depthBuffer: false,
      wrapS: T.RepeatWrapping,
      wrapT: T.RepeatWrapping,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    }));
    bake(
      look,
      look.mat(
        GLSL.TILE +
          'void main(){vec2 p=vUv;float a=tf(p,5.),b=0.,k=.5,n=4.;for(int i=0;i<5;i++){b+=k*abs(tn(p*n,n)*2.-1.);n*=2.;k*=.5;}float c=tf(p+vec2(.08*a,0.),9.);gl_FragColor=vec4(smoothstep(.12,.86,a),clamp(b*1.2,0.,1.),smoothstep(.2,.8,c),h21(gl_FragCoord.xy));}',
        {},
      ),
      F,
    );
    Object.assign(U, {
      uMn: { value: new T.Vector4(0.3, 0.2, -1, 0.16) },
      uMnC: C(),
      uMnL: C(),
      uUp: C(),
      uPull: { value: new T.Vector4(0.3, 1, 0.6, 1) },
      uK: { value: 0 },
      uSharp: { value: 5 },
      tA: { value: null },
      tB: { value: null },
      tM: { value: null },
      tF: { value: F.texture },
    });
    const set = (m, disc) => {
      m.fragmentShader = SKY(disc);
      m.needsUpdate = true;
    };
    set(look.dome.material, true);
    set(look.es.children[0].material, false);
    this.U = U;
    const n = few ? 320 : w.phone ? 512 : 1024,
      a = new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, depthBuffer: false }),
      b = new T.WebGLRenderTarget(n, n, {
        depthBuffer: false,
        minFilter: T.LinearMipmapLinearFilter,
        generateMipmaps: true,
      });
    b.texture.anisotropy = 4;
    bake(look, look.mat(LUNA, { tN }), a);
    bake(look, look.mat(LUNN(n), { t: { value: a.texture } }), b);
    look.r.setRenderTarget(null);
    a.dispose();
    U.tM.value = b.texture;
    // Keep the five skies ready when scrolling backwards. Use
    // smaller pictures for a phone, retaining the full march depth.
    this.size = few ? [720, 280] : w.phone ? [1088, 544] : [2048, 800];
  }
  // march one sky, a few tiles at a time. dir is where its sun stands
  *make(i, dir) {
    const { look } = this.w,
      [W, H] = this.size,
      t = (this.maps[i] = new T.WebGLRenderTarget(W, H, {
        depthBuffer: false,
        wrapS: T.MirroredRepeatWrapping,
      })),
      B = heads(BANKS[i].b, this.tall),
      n = B.length;
    while (B.length < 34) B.push(new T.Vector4());
    const m = look.mat(this.few ? CLOUD(46, 3, 3) : CLOUD(110, 5, 5), {
      tN: this.tN,
      uB: { value: B },
      uN: { value: n },
      uS: { value: dir.clone() },
      uHi: { value: new T.Vector4(...BANKS[i].hi, 0, 0) },
    });
    t.scissorTest = true;
    const nx = this.few ? 2 : 4,
      ny = 2;
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        t.scissor.set(
          Math.floor((W * x) / nx),
          Math.floor((H * y) / ny),
          Math.ceil(W / nx),
          Math.ceil(H / ny),
        );
        look.blit(m, t);
        look.r.setRenderTarget(null);
        yield;
      }
    m.dispose();
  }
  show(a, b, k) {
    const U = this.U,
      A = this.maps[a] || this.maps[0],
      B = this.maps[b] || A;
    U.tA.value = A.texture;
    U.tB.value = B.texture;
    U.uK.value = k;
  }
}
