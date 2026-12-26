/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The torch: a stick, a head of rag and pitch, and a flame that leans, spits and burns low.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { light } from './light.js';

const TALL = 0.6; // how high the flame can stand, metres
const FIRE = [1, 0.55, 0.25]; // the colour of its light
const STRONG = 1.62; // and how much there is of it
const GRIP = [0.66, 0.84]; // where the cloth is wound that the hand holds, from the head (0) to the end of the stick (1)
export class Torch {
  constructor() {
    this.at = new T.Vector3(1, 1, 0.5);
    this.lean = new T.Vector2();
    this.burn = 1; // 1 is a good flame, 0 is an ember
    this.air = 1; // how much of its light gets out: nothing does between two rooms
    this.group = new T.Group();
    const own = (this.own = {
      uAt: { value: this.at },
      uLean: { value: this.lean },
      uBurn: { value: 1 },
      uTime: light.uTime,
      uHand: { value: (this.hand = new T.Vector3(1, 0, 2)) },
      uRim: { value: 1 },
    });
    const fire = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.ShaderMaterial({
        uniforms: own,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        vertexShader: `varying vec2 vU;uniform vec3 uAt;void main(){vU=uv;vec4 c=viewMatrix*vec4(uAt,1.);c.xy+=vec2(position.x*${(TALL * 1.1).toFixed(3)},(position.y+.36)*${(TALL * 1.35).toFixed(3)});gl_Position=projectionMatrix*c;}`,
        fragmentShader: `${GLSL.NOISE}varying vec2 vU;uniform float uTime,uBurn;uniform vec2 uLean;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
void main(){vec2 p=vec2((vU.x-.5)*1.1,vU.y*1.35-.16);float y=max(p.y,0.);float t=uTime;p.x-=uLean.x*y*y*.9+.10*y*sin(t*2.1+y*3.)*.5;
float lift=1.2+uBurn;vec2 q=vec2(p.x*5.,p.y*3.2-t*lift*1.5);float n=fb(q),n2=fb(q*2.2+vec2(9.,-t*1.3));p.x+=(n-.5)*.34*smoothstep(.02,.55,y)+(n2-.5)*.10*smoothstep(.0,.3,y);
float h=mix(.34,1.,uBurn)*(.86+.2*vn(vec2(t*1.9,2.)));float k=y/h;
float w=.125*mix(.7,1.,uBurn)*(smoothstep(-.12,.16,k+.02)*1.05)*pow(max(1.-k,0.),.62)*(1.+.25*sin(k*3.1))*sqrt(clamp((p.y+.075)/.115,0.,1.));
float d=abs(p.x)/max(w,.001);float b=smoothstep(1.15,.35,d)*step(-.074,p.y)*smoothstep(1.02,.8,k);
// tongues that have come loose
float loose=smoothstep(.60,.74,fb(vec2(p.x*7.,p.y*4.-t*3.1)))*smoothstep(1.35,.7,k)*smoothstep(.55,.95,k)*smoothstep(1.9,.6,abs(p.x)/.12)*uBurn;b=max(b,loose*.6);
float core=smoothstep(.95,.0,d)*smoothstep(1.,.15,k)*b;float blue=smoothstep(.10,-.03,p.y)*b*smoothstep(1.,.5,d);
float hot=clamp(core*1.25+b*.2-.18*n2,0.,1.);vec3 c=mix(vec3(1.,.11,.006),vec3(1.,.40,.055),smoothstep(.05,.42,hot));c=mix(c,vec3(1.,.70,.27),smoothstep(.4,.95,hot));
c*=b*mix(2.4,13.,hot*hot);c*=1.-.55*blue;c+=vec3(.05,.12,.5)*blue*.35;float g=exp(-dot(vec2(p.x*2.4,p.y-.28),vec2(p.x*2.4,p.y-.28))*7.)*.06*uBurn;vec2 rim=min(vU,1.-vU);c+=vec3(1.,.38,.1)*g*smoothstep(0.,.18,min(rim.x,rim.y));
gl_FragColor=vec4(c,clamp(b*.75,0.,.9));}`,
      }),
    );
    fire.frustumCulled = false;
    fire.renderOrder = 9;
    // the stick and its head are turned on a lathe, lit only by what burns above them
    const pole = Array.from({ length: 60 }, (_, i) => {
      const t = 1 - i / 59;
      const cloth = Math.min(1, Math.max(0, Math.min(t - GRIP[0], GRIP[1] - t) / 0.012));
      return [0.0185 - 0.004 * t + 0.0075 * cloth, -0.13 - 1.17 * t];
    });
    const shape = [
      ...pole,
      [0.021, -0.125],
      [0.036, -0.1],
      [0.042, -0.055],
      [0.041, -0.01],
      [0.033, 0.022],
      [0.0, 0.03],
    ].map(([a, b]) => new T.Vector2(a, b));
    const stick = new T.Mesh(
      new T.LatheGeometry(shape, 20),
      new T.ShaderMaterial({
        uniforms: own,
        vertexShader:
          'varying vec3 vP,vN;uniform vec3 uAt,uHand;uniform vec2 uLean;void main(){vP=position;vec3 a=normalize(uAt-uHand),b=normalize(cross(a,vec3(0.,0.,1.))),c=cross(b,a);mat3 m=mat3(b,a,c);vec3 p=m*vec3(position.x,position.y<-.13?-.13+(position.y+.13)*(length(uAt-uHand)-.13)/1.17:position.y,position.z);vN=normalize(mat3(viewMatrix)*m*normal);gl_Position=projectionMatrix*viewMatrix*vec4(uAt+p,1.);}',
        fragmentShader: `${GLSL.NOISE}varying vec3 vP,vN;uniform float uBurn,uTime,uRim;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
void main(){float a=atan(vP.z,vP.x),rag=smoothstep(-.13,-.12,vP.y);float wrap=abs(fract(vP.y*42.+a*.32)-.5)*2.;float g=vn(vec2(a*6.,vP.y*18.))*.6+vn(vec2(a*19.,vP.y*7.))*.4;vec3 c=mix(vec3(.14,.075,.035)*(.5+g),vec3(.16,.10,.055)*(.35+.65*wrap)*(.6+.6*g),rag);c*=mix(1.,.28,smoothstep(-.06,.0,vP.y));
float t=(-.13-vP.y)/1.17,cl=step(${GRIP[0].toFixed(3)},t)*step(t,${GRIP[1].toFixed(3)});float tw=(t-${GRIP[0].toFixed(3)})*44.+a*.16+.12*sin(a*2.+t*70.),fr=fract(tw);c=mix(c,vec3(.52,.40,.25)*(.35+.65*smoothstep(0.,.22,fr))*(.7+.5*vn(vec2(a*22.,t*420.)))*mix(1.,.55,vn(vec2(a*2.,t*30.))),cl);
float e=uBurn*(.10+1.3*exp(vP.y*7.)+.16*exp(vP.y*1.3));vec3 o=c*vec3(1.,.5,.2)*e*(.35+.65*abs(vN.z))*1.7;float rim=pow(1.-abs(vN.z),2.5)*smoothstep(-.4,.7,vN.y+.55*vN.x*sign(uRim)+.3);o+=vec3(1.,.5,.2)*(c+.03)*rim*e*5.*(1.-rag);float em=smoothstep(.62,.8,vn(vec2(a*5.,vP.y*60.+uTime*.4)))*smoothstep(-.075,.01,vP.y);o+=vec3(1.,.16,.02)*em*3.5*(.4+.6*uBurn);gl_FragColor=vec4(o,1.);}`,
      }),
    );
    stick.frustumCulled = false;
    this.group.add(stick, fire);
  }
  // t: seconds. A real flame never holds still, but it never blinks either: slow swells with a small shiver on top
  step(dt, t, to) {
    const k = 1 - Math.exp(-dt * 7);
    const dx = (to.x - this.at.x) * k;
    this.at.lerp(to, k);
    this.lean.x += ((dx / Math.max(dt, 0.004)) * 0.55 - this.lean.x) * (1 - Math.exp(-dt * 5));
    this.lean.x = Math.max(-0.9, Math.min(0.9, this.lean.x));
    const live =
      0.93 +
      0.05 * Math.sin(t * 5.1 + Math.sin(t * 2.3) * 2) +
      0.03 * Math.sin(t * 11.7 + 1.3) +
      0.03 * Math.sin(t * 1.3);
    this.own.uBurn.value = this.burn;
    this.own.uRim.value = this.at.x - this.hand.x;
    const b = (0.16 + 0.84 * this.burn) * live;
    light.uFire.value.set(...FIRE).multiplyScalar(STRONG * b * this.air);
    light.uTorch.value.set(
      this.at.x + this.lean.x * 0.05 + 0.012 * Math.sin(t * 3.7),
      this.at.y + 0.1 + 0.012 * Math.sin(t * 6.1),
      this.at.z,
    );
  }
}

/* specks that hang in the air and only show near the flame */
export function dust(n) {
  const g = new T.BufferGeometry();
  const p = new Float32Array(n * 3);
  const k = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) p[i * 3 + a] = Math.random();
    k[i] = Math.random();
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('aK', new T.BufferAttribute(k, 1));
  const m = new T.ShaderMaterial({
    uniforms: { ...light, uPx: { value: 900 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute float aK;varying vec3 vC;uniform vec3 uTorch,uFire;uniform float uTime,uPx;
void main(){vec3 R=vec3(3.2,2.2,2.2),d=vec3(sin(uTime*.13+aK*40.)*.06,uTime*.018*(aK-.3),cos(uTime*.11+aK*70.)*.06);vec3 w=(fract(position+d-uTorch/R)-.5)*R+uTorch;vec4 v=viewMatrix*vec4(w,1.);float r2=dot(w-uTorch,w-uTorch);float z=max(-v.z,.2);float px=uPx*.0022*(.5+aK)/z;float s=max(px,1.4);vC=uFire*(.04+.2*aK*aK)/(r2+.05)*min(px*px/(s*s),1.)*smoothstep(1.1,.5,sqrt(r2))*(.6+.4*sin(uTime*(1.+aK*2.)+aK*50.));gl_PointSize=s;gl_Position=projectionMatrix*v;}`,
    fragmentShader:
      'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*smoothstep(.5,.15,d),1.);}',
  });
  const q = new T.Points(g, m);
  q.frustumCulled = false;
  q.renderOrder = 8;
  return q;
}
