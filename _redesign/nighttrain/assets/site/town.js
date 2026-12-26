/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small town asleep in the snow, seen from a train that has been told to wait. There is a light on for every post, and somebody up behind it.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { at, box, can, geo, join } from './kit/geo.js';
import { noise, rng } from './kit/shape.js';
import { folk } from './folk.js';
import { dye } from './stock.js';

export const MOST = 6; // as many windows as can be lit
const PANE = [1.02, 1.36]; // a window, in metres
const MOON = [0.42, 0.62, 0.66];

/* how high the ground is: flat along the line, then up the hill */
const hill = (x, z) => {
  const d = Math.max(0, -z - 21);
  return (
    0.0105 * d ** 1.55 * (0.8 + 0.25 * Math.sin(x * 0.03 + 1)) +
    0.25 * noise(x * 0.12, 0, z * 0.12) * Math.min(1, d / 4)
  );
};

const LIT = `${GLSL.NOISE}uniform vec4 uLit[${MOST}];uniform vec3 uWarm[${MOST}];uniform vec4 uStreet[3];uniform float uNight;
vec3 lamps(vec3 P,vec3 N){vec3 c=vec3(.030,.040,.062)*(.52+.38*N.y)+vec3(.30,.42,.66)*.21*pow(max(dot(N,normalize(vec3(${MOON.join(',')}))),0.),1.1);
for(int i=0;i<3;i++){vec3 L=uStreet[i].xyz-P;float d=dot(L,L);c+=vec3(1.,.56,.22)*uStreet[i].w*max(dot(N,L)/sqrt(d),0.)/(d+.6);}
for(int i=0;i<${MOST};i++){if(uLit[i].w<=0.)continue;vec3 L=uLit[i].xyz-P;float d=dot(L,L);vec3 l=L/sqrt(d);float out1=max(l.z*-1.,0.);c+=uWarm[i]*uLit[i].w*(max(dot(N,l),0.)*out1*3.2+.10*step(.0,l.z+.2))/(d+.5);}
return c*uNight;}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}`;
const VERT =
  'attribute vec3 aM;varying vec3 vP,vN,vC,vM;void main(){vP=position;vN=normal;vC=color;vM=aM;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

export class Town {
  constructor({ small = false, base = -3.6 } = {}) {
    this.group = new T.Group();
    this.group.position.y = base;
    this.base = base;
    this.windows = []; // every window that faces us: [x, y, z]
    this.u = {
      uLit: { value: Array.from({ length: MOST }, () => new T.Vector4()) },
      uWarm: { value: Array.from({ length: MOST }, () => new T.Vector3(1, 0.6, 0.27)) },
      uStreet: {
        value: [
          new T.Vector4(-5.4, 3.7, -11.8, 5.5),
          new T.Vector4(9.5, 3.7, -12.4, 5.5),
          new T.Vector4(2, 9.4, -37, 5),
        ],
      },
      uNight: { value: 1 },
      uT: { value: 0 },
      uAir: { value: new T.Vector3(0.02, 0.028, 0.045) },
    };
    this.houses(small);
    this.ground();
    this.sky();
    this.halos();
    this.smoke();
    this.rooms();
    this.cat();
    this.group.traverse((o) => (o.frustumCulled = false));
  }
  mesh(g, frag, more = {}) {
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexColors: true,
        vertexShader: VERT,
        fragmentShader: `${LIT}uniform vec3 uAir;varying vec3 vP,vN,vC,vM;void main(){vec3 N=normalize(vN),P=vP;vec3 c=vC;${frag}float far=1.-exp(-max(0.,-P.z-14.)*.0062);c=mix(c,uAir*uNight,far);gl_FragColor=vec4(c,1.);}`,
        ...more,
      }),
    );
    this.group.add(m);
    return m;
  }

  /* one house. face: the way its ridge runs, 0 along the street or 1 towards us */
  house(parts, { x, z, w, d, floors, colour, face, seed }) {
    const r = rng(seed);
    const y0 = hill(x, z) - 0.3;
    const high = 0.75 + floors * 2.65;
    const c = (g, tone, snow = 0, rough = 0.8) => parts.push(dye(at(g, x, y0, z - d / 2), tone, rough, snow));
    c(at(box(w, high, d), 0, high / 2, 0), colour, 0);
    c(at(box(w + 0.1, 0.62, d + 0.1), 0, 0.31, 0), [0.09, 0.085, 0.08], 0);
    const rise = (face ? w : d) * 0.5 * (0.86 + 0.2 * r());
    const [a, b] = face ? [w / 2 + 0.42, d / 2 + 0.45] : [d / 2 + 0.5, w / 2 + 0.4];
    // the gable, then the roof with a thick quilt of snow whose edge hangs over
    const gable = new T.Shape([
      new T.Vector2(-a + 0.42, 0),
      new T.Vector2(a - 0.42, 0),
      new T.Vector2(0, rise),
    ]);
    c(
      at(
        new T.ExtrudeGeometry(gable, { depth: 2 * b - 0.8, bevelEnabled: false }).translate(0, 0, -(b - 0.4)),
        0,
        high,
        0,
        0,
        face ? 0 : Math.PI / 2,
      ),
      colour,
      0,
    );
    const slope = Math.atan2(rise, a - 0.42);
    const long = a / Math.cos(slope);
    for (const s of [-1, 1]) {
      const roof = (t, lift, tone, snow, over) =>
        c(
          at(
            at(
              box(long + over, t, 2 * b + over, t * 0.45, 3),
              (long * 0.5 + over * 0.2) * 1,
              lift,
              0,
              0,
              0,
              -slope,
            ),
            0,
            high + rise + 0.05,
            0,
            0,
            face ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2,
            0,
          ),
          tone,
          snow,
        );
      roof(0.12, 0, [0.03, 0.026, 0.024], 0, 0);
      roof(0.34, 0.2, [0.72, 0.77, 0.84], 1, 0.16);
    }
    // a chimney
    const cx = (r() - 0.5) * w * 0.55;
    const top = high + rise + 0.9;
    c(at(box(0.62, 2.1, 0.62), cx, top - 0.9, face ? -d * 0.2 : 0.2), [0.11, 0.06, 0.045], 0);
    c(at(box(0.78, 0.22, 0.78, 0.09, 3), cx, top + 0.22, face ? -d * 0.2 : 0.2), [0.72, 0.77, 0.84], 1);
    this.pots.push([x + cx, y0 + top + 0.35, z - d / 2 + (face ? -d * 0.2 : 0.2), r()]);
    // windows with their shutters, sills and a line of snow
    const across = Math.max(2, Math.round(w / 2.35));
    for (let f = 0; f < floors + (face ? 1 : 0); f++) {
      const attic = f === floors;
      const n = attic ? 1 : across;
      for (let i = 0; i < n; i++) {
        const wx = attic ? 0 : (i - (n - 1) / 2) * (w / n) * 0.93;
        const wy = attic ? high + rise * 0.32 : 0.62 + 1.42 + f * 2.65;
        const put = (g, tone, snow = 0) => c(at(g, wx, wy, d / 2), tone, snow);
        put(at(box(PANE[0] + 0.2, PANE[1] + 0.2, 0.08), 0, 0, 0.02), [0.34, 0.33, 0.3]);
        put(at(box(PANE[0] + 0.42, 0.08, 0.26), 0, -PANE[1] / 2 - 0.1, 0.1), [0.3, 0.29, 0.27]);
        put(at(box(PANE[0] + 0.4, 0.1, 0.24, 0.045, 2), 0, -PANE[1] / 2 - 0.02, 0.11), [0.72, 0.77, 0.84], 1);
        const tone = [
          [0.05, 0.12, 0.1],
          [0.16, 0.045, 0.03],
          [0.05, 0.075, 0.13],
          [0.13, 0.085, 0.04],
        ][seed % 4];
        if (!attic)
          for (const s of [-1, 1])
            put(at(box(0.52, PANE[1] + 0.12, 0.05), s * (PANE[0] / 2 + 0.4), 0, 0.03), tone);
        this.windows.push([x + wx, y0 + wy, z + 0.07]);
      }
    }
    if (!face) {
      c(at(box(1.05, 2.1, 0.1), w * 0.5 - 1.0, 1.05, d / 2 + 0.01), [0.07, 0.04, 0.025], 0);
    }
  }

  houses(small) {
    const parts = [];
    this.pots = [];
    const plaster = [
      [0.3, 0.2, 0.12],
      [0.26, 0.25, 0.22],
      [0.24, 0.12, 0.08],
      [0.2, 0.22, 0.22],
      [0.32, 0.26, 0.15],
    ];
    const r = rng(12);
    let k = 0;
    const row = (z, x0, x1, most) => {
      for (let x = x0; x < x1;) {
        const w = 5.2 + 2.2 * r();
        this.house(parts, {
          x: x + w / 2,
          z: z - 1.6 * r(),
          w,
          d: 6.5 + r(),
          floors: r() < most ? 2 : 1,
          colour: plaster[k % 5],
          face: k % 2,
          seed: ++k,
        });
        x += w + 0.7 + 1.8 * r();
      }
    };
    row(-13.6, -16.6, 22, 0.95);
    row(-31, -20, 26, 0.6);
    row(-45, -26, 34, 0.5);
    if (!small) row(-61, -34, 44, 0.4);
    this.church(parts);
    this.trees(parts, small ? 26 : 54);
    this.street(parts);
    this.mesh(
      join(parts),
      `float snow=vM.y;float n=sn(P.xy*2.+P.z)*.6+sn(P.xy*7.)*.4;c*=mix(.72+.5*n,1.,snow);
// the light that windows and lamps throw, and a little snow stuck to whatever faces up
c=mix(c,vec3(.72,.77,.84),(1.-snow)*smoothstep(.55,.8,N.y)*.8);c*=lamps(P,N);`,
    );
  }
  church(parts) {
    const [x, z] = [-7, -74];
    const y = hill(x, z) - 0.5;
    const c = (g, tone, snow = 0) => parts.push(dye(at(g, x, y, z), tone, 0.8, snow));
    c(at(box(5, 17, 5), 0, 8.5, 0), [0.22, 0.2, 0.17]);
    c(at(new T.ConeGeometry(3.9, 13, 4), 0, 23.4, 0, 0, Math.PI / 4), [0.07, 0.085, 0.1]);
    c(at(new T.ConeGeometry(3.0, 9.6, 4), 0.5, 25.6, 0.5, 0, Math.PI / 4), [0.72, 0.77, 0.84], 1);
    c(at(box(8, 8, 16), 4, 4, -5), [0.22, 0.2, 0.17]);
    this.dial = [x, y + 13.8, z + 2.55];
  }
  trees(parts, count) {
    const r = rng(8);
    for (let i = 0; i < count; i++) {
      const z = -26 - 70 * r();
      const x = (r() - 0.5) * 100;
      const s = 0.8 + 0.9 * r();
      const y = hill(x, z);
      if (this.windows.some(([a, , c]) => Math.abs(a - x) < 5 && z < c + 3 && z > c - 10)) continue;
      for (let k = 0; k < 4; k++) {
        const g = new T.ConeGeometry((1.7 - k * 0.36) * s, 2.3 * s, 9);
        parts.push(dye(at(g, x, y + (1.6 + k * 1.25) * s, z, 0, i + k), [0.012, 0.022, 0.018], 0.9, 0));
        const top = new T.ConeGeometry((1.45 - k * 0.32) * s, 1.7 * s, 9);
        parts.push(
          dye(at(top, x + 0.1, y + (2.0 + k * 1.25) * s, z + 0.12, 0, i + k), [0.6, 0.66, 0.74], 0.9, 0.7),
        );
      }
    }
  }
  // what stands between us and the first houses: lamp posts, a fence, a bench with a cushion of snow
  street(parts) {
    const c = (g, tone, snow = 0) => parts.push(dye(g, tone, 0.8, snow));
    for (const v of this.u.uStreet.value) {
      const y = hill(v.x, v.z);
      c(at(can(0.045, 0.07, v.y - y, 8), v.x, y + (v.y - y) / 2, v.z - 0.35), [0.02, 0.024, 0.026]);
      c(at(new T.ConeGeometry(0.34, 0.24, 14), v.x, v.y + 0.2, v.z - 0.1), [0.02, 0.024, 0.026]);
      c(at(box(0.52, 0.14, 0.52, 0.06, 3), v.x, v.y + 0.36, v.z - 0.1), [0.72, 0.77, 0.84], 1);
    }
    for (let x = -14; x < 20; x += 0.62) {
      c(at(box(0.1, 1.0, 0.07), x, 0.5, -8.2), [0.09, 0.06, 0.04]);
      c(at(box(0.15, 0.12, 0.14, 0.05, 2), x, 1.05, -8.2), [0.72, 0.77, 0.84], 1);
    }
    c(at(box(34, 0.08, 0.05), 3, 0.74, -8.16), [0.09, 0.06, 0.04]);
  }

  ground() {
    const [nx, nz] = [90, 60];
    const P = [];
    const I = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const z = -2 - (j / nz) ** 1.7 * 150;
        const x = (i / nx - 0.5) * (60 - z * 1.6);
        P.push(x, hill(x, z) + 0.06 * noise(x * 0.9, 3, z * 0.9), z);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        I.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    const g = geo(P, null, I);
    dye(g, [0.7, 0.75, 0.83], 0.9, 1);
    this.mesh(
      g,
      `float road=smoothstep(1.5,1.0,abs(P.z+10.9+.2*sin(P.x*.3)));float ruts=smoothstep(.14,.04,abs(abs(P.z+10.9+.2*sin(P.x*.3))-.72));
// one line of footprints, from the lamp to a door
vec2 q=vec2(P.x*1.0,P.z+9.6+.4*sin(P.x*.8));float st=floor(P.x*1.35);vec2 f=vec2(fract(P.x*1.35)-.5,(q.y+(mod(st,2.)-.5)*.26)*2.2);float foot=smoothstep(.26,.12,length(f*vec2(1.,1.9)))*step(-5.2,P.x)*step(P.x,3.);
c*=.93+.14*sn(P.xz*6.);c*=1.-.28*ruts-.12*road-.5*foot;c*=lamps(P,N);c+=vec3(.5,.6,.8)*step(.9975,h21(floor(P.xz*42.)))*.05*uNight;`,
    );
  }

  sky() {
    const m = new T.Mesh(
      new T.PlaneGeometry(420, 170),
      new T.ShaderMaterial({
        uniforms: this.u,
        depthWrite: false,
        vertexShader:
          'varying vec2 vQ;void main(){vQ=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `${GLSL.NOISE}uniform float uNight,uT;varying vec2 vQ;float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}float sf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*sn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){float y=vQ.y/85.;vec3 c=mix(vec3(.030,.042,.066),vec3(.006,.011,.024),smoothstep(-.4,.7,y));vec2 q=vQ*vec2(.018,.034)+vec2(uT*.0012,0.);float n=sf(q+sf(q*.7));float cl=smoothstep(.42,.75,n);c=mix(c,vec3(.040,.050,.072)*(.6+.9*sf(q*2.3)),cl*.8);
vec2 i=floor(vQ*1.7);vec3 r=h23(i);float d=length(fract(vQ*1.7)-.2-.6*r.xy);c+=vec3(.8,.9,1.)*smoothstep(.20*r.z,0.,d)*step(.9,r.z)*(1.-cl)*.55;gl_FragColor=vec4(c*uNight,1.);}`,
      }),
    );
    m.position.set(0, 52, -165);
    m.renderOrder = -5;
    this.group.add(m);
  }

  // light standing in the cold air round the street lamps
  halos() {
    const list = this.u.uStreet.value;
    const quad = new T.PlaneGeometry(1, 1);
    for (const v of list) {
      const m = new T.Mesh(
        quad,
        new T.ShaderMaterial({
          uniforms: this.u,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader:
            'varying vec2 vQ;void main(){vQ=position.xy*2.;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xy+=position.xy*7.;gl_Position=projectionMatrix*e;}',
          fragmentShader:
            'uniform float uNight;varying vec2 vQ;void main(){float r=length(vQ);if(r>1.)discard;gl_FragColor=vec4(vec3(1.,.57,.24)*(pow(1.-r,3.)*.16+exp(-r*r*70.)*.6+smoothstep(.045,.025,r)*7.)*uNight,1.);}',
        }),
      );
      m.position.set(v.x, v.y - 0.05, v.z);
      this.group.add(m);
    }
  }
  smoke() {
    const n = Math.min(9, this.pots.length);
    for (let i = 0; i < n; i++) {
      const [x, y, z, k] = this.pots[i];
      if (k < 0.35) continue;
      const m = new T.Mesh(
        new T.PlaneGeometry(3.4, 6.5).translate(0.9, 3.1, 0),
        new T.ShaderMaterial({
          uniforms: { ...this.u, uK: { value: k * 9 } },
          transparent: true,
          depthWrite: false,
          vertexShader:
            'varying vec2 vQ;void main(){vQ=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `${GLSL.NOISE}uniform float uT,uK,uNight;varying vec2 vQ;float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}float sf(vec2 p){return sn(p)*.55+sn(p*2.1+3.)*.3+sn(p*4.3)*.15;}
void main(){vec2 q=vQ;q.x-=.235+.42*q.y*q.y;float w=.035+.20*q.y;float n=sf(vec2(q.x*7.+uK,q.y*5.-uT*.22));float a=smoothstep(w,w*.2,abs(q.x+(n-.5)*.16*q.y))*smoothstep(1.,.35,q.y)*smoothstep(0.,.04,q.y)*(.45+.75*n);gl_FragColor=vec4(vec3(.085,.105,.145)*uNight*(.7+.6*n),a*.62);}`,
        }),
      );
      m.position.set(x, y, z);
      this.group.add(m);
    }
  }

  /* the rooms with somebody in them */
  rooms() {
    const g = new T.InstancedBufferGeometry();
    const [w, h] = PANE.map((v) => v / 2);
    g.setAttribute('position', new T.Float32BufferAttribute([-w, -h, 0, w, -h, 0, w, h, 0, -w, h, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const all = this.windows.length;
    this.each = new T.InstancedBufferAttribute(new Float32Array(all * 4), 4);
    this.windows.forEach(([x, y, z], i) => this.each.array.set([x, y, z, -1], i * 4));
    g.setAttribute('a', this.each);
    g.instanceCount = all;
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: { ...this.u, tFolk: { value: folk() }, uOn: { value: new Float32Array(MOST).fill(1) } },
        vertexShader: `attribute vec4 a;varying vec3 vP,vD;varying float vI;void main(){vP=position;vI=a.w;vec4 q=modelMatrix*vec4(a.xyz+position,1.);vD=q.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*q;}`,
        fragmentShader: `${GLSL.NOISE}uniform sampler2D tFolk;uniform float uT,uNight,uOn[${MOST}];varying vec3 vP,vD;varying float vI;
void main(){vec3 d=normalize(vD);vec2 bar=abs(vP.xy);float frame=max(smoothstep(.034,.026,bar.x),max(smoothstep(.026,.018,abs(vP.y-.24)),max(smoothstep(${(w - 0.055).toFixed(3)},${(w - 0.045).toFixed(3)},bar.x),smoothstep(${(h - 0.055).toFixed(3)},${(h - 0.045).toFixed(3)},bar.y))));
int i=int(vI+.5);if(vI<-.5){vec3 r=reflect(d,vec3(0.,0.,1.));vec3 c=mix(vec3(.004,.006,.011),vec3(.030,.044,.075),smoothstep(-.1,.6,r.y))*.5;c=mix(c,vec3(.10,.115,.15),frame);gl_FragColor=vec4(c*uNight,1.);return;}
float on=uOn[i],k0=float(i);vec3 lamp=vec3(1.,.60,.26);d.z=min(d.z,-1e-3);
float tz=-2.3/d.z,tx=((d.x>0.?1.35:-1.35)-vP.x)/d.x,ty=((d.y>0.?1.15:-1.25)-vP.y)/d.y,k=min(tz,min(tx,ty));vec3 q=vP+d*k;
vec3 L=vec3(mod(k0,2.)<.5?.72:-.72,.42,-1.7);vec3 wall=k0<.5?vec3(.52,.26,.15):k0<1.5?vec3(.24,.36,.30):k0<2.5?vec3(.55,.44,.24):k0<3.5?vec3(.24,.30,.42):k0<4.5?vec3(.48,.22,.22):vec3(.40,.40,.32);
wall*=.86+.14*step(.5,fract((k==tx?q.z:q.x)*4.5));vec3 c=k==ty?(d.y>0.?vec3(.62,.56,.46):vec3(.22,.12,.06)):wall;
// a picture on the wall, and a shelf
if(k==tz){vec2 e=abs(q.xy-vec2(-L.x*.6,.35))-vec2(.24,.18);float f=max(e.x,e.y);c=mix(c,mix(vec3(.10,.05,.03),vec3(.35,.42,.40)*(.5+q.y),step(f,-.035)),step(f,0.));}
vec3 l=q-L;c*=lamp*1.5/(.35+dot(l,l));
// the lamp itself
float tl=(L.z-vP.z)/d.z;vec3 s=vP+d*tl;vec2 e=s.xy-L.xy;float shade=step(abs(e.y),.15)*step(abs(e.x),.19-.35*(e.y+.15)*.4);if(tl<k)c=mix(c,lamp*(1.5+.8*smoothstep(.15,-.15,e.y)),shade);
// who is up
float tf=-1.05/d.z;s=vP+d*tf;float sw=.018*sin(uT*.8+k0*2.)+.010*sin(uT*1.9+k0);vec2 u=vec2(.5+(s.x+sw*(s.y+1.)+(k0==2.?-.2:.0))/1.5,(s.y+.78)/1.45);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 f=textureLod(tFolk,(vec2(mod(k0,4.),floor(k0/4.))+vec2(.02+.96*u.x,.01+.98*u.y))*vec2(.25,.5),.8);c=mix(c,f.rgb*lamp*.9+vec3(.02,.01,.004),f.a);}
// curtains
float edge=.40+.03*sin(vP.y*4.+k0);c=mix(c,vec3(.62,.36,.18)*(.7+.3*sin(vP.x*80.))*lamp*.8,smoothstep(edge,edge+.015,bar.x)*.92);
c*=on;c=mix(c,vec3(.055,.045,.04)+lamp*on*.05,frame);gl_FragColor=vec4(c*mix(1.,uNight,.4)*1.25,1.);}`,
      }),
    );
    this.on = m.material.uniforms.uOn.value;
    this.group.add(m);
  }

  /* somebody goes along the wall of the garden now and then */
  cat() {
    const m = new T.Mesh(
      new T.PlaneGeometry(0.95, 0.62).translate(0, 0.31, 0),
      new T.ShaderMaterial({
        uniforms: { ...this.u, uWalk: (this.walk = { value: 0 }) },
        transparent: true,
        vertexShader:
          'varying vec2 vQ;void main(){vQ=uv*vec2(.95,.62)-vec2(.475,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform float uWalk,uNight;varying vec2 vQ;float bone(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,s=b-a;return length(q-s*clamp(dot(q,s)/dot(s,s),0.,1.))-r;}
void main(){vec2 p=vQ;float w=uWalk*9.;p.y-=.006*sin(w*2.);float d=bone(p,vec2(-.16,.20),vec2(.13,.205),.060);d=min(d,bone(p,vec2(.13,.21),vec2(.215,.275),.036));d=min(d,length((p-vec2(.245,.295))*vec2(.9,1.))-.047);
d=min(d,bone(p,vec2(.225,.33),vec2(.222,.362),.010));d=min(d,bone(p,vec2(.262,.33),vec2(.268,.362),.010));
for(int i=0;i<4;i++){float f=float(i),a=sin(w+f*1.7+(f>1.5?3.1:0.))*.055;float x=f<2.?.115+f*.02:-.165+(f-2.)*.02;d=min(d,bone(p,vec2(x,.17),vec2(x+a,.012),.014));}
vec2 t=vec2(-.21,.22);float y=clamp((p.y-.2)/.24,0.,1.);d=min(d,length(vec2(p.x+.225+.04*sin(y*4.+uWalk*2.)*y,p.y-.2-.24*y))-.013);d=min(d,bone(p,vec2(-.2,.215),vec2(-.225,.215),.014));
float a=smoothstep(.006,-.004,d);if(a<.02)discard;gl_FragColor=vec4(vec3(.010,.011,.014)+vec3(.05,.065,.10)*smoothstep(-.012,.0,d)*step(.2,p.y)*uNight,a);}`,
      }),
    );
    m.position.set(-12, 1.1, -8.18);
    this.puss = m;
    this.group.add(m);
  }

  /* which windows are lit: the ones that can be seen from here, spread out. `sees` says where a point is in the picture, or nothing */
  light(count, sees) {
    const free = this.windows.map((p, i) => ({ i, p, q: sees(p) })).filter((w) => w.q);
    free.sort((a, b) => b.p[2] - a.p[2]);
    const near = free.slice(0, Math.max(count + 3, Math.ceil(free.length * 0.55)));
    const kept = [];
    for (let gap = 0.5; kept.length < count && gap > 0.02; gap *= 0.8)
      for (const w of near)
        if (
          kept.length < count &&
          !kept.includes(w) &&
          kept.every((k) => Math.hypot(k.q[0] - w.q[0], (k.q[1] - w.q[1]) * 1.3) > gap)
        )
          kept.push(w);
    kept.sort((a, b) => b.q[1] - a.q[1] || a.q[0] - b.q[0]);
    this.each.array.forEach((_, k) => k % 4 === 3 && (this.each.array[k] = -1));
    this.lit = kept.map((w, n) => {
      this.each.array[w.i * 4 + 3] = n;
      return w.p;
    });
    this.each.needsUpdate = true;
  }
  step(dt, { chosen = -1, night = 1 }) {
    this.u.uT.value += dt;
    this.u.uNight.value = night;
    for (let i = 0; i < MOST; i++) {
      const want = i < (this.lit?.length ?? 0) ? (chosen < 0 ? 1 : chosen === i ? 1.75 : 0.42) : 0;
      this.on[i] += (want - this.on[i]) * (1 - Math.exp(-dt * 7));
      const p = this.lit?.[i];
      if (p) this.u.uLit.value[i].set(p[0], p[1] + 0.1, p[2] + 0.25, 0.9 * this.on[i]);
      else this.u.uLit.value[i].w = 0;
    }
    const w = (this.walk.value += dt * 0.55);
    this.puss.position.x = -9 + ((w * 0.75) % 26);
  }
}
