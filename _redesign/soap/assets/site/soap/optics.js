// The colours of a soap film, worked out from its thickness, and the room that it mirrors.
import * as T from '../kit/three.min.js';
import { DAY } from './morning.js';
import { flat, pass } from './flow.js';

// light bounces off both faces of the film and the two waves add or cancel. For every path difference, add that up over the visible spectrum the way an eye would
export function colours(n = 1024, far = 4200) {
  const g = (l, m, a, b) => Math.exp(-0.5 * ((l - m) / (l < m ? a : b)) ** 2),
    W = [];
  for (let l = 380; l <= 730; l += 5)
    W.push([
      l,
      1.056 * g(l, 599.8, 37.9, 31) + 0.362 * g(l, 442, 16, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2),
      0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1),
      1.217 * g(l, 437, 11.8, 36) + 0.681 * g(l, 459, 26, 13.8),
    ]);
  const sum = [0, 0, 0];
  for (const w of W) for (let k = 0; k < 3; k++) sum[k] += w[k + 1];
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const path = (i / (n - 1)) * far,
      c = [0, 0, 0];
    for (const w of W) {
      const s = Math.sin((Math.PI * path) / w[0]) ** 2;
      for (let k = 0; k < 3; k++) c[k] += s * w[k + 1];
    }
    const [X, Y, Z] = [(c[0] / sum[0]) * 0.9505, c[1] / sum[1], (c[2] / sum[2]) * 1.089];
    let r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z,
      q = -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
      b = 0.0557 * X - 0.204 * Y + 1.057 * Z;
    const lo = Math.min(0, r, q, b) * 0.82,
      d = Y - lo;
    const fix = (v) => Math.max(0, d > 0 ? Y + (v - Y) * Math.min(1, Y / d) : v);
    r = fix(r);
    q = fix(q);
    b = fix(b);
    out.set([r, q, b, Y], i * 4);
  }
  const t = new T.DataTexture(out, n, 1, T.RGBAFormat, T.FloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;

// the wash house as a film sees it: a picture of the whole room taken from where the films hang. uEnvS: how fine it is, and whether to allow for a film hanging off its middle
export const ROOM = `uniform float uTime,uCast;uniform sampler2D uEnv;uniform vec3 uEnvP;uniform vec2 uEnvS;float gIn=0.,gV=0.;
vec3 room(vec3 P,vec3 d,float s){vec3 q=normalize(d);q.x=mix(q.x,abs(q.x),gIn);if(uEnvS.y>.5){vec3 lo=vec3(-4400.,0.,-2600.),hi=vec3(10600.,4700.,3300.);P=clamp(P,lo+1.,hi-1.);vec3 e=q+vec3(1e-5)*step(abs(q),vec3(1e-5)),m=max((lo-P)/e,(hi-P)/e);q=normalize(P+e*min(m.x,min(m.y,m.z))-uEnvP);}vec2 a=vec2(atan(q.z,q.x)*.1591549+.5,asin(clamp(q.y,-1.,1.))*.3183099+.5);vec3 g=normalize(d);return textureLod(uEnv,a,log2(1.+s*uEnvS.x)).rgb+vec3(.80,.90,1.02)*(.07+.26*smoothstep(-.15,.75,g.z)*smoothstep(-.75,.15,g.y)+gV);}`;
// takes that picture
export class Views {
  constructor(r, u, w) {
    this.r = r;
    this.w = w;
    this.C = { value: new T.Vector3() };
    this.m = flat(
      `uniform vec3 C;${NOISE}${DAY}void main(){float a=(v.x-.5)*6.2831853,b=(v.y-.5)*3.1415927;gl_FragColor=vec4(min(room(C,vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a)),${(3.2 / w).toFixed(5)}),vec3(14.)),1.);}`,
      { uTime: u.uTime, uOpen: u.uOpen, uGarden: u.uGarden, C: this.C },
    );
  }
  at(p, near = 1) {
    const t = new T.WebGLRenderTarget(this.w, this.w / 2, {
      type: T.HalfFloatType,
      format: T.RGBAFormat,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      wrapS: T.RepeatWrapping,
    });
    return {
      t,
      done: 0,
      open: -1,
      uEnv: { value: t.texture },
      uEnvP: { value: new T.Vector3(...p) },
      uEnvS: { value: new T.Vector2(this.w / 6.2832, near) },
    };
  }
  take(e, open) {
    if (e.done && Math.abs(e.open - open) < 0.03) return false;
    e.done = 1;
    e.open = open;
    this.C.value.copy(e.uEnvP.value);
    pass(this.r, this.m, e.t);
    this.r.setRenderTarget(null);
    return true;
  }
}

// a film as the camera sees it: what it reflects, tinted by how thick it is there, and how much of the wall it hides
export const FILM = `uniform sampler2D uLut;uniform float uGain,uHue;
vec4 film(vec3 P,vec3 N,vec3 V,float nm,float soft){float c=clamp(abs(dot(N,V)),0.,1.);if(dot(N,V)<0.)N=-N;float ct=sqrt(1.-(1.-c*c)/1.77);vec4 I=texture2D(uLut,vec2(2.66*nm*ct/4200.,.5));vec3 raw=I.rgb/max(I.a,.05),hue=mix(vec3(1.),raw,uHue);if(uCast>.5){hue=mix(vec3(1.),pow(raw,vec3(1.1)),smoothstep(.02,.35,I.a));return vec4(min(pow(hue,vec3(1.3)),vec3(1.9))*.86,1.);}float R=.021+.979*pow(1.-c,5.);float Y=4.*R*I.a*uGain;Y=Y/(1.+Y*.12);vec3 e=room(P,reflect(-V,N),soft);float l=dot(e,vec3(.3,.6,.1));float g=smoothstep(.35,2.3,l);vec3 o=mix(hue,vec3(1.),g*.34)*e/(1.+l*.30)*1.12;float a=(1.-exp(-Y*3.4))*(.74+.25*g);return vec4(min(o,vec3(2.4))*a,a*mix(.90,.80,g));}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}`;
// liquid that gathers where a film meets a wire or another film: a thin glassy thread
export const THREAD = `vec4 thread(float x,vec3 e){float a=clamp(1.-x*x,0.,1.);if(uCast>.5)return vec4(0.,0.,0.,a*.6);float h=exp(-pow((x+.32)*5.4,2.));return vec4(vec3(.022,.036,.062)*a*.6*(.65+.35*abs(x))+vec3(.72,.84,1.)*h*.55*a,a*(.5+.3*h));}`;

// solid things in the same light
export function solid(u, extra = '', head = '') {
  return new T.ShaderMaterial({
    uniforms: u,
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader:
      'attribute vec3 aM;varying vec3 vC,vN,vW,vM;varying vec2 vUv;void main(){vC=color;vM=aM;vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vC,vN,vW,vM;varying vec2 vUv;${NOISE}${ROOM}${FILM}${head}
void main(){if(uCast>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 c=vC;float ro=vM.x,me=vM.y;${extra}
float w=clamp(dot(N,normalize(vec3(-.25,.55,.8)))*.6+.4,0.,1.),up=N.y*.5+.5;vec3 E=mix(vec3(.10,.09,.12),vec3(.22,.26,.34),up)*.75+vec3(1.30,1.22,1.10)*w*w*1.2;float nv=clamp(dot(N,V),0.,1.),F=mix(.04,1.,pow(1.-nv,5.))*(1.-ro*.8);vec3 S=room(vW,reflect(-V,N),.05+ro*.7);E=E*.62+room(vW,N,1.4)*.55;vec3 o=c*E*(1.-me)+S*mix(vec3(F),c*(.55+.45*F),me)+c*vM.z;o=o/(1.+o*.22)*1.1;gl_FragColor=vec4(o,1.);}`,
  });
}
