// The country beside the road. It repeats after 5.4 kilometres, but by then it is tomorrow. Six stretches: desert at dawn, mustard at noon,
// monsoon, tea hills after the rain, red earth at sunset, and the town at night. The same small sums place the road here and on the graphics card.
import * as T from './kit/three.min.js';
import { at, box, can, ball, turn, pipe, join, paint, painted, V, rock } from './kit/geo.js';
import { tree, leaf, thinStuff } from './kit/nature.js';
import { rng, mix, smooth, TAU } from './kit/shape.js';
export const LEG = 900,
  LOOP = LEG * 6,
  LANE = 4.2,
  MIDDLE = 4.2,
  HALF = 6.9;
const G = (v) => Number(v).toFixed(5),
  w1 = TAU / LOOP;
const win = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x)),
  wrap = (s) => ((s % LOOP) + LOOP) % LOOP;
export const phase = (s) => wrap(s) / LEG;
export const roadX = (s) => {
    const p = phase(s);
    return (
      13 * Math.sin(3 * w1 * s) +
      6.5 * Math.sin(7 * w1 * s + 1) +
      7 * Math.sin(29 * w1 * s) * win(2.9, 3.25, 4.6, 4.95, p)
    );
  },
  roadY = (s) => {
    const p = phase(s);
    return 4 * Math.sin(5 * w1 * s) + 1.1 * Math.sin(13 * w1 * s + 1) + 16 * win(2.8, 3.4, 4.4, 5, p);
  };
// how much each stretch counts at p
export const share = (i, p) => {
  const d = ((p - i - 0.5 + 9) % 6) - 3;
  return 1 - smooth(0.36, 0.64, Math.abs(d));
};
export const rise = (s, l) => {
  const p = phase(s),
    d = Math.abs(l - MIDDLE) - HALF,
    o = Math.max(0, d),
    k = smooth(6, 60, o),
    L = l < MIDDLE ? 1 : 0,
    S = (i) => share(i, p);
  let y = -0.34 * smooth(0.2, 2.6, d);
  y +=
    S(0) *
    k *
    (5.5 * (1 - Math.abs(Math.sin(l * 0.021 + s * 0.0093 * 1.0 + 1.3 * Math.sin(s * 0.011)))) +
      2 * Math.sin(l * 0.05 + s * 0.031));
  y +=
    S(3) *
    (L
      ? smooth(3, 95, o) * 34 +
        smooth(4, 30, o) * (1.6 * Math.sin(s * 0.05 + l * 0.06) + 1.2 * Math.sin(s * 0.023))
      : -smooth(3, 60, o) * 22 + smooth(90, 230, o) * 46);
  y +=
    S(4) *
    (L
      ? smooth(4, 50, o) * (3 + 2 * Math.sin(s * 0.03)) +
        smooth(70, 120, o) * 26 * smooth(-0.1, 0.25, Math.sin(s * 0.012 + 1))
      : -smooth(6, 60, o) * 9 + smooth(110, 170, o) * 30 * smooth(0, 0.3, Math.sin(s * 0.009)));
  y -= S(2) * 0.35 * smooth(2, 6, o);
  return y;
};
export const GLSL = `uniform float uS;float win(float a,float b,float c,float d,float x){return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));}float phase(float s){return mod(s,${G(LOOP)})/${G(LEG)};}
float roadX(float s){float p=phase(s),q=mod(s,${G(LOOP)})*${w1.toExponential(8)};return 13.*sin(3.*q)+6.5*sin(7.*q+1.)+7.*sin(29.*q)*win(2.9,3.25,4.6,4.95,p);}float roadY(float s){float p=phase(s),q=mod(s,${G(LOOP)})*${w1.toExponential(8)};return 4.*sin(5.*q)+1.1*sin(13.*q+1.)+16.*win(2.8,3.4,4.4,5.,p);}
float share(float i,float p){float d=mod(p-i-.5+9.,6.)-3.;return 1.-smoothstep(.36,.64,abs(d));}
float rise(float s,float l){float p=phase(s),d=abs(l-${G(MIDDLE)})-${G(HALF)},o=max(0.,d),k=smoothstep(6.,60.,o),L=step(l,${G(MIDDLE)}),y=-.34*smoothstep(.2,2.6,d);
y+=share(0.,p)*k*(5.5*(1.-abs(sin(l*.021+s*.0093+1.3*sin(s*.011))))+2.*sin(l*.05+s*.031));y+=share(3.,p)*mix(-smoothstep(3.,60.,o)*22.+smoothstep(90.,230.,o)*46.,smoothstep(3.,95.,o)*34.+smoothstep(4.,30.,o)*(1.6*sin(s*.05+l*.06)+1.2*sin(s*.023)),L);y+=share(4.,p)*mix(-smoothstep(6.,60.,o)*9.+smoothstep(110.,170.,o)*30.*smoothstep(0.,.3,sin(s*.009)),smoothstep(4.,50.,o)*(3.+2.*sin(s*.03))+smoothstep(70.,120.,o)*26.*smoothstep(-.1,.25,sin(s*.012+1.)),L);y-=share(2.,p)*.35*smoothstep(2.,6.,o);return y;}
`;
const NOISE = `float g1(vec2 p){p=mod(p,289.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g1(i),g1(i+vec2(1,0)),f.x),mix(g1(i+vec2(0,1)),g1(i+vec2(1)),f.x),f.y);}float gf(vec2 p){return gn(p)*.5+gn(p*2.03+7.)*.27+gn(p*4.1+3.)*.15+gn(p*8.3)*.08;}`;

/* the ground, road and all: one sheet that always lies under you */
export function ground(U) {
  const cols = [],
    rows = [];
  for (const e of [
    -300, -230, -170, -125, -92, -70, -54, -42, -33, -26, -20, -15.5, -12, -9.4, -7.4, -5.9, -4.8, -4, -3.4,
    -2.9, -2.5, 1, 4.2, 8, 10.9, 11.3, 11.8, 12.4, 13.2, 14.3, 15.8, 17.8, 20.5, 24, 29, 36, 45, 57, 73, 94,
    122, 160, 210, 270, 330,
  ])
    cols.push(e);
  let v = -16;
  while (v < 760) {
    rows.push(v);
    v += Math.max(1.1, Math.abs(v) * 0.035);
  }
  const P = [],
    I = [],
    nx = cols.length;
  for (const b of rows) for (const a of cols) P.push(a, 0, b);
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      I.push(a, a + 1, a + nx + 1, a, a + nx + 1, a + nx);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute(
    'normal',
    new T.BufferAttribute(
      new Float32Array(P.length).map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(I);
  const m = new T.MeshStandardMaterial({ roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vG;varying vec3 vNw;' +
          GLSL +
          'vec3 lie(float s,float l){return vec3(roadX(s)+l,roadY(s)+rise(s,l),-s);}',
      )
      .replace(
        '#include <beginnormal_vertex>',
        'float gs=uS+position.z,gla=position.x;vec3 gp=lie(gs,gla),ga=lie(gs+.6,gla)-gp,gb=lie(gs,gla+.6)-gp;vec3 objectNormal=normalize(cross(gb,ga));vNw=objectNormal;vG=vec2(gla,gs);',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed=gp;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vG;varying vec3 vNw;uniform float uWet,uFast,uT;${GLSL}${NOISE}float gR;vec3 gN;float ow(float a){return smoothstep(.8,.2,a);}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float l=vG.x,s=vG.y,p=phase(s),d=abs(l-${G(MIDDLE)})-${G(HALF)},o=max(d,0.),w0=share(0.,p),w1=share(1.,p),w2=share(2.,p),w3=share(3.,p),w4=share(4.,p),w5=share(5.,p);vec2 q=vec2(l,s);float fw=max(fwidth(l),fwidth(s)*.35),fs=fwidth(s);gN=vec3(0.);
float a1=gf(q*.11),a2=gf(q*.6+9.),a3=mix(.5,gn(q*5.),ow(fw*5.)),a4=mix(.5,gn(vec2(l*26.,s*mix(26.,.7,uFast))),ow(fw*20.));
// each stretch has its own earth
vec3 sand=mix(vec3(.62,.29,.10),vec3(.84,.50,.21),a1)*(.82+.3*a2);float rp=sin(l*3.1+s*1.2+a2*7.);sand*=1.+.10*rp*ow(fw*2.);
float row=.5+.5*sin(l*4.2+a2*1.5);vec3 mus=mix(vec3(.16,.24,.03),mix(vec3(.86,.55,.02),vec3(.96,.72,.05),a2),smoothstep(.25,.62,a3*.35+a2*.55+.15*row+smoothstep(20.,90.,o)*.3));mus=mix(mus,vec3(.13,.24,.04),smoothstep(.62,.70,a1)*.8);
vec3 pad=mix(vec3(.06,.20,.03),vec3(.20,.42,.06),a2);float bund=smoothstep(.06,.0,min(abs(fract(l/17.)-.5),abs(fract(s/23.)-.5)));pad=mix(pad,vec3(.12,.09,.04),bund*.8);
float hedge=sin(l*1.5+3.*sin(s*.045)+a1*4.);vec3 tea=mix(vec3(.03,.10,.018),vec3(.13,.33,.05),smoothstep(-.7,.5,hedge+a3*.5-.2))*(.8+.4*a2);tea=mix(tea,vec3(.32,.17,.08),smoothstep(-.88,-.98,hedge)*.5);
vec3 red=mix(vec3(.36,.11,.045),vec3(.55,.22,.09),a1)*(.8+.4*a2);red=mix(red,vec3(.52,.34,.10),smoothstep(.45,.75,a2)*.55);vec3 tow=mix(vec3(.17,.13,.09),vec3(.26,.20,.14),a2);
vec3 e=sand*w0+mus*w1+pad*w2+tea*w3+red*w4+tow*w5;e/=max(w0+w1+w2+w3+w4+w5,.01);vec3 dirt=mix(vec3(.42,.27,.15),sand,w0);dirt=mix(dirt,vec3(.40,.16,.07),w4)*(.75+.5*a3)*mix(1.,.55,uWet);e=mix(dirt,e,smoothstep(2.2,5.2,o+a2*2.));float steep=smoothstep(.80,.60,vNw.y);e=mix(e,mix(vec3(.30,.22,.16),vec3(.42,.16,.08),w4)*(.6+.7*a2),steep);gR=mix(.93,mix(.25,.9,bund),w2*smoothstep(4.,8.,o)*.8);
// the road: tar, tyre marks, patches, paint worn thin
if(d<2.4){float tr=0.;for(int i=0;i<3;i++){float c=l-float(i)*4.2;tr+=exp(-pow((abs(c)-.95)*2.4,2.));}vec3 tar=vec3(.062,.060,.062)*(.72+.35*a4+.45*a2);tar*=1.-.28*tr*(.6+.4*a3);float pt=smoothstep(.70,.72,gn(vec2(l*.45,s*.09)+31.));tar=mix(tar,vec3(.030,.030,.033)*(.8+.4*a4),pt*.8);float ck=abs(gn(vec2(l*.9,s*.32)+a2*2.)-.5);tar*=mix(1.,.45,smoothstep(.018,.0,ck)*ow(fw*6.));
float wear=smoothstep(.22,.5,a3*.6+a2*.5),ln=0.,yl=0.;float dash=smoothstep(3.4,3.3,mod(s,9.))*smoothstep(0.,.1,mod(s,9.));dash=mix(dash,.37,smoothstep(1.5,6.,fs));ln+=smoothstep(.075+fw,.075-fw*.2,abs(l-2.1))*dash;for(int i=0;i<2;i++)yl+=smoothstep(.055+fw,.055,abs(abs(l-6.3)-.13));ln+=smoothstep(.07+fw,.07-fw*.2,abs(l+2.25));ln+=smoothstep(.07+fw,.07-fw*.2,abs(l-10.65));tar=mix(tar,vec3(.62,.60,.54),clamp(ln,0.,1.)*wear*.9);tar=mix(tar,vec3(.70,.42,.03),clamp(yl,0.,1.)*wear*.9);
float drift=smoothstep(-2.6,.35,d+(a2-.5)*2.6);tar=mix(tar,dirt*1.05,drift*mix(.75,.95,w0)+w0*.14*a2);float puddle=smoothstep(.46,.60,gf(q*vec2(.5,.16)+4.)+.10*exp(-pow((d+.3)*1.2,2.)))*uWet;tar*=mix(1.,.55,uWet);float rr=mix(mix(.62,.26,uWet),.035,puddle);rr=mix(rr,.93,drift*(1.-uWet));if(puddle>.02){vec2 rq=q*3.;vec2 ic=floor(rq);float an=g1(ic),tt=fract(uT*1.3+an);float rd=length(fract(rq)-.5)*2.;gN+=vec3(1.,0.,1.)*sin((rd-tt)*26.)*exp(-abs(rd-tt)*9.)*(1.-tt)*.10*puddle*ow(fw*4.);}else gN+=vec3(a4-.5,0.,gn(q*21.)-.5)*.35*ow(fw*20.)*(1.-uFast*.7);
float k=smoothstep(.15,-.15,d+(a2-.5)*.5);e=mix(e,tar,k);gR=mix(gR,rr,k);}diffuseColor.rgb=e;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);');
  };
  m.customProgramCacheKey = () => 'ground';
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.receiveShadow = true;
  return o;
}
/* everything that grows by the road, placed on the card: one plant that is dry grass, mustard, rice, tea, gold grass or scrub by turns */
export function crops(U, n) {
  const P = [],
    N = [],
    K = [],
    I = [],
    r = rng(8);
  const tri = (a, b, c, k, nn) => {
    const o = P.length / 3;
    for (const q of [a, b, c]) {
      P.push(...q);
      N.push(...nn);
      K.push(q[1], k);
    }
    I.push(o, o + 1, o + 2);
  };
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.6,
      ln = 0.1 + r() * 0.28,
      h = 0.62 + r() * 0.38,
      w = 0.022 + r() * 0.012,
      dx = Math.cos(a),
      dz = Math.sin(a),
      px = -dz * w,
      pz = dx * w,
      b = [dx * 0.03, 0, dz * 0.03],
      m = [dx * ln * 0.35, h * 0.6, dz * ln * 0.35],
      t = [dx * ln, h, dz * ln],
      nn = [dx * 0.4, 0.8, dz * 0.4];
    tri(
      [b[0] - px, 0, b[2] - pz],
      [b[0] + px, 0, b[2] + pz],
      [m[0] + px * 0.8, m[1], m[2] + pz * 0.8],
      0,
      nn,
    );
    tri(
      [b[0] - px, 0, b[2] - pz],
      [m[0] + px * 0.8, m[1], m[2] + pz * 0.8],
      [m[0] - px * 0.8, m[1], m[2] - pz * 0.8],
      0,
      nn,
    );
    tri([m[0] - px * 0.8, m[1], m[2] - pz * 0.8], [m[0] + px * 0.8, m[1], m[2] + pz * 0.8], t, 0, nn);
    for (let j = 0; j < 5; j++) {
      const s = 0.034 + r() * 0.02,
        X = t[0] + (r() - 0.5) * 0.13,
        Y = t[1] - r() * 0.22,
        Z = t[2] + (r() - 0.5) * 0.13,
        q = r() * TAU;
      tri(
        [X + Math.cos(q) * s, Y, Z + Math.sin(q) * s],
        [X - Math.cos(q) * s, Y + s * 0.7, Z - Math.sin(q) * s],
        [X + Math.sin(q) * s, Y + s * 0.9, Z - Math.cos(q) * s],
        1,
        [0, 1, 0],
      );
    }
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
  g.setAttribute('aK', new T.BufferAttribute(new Float32Array(K), 2));
  g.setIndex(I);
  const ids = new Float32Array(n);
  for (let i = 0; i < n; i++) ids[i] = i;
  g.setAttribute('aI', new T.InstancedBufferAttribute(ids, 1));
  g.instanceCount = n;
  const m = new T.MeshStandardMaterial({ roughness: 0.65, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute float aI;attribute vec2 aK;varying vec3 vC;uniform float uT,uAway;${GLSL}float hs(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}`,
      )
      .replace(
        '#include <begin_vertex>',
        `float per=uAway/${n}.,j=floor(uS/per)+aI-${Math.round(n * 0.04)}.,jj=mod(j,floor(${G(LOOP)}/per)),h1=hs(jj+.5),h2=hs(jj*1.7+3.1),h3=hs(jj*2.3+7.7),ss=j*per,p=phase(ss),w0=share(0.,p),w1=share(1.,p),w2=share(2.,p),w3=share(3.,p),w4=share(4.,p),w5=share(5.,p);
float side=h2<.58?-1.:1.,o=.9+pow(h1,1.75)*46.;float close=smoothstep(3.2,5.,o);float l=${G(MIDDLE)}+side*(${G(HALF)}+o);float tall=(w0*.42*step(.72,h3)+w1*mix(.35,1.28,close)+w2*mix(.4,.86,close)+w3*mix(.4,.78,close)+w4*mix(.55,1.05,h3)+w5*.5*step(.6,h3))*(.7+.6*h3);float wide=(w0*1.2+w1*1.3+w2*1.0+w3*2.2+w4*1.2+w5*1.2)*(.8+.5*h2);
float an=h3*40.,ca=cos(an),sa=sin(an);vec3 t=position;t.xz=mat2(ca,-sa,sa,ca)*t.xz*wide;t*=vec3(1.,tall,1.);if(aK.y>.5)t*=smoothstep(.3,.7,w1+w4*.6);float bw=aK.x*aK.x*tall;t.x+=bw*(.16*sin(uT*2.2+ss*.35+l*.3)+.10*sin(uT*5.+ss)+.35*exp(-o*.5)*side);t.z+=bw*.14*sin(uT*1.7+l*.5);vec3 transformed=vec3(roadX(ss)+l,roadY(ss)+rise(ss,l)-.02,-ss)+t;
vec3 lo=w0*vec3(.32,.22,.09)+w1*vec3(.07,.17,.02)+w2*vec3(.06,.22,.02)+w3*vec3(.02,.09,.012)+w4*vec3(.30,.17,.05)+w5*vec3(.05,.08,.03),hi=w0*vec3(.72,.55,.28)+w1*vec3(.30,.46,.06)+w2*vec3(.34,.62,.09)+w3*vec3(.20,.46,.06)+w4*vec3(.95,.66,.22)+w5*vec3(.16,.22,.08);vC=mix(lo,hi,aK.x)*(.75+.5*h2);vC=mix(vC,w1*vec3(1.,.72,.02)+w4*vec3(.98,.80,.45)+w0*vec3(.8,.6,.3),aK.y);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vC;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vC;')
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(.05+.20*pow(saturate(dot(-geometryViewDir,directionalLights[0].direction)),3.));\n#endif',
      );
  };
  m.customProgramCacheKey = () => 'crops' + n;
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.receiveShadow = true;
  return o;
}
/* bigger things stand in numbered places along the road. When you pass one it is used again further on */
class Row {
  constructor(meshes, step, count, spot) {
    Object.assign(this, { meshes, step, count, spot, from: null, last: -1 });
  }
  run(S) {
    const a = Math.floor((S - 14) / this.step);
    if (a === this.last) return;
    this.last = a;
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      p = V(),
      z = V();
    const cnt = this.meshes.map(() => 0);
    for (let k = 0; k < this.count; k++) {
      const j = a + k,
        r = rng(((j % Math.round(LOOP / this.step)) + 999) * 7919),
        s = this.spot(j * this.step, r, j);
      if (!s) continue;
      const [ds, l, size, ry = 0, dy = 0, which = 0, lean = 0] = s,
        m = this.meshes[which % this.meshes.length],
        n = cnt[which % this.meshes.length]++,
        S1 = j * this.step + ds;
      p.set(roadX(S1) + l, roadY(S1) + rise(S1, l) + dy, -S1);
      M.compose(p, q.setFromEuler(e.set(0, ry, lean)), z.set(size, size, size));
      for (const o of m) o.setMatrixAt(n, M);
    }
    this.meshes.forEach((m, i) =>
      m.forEach((o) => {
        o.count = cnt[i];
        o.instanceMatrix.needsUpdate = true;
      }),
    );
  }
}
export function props(scene, U, w, low, milestone) {
  const rows = [],
    inst = (g, m, n, sh = true) => {
      const o = new T.InstancedMesh(g, m, n);
      o.frustumCulled = false;
      o.castShadow = sh;
      o.receiveShadow = true;
      scene.add(o);
      return o;
    },
    bark = painted({}),
    P = phase;
  // trees with their feet painted in white and red, as the roads department does
  const band = (g, c1 = '#5a4030') => {
    paint(g, c1, 0.9);
    const p = g.attributes.position,
      c = g.attributes.color,
      a = new T.Color('#f1ead8'),
      b = new T.Color('#b8361f');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < 1.35 && Math.hypot(p.getX(i), p.getZ(i)) < 1) {
        const q = y > 0.5 && y < 0.9 ? b : a;
        c.setXYZ(i, q.r, q.g, q.b);
      }
    }
    return g;
  };
  const leafy = (seed, o, col, size, each, lg = leaf(0.38, 1.05, 0.16, 2)) => {
    const t = tree({ seed, ...o }),
      r = rng(seed),
      L = [],
      q = new T.Object3D(),
      n = Math.min(low ? 380 : 640, Math.floor(t.tips.length * each));
    for (let i = 0; i < n; i++) {
      const [p, d] = t.tips[Math.floor(r() * t.tips.length)],
        s = mix(size[0], size[1], r()),
        g = lg.clone();
      q.position.set(p.x + (r() - 0.5) * 0.7, p.y + (r() - 0.5) * 0.6, p.z + (r() - 0.5) * 0.7);
      q.rotation.set(r() * 2 - 0.4, r() * TAU, r() * 1.4 - 0.7);
      q.scale.setScalar(s);
      q.updateMatrix();
      g.applyMatrix4(q.matrix);
      const c = new T.Color(col[Math.floor(r() * col.length)]);
      paint(g, c, 0.6);
      L.push(g);
    }
    return [band(t.wood), join(L)];
  };
  const lm = thinStuff(w.wind, { color: '#ffffff', colours: true, vary: 0.22, rough: 0.5, back: 1.5 }),
    T1 = [
      leafy(
        3,
        { height: 9, girth: 0.34, levels: 4, spread: 0.62, bare: 0.3 },
        ['#4f7a24', '#3c6a1e', '#6d9430'],
        [0.7, 1.2],
        6,
      ),
      leafy(
        8,
        { height: 8, girth: 0.3, levels: 4, spread: 0.7, bare: 0.27 },
        ['#587f28', '#42701f', '#7a9a34'],
        [0.7, 1.2],
        6,
      ),
    ],
    nT = 34,
    trees = T1.map(([a, b]) => [inst(a, bark, nT), inst(b, lm, nT)]);
  rows.push(
    new Row(trees, 13, 34, (s, r, j) => {
      const p = P(s),
        k = share(1, p) * 0.75 + share(2, p) * 0.55 + share(5, p) * 0.5;
      const L = r() < 0.5;
      return r() < k
        ? [r() * 5, L ? -6.6 - r() * 2.5 : 15.4 + r() * 3, 0.8 + r() * 0.45, r() * TAU, 0, j & 1]
        : null;
    }),
  );
  // thin thorn trees for the dry places
  const kj = leafy(
    12,
    { height: 5, girth: 0.2, levels: 4, spread: 0.95, up: 0.02, bare: 0.34, twist: 0.9 },
    ['#7d8240', '#959a50', '#6a7036'],
    [0.22, 0.42],
    7,
  );
  {
    const g = kj[0],
      c = g.attributes.color,
      p = g.attributes.position,
      q = new T.Color('#6b4a30');
    for (let i = 0; i < p.count; i++) c.setXYZ(i, q.r, q.g, q.b);
  }
  const thorn = [[inst(kj[0], bark, 40), inst(kj[1], lm, 40)]];
  rows.push(
    new Row(thorn, 11, 40, (s, r) => {
      const p = P(s),
        k = share(0, p) * 0.5 + share(4, p) * 0.55,
        L = r() < 0.55;
      return r() < k
        ? [r() * 8, L ? -8 - r() ** 2 * 50 : 17 + r() ** 2 * 50, 0.7 + r() * 0.6, r() * TAU]
        : null;
    }),
  );
  // palms
  const fr = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + (i % 2) * 0.2,
      dr = 0.15 + (i % 3) * 0.42,
      pts = [0, 1, 2, 3, 4].map((k) => {
        const t = k / 4;
        return V(Math.cos(a) * t * 2.5, 0.5 * Math.sin(t * 2.2) - dr * t * t * 1.7, Math.sin(a) * t * 2.5);
      });
    for (let k = 1; k < 16; k++) {
      const t = k / 16,
        c = new T.CatmullRomCurve3(pts),
        p0 = c.getPoint(t),
        d = c.getTangent(t);
      for (const q of [-1, 1]) {
        const g = leaf(0.055, 0.62 * Math.sin(Math.PI * Math.min(0.95, t * 0.8 + 0.16)), 0.1, 2);
        g.rotateX(1.9);
        g.rotateY(-a + Math.PI / 2 + q * 1.05);
        g.translate(p0.x, p0.y, p0.z);
        fr.push(paint(g, k % 2 ? '#4c7d22' : '#6c982e', 0.5));
      }
      void d;
    }
    fr.push(
      paint(
        pipe(pts, (t) => 0.035 * (1 - t * 0.8), 5, 8),
        '#8a8a3a',
      ),
    );
  }
  const crownP = join(fr);
  crownP.translate(0.7, 7.6, 0);
  const trunk = paint(
      pipe(
        [
          [0, -0.2, 0],
          [0.1, 2, 0],
          [0.34, 5, 0],
          [0.7, 7.6, 0],
        ],
        (t) => 0.2 - 0.09 * t + 0.12 * Math.pow(1 - t, 8),
        9,
        26,
      ),
      '#6d5743',
      0.9,
    ),
    nuts = [0, 1, 2, 3].map((i) =>
      paint(at(ball(0.13, 8, 6), 0.7 + Math.cos(i * 1.6) * 0.22, 7.45, Math.sin(i * 1.6) * 0.22), '#7a5a20'),
    );
  const palm = [[inst(join([trunk, ...nuts]), bark, 24), inst(crownP, lm, 24)]];
  rows.push(
    new Row(palm, 17, 26, (s, r) => {
      const p = P(s),
        k = share(2, p) * 0.75 + share(5, p) * 0.25 + share(1, p) * 0.12,
        L = r() < 0.5;
      return r() < k
        ? [r() * 9, L ? -9 - r() * 26 : 18 + r() * 30, 0.85 + r() * 0.45, r() * TAU, 0, 0, (r() - 0.5) * 0.12]
        : null;
    }),
  );
  // tall thin trees that shade the tea
  const oak = leafy(
    21,
    { height: 13, girth: 0.2, levels: 3, spread: 0.5, bare: 0.5, up: 0.2 },
    ['#2d5a2c', '#3f6e36', '#577f45'],
    [0.6, 1.1],
    9,
  );
  const oaks = [[inst(oak[0], bark, 44), inst(oak[1], lm, 44)]];
  rows.push(
    new Row(oaks, 9, 44, (s, r) => {
      const p = P(s),
        L = r() < 0.62;
      return r() < share(3, p) * 0.8
        ? [r() * 7, L ? -7 - r() ** 1.5 * 60 : 17 + r() * 24, 0.75 + r() * 0.5, r() * TAU]
        : null;
    }),
  );
  // tea, in clipped cushions
  const tb = (() => {
      const L = [],
        r = rng(4),
        lg = leaf(0.075, 0.17, 0.1, 1);
      for (let i = 0; i < 130; i++) {
        const a = r() * TAU,
          z = Math.sqrt(r()),
          g = lg.clone();
        g.rotateX(r() * 1.6);
        g.rotateY(r() * TAU);
        g.translate(Math.cos(a) * z * 0.62, 0.62 * Math.pow(1 - z ** 4, 0.5) + 0.02, Math.sin(a) * z * 0.62);
        paint(g, ['#5fa02c', '#3f7d20', '#8bc23c'][i % 3], 0.45);
        L.push(g);
      }
      const c = new T.SphereGeometry(0.62, 10, 5, 0, TAU, 0, Math.PI / 2);
      c.scale(1, 0.95, 1);
      return join([...L, paint(c, '#1c4212', 0.8)]);
    })(),
    nB = low ? 220 : 440,
    tea = [[inst(tb, lm, nB, false)]];
  rows.push(
    new Row(tea, 0.5, nB, (s, r, j) => {
      const p = P(s);
      if (r() > share(3, p) * 0.97) return null;
      const q = j % 8,
        L = q < 6;
      return [
        (r() - 0.5) * 0.3,
        L ? -6 - q * 1.55 - r() * 0.2 : 15.2 + (q - 6) * 1.5,
        1.05 + r() * 0.25,
        r() * TAU,
      ];
    }),
  );
  // poles and their wires, stones that say what is coming
  const pole = join([
      paint(at(can(0.07, 0.11, 7.4, 8), 0, 3.7, 0), '#9a958a', 0.8),
      paint(at(box(1.7, 0.09, 0.09), 0, 6.9, 0), '#8a857a', 0.8),
      ...[-0.75, -0.25, 0.25, 0.75].map((x) =>
        paint(at(can(0.035, 0.05, 0.16, 7), x, 7.02, 0), '#f0efe8', 0.2),
      ),
    ]),
    poles = [[inst(pole, bark, 16)]];
  rows.push(new Row(poles, 45, 16, () => [0, -5.4, 1]));
  const wp = new Float32Array(16 * 4 * 12 * 6),
    wg = new T.BufferGeometry();
  wg.setAttribute('position', new T.BufferAttribute(wp, 3));
  const wires = new T.LineSegments(wg, new T.MeshBasicMaterial({ color: '#17171a' }));
  wires.frustumCulled = false;
  scene.add(wires);
  rows.push({
    last: -1,
    run(S) {
      const a = Math.floor((S - 14) / 45);
      if (a === this.last) return;
      this.last = a;
      let n = 0;
      for (let k = 0; k < 15; k++) {
        const s0 = (a + k) * 45,
          s1 = s0 + 45,
          A = V(roadX(s0) - 5.4, roadY(s0) + rise(s0, -5.4) + 7.1, -s0),
          B = V(roadX(s1) - 5.4, roadY(s1) + rise(s1, -5.4) + 7.1, -s1);
        for (const x of [-0.75, -0.25, 0.25, 0.75])
          for (let i = 0; i < 12; i++)
            for (const t of [i / 12, (i + 1) / 12]) {
              wp[n++] = mix(A.x, B.x, t) + x;
              wp[n++] = mix(A.y, B.y, t) - Math.sin(t * Math.PI) * 0.9;
              wp[n++] = mix(A.z, B.z, t);
            }
      }
      wg.setDrawRange(0, n / 3);
      wg.attributes.position.needsUpdate = true;
    },
  });
  // haystacks, huts, rocks
  const stack = paint(
      turn(
        [
          [0, 3.1],
          [0.12, 2.9],
          [0.7, 2.2],
          [1.25, 1.35],
          [1.35, 0.6],
          [1.1, 0],
          [0, 0],
        ],
        20,
      ),
      '#c79a45',
      0.95,
    ),
    hut = join([
      paint(at(box(4.2, 2.3, 3.4, 0.06), 0, 1.15, 0), '#e8d9b8', 0.9),
      paint(at(box(4.24, 0.5, 3.44), 0, 0.25, 0), '#a8452a', 0.9),
      paint(at(box(0.9, 1.7, 0.06), 0.6, 0.85, 1.72), '#1f5f8a', 0.6),
      paint(at(box(0.6, 0.6, 0.06), -1, 1.35, 1.72), '#1f5f8a', 0.6),
      paint(
        at(
          turn(
            [
              [0, 1.7],
              [0.3, 1.6],
              [3.4, 0],
              [3.3, -0.12],
              [0, -0.1],
            ],
            26,
          ),
          0,
          2.25,
          0,
          0,
          0,
          0,
          [1, 1, 0.85],
        ),
        '#a8803e',
        0.95,
      ),
      ...[...Array(9)].map((_, i) =>
        paint(
          at(box(0.16, 0.16, 0.02), -1.8 + i * 0.45, 0.62, 1.73, 0, 0, Math.PI / 4),
          i % 2 ? '#ffffff' : '#f0b020',
        ),
      ),
    ]);
  const farm = [[inst(stack, bark, 14)], [inst(hut, bark, 14)]];
  rows.push(
    new Row(farm, 31, 18, (s, r, j) => {
      const p = P(s),
        h = r() < 0.4,
        L = r() < 0.5;
      return r() < share(1, p) * 0.6 + share(2, p) * 0.25 + share(0, p) * 0.12 + share(4, p) * 0.12
        ? [
            r() * 14,
            L ? -14 - r() * 26 : 24 + r() * 30,
            h ? 1.05 : 0.8 + r() * 0.5,
            L ? 1.1 + r() * 0.7 : -1.1 - r() * 0.7,
            0,
            h ? 1 : 0,
          ]
        : null;
    }),
  );
  const rk = rock(3, 3, 0.4, 0.7);
  const rocks = [[inst(paint(rk, '#a5542f', 0.9), bark, 40)]];
  rows.push(
    new Row(rocks, 7, 40, (s, r) => {
      const p = P(s),
        L = r() < 0.5;
      return r() < share(4, p) * 0.6 + share(0, p) * 0.12
        ? [r() * 5, L ? -7 - r() ** 2 * 40 : 16 + r() ** 2 * 40, 0.3 + r() ** 3 * 2.4, r() * TAU, -0.1]
        : null;
    }),
  );
  // milestones: white with a yellow cap
  const ms = join([
      paint(at(box(0.62, 0.9, 0.2, 0.05), 0, 0.45, 0), '#f6f3ea', 0.55),
      paint(
        at(
          new T.CylinderGeometry(0.31, 0.31, 0.2, 28, 1, false, Math.PI / 2, Math.PI),
          0,
          0.88,
          0,
          Math.PI / 2,
          0,
          0,
        ),
        '#ffc21a',
        0.5,
      ),
    ]),
    stones = [];
  for (let i = 0; i < 7; i++) {
    const g = new T.Group(),
      m = new T.Mesh(ms, bark),
      f = new T.Mesh(new T.PlaneGeometry(0.58, 0.84), milestone(i));
    f.position.set(0, 0.5, 0.104);
    g.add(m, f);
    m.castShadow = true;
    g.scale.setScalar(1.5);
    scene.add(g);
    stones.push(g);
  }
  rows.push({
    last: -1,
    run(S) {
      const a = Math.floor((S - 5) / 75);
      if (a === this.last) return;
      this.last = a;
      for (let k = 0; k < 7; k++) {
        const j = a + k,
          g = stones[((j % 7) + 7) % 7],
          s = j * 75 + 20;
        g.position.set(roadX(s) - 4.1, roadY(s) + rise(s, -4.1) - 0.05, -s);
        g.rotation.y = 0.22;
      }
    },
  });
  // tea shops: a lit room open to the road, a painted board, a string of bulbs, two charpoys
  const wm = '#ffcf8a',
    shopG = (c1, c2) => {
      const L = [
        paint(at(box(5.2, 0.3, 3.6), 0, 0.15, 0), '#8a7f70', 0.9),
        paint(at(box(5.2, 3.1, 0.14), 0, 1.75, -1.7), wm, 0.8, 0, 0.55),
        paint(at(box(0.16, 3.1, 3.4), -2.5, 1.75, 0), c1, 0.7),
        paint(at(box(0.16, 3.1, 3.4), 2.5, 1.75, 0), c1, 0.7),
        paint(at(box(5.7, 0.14, 4.1), 0, 3.36, 0), '#7a6a58', 0.9),
        paint(at(box(3.6, 1, 0.8), -0.6, 0.8, 1.1), c2, 0.5),
        paint(at(box(3.8, 0.07, 0.95), -0.6, 1.33, 1.1), '#d9cfc0', 0.4),
      ];
      for (let i = 0; i < 9; i++)
        L.push(
          paint(
            at(can(0.1, 0.09, 0.2 + (i % 3) * 0.06, 10), -2.1 + i * 0.36, 1.5, 1.05),
            ['#cfd4da', '#c9141b', '#ffc917'][i % 3],
            0.3,
            i % 3 ? 0 : 1,
          ),
          paint(
            at(box(0.36, 0.3, 0.1), -2 + i * 0.5, 2.5, -1.55),
            ['#1650c4', '#0b9a4e', '#e0218a', '#ffc917'][i % 4],
            0.5,
            0,
            0.2,
          ),
        );
      for (let i = 0; i < 12; i++)
        L.push(
          paint(at(box(0.44, 0.05, 1.2), -2.42 + i * 0.44, 3.02, 2.35, 0.42), i % 2 ? '#f7f1e2' : c2, 0.8),
        );
      for (let i = 0; i < 16; i++)
        L.push(
          paint(
            at(ball(0.06, 7, 5), -2.6 + i * 0.347, 2.72 - 0.12 * Math.abs(Math.sin(i * 0.78)), 2.86),
            ['#ffd98a', '#ff7a4a', '#8adf9a', '#8ab8ff'][i % 4],
            0.4,
            0,
            5,
          ),
        );
      for (const x of [2.1, 4.1])
        L.push(
          paint(at(box(0.95, 0.08, 1.9), x, 0.52, 3.9), '#d9b98a', 0.9),
          ...[
            [-0.4, -0.85],
            [0.4, -0.85],
            [-0.4, 0.85],
            [0.4, 0.85],
          ].map(([a, b]) => paint(at(can(0.035, 0.035, 0.5, 6), x + a, 0.26, 3.9 + b), '#7a4a26')),
        );
      return join(L);
    };
  const boards = milestone.shops(),
    shop = (g, i) => {
      const f = new T.PlaneGeometry(4.6, 1.05);
      f.translate(0, 4.0, 1.9);
      const o = inst(f, boards[i], 8, false);
      return [inst(g, shopM, 8), o];
    },
    shopM = painted({ glow: 1 });
  w.shopM = shopM;
  w.shopB = boards;
  const town = [
    shop(shopG('#2f8f8a', '#c9141b'), 0),
    shop(shopG('#e0a030', '#1650c4'), 1),
    shop(shopG('#c55a86', '#0b7a43'), 2),
  ];
  rows.push(
    new Row(town, 7, 18, (s, r, j) => {
      const p = P(s),
        L = j % 2 === 0;
      return r() < (share(5, p) > 0.5 ? 0.85 : share(1, p) > 0.5 || share(4, p) > 0.5 ? 0.08 : 0)
        ? [
            r() * 2,
            L ? -10.2 - r() * 1.6 : 19 + r() * 2,
            1,
            L ? 0.5 : -0.5,
            0.1,
            j % 3 < 0 ? (j % 3) + 3 : j % 3,
          ]
        : null;
    }),
  );
  // street lamps for the town
  const lamp = join([
      paint(at(can(0.05, 0.09, 6.4, 8), 0, 3.2, 0), '#4a4a52', 0.6),
      paint(
        pipe(
          [
            [0, 6.3, 0],
            [0.3, 6.9, 0],
            [1.4, 7.05, 0],
          ],
          0.04,
          6,
          8,
        ),
        '#4a4a52',
        0.6,
      ),
    ]),
    glowM = new T.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb050', emissiveIntensity: 0 }),
    lamps = [
      [
        inst(lamp, bark, 12),
        inst(at(ball(0.2, 10, 8), 1.4, 6.95, 0, 0, 0, 0, [1.3, 0.5, 0.8]), glowM, 12, false),
      ],
    ];
  rows.push(new Row(lamps, 28, 24, (s) => (share(5, P(s)) > 0.5 ? [6, -3.9, 1] : null)));
  w.lampGlow = glowM;
  return {
    run(S) {
      for (const r of rows) r.run(S);
    },
    reset() {
      for (const r of rows) r.last = -1;
    },
  };
}
/* the light through the day */
const D = (az, el) => {
  const a = (az * Math.PI) / 180,
    e = (el * Math.PI) / 180;
  return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
};
export const DAY = [
  {
    d: D(38, 25),
    sun: [1, 0.78, 0.5],
    pow: 6,
    zen: [0.03, 0.22, 0.72],
    hor: [0.74, 0.8, 0.84],
    low: [0.42, 0.27, 0.15],
    glow: [0.5, 0.3, 0.15],
    cloud: 0.44,
    cC: [1.7, 1.25, 1.02],
    cD: [0.86, 0.66, 0.66],
    fog: [0.96, 0.78, 0.62, 0.0008],
    env: 0.8,
    expo: 1.0,
    stars: 0,
    moon: 0,
    head: 0,
    wet: 0,
    ridge: [0.085, 0.56, 0.24, 0.16],
    warm: 0.3,
  },
  {
    d: D(-42, 52),
    sun: [1, 0.95, 0.84],
    pow: 5.6,
    zen: [0.035, 0.19, 0.66],
    hor: [0.5, 0.74, 0.98],
    low: [0.34, 0.3, 0.1],
    glow: [0.3, 0.28, 0.2],
    cloud: 0.56,
    cC: [1.25, 1.22, 1.18],
    cD: [0.56, 0.66, 0.82],
    fog: [0.6, 0.78, 0.95, 0.0011],
    env: 0.85,
    expo: 0.95,
    stars: 0,
    moon: 0,
    head: 0,
    wet: 0,
    ridge: [0.035, 0.3, 0.46, 0.62],
    warm: 0,
  },
  {
    d: D(-20, 60),
    sun: [0.75, 0.85, 1],
    pow: 1.0,
    zen: [0.13, 0.17, 0.22],
    hor: [0.4, 0.46, 0.48],
    low: [0.12, 0.15, 0.1],
    glow: [0.02, 0.02, 0.02],
    cloud: 1,
    cC: [0.5, 0.55, 0.6],
    cD: [0.13, 0.16, 0.2],
    fog: [0.42, 0.49, 0.51, 0.0085],
    env: 1.35,
    expo: 1.15,
    stars: 0,
    moon: 0,
    head: 1.2,
    wet: 1,
    ridge: [0.1, 0.3, 0.37, 0.4],
    warm: 0,
  },
  {
    d: D(-34, 34),
    sun: [1, 0.9, 0.7],
    pow: 5.2,
    zen: [0.05, 0.22, 0.64],
    hor: [0.6, 0.8, 0.95],
    low: [0.12, 0.2, 0.07],
    glow: [0.35, 0.3, 0.2],
    cloud: 0.58,
    cC: [1.2, 1.12, 1.05],
    cD: [0.46, 0.55, 0.7],
    fog: [0.62, 0.78, 0.88, 0.0022],
    env: 0.9,
    expo: 1.0,
    stars: 0,
    moon: 0,
    head: 0,
    wet: 0.3,
    ridge: [0.17, 0.16, 0.32, 0.4],
    warm: 0.1,
  },
  {
    d: D(196, 9),
    sun: [1, 0.5, 0.2],
    pow: 4.2,
    zen: [0.13, 0.12, 0.4],
    hor: [1.15, 0.36, 0.13],
    low: [0.26, 0.1, 0.06],
    glow: [1.0, 0.4, 0.1],
    cloud: 0.5,
    cC: [1.5, 0.55, 0.28],
    cD: [0.42, 0.16, 0.32],
    fog: [0.8, 0.3, 0.18, 0.0014],
    env: 1.25,
    expo: 1.1,
    stars: 0.05,
    moon: 0,
    head: 1.6,
    wet: 0,
    ridge: [0.08, 0.32, 0.1, 0.18],
    warm: 0.3,
  },
  {
    d: D(160, 38),
    sun: [0.45, 0.6, 1],
    pow: 1.0,
    zen: [0.01, 0.016, 0.05],
    hor: [0.055, 0.06, 0.115],
    low: [0.02, 0.018, 0.02],
    glow: [0.0, 0.0, 0.01],
    cloud: 0.25,
    cC: [0.1, 0.12, 0.19],
    cD: [0.02, 0.022, 0.045],
    fog: [0.055, 0.055, 0.095, 0.0035],
    env: 1.5,
    expo: 1.35,
    stars: 0.75,
    moon: 1,
    head: 5,
    wet: 0,
    ridge: [0.05, 0.012, 0.014, 0.032],
    warm: 0.2,
  },
];
export function hour(p, out = {}) {
  const a = Math.floor(p - 0.5 + 6) % 6,
    b = (a + 1) % 6,
    t = smooth(0.3, 0.72, (p - 0.5 + 6) % 1);
  for (const k in DAY[0]) {
    const x = DAY[a][k],
      y = DAY[b][k];
    out[k] = Array.isArray(x) ? x.map((v, i) => mix(v, y[i], t)) : mix(x, y, t);
  }
  return out;
}
