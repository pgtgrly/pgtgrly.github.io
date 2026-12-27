/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What plays on the screens. Sixteen little films on one sheet, all worked out by shaders: cloth, cola, smoke, a diamond, a sunset, gold. No maker's name on any of them.
import * as T from '../kit/three.min.js';
import { drawMark } from '../kit/studio.js';
import { GLSL } from '../kit/look.js';
import { font, loaded } from '../faces.js';
import { spelling } from '../words.js';
import { apps } from '../apps.js';
import { glass, colours } from './neon.js';
await loaded;
export const AD = {
  silk: 0,
  soda: 1,
  smoke: 2,
  gem: 3,
  sunset: 4,
  gold: 5,
  cove: 6,
  studio: 7,
  stage: 8,
  card: 9,
  C: 10,
  A: 11,
  T: 12,
  E: 13,
  R: 14,
  number: 15,
};
const HEAD = `${GLSL.NOISE}uniform float uT,uAsp,uK;uniform vec3 uA,uB;uniform sampler2D uCards;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
float f2(vec2 p){return vn(p)*.66+vn(p*2.03+5.1)*.26+vn(p*4.1+1.7)*.08;}
vec3 box(vec3 d){float a=smoothstep(.1,.0,abs(d.y-.55)-.16)*smoothstep(.75,.6,abs(d.x)),b=smoothstep(.06,.0,abs(d.x+.72)-.09)*smoothstep(.7,.5,abs(d.y)),c=smoothstep(.05,.0,abs(d.x-.8)-.04)*smoothstep(.9,.6,abs(d.y+.1));return vec3(a*3.2+b*2.2+c*2.6)+mix(vec3(.02),vec3(.16,.17,.2),smoothstep(-1.,1.,d.y));}
`;
const FILMS = {
  silk: `float H(vec2 p){float t=uT*.16;vec2 q=p+.7*vec2(f2(p*.75+t),f2(p*.75+vec2(9.,-t)));return .62*sin(q.x*2.9+q.y*1.7+2.4*f2(p*.6+t*.6))+.34*sin(q.y*4.2-q.x*3.1+2.8*f2(p*.9+3.-t*.4))+.13*sin(q.x*8.3+q.y*5.2+2.*f2(p*1.3));}
void film(vec2 p,out vec3 c){vec2 e=vec2(.01,0.);float h=H(p);vec3 n=normalize(vec3(h-H(p+e.xy),h-H(p+e.yx),.021));vec3 l=normalize(vec3(-.45,.7,.5)),a=vec3(.66,.008,.03);float d=max(dot(n,l),0.),g=dot(n,normalize(l+vec3(0.,0.,1.))),g2=dot(n,normalize(vec3(.7,-.25,1.3)));c=a*(.05+.95*d*d)*(.35+.65*smoothstep(-1.1,.6,h))+vec3(1.,.36,.28)*pow(max(g,0.),22.)*.85+vec3(1.,.8,.72)*pow(max(g,0.),110.)*.7+vec3(1.,.16,.14)*pow(max(g2,0.),16.)*.3;c*=.96+.04*sin((p.x*.8+p.y*.6)*420.);}`,
  soda: `void film(vec2 p,out vec3 c){float v=p.y*.5+.5;vec3 deep=vec3(.05,.008,.002),amb=vec3(.95,.26,.03);float e=pow(abs(p.x)/uAsp,2.2);c=mix(deep,amb,clamp(e*.75+.38*pow(v,3.)+.25*fb(p*1.3+vec2(0.,-uT*.12))-.12,0.,1.));
for(int k=0;k<4;k++){float s=5.+float(k)*4.;vec2 q=p*s+vec2(float(k)*7.3,-uT*(1.1+.5*float(k)));vec2 i=floor(q);vec3 r=h23(i+float(k)*19.);vec2 f=fract(q)-.5-(r.xy-.5)*.55-vec2(.09*sin(uT*3.+r.z*20.),0.);float R=.09+.17*r.z*r.z;float l=length(f);if(r.x>.5&&l<R){vec3 n=vec3(f/R,sqrt(max(1.-l*l/R/R,0.)));float rim=pow(1.-n.z,1.8);c=mix(c,c*.6+amb*.9*max(-n.y,0.)*.8,.8)+vec3(1.,.72,.42)*rim*.75;c+=vec3(1.6)*smoothstep(.9,.97,dot(n,normalize(vec3(-.45,.6,.65))));}}
float ice=0.;for(int k=0;k<3;k++){float a=.5*sin(uT*.2+float(k)*2.)+float(k);vec2 o=vec2((float(k)-1.)*uAsp*.62,.52+.12*sin(uT*.5+float(k)*2.4));vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*(p-o);vec2 b=abs(q)-.27;float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.05;float m=smoothstep(.012,-.012,d);float x=vn(q*6.+float(k)*4.)*.6+vn(q*14.)*.4;vec3 g=mix(amb*.5,vec3(1.,.82,.6),pow(x,1.6))*.85+vec3(1.3)*smoothstep(.05,.0,abs(d+.03))*(.35+.65*step(.45,vn(q*5.+2.)))+vec3(1.2)*pow(max(0.,1.-abs(q.x+q.y*.3-.12)*5.),3.);c=mix(c,g,m*.86);}
for(int k=0;k<2;k++){float s=9.+float(k)*13.;vec2 q=p*s+float(k)*5.;vec2 i=floor(q);vec3 r=h23(i+3.);vec2 f=fract(q)-.5-(r.xy-.5)*.5;f.y*=.86;float R=.1+.3*r.z*r.z,l=length(f);if(r.y>.42&&l<R){vec3 n=vec3(f/R,sqrt(max(1.-l*l/R/R,0.)));c=c*(.55+.9*max(-n.y*.8+n.x*.2,0.))+amb*.35*max(-n.y,0.)+vec3(1.9)*smoothstep(.93,.99,dot(n,normalize(vec3(-.4,.55,.7))));}}}`,
  smoke: `void film(vec2 p,out vec3 c){float t=uT*.11;vec2 q=vec2(fb(p*1.2+t),fb(p*1.2+vec2(5.2,1.3)-t)),r=vec2(fb(p*1.3+3.*q+vec2(1.7,9.2)+t*1.4),fb(p*1.3+3.*q+vec2(8.3,2.8)-t));float f=fb(p*1.3+3.2*r),g=fb(p*1.3+3.2*r+vec2(.03,.05));float l=clamp((f-g)*9.+.5,0.,1.);float d=smoothstep(.32,.72,f)*smoothstep(1.7,.2,length(p/vec2(uAsp,1.))*1.2);vec3 a=mix(uA,uB,clamp(length(q)*1.5-.55+.8*(r.x-.5),0.,1.));c=a*d*(.22+1.5*l*l)+vec3(1.,.95,.9)*pow(l*d,4.)*.8;}`,
  gem: `vec3 env(vec3 d){float a=atan(d.z,d.x);vec3 c=box(d)*.9;c+=vec3(1.)*pow(max(sin(a*5.+d.y*3.),0.),18.)*1.6*step(-.2,d.y);c+=vec3(.35,.5,1.)*pow(max(sin(a*3.+1.)*cos(d.y*4.),0.),9.);return c;}
vec4 pl(int i){if(i==0)return vec4(0.,1.,0.,.34);float a;if(i<9){a=float(i)*.7854;return vec4(cos(a)*.62,.784,sin(a)*.62,.62);}if(i<17){a=float(i)*.7854+.39;return vec4(cos(a)*.9,.436,sin(a)*.9,.84);}a=float(i)*.7854;return vec4(cos(a)*.7,-.714,sin(a)*.7,.63);}
void film(vec2 p,out vec3 c){float t=uT*.35;vec3 ro=vec3(0.,.75,-3.1),rd=normalize(vec3(p*.44,1.)+vec3(0.,-.24,0.));mat2 m=mat2(cos(t),sin(t),-sin(t),cos(t));ro.xz=m*ro.xz;rd.xz=m*rd.xz;float n0=-9.,f0=9.;vec3 N=vec3(0.);for(int i=0;i<25;i++){vec4 q=pl(i);float d=dot(rd,q.xyz),o=q.w-dot(ro,q.xyz);float h=o/d;if(d<0.){if(h>n0){n0=h;N=q.xyz;}}else f0=min(f0,h);}
float vg=length(p);c=mix(vec3(.05,.07,.16),vec3(.004,.005,.012),smoothstep(.1,1.6,vg))+vec3(.3,.4,.8)*.12*exp(-6.*abs(p.y+.72))*exp(-vg);if(n0<f0){vec3 P=ro+rd*n0;vec3 rf=reflect(rd,N);float F=.17+.83*pow(1.-max(dot(-rd,N),0.),5.);c=env(rf)*F;vec3 acc=vec3(0.);vec3 d=refract(rd,N,1./2.2),q=P;vec3 w=vec3(1.);for(int b=0;b<6;b++){float h=9.;vec3 M=vec3(0.);for(int i=0;i<25;i++){vec4 g=pl(i);float dd=dot(d,g.xyz);if(dd>1e-4){float s=(g.w-dot(q,g.xyz))/dd;if(s<h){h=s;M=g.xyz;}}}q+=d*h;for(int k=0;k<3;k++){float ior=2.05+.16*float(k);vec3 o=refract(d,-M,ior);if(dot(o,o)>0.){float fr=1.-pow(1.-max(dot(o,M),0.),4.);acc[k]+=env(o)[k]*w[k]*fr*1.25;w[k]*=1.-fr*.9;}}d=reflect(d,M);}c+=acc+w*.05;}
vec2 g=p-vec2(.32*sin(uT*.7),.2);c+=vec3(1.,.95,.9)*pow(max(sin(uT*1.3),0.),24.)*(.012/(abs(g.x)+.004)*smoothstep(.5,0.,abs(g.y))*.12+.012/(abs(g.y)+.004)*smoothstep(.5,0.,abs(g.x))*.12);}`,
  sunset: `void film(vec2 p,out vec3 c){float t=uT*.05,h=-.42;vec2 S=vec2(.18*uAsp,h+.16);vec2 q=p;bool sea=p.y<h;float dz=0.;if(sea){dz=h-p.y;q.y=2.*h-p.y;q.x+=(vn(vec2(p.x*9./(dz+.06)*.3,uT*1.6+30./(dz+.05)*.25))-.5)*.16*(dz+.25);q.y+=(vn(vec2(p.x*7./(dz+.1),uT*1.1+14./(dz+.05)))-.5)*.12;}
float y=clamp((q.y-h)/1.42,0.,1.);c=mix(vec3(1.25,.42,.12),vec3(.62,.16,.26),smoothstep(0.,.34,y));c=mix(c,vec3(.06,.07,.24),smoothstep(.22,.95,y));float s=length((q-S)*vec2(1.,1.));c+=vec3(1.6,.7,.22)*exp(-s*3.4)+vec3(5.,3.3,1.6)*smoothstep(.115,.1,s);
for(int k=0;k<3;k++){float z=1.+float(k)*.7;vec2 u=vec2(q.x/z*1.5+t*(3.-float(k)),pow(y+.03,.62)*5./z+float(k)*3.);float f=fb(u+.6*fb(u*1.7+t)),g=fb(u+normalize(S-q)*.16+.6*fb(u*1.7+t));float a=smoothstep(.44,.74,f)*smoothstep(.01,.12,y);float l=clamp((f-g)*4.+.42,0.,1.);c=mix(c,mix(vec3(.13,.06,.17),vec3(1.9,.72,.3)*(.45+.9*exp(-s*1.6)),l),a*.88);}
if(sea)c*=mix(vec3(.55,.5,.6),vec3(1.),smoothstep(.3,.0,dz))*(.8+.5*vn(vec2(p.x*13./(dz+.1),uT*2.+20./(dz+.05))));}`,
  gold: `float H(vec2 p){float t=uT*.2;vec2 q=vec2(f2(p*.8+t),f2(p*.8+4.-t));return 1.5*f2(p*.95+1.9*q+t*.5)+.1*sin(length(p-vec2(.25,.15))*11.-uT*2.)*exp(-length(p-vec2(.25,.15))*1.8);}
void film(vec2 p,out vec3 c){vec2 e=vec2(.012,0.);float h=H(p);vec3 n=normalize(vec3(h-H(p+e.xy),h-H(p+e.yx),.0145)),r=reflect(normalize(vec3(p*.35,-1.)),n);vec3 a=mix(uA,uB,clamp(h*.8-.2,0.,1.));float k=.5+.5*sin(r.y*4.+r.x*2.5);c=a*(box(r)*1.1+.42*k*k+.02);c+=vec3(1.,.9,.7)*pow(max(dot(r,normalize(vec3(-.3,.6,.7))),0.),90.)*2.4;}`,
  cove: `void film(vec2 p,out vec3 c){vec2 q=p/vec2(uAsp,1.);float r=length(q*vec2(.8,1.)-vec2(0.,.1));c=mix(uA,uB,smoothstep(.0,1.25,r+.12*sin(uT*.4)));c*=.85+.3*fb(p*.7+uT*.05);}`,
  studio: `void film(vec2 p,out vec3 c){float r=length(p-vec2(0.,.05));c=mix(vec3(1.,.21,.035),vec3(.62,.06,.008),smoothstep(.2,1.7,r));c+=vec3(1.,.42,.1)*.5*exp(-r*2.2);c*=1.+.05*sin(uT*2.);}`,
  stage: `void film(vec2 p,out vec3 c){vec2 q=p/vec2(uAsp,1.);c=mix(vec3(.004,.012,.05),vec3(.02,.05,.2),smoothstep(1.,-1.,q.y));float hz=.55+.7*fb(p*1.5+vec2(uT*.08,uT*.03));for(int i=0;i<9;i++){float f=float(i),x=(f-4.)/4.5*uAsp,a=.55*sin(uT*(.33+.05*mod(f,3.))+f*1.7);vec2 o=p-vec2(x,1.12),d=vec2(sin(a),-cos(a));float l=dot(o,d),w=abs(o.x*d.y-o.y*d.x);float b=smoothstep(.02+l*.13,0.,w)*exp(-l*.62)*step(0.,l);vec3 k=.55+.45*cos(6.283*(vec3(.62,.45,.28)+f*.11+uT*.02));c+=k*k*b*hz*1.5;c+=k*smoothstep(.035,.0,length(o))*3.;}c+=vec3(.12,.3,.95)*.35*exp(-10.*abs(p.y+1.))*(.6+.4*sin(p.x*22.+uT*2.));}`,
  card: `void film(vec2 p,out vec3 c){vec2 u=vUv;float k=floor(uK),s=smoothstep(.8,1.,fract(uK));float a=6.+mod(k,2.),b=6.+mod(k+1.,2.);u.x+=s;if(u.x>1.){u.x-=1.;a=b;}vec2 g=vec2(mod(a,4.),1.-floor(a*.25));c=texture2D(uCards,(g+clamp(u,.004,.996))*vec2(.25,.5)).rgb;c*=c*(.9+.1*smoothstep(1.,.5,length(p)));}`,
  letter: `void film(vec2 p,out vec3 c){vec2 g=vec2(mod(uK,4.),1.-floor(uK*.25));vec2 j=vec2(sin(uT*1.7)*.004,sin(uT*2.3)*.006);c=texture2D(uCards,(g+clamp((vUv-.5)*(1.+.015*sin(uT*2.))+.5+j,.004,.996))*vec2(.25,.5)).rgb;c*=c;c*=1.05-.18*length(p);}`,
};
const S = 512;
export class Ads {
  constructor(w) {
    this.w = w;
    const side = (this.side = w.look.compact ? 256 : S);
    const r = (this.rt = new T.WebGLRenderTarget(side * 4, side * 4, {
      type: T.HalfFloatType,
      depthBuffer: false,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: true,
    }));
    r.texture.anisotropy = 4;
    const c = (this.c = document.createElement('canvas'));
    c.width = side * 4;
    c.height = side * 2;
    this.x = c.getContext('2d');
    this.x.scale(side / S, side / S);
    this.tex = new T.CanvasTexture(c);
    this.tex.colorSpace = T.NoColorSpace;
    this.tex.generateMipmaps = false;
    this.tex.minFilter = T.LinearFilter;
    const mk = (f, asp = 1, o = {}) =>
      w.look.mat(
        HEAD +
          FILMS[f] +
          'void main(){vec2 p=(vUv*2.-1.)*vec2(uAsp,1.);vec3 c=vec3(0.);film(p,c);gl_FragColor=vec4(clamp(c,0.,6.),1.);}',
        {
          uT: { value: 0 },
          uAsp: { value: asp },
          uK: { value: o.k || 0 },
          uA: { value: new T.Vector3(...(o.a || [1, 1, 1])) },
          uB: { value: new T.Vector3(...(o.b || [0, 0, 0])) },
          uCards: { value: this.tex },
        },
      );
    this.f = [
      mk('silk', 0.7),
      mk('soda', 0.8),
      mk('smoke', 0.65, { a: [1, 0.06, 0.42], b: [0.03, 0.5, 1] }),
      mk('gem', 0.9),
      mk('sunset', 1.2),
      mk('gold', 1, { a: [1, 0.52, 0.12], b: [1, 0.36, 0.1] }),
      mk('cove', 1.7, { a: [1, 0.3, 0.18], b: [0.3, 0.02, 0.16] }),
      mk('studio', 1),
      mk('stage', 1.65),
      mk('card', 0.7),
      ...[0, 1, 2, 3, 4, 5].map((k) => mk('letter', 0.7, { k })),
    ];
    this.at = 0;
    this.t = 3;
    this.number('3');
    this.change();
  }
  change() {
    this.letters();
    this.posters();
    this.changed = true;
  }
  cell(k, f) {
    const x = this.x;
    x.save();
    x.translate((k % 4) * S, (k >> 2) * S);
    x.beginPath();
    x.rect(0, 0, S, S);
    x.clip();
    f(x, S);
    x.restore();
    this.tex.needsUpdate = true;
  }
  type(x, s, size, col, y = S / 2, wide = 0.86) {
    x.fillStyle = col;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.font = font(size, 900);
    const m = x.measureText(s),
      w = m.width,
      k = Math.min(1, (S * wide) / w),
      a = m.actualBoundingBoxAscent,
      d = m.actualBoundingBoxDescent;
    x.save();
    x.translate(S / 2, y);
    x.scale(k, 1);
    x.fillText(s, 0, (a - d) / 2);
    x.restore();
  }
  // five screens for the game's word: the long one if it fits, and the studio's spark on any that are left
  letters() {
    const app = apps.app,
      { before, after } = spelling(app);
    const word = after.length > 5 ? before : after;
    [0, 1, 2, 3, 4].forEach((i) =>
      this.cell(i, (x) => {
        if (!word && app) {
          x.translate(S / 2, S / 2);
          x.rotate((i - 2) * 0.14);
          x.scale(1.2, 1.2);
          x.translate(-S / 2, -S / 2);
          glass(x, S, app);
          return;
        }
        const c = word[i] ?? '*',
          hot = i >= before.length;
        x.fillStyle = hot ? '#ffd22e' : '#f7f1e2';
        x.fillRect(0, 0, S, S);
        this.type(x, c, 470, '#122a63');
      }),
    );
  }
  number(s, back = '#e4141c', ink = '#ffffff') {
    this.cell(5, (x) => {
      const g = x.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, S * 0.8);
      g.addColorStop(0, back);
      g.addColorStop(1, '#2a0208');
      x.fillStyle = g;
      x.fillRect(0, 0, S, S);
      this.type(x, String(s), String(s).length > 2 ? 300 : 460, ink, S / 2, 0.9);
    });
  }
  // two still posters for one tall screen, .7 as wide as it is high: the studio's mark, and the short word's tiles with room for more
  posters() {
    const app = apps.app,
      { before } = spelling(app);
    const W = S * 0.7,
      tall = (f) => (x) => {
        x.save();
        x.scale(1 / 0.7, 1);
        f(x);
        x.restore();
      };
    this.cell(
      6,
      tall((x) => {
        x.fillStyle = '#ff5a1f';
        x.fillRect(0, 0, W, S);
        x.save();
        x.translate(W / 2, 212);
        for (let i = 0; i < 28; i++) {
          x.rotate(Math.PI / 14);
          x.fillStyle = '#ff8140';
          x.beginPath();
          x.moveTo(0, 0);
          x.lineTo(-26, -460);
          x.lineTo(26, -460);
          x.fill();
        }
        x.restore();
        x.fillStyle = 'rgba(80,16,0,.35)';
        x.beginPath();
        x.ellipse(W / 2 + 10, 226, 137, 137, 0, 0, 7);
        x.fill();
        drawMark(x, W / 2, 212, 270);
        x.fillStyle = '#111215';
        x.textAlign = 'center';
        x.font = font(38, 800);
        (document.querySelector('#h-studio')?.textContent || '')
          .split(' ')
          .forEach((t, i) => x.fillText(t, W / 2, 424 + i * 44, W * 0.88));
      }),
    );
    this.cell(
      7,
      tall((x) => {
        if (!before && app) {
          const [a, b] = colours(app);
          const bg = x.createLinearGradient(0, 0, W, S);
          bg.addColorStop(0, a);
          bg.addColorStop(1, b);
          x.fillStyle = bg;
          x.fillRect(0, 0, W, S);
          x.translate(0, (S - W) / 2);
          glass(x, W, app);
          return;
        }
        const g = x.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#0d7f86');
        g.addColorStop(1, '#083a5c');
        x.fillStyle = g;
        x.fillRect(0, 0, W, S);
        const z = 116,
          tile = (cx, cy, a, c) => {
            x.save();
            x.translate(cx, cy);
            x.rotate(a);
            if (c) {
              x.fillStyle = 'rgba(0,20,34,.4)';
              x.beginPath();
              x.roundRect(-z / 2 + 9, -z / 2 + 13, z, z, 18);
              x.fill();
              x.fillStyle = '#cbbf9f';
              x.beginPath();
              x.roundRect(-z / 2, -z / 2 + 7, z, z, 18);
              x.fill();
              x.fillStyle = '#f8f1df';
              x.beginPath();
              x.roundRect(-z / 2, -z / 2, z, z - 3, 18);
              x.fill();
              x.fillStyle = '#122a63';
              x.textAlign = 'center';
              x.font = font(86, 900);
              x.fillText(c, 0, 31);
            } else {
              x.strokeStyle = '#ffd22e';
              x.lineWidth = 6;
              x.setLineDash([15, 12]);
              x.beginPath();
              x.roundRect(-z / 2, -z / 2, z, z, 18);
              x.stroke();
            }
            x.restore();
          };
        [
          [92, 88, -0.12],
          [206, 154, 0.1],
          [108, 236, -0.06],
          [226, 318, 0.13],
          [128, 414, -0.1],
        ].forEach((at, i) => tile(...at, before.length < 5 ? before[i] : ''));
      }),
    );
  }
  // a few films move on in every picture; when the page is still they all do
  update(dt, all) {
    this.t += dt;
    const side = this.side;
    all ||= this.changed;
    this.changed = false;
    const { look } = this.w,
      n = all ? 16 : 4;
    let last;
    for (let i = 0; i < n; i++) {
      const k = (this.at = (this.at + 1) % 16),
        m = this.f[k];
      if (!all && k > 9 && !this.busy && this.drawn > 40) continue;
      m.uniforms.uT.value = this.t;
      if (k === 9) m.uniforms.uK.value = this.t / 7;
      last = m;
      this.rt.viewport.set((k % 4) * side, (k >> 2) * side, side, side);
      this.rt.scissor.copy(this.rt.viewport);
      this.rt.scissorTest = true;
      this.rt.texture.generateMipmaps = i === n - 1;
      look.blit(m, this.rt);
      this.drawn = (this.drawn || 0) + 1;
    }
    if (last && !this.rt.texture.generateMipmaps) {
      this.rt.texture.generateMipmaps = true;
      look.blit(last, this.rt);
    }
    look.r.setRenderTarget(null);
  }
}
