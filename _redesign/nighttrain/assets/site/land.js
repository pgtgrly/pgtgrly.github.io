/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The world outside: a lake at night, a town on the far shore, snow above it, and whatever passes close by.
// Everything is drawn as light through a real lens: each thing smears itself by its distance from the focus and by the speed of the train.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { rng } from './kit/shape.js';
import { atlas, TILES } from './cutouts.js';
import { folk } from './folk.js';

export const LAKE = -9.5; // metres below the eye
const RANGE = 16000; // the mountains repeat after this many metres
const PEAK = 0.3; // the steepest look up at them that is kept
const CROSSING = 1400; // metres from one level crossing to the next
const NEXT = 2.6; // metres from the glass to the train on the next track
const PANE = 1.95; // metres from one of its windows to the next
export const CAR = 23.4; // and from one carriage to the next

/* What every shader out there knows about the eye. */
export const LENS = `uniform vec3 uEye;uniform vec2 uTan,uShift;uniform vec4 uBlur;uniform float uS,uT,uDark;
vec2 screen(vec3 p){return((p.xy-uEye.xy)/(uEye.z-p.z)-uShift)/uTan;}
float circle(float far){return uBlur.x*abs(uBlur.y-1./far)+uBlur.w;}
float past(float x,float loop){return mod(x-uS+loop*.5,loop)-loop*.5;}`;
const SOFT = `float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float sf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*sn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;

/* The mountains: a height map, then one long picture of it by moonlight. */
function range(look, fine) {
  const target = (w, h, type) =>
    new T.WebGLRenderTarget(w, h, {
      type,
      depthBuffer: false,
      wrapS: T.RepeatWrapping,
      wrapT: type === T.HalfFloatType && w === h ? T.RepeatWrapping : T.ClampToEdgeWrapping,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    });
  const high = target(1024, 1024, T.HalfFloatType);
  look.blit(
    look.mat(
      `${GLSL.TILE}void main(){vec2 p=vUv;p+=.012*vec2(tf(p+.2,5.),tf(p+.7,5.));float s=0.,a=.52,N=5.,k=1.;for(int i=0;i<8;i++){float n=1.-abs(2.*tn((p+float(i)*.137)*N,N)-1.);n*=n;s+=a*n*k;k=clamp(n*1.5,0.,1.);a*=.5;N*=2.;}gl_FragColor=vec4(s,tf(p,40.),0.,1.);}`,
      {},
    ),
    high,
  );
  const picture = target(fine ? 2048 : 1024, fine ? 384 : 192, T.HalfFloatType);
  look.blit(
    look.mat(
      `uniform sampler2D tH;float H(vec2 q){float up=smoothstep(3300.,8200.,q.y);vec2 u=q/${RANGE}.;return texture2D(tH,u).x*(90.+1750.*up)+texture2D(tH,u*vec2(5.,5.)+.3).x*(40.+80.*up);}
void main(){float el=vUv.y*${PEAK};float x=vUv.x*${RANGE}.,z=3300.,step=46.,hit=0.;for(int i=0;i<150;i++){z+=step;if(H(vec2(x,z))>el*z+14.){hit=1.;break;}}
if(hit<.5){gl_FragColor=vec4(0.);return;}for(int i=0;i<6;i++){step*=.5;z+=H(vec2(x,z))>el*z+14.?-step:step;}
float e=9.,h=H(vec2(x,z));vec3 n=normalize(vec3(H(vec2(x-e,z))-H(vec2(x+e,z)),2.*e,H(vec2(x,z-e))-H(vec2(x,z+e))));vec3 g=n;g.xz+=.55*(texture2D(tH,vec2(x,z)/900.).xy-.5);g=normalize(g);
vec3 M=normalize(vec3(-.72,.52,-.42));float s=max(dot(g,M),0.),shade=1.;for(int i=1;i<9;i++){float k=float(i)*70.;if(H(vec2(x,z)+M.xz*k)>h+M.y*k)shade*=.45;}
float snow=smoothstep(.42,.72,g.y+.2*texture2D(tH,vec2(x,z)/700.).y-.1)*smoothstep(260.,620.,h+200.*texture2D(tH,vec2(x,z)/2600.).y);
gl_FragColor=vec4(mix(.05,.9,snow)*(s*shade+.16),snow,smoothstep(3300.,11000.,z),1.);}`,
      { tH: { value: high.texture } },
    ),
    picture,
  );
  high.dispose();
  return picture.texture;
}

const flat = (count, attributes) => {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, [list, size]] of Object.entries(attributes))
    g.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(list), size));
  g.instanceCount = count;
  return g;
};
const made = (geometry, vertexShader, fragmentShader, uniforms, add) => {
  const m = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      vertexShader: LENS + vertexShader,
      fragmentShader: LENS + fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.OneFactor,
      blendDst: add ? T.OneFactor : T.OneMinusSrcAlphaFactor,
    }),
  );
  m.frustumCulled = false;
  return m;
};

const SODIUM = [1, 0.47, 0.11];
const LAMP = [1, 0.66, 0.32];
const WHITE = [0.86, 0.92, 1];
const GREEN = [0.16, 1, 0.52];
const RED = [1, 0.07, 0.03];

/* The lamps of the town: thick in the middle, thin at its ends, climbing the hill in streets. */
function town(r, count, loop) {
  const list = [];
  const hearts = [-1240, -760, -330, 40, 330, 870, 1300];
  for (let i = 0; i < count; i++) {
    const heart = hearts[Math.floor(r() * hearts.length)];
    const wide = 60 + 190 * r();
    const x = heart + (r() + r() + r() - 1.5) * wide;
    const street = r();
    const up = street < 0.55 ? 1 + 3 * r() : 6 + 52 * r() * r();
    const tone = r();
    const c = tone < 0.46 ? SODIUM : tone < 0.76 ? LAMP : tone < 0.94 ? WHITE : tone < 0.975 ? GREEN : RED;
    const power = (0.25 + 1.6 * r() ** 4) * (street < 0.55 ? 1.25 : 0.6);
    list.push({ at: [x, LAKE + up, -690 - up * 5], c, power: power * 0.00032, loop });
  }
  return list;
}
const lamps = (list) => {
  const [at, tone, more] = [[], [], []];
  for (const l of list) {
    at.push(...l.at);
    tone.push(...l.c.map((v) => v * l.power));
    more.push(l.loop, l.column ?? 0, l.size ?? 0.12, l.speed ?? 0);
  }
  return flat(list.length, { at: [at, 3], tone: [tone, 3], more: [more, 4] });
};

export class Land {
  constructor(look, { small = false, tall = 1 } = {}) {
    this.look = look;
    const V = (n) => ({ value: new T[`Vector${n}`]() });
    this.uniforms = {
      uEye: V(3),
      uTan: V(2),
      uShift: V(2),
      uBlur: V(4), // how wide the lens is open, one over the focus distance, half the way moved in one exposure, one pixel
      uS: { value: 0 },
      uT: { value: 0 },
      uTall: { value: tall }, // how much higher than they are the mountains stand
      uDark: { value: 1 }, // 0 in a tunnel
      uTaps: { value: 14 },
      uSpark: { value: 1 },
      tRange: { value: range(look, !small) },
      tCut: { value: atlas() },
    };
    this.camera = new T.OrthographicCamera();
    this.scene = new T.Scene();
    this.scene.add(this.sky(), this.far(small), this.near(), this.wires(), this.close(), this.other());
    this.scene.children.forEach((m, i) => (m.renderOrder = i));
  }

  sky() {
    return made(
      new T.PlaneGeometry(2, 2),
      `varying vec2 vD;void main(){vD=uShift+position.xy*uTan;gl_Position=vec4(position.xy,0.,1.);}`,
      `${GLSL.NOISE}${SOFT}varying vec2 vD;uniform sampler2D tRange;uniform float uTall;
// d: how far across and up for each metre forward
vec3 above(vec2 d){float y=max(d.y,0.),up=y/sqrt(1.+d.x*d.x+y*y);vec3 c=mix(vec3(.0125,.020,.035),vec3(.0045,.0085,.019),smoothstep(0.,.42,up));
vec2 q=vec2(d.x,1.)/(y+.16)*.62+vec2(uT*.004+uS*.00002,0.);float n=sf(q+sf(q*.6)*.8),a=smoothstep(.34,.72,n),l=clamp((n-sf(q+vec2(-.16,-.05)+sf(q*.6)*.8))*2.6+.45,0.,1.);
c=mix(c,mix(vec3(.006,.009,.016),vec3(.020,.027,.040),l*l),a*.85*smoothstep(.02,.16,up));
float glow=exp(-y*11.)*(.45+.55*sn(vec2((d.x*700.+uS)*.0042,3.)));c+=vec3(.16,.078,.026)*glow;
vec2 u=vec2((d.x*6000.+uS)/${RANGE}.,y/(${PEAK}*uTall));vec4 m=u.y<1.?texture2D(tRange,u):vec4(0.);
c=mix(c,mix(m.r*vec3(.017,.025,.041)+vec3(.0018,.0030,.0056),c,.12+.30*m.b*m.b)+vec3(.030,.016,.006)*glow,m.a);
float x=d.x*1100.+uS,h=.030+.040*sf(vec2(x*.0022,7.))+.0035*sn(vec2(x*.09,1.))+.0025*sn(vec2(x*.31,2.));float k=smoothstep(h+.0012+uBlur.x*uBlur.y,h-uBlur.x*uBlur.y,y);
c=mix(c,vec3(.0075,.0115,.017)+vec3(.030,.014,.004)*exp(-y*60.)*(.3+.7*sn(vec2(x*.012,4.))),k);return c;}
void main(){vec2 d=vD;vec3 c=vec3(0.),land=c;float shore=${(-LAKE / 690).toFixed(5)},soft=uBlur.x*uBlur.y+.0008,k=smoothstep(-soft,soft,d.y+shore);if(k>0.)land=above(vec2(d.x,max(d.y+shore,0.)));
if(k<1.){float far=${(-LAKE).toFixed(2)}/max(-d.y,.006);vec2 p=vec2(d.x*far+uS,far);float calm=1./(1.+far*.012);
vec3 sum=vec3(0.);for(int i=0;i<3;i++){vec2 w=vec2(sn(p*vec2(.35,1.1)+vec2(uT*.5,uT*.35+float(i)*7.)),sn(p*vec2(.21,.72)-vec2(uT*.3,uT*.5+float(i)*3.)))-.5;sum+=above(vec2(d.x+w.x*.10*calm,abs(-d.y-shore)+.02+(w.y*.16+float(i)*.035)*calm+.03));}
float f=mix(.13,.80,pow(1.-min(1.,-d.y*2.1),2.4));c=sum/3.*f*vec3(.70,.84,.96)+vec3(.0022,.0050,.0072);}c=mix(c,land,k);
gl_FragColor=vec4(c*uDark,1.);}`,
      this.uniforms,
    );
  }

  lights(list) {
    return made(
      lamps(list),
      `attribute vec3 at,tone;attribute vec4 more;varying vec2 vP,vR;varying vec3 vC;varying float vK,vY;uniform float uSpark;
void main(){vec3 p=at;p.x=past(at.x+more.w*uT,more.x)+uEye.x;float far=uEye.z-p.z,R=sqrt(pow(more.z/far,2.)+pow(circle(far),2.)),m=uBlur.z/far;vK=more.y;
vec2 half_=vec2(R+m,R);vec2 mid=(p.xy-uEye.xy)/far;float area=3.14159*R*R+4.*R*m;
if(vK>.5){float top=${LAKE.toFixed(2)}/far,deep=.115;mid.y=top-deep*.5;half_=vec2(R*.95+m,deep*.5+R*.4);area=2.*half_.x*deep*.55;}
vP=position.xy*half_;vR=vec2(R,m);vY=at.x;vC=tone*uSpark/area*(.90+.10*sin(uT*2.3+at.x));if(vK<-.5)vC*=.10+.90*smoothstep(-.35,.5,sin(uT*2.2));gl_Position=vec4((mid+vP-uShift)/uTan,0.,1.);if(vK>.5)vP.y=position.y*.5+.5;}`,
      `${GLSL.NOISE}${SOFT}varying vec2 vP,vR;varying vec3 vC;varying float vK,vY;
void main(){float R=vR.x,m=vR.y,a;if(vK>.5){float x=abs(vP.x)/(R*.95+m),t=1.-vP.y;float f=1./(t*.115+.013);float w=sn(vec2(vY+vP.x*30.,f*2.2-uT*1.4))*.65+sn(vec2(vY*3.,f*6.-uT*2.6))*.35;
a=smoothstep(1.,.35,x+.5*(w-.5))*exp(-t*2.6)*smoothstep(0.,.035,t)*smoothstep(1.,.75,t)*smoothstep(.22,.62,w+.42*(1.-t));}
else{float d=length(vec2(max(abs(vP.x)-m,0.),vP.y))/R;a=smoothstep(1.,1.-min(.3,uBlur.w*1.6/R),d)*(.82+.42*pow(min(d,1.),5.));}
gl_FragColor=vec4(vC*a*uDark,0.);}`,
      { ...this.uniforms },
      true,
    );
  }
  far(small) {
    const r = rng(12);
    const list = town(r, small ? 260 : 400, 3000);
    const water = list
      .filter((l) => l.power > 0.000175)
      .map((l) => ({ ...l, column: 1, power: l.power * 0.42 }));
    // two boats out on the water
    list.push({ at: [120, LAKE + 3, -300], c: GREEN, power: 0.0003, loop: 1400, speed: 3 });
    list.push({ at: [111, LAKE + 5, -300], c: WHITE, power: 0.0004, loop: 1400, speed: 3 });
    list.push({ at: [-420, LAKE + 4, -380], c: RED, power: 0.0003, loop: 1700, speed: -2 });
    return this.lights([...water, ...list]);
  }
  close() {
    const list = [];
    // the lamps of the path along the shore
    for (let i = 0; i < 9; i++)
      list.push({
        at: [i * 44, -1.35 + 0.1 * Math.sin(i * 5), -27],
        c: SODIUM,
        power: 0.0009,
        loop: 396,
        size: 0.16,
      });
    // the level crossing: one red lamp that goes slowly on and off, and a white one over whoever is waiting
    list.push({ at: [0, 0.35, -7.4], c: RED, power: 0.0011, loop: CROSSING, size: 0.11, column: -1 });
    list.push({ at: [7.6, 1.5, -10.6], c: LAMP, power: 0.0016, loop: CROSSING, size: 0.13 });
    return this.lights(list);
  }

  /* another train on the next track. `at` is how far along it is, `rush` how many metres it moves past you in one exposure */
  other() {
    const m = made(
      new T.PlaneGeometry(2, 2),
      `varying vec2 vQ;void main(){vQ=uEye.xy+(uShift+position.xy*uTan)*(uEye.z+${NEXT.toFixed(2)});gl_Position=vec4(position.xy,0.,1.);}`,
      `${GLSL.NOISE}varying vec2 vQ;uniform vec3 uCar;uniform sampler2D tFolk;
// how much of a row of windows lies between two points, and how much of the row of carriages
float row(float x,float each,float open){return floor(x/each)*open+min(fract(x/each)*each,open);}
float part(float x,float h,float each,float open){return(row(x+h,each,open)-row(x-h,each,open))/(2.*h);}
void main(){float far=uEye.z+${NEXT.toFixed(2)},b=max(circle(far)*far,.004),h=b+uCar.y,x=vQ.x-uCar.x,y=vQ.y;
float body=smoothstep(-.6-h,-.6+h,x)*smoothstep(uCar.z+h,uCar.z-h,x);if(body<=0.)discard;
float side=smoothstep(1.42+b,1.42-b,y)*smoothstep(-1.9-b,-1.9+b,y);float car=part(x,h,${CAR.toFixed(1)},${(CAR - 0.9).toFixed(1)});
float up=smoothstep(-.30-b,-.30+b,y)*smoothstep(.62+b,.62-b,y),open=part(x+.2,h,${PANE.toFixed(2)},1.3)*car*up;
float i=floor((x+.2)/${PANE.toFixed(2)}),near=smoothstep(.5,.05,uCar.y),who=h21(vec2(i,7.));vec3 warm=mix(vec3(1.,.60,.27),vec3(1.,.72,.42),who*near);
float lamps=.55+.45*smoothstep(-.3,.62,y)+.5*exp(-pow((y-.5)/.10,2.));vec3 c=vec3(.0030,.0042,.0062)+vec3(.020,.012,.006)*smoothstep(.05,0.,abs(y+.44)-.012);
vec2 u=vec2(fract((x+.2)/${PANE.toFixed(2)})*${PANE.toFixed(2)}/1.3,(y+.30)/.92);float dark=0.;
if(near>0.&&u.x<1.&&u.y>0.&&u.y<1.){float n=floor(who*8.);vec4 t=textureLod(tFolk,(vec2(mod(n,4.),floor(n/4.))+vec2(.02+.96*u.x,.01+.98*u.y))*vec2(.25,.5),1.5+b*60.);dark=t.a*near;warm=mix(warm,t.rgb*warm*.5,dark*.94);}
c=mix(c,warm*lamps*.135,open);float a=side*mix(1.,car,.85)*body;gl_FragColor=vec4(c*a*uDark,a);}`,
      { ...this.uniforms, uCar: (this.car = { value: new T.Vector3(0, 0, 1) }), tFolk: { value: folk() } },
    );
    m.visible = false;
    return (this.beside = m);
  }
  /* x: where its first carriage begins, in metres from you; moved: metres in one exposure; cars: how many */
  meet(x, moved, cars) {
    this.beside.visible = x < 40 && x + cars * CAR > -40;
    // a row of windows that rushes by is one band of light: they must never flicker
    this.car.value.set(x, Math.max(moved / 2, Math.min(1, moved / 0.3) * PANE * 0.55), cars * CAR);
  }

  near() {
    const r = rng(5);
    const list = [];
    const put = (tile, x, z, foot, high, tone = 1, loop = 396) =>
      list.push({ tile, x, z, foot, high, tone, loop, flip: r() < 0.5 });
    for (let i = 0; i < 9; i++) put('pole', i * 44 + 13, -11.5, -5.2, 7.9);
    for (let i = 0; i < 9; i++) put('lamp', i * 44, -27.02, -8.6, 7.4);
    for (let i = 0; i < 13; i++)
      put(r() < 0.6 ? 'bare' : 'bare2', r() * 396, -17 - 7 * r(), -8.6, 7 + 6 * r());
    for (let i = 0; i < 5; i++) put('fir', r() * 396, -19 - 5 * r(), -8.8, 8 + 5 * r());
    for (let i = 0; i < 46; i++) put('scrub', r() * 396, -13 - 9 * r(), -7.6 + 1.6 * r(), 2.2 + 2.4 * r());
    // at the level crossing: a barrier, and somebody with a bicycle who waits for us to be gone
    put('gate', 3.4, -7.6, -1.35, 1.5, 3.2, CROSSING);
    put('waiting', 7.4, -9.6, -1.3, 2.05, 2.6, CROSSING);
    list.sort((a, b) => a.z - b.z);
    const [at, size, more] = [[], [], []];
    for (const l of list) {
      const t = TILES[l.tile];
      at.push(l.x, l.foot, l.z);
      size.push(l.high * t.wide * 0.5 * (l.flip ? -1 : 1), l.high);
      more.push(l.loop, ...t.at, l.tone);
    }
    return made(
      flat(list.length, { at: [at, 3], size: [size, 2], more: [more, 4] }),
      `attribute vec3 at;attribute vec2 size;attribute vec4 more;varying vec2 vP,vS;varying vec3 vB;varying vec3 vM;
void main(){vec3 p=at;p.x=past(at.x,more.x)+uEye.x;float far=uEye.z-p.z,b=circle(far)*far,m=uBlur.z;vS=vec2(size.x,size.y);vB=vec3(b,m,far);vM=more.yzw;
vP=vec2(position.x*(abs(size.x)+b+m),(position.y*.5+.5)*(size.y+2.*b)-b);p.xy+=vP;gl_Position=vec4(screen(p),0.,1.);}`,
      `${GLSL.NOISE}varying vec2 vP,vS;varying vec3 vB,vM;uniform sampler2D tCut;uniform int uTaps;
void main(){vec4 s=vec4(0.);float r0=h21(gl_FragCoord.xy)*6.28,n=float(uTaps);float lod=log2(1.+max(vB.x*1.1,vB.y*.6)/vS.y*512./sqrt(n)*1.6);
for(int i=0;i<uTaps;i++){float k=(float(i)+.5)/n,a=float(i)*2.39996+r0;vec2 q=vP+vec2(cos(a),sin(a))*sqrt(k)*vB.x+vec2((fract(float(i)*.618+r0*.159)*2.-1.)*vB.y,0.);
vec2 u=vec2(q.x/vS.x*.5+.5,q.y/vS.y);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;vec4 t=textureLod(tCut,(vM.xy+.01+u*.98)*vec2(.25,.5),lod);s+=vec4(t.rgb*t.a,t.a);}
s/=n;vec3 c=s.r*vec3(.026,.036,.052)*vM.z+s.g*vec3(1.6,.74,.20);gl_FragColor=vec4(c*uDark,s.a);}`,
      this.uniforms,
    );
  }

  // the telegraph wires, which hang from pole to pole and so rise and dip as you go by
  wires() {
    const [at, more] = [[], []];
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 4; k++) {
        at.push(i * 44 + 13 + 22, 2.42 - 0.3 * (k >> 1), -11.5 + (k % 2 ? 0.55 : -0.55));
        more.push(396, 1.15 + 0.16 * k);
      }
    const g = new T.InstancedBufferGeometry();
    const P = [];
    const I = [];
    for (let i = 0; i <= 28; i++) P.push(i / 14 - 1, -1, 0, i / 14 - 1, 1, 0);
    for (let i = 0; i < 28; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 3));
    g.setAttribute('more', new T.InstancedBufferAttribute(new Float32Array(more), 2));
    g.instanceCount = at.length / 3;
    return made(
      g,
      `attribute vec3 at;attribute vec2 more;varying float vV,vW;void main(){vec3 p=at;p.x=past(at.x,more.x)+uEye.x+position.x*22.;p.y-=more.y*(1.-position.x*position.x);float far=uEye.z-p.z,b=max(circle(far)*far,.006)+.012;vV=position.y;vW=b;p.y+=position.y*b;gl_Position=vec4(screen(p),0.,1.);}`,
      `varying float vV,vW;void main(){float a=min(1.,.03/vW)*sqrt(max(0.,1.-vV*vV));gl_FragColor=vec4(vec3(.006,.009,.014)*a,a);}`,
      this.uniforms,
    );
  }

  /* eye: where you are; mid, span: the piece of glass you look through; blur: [aperture in metres, focus in metres]; moved: metres in one exposure */
  draw(target, { eye, mid, span, open, focus, moved, taps, spark = 1 }) {
    const u = this.uniforms;
    u.uEye.value.copy(eye);
    u.uTan.value.set(span[0] / 2 / eye.z, span[1] / 2 / eye.z);
    u.uShift.value.set((mid[0] - eye.x) / eye.z, (mid[1] - eye.y) / eye.z);
    u.uBlur.value.set(open, 1 / focus, moved / 2, (u.uTan.value.y * 1.2) / target.height);
    u.uTaps.value = taps;
    u.uSpark.value = spark;
    for (const m of this.scene.children)
      if (m.material.uniforms.uSpark) m.material.uniforms.uSpark.value = spark;
    this.look.r.setRenderTarget(target);
    this.look.r.render(this.scene, this.camera);
  }
}
