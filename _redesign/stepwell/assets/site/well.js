/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stone. The walls, the stairs and the name are all cut from one set of courses.
import * as T from './kit/three.min.js';
import { stuff } from './kit/look.js';
import { mix, rng } from './kit/shape.js';
import { V, box, join, mesh, Many, sheet } from './kit/geo.js';
import { GLYPH } from './kit/strokes.js';
import { still, twice } from './lighter.js';

// the well narrows by one ledge every floor. A course is a third of a metre, a stone is about one metre
export const R = 24,
  N = 11,
  DH = 2,
  LED = 1.35,
  UW = 3.6,
  HALL = 9.2,
  FLOOR = -N * DH,
  ROW = 1 / 3,
  OUT = 1.12,
  SET = 0.4,
  half = (k) => R - k * LED;
const BL = 1.1,
  shift = (row) => 0.5 * (((row % 2) + 2) % 2) + 0.13 * Math.sin(row * 7);

/* The name. Every letter is worked out one course at a time: where its strokes are at that height, the ledge was never cut away. */
const NAME = { words: [], tops: new Map() };
export function carve(words) {
  NAME.words = words.filter((word) => word.text).map(plot);
  NAME.tops.clear();
  for (const w of NAME.words)
    for (const c of w.courses)
      for (const [a, b] of c.runs) {
        const k = c.k;
        let t = NAME.tops.get(k);
        if (!t) {
          NAME.tops.set(k, (t = new Float32Array(480).fill(-99)));
          t.face = w.face(k);
        }
        for (let i = Math.ceil((a + 24) * 10); i < (b + 24) * 10; i++) t[i] = Math.max(t[i], c.y + ROW);
      }
  return NAME.words;
}
function plot({ text, top, floors, width, weight, gap, skip = 0 }) {
  // top: which floor it starts on. skip: courses left out above it
  weight = Math.min(weight, (width * 0.43) / text.length);
  gap = Math.min(gap, (width * 0.18) / text.length);
  const rows = floors * 6 - skip,
    H = rows * ROW,
    gl = [...text].map((c) => [c, ...GLYPH[c]]),
    sum = gl.reduce((a, g) => a + g[1], 0),
    sx = (width - gl.length * weight - (gl.length - 1) * gap) / sum,
    y0 = -top * DH - skip * ROW,
    courses = Array.from({ length: rows }, (_, r) => {
      const y = y0 - (r + 1) * ROW;
      return { y, k: Math.floor(-(y + ROW / 2) / DH), runs: [] };
    });
  let x = -width / 2;
  const spans = [];
  for (const [c, w, strokes] of gl) {
    const seg = [],
      P = ([a, b]) => [a * sx + weight / 2, b * (H - weight) + weight / 2];
    for (const s of strokes)
      for (let i = 1; i < s.length; i++) {
        let a = P(s[i - 1]),
          b = P(s[i]);
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          ux = (b[0] - a[0]) / l,
          uy = (b[1] - a[1]) / l,
          edge = (v) => v < 0.001 || v > 0.999;
        if (Math.abs(uy) > 0.5 && s.length < 9) {
          if (edge(s[i - 1][1])) a = [a[0] - ux * weight, a[1] - uy * weight];
          if (edge(s[i][1])) b = [b[0] + ux * weight, b[1] + uy * weight];
        }
        seg.push([a, b, i === 1, i === s.length - 1]);
      }
    const wide = w * sx + weight,
      tight = 'NPRGEDB'.includes(c);
    const near = (px, py) => {
      let m = 9;
      for (const [a, b, first, last] of seg) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          ux = (b[0] - a[0]) / l,
          uy = (b[1] - a[1]) / l,
          qx = px - a[0],
          qy = py - a[1],
          t = qx * ux + qy * uy,
          n = Math.abs(qx * uy - qy * ux),
          e = Math.max(-t, t - l),
          d = e <= 0 ? n : (t < 0 ? first : last) ? Math.max(n, e) : Math.hypot(n, e);
        if (d < m) m = d;
      }
      return m;
    };
    for (const q of courses) {
      const py = q.y + ROW / 2 - (y0 - H);
      let on = null;
      for (let i = -40; i <= Math.ceil(wide / 0.025) + 40; i++) {
        const px = i * 0.025,
          ok =
            i < Math.ceil(wide / 0.025) + 40 &&
            (!tight || (px >= 0 && px <= wide)) &&
            near(px, py) < weight / 2;
        if (ok && on == null) on = px;
        if (!ok && on != null) {
          if (px - on > 0.12) q.runs.push([x + on, x + px]);
          on = null;
        }
      }
    }
    spans.push([x, x + wide, c]);
    x += wide + gap;
  }
  const last = top + floors - 1;
  return {
    text,
    courses,
    spans,
    width,
    y0,
    y1: y0 - H,
    top,
    floors,
    face: (k) => half(last) - OUT + (last - k) * SET,
  }; // a letter is one upright piece that steps back a little at every floor
}
// how high the stone is at a place: the flights and the letters are part of it
export function stone(x, z) {
  const ax = Math.abs(x),
    az = Math.abs(z),
    m = Math.max(ax, az),
    al = az > ax ? x : z;
  if (m >= R) return 0;
  const k = Math.min(N, Math.floor((R - m) / LED));
  if (k >= N) return FLOOR;
  const base = -(k + 1) * DH,
    inn = half(k) - m;
  if (z < 0 && az >= ax) {
    for (let j = 0; j <= k; j++) {
      const t = NAME.tops.get(j);
      if (t && m >= t.face) {
        const v = t[Math.floor((x + 24) * 10)];
        if (v > base) return v;
      }
    }
    if (NAME.words.some((w) => k >= w.top && k < w.top + w.floors && ax < w.width / 2 + 0.3)) return base;
  }
  if (inn < 0.62 && !(x > ax - 0.01 && ax >= az && az < HALL)) {
    const off = ((k % 2) * UW) / 2,
      q = ((((al + off) % UW) + UW) % UW) - UW / 2,
      a = Math.abs(q);
    if (a < 1.8) return base + DH * (1 - (a < 0.24 ? 0 : Math.min(6, Math.ceil((a - 0.24) / 0.26))) / 7);
  }
  return base;
}

// where the front of the stone is on one side, one floor, one place along it
export function lipAt(s, k, x) {
  if (s === 0) {
    const t = NAME.tops.get(k),
      v = t && t[Math.floor((x + 24) * 10)];
    if (v > -98) return t.face - 0.06;
    if (NAME.words.some((w) => k >= w.top && k < w.top + w.floors && Math.abs(x) < w.width / 2 + 1.9))
      return half(k) - 0.08;
  }
  return half(k) - 0.7;
}
export const names = () => NAME.words;

/* What the weather has done to it. W is the place, G the way the stone faces, c its colour, h how high the grain stands, o how shut in it is. */
export const U = {
  uLevel: { value: -17 },
  uWet: { value: 0 },
  uGreen: { value: 0 },
  uLamp: { value: 0 },
  uDust: { value: 0 },
  uT: { value: 0 },
  uSunny: { value: 1 },
  uName: { value: [new T.Vector4(), new T.Vector4()] },
  uDye: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 99, 0, 1)) },
  uDyeC: { value: Array.from({ length: 8 }, () => new T.Vector4()) },
};
export const HEAD = `uniform float uLevel,uWet,uGreen,uLamp,uDust,uT,uSunny;uniform vec4 uName[2],uDye[8],uDyeC[8];float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// some joints are so fine that they do not show: two stones read as one long one
float gone(float i,float r){return step(hs(vec2(i,r)*1.37),.36)*step(.36,hs(vec2(i-1.,r)*1.37));}
float web(vec2 p,float t){float a=wn(vec3(p*1.1+vec2(t*.3,-t*.17),t*.4)),b=wn(vec3(p*1.7-vec2(t*.22,t*.12)+a*.9,t*.5+7.)),r=1.-abs(a+b-1.)*1.5;return pow(max(r,0.),7.);}`;
export const WELL = (
  name = false,
) => `float ax=abs(W.x),az=abs(W.z),m=max(ax,az),up=smoothstep(.55,.95,G.y),inside=step(m,${R + 0.1})*step(W.y,-.01),fw=length(fwidth(W))*.6;
float al=G.y>.6?(ax>az?W.z:W.x):(abs(G.x)>abs(G.z)?W.z:W.x),row=floor(W.y*3.+.002),cx=al/${BL}+.5*mod(row,2.)+.13*sin(row*7.);float r0=up>.5?floor(m*1.4)+90.:row,i0=floor(cx),lost=gone(i0,r0),side=step(.5,fract(cx));vec2 id=vec2(i0-lost,r0);float bq=hs(id),bq2=hs(id+7.3);
c*=mix(vec3(1.1,.93,.8),vec3(.83,.93,1.03),bq)*(.74+.5*bq2);
${name ? 'c=mix(c,vec3(.93,.78,.56)*(.84+.24*bq2),.68*smoothstep(.12,.5,h*.6+.55*wn(W*1.1)));' : ''}
float hy=fract(-W.y*.5+.0005),k=floor(-W.y*.5-.002);
vec2 f=vec2((.5-abs(fract(cx)-.5))*${BL},(.5-abs(fract(W.y*3.+.002)-.5))/3.);float wd=.006+.013*wn(W*2.3),jx=(1.-smoothstep(wd,wd+.012+fw,f.x))*(1.-mix(lost,gone(i0+1.,r0),side)),j=up>.5?jx:max(jx,1.-smoothstep(wd,wd+.012+fw,f.y));j*=wd/(wd+fw*.7);c*=1.-.58*j*(.6+.6*wn(W*3.1));o*=1.-.5*j;
float big=wn(W*.35),run=wn(vec3(al*2.6,W.y*.22,m*.6)),stain=smoothstep(.46,.78,run*.75+.25*big)*(1.-up)*mix(1.,.35,hy);c=mix(c,c*vec3(.30,.27,.26),stain*${name ? '.55' : '.8'});
c=mix(c,c*1.22+vec3(.05,.035,.02),up*smoothstep(.3,.8,wn(W*1.7)));
${name ? '' : `for(int i=0;i<2;i++){vec4 b=uName[i];float s=smoothstep(b.x+.5,b.x-.4,ax)*step(b.y-.02,W.y)*step(W.y,b.z-.02)*step(W.z,-9.)*step(ax,az);c*=mix(1.,mix(.26,.5,up),s);c=mix(c,vec3(.035,.05,.018),s*.35*smoothstep(.4,.7,wn(W*1.3)));o*=mix(1.,.72,s);}`}
float over=W.y-uLevel,age=clamp(over/9.,0.,1.);
if(inside>.5){float ln=0.;for(int i=0;i<4;i++){float y=-10.35-float(i)*1.9-.7*sin(float(i)*4.1)+.10*wn(vec3(al*.7,float(i)*9.,m))-W.y;ln+=smoothstep(.07+fw,.0,abs(y))*(.5+.5*wn(vec3(al*3.,float(i),1.)));}c=mix(c,vec3(.62,.56,.46),clamp(ln,0.,1.)*.42*(1.-up)*(1.-uGreen));
float alg=smoothstep(.95,.1,age+.35*(wn(W*vec3(.7,.35,.7))-.5));c=mix(c,vec3(.055,.085,.028)*(.6+.9*h),alg*.62*mix(1.,.6,up));}
float g=uGreen*smoothstep(.35,.75,wn(W*.9)*.55+.45*wn(W*4.))*mix(.6,1.,up)+.55*smoothstep(.62,.8,wn(W*1.1+3.)*.6+.4*wn(W*5.))*smoothstep(.55,1.,hy)*inside*(1.-up);c=mix(c,vec3(.05,.10,.018)*(.6+.9*h),clamp(g,0.,1.)*.85);
float tide=smoothstep(1.1,.0,over);c=mix(c,vec3(.035,.05,.022),tide*.75);float wet=max(uWet*mix(.55,1.,up),tide);c*=1.-.45*wet;rough=mix(rough,.2+.35*(1.-h),wet*.85);
c=mix(c,vec3(.66,.45,.25),uDust*up*smoothstep(.2,.7,wn(W*.6)));
for(int i=0;i<8;i++){vec4 d=uDye[i];float e=length((W-d.xyz)*vec3(1.,.8,1.));if(e<d.w){float s=smoothstep(d.w,d.w*.25,e+d.w*.75*(wn(W*2.2+float(i)*5.)-.5));c=mix(c,uDyeC[i].rgb*(.6+.5*h),s*uDyeC[i].a);}}
float nr=smoothstep(8.5,.3,over)*step(0.,over)*inside;glow+=c*nr*uSunny*(vec3(.13,.24,.13)*.7+vec3(1.,1.25,.72)*web(vec2(al,W.y+m*.6)*1.5,uT)*(1.-up)*smoothstep(6.,.5,over)*.75);
float under=step(over,0.)*exp(over*.16)*inside;if(under>0.)glow+=c*under*uSunny*vec3(.55,1.35,.85)*web((W.xz+vec2(W.y*.35))*.95,uT)*(.35+.65*up+.4*abs(G.z))*1.5;
${name ? `if(uLamp>0.)for(int i=0;i<2;i++){vec2 e=W.xy-(i==0?vL4.xy:vL4.zw)-vec2(0.,.10);float d=dot(e,e),fl=.8+.2*sin(uT*9.+vL4.x*5.3+float(i)*2.);glow+=c*vec3(3.4,1.32,.34)*uLamp*fl/(.05+d*2.4)*.15;}` : ''}
if(uLamp>0.&&W.y<.3${name ? '&&up>2.' : ''}){vec3 e=vec3(m-(${R}.-k*${LED}-.98),W.y+(k+1.)*2.-.16,(fract(al/1.2)-.5)*1.2);float d=dot(e,e),fl=.8+.2*sin(uT*9.+floor(al/1.2)*5.3+k*3.);glow+=c*vec3(3.4,1.32,.34)*uLamp*fl/(.045+d*2.6)*.16*step(uLevel,W.y+.1);}`;

// two short flights that meet at a landing. Only the sides you can see, with a worn front edge. C is how worn
function flight(C) {
  const P = [],
    N3 = [],
    I = [],
    Z = 0.62,
    h = (i) => (Math.abs(i) > 6 ? 0 : DH * (1 - Math.abs(i) / 7)),
    q = (a, b, c, d, n) => {
      const v = P.length / 3;
      P.push(...a, ...b, ...c, ...d);
      for (let i = 0; i < 4; i++) N3.push(...n);
      I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    },
    d = Math.SQRT1_2;
  for (let i = -6; i <= 6; i++) {
    const s = Math.sign(i),
      x = i ? s * (0.24 + (Math.abs(i) - 0.5) * 0.26) : 0,
      w = i ? 0.13 : 0.24,
      x0 = x - w,
      x1 = x + w,
      y = h(i);
    q([x0, 0, Z], [x1, 0, Z], [x1, y - C, Z], [x0, y - C, Z], [0, 0, 1]);
    if (C) q([x0, y - C, Z], [x1, y - C, Z], [x1, y, Z - C], [x0, y, Z - C], [0, d, d]);
    q([x0, y, Z - C], [x1, y, Z - C], [x1, y, 0], [x0, y, 0], [0, 1, 0]);
    for (const e of i ? [s] : [-1, 1]) {
      const X = x + e * w,
        l = h(i + e),
        a = [X, l, Z - C],
        b = [X, l, 0],
        c = [X, y - C, 0],
        f = [X, y - C, Z - C];
      e > 0 ? q(a, b, c, f, [1, 0, 0]) : q(b, a, f, c, [-1, 0, 0]);
      if (!C) continue;
      q(
        ...(e > 0
          ? [
              [X, y - C, Z - C],
              [X, y - C, 0],
              [X - C, y, 0],
              [X - C, y, Z - C],
            ]
          : [
              [X, y - C, 0],
              [X, y - C, Z - C],
              [X + C, y, Z - C],
              [X + C, y, 0],
            ]),
        [e * d, d, 0],
      );
      q(
        ...(e > 0
          ? [
              [X - C, l, Z],
              [X, l, Z - C],
              [X, y - C, Z - C],
              [X - C, y - C, Z],
            ]
          : [
              [X, l, Z - C],
              [X + C, l, Z],
              [X + C, y - C, Z],
              [X, y - C, Z - C],
            ]),
        [e * d, 0, d],
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N3), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  g.setIndex(I);
  return g;
}

// the parts of a worn block that show when its back is against something. hid: which of its right, left, top and bottom have a
// neighbour; of those only the worn front edge is left
function showing(g, worn, hid = []) {
  const p = g.attributes.position,
    I = g.index.array,
    keep = [];
  g.computeBoundingBox();
  const back = g.boundingBox.min.z + worn - 1e-4,
    front = g.boundingBox.max.z - worn + 1e-4;
  for (let i = 0; i < I.length; i += 3) {
    const t = [I[i], I[i + 1], I[i + 2]],
      z = t.map((v) => p.getZ(v));
    if (Math.min(...z) > back && (!hid[Math.floor(t[0] / 16)] || Math.max(...z) > front)) keep.push(...t);
  }
  return keep;
}
// the same block with square edges
const square = (w = 1, h = 1, d = 1) => {
  const g = new T.BoxGeometry(w, h, d);
  g.setIndex([...g.index.array.slice(0, 30)]);
  return g;
};

export function* well(w) {
  const { look, scene } = w,
    r = rng(9);
  const tile = (w.tile = look.tile({
    size: w.phone ? 512 : 1024,
    bump: 1,
    height:
      'h=.03*(tf(p,6.)-.5)+.014*tf(p*vec2(1.,3.),9.);vec3 k=cells(p,34.);h-=.007*smoothstep(.22,.0,k.y)*step(.6,k.z);h+=.004*tn(p*230.,230.);h-=.006*smoothstep(.62,.8,tf(p,24.));',
    colour:
      'c=mix(vec3(.36,.235,.135),vec3(.62,.45,.275),tf(p,7.));c=mix(c,vec3(.55,.33,.20),.55*smoothstep(.5,.8,tf(p.yx+.3,13.)));c=mix(c,vec3(.42,.39,.34),.6*smoothstep(.52,.8,tf(p+.6,9.)));c*=.72+.54*tn(p*190.,190.);c=mix(c,vec3(.16,.09,.06),.55*smoothstep(.62,.75,tf(p,30.)));rough=.92;',
  }));
  const mat = (w.stoneMat = stuff(tile, {
      scale: 0.3,
      extra: WELL(),
      head: HEAD,
      uniforms: U,
      vary: 0.3,
      key: 'well',
    })),
    let2 = (w.letterMat = stuff(tile, {
      scale: 0.3,
      tint: [1.42, 1.36, 1.28],
      extra: WELL(true),
      head: HEAD + 'varying vec4 vL4;',
      vhead: 'attribute vec4 aL;varying vec4 vL4;',
      vert: 'vL4=aL;',
      uniforms: U,
      vary: 0.2,
      key: 'name',
    }));
  yield;

  /* the pit */
  const g = [],
    quad = (a, b, c, d, n = 12) =>
      sheet(n, 2, (u, v) => [0, 1, 2].map((i) => mix(mix(a[i], b[i], u), mix(d[i], c[i], u), v)));
  for (let k = 0; k < N; k++) {
    const a = half(k),
      b = half(k + 1),
      y = -k * DH,
      z = y - DH;
    for (let s = 0; s < 4; s++) {
      const t = (x, h, q) =>
        [
          [x, h, -q],
          [q, h, x],
          [-x, h, q],
          [-q, h, -x],
        ][s];
      g.push(
        quad(t(-a, z, a), t(a, z, a), t(a, y, a), t(-a, y, a)),
        quad(t(-b, z, b), t(b, z, b), t(a, z, a), t(-a, z, a)),
      );
    }
  }
  g.push(
    quad(
      [-half(N), FLOOR, half(N)],
      [half(N), FLOOR, half(N)],
      [half(N), FLOOR, -half(N)],
      [-half(N), FLOOR, -half(N)],
    ),
  );
  scene.add(mesh(join(g), mat));
  yield;
  const spin = [0, -Math.PI / 2, Math.PI, Math.PI / 2],
    put = (s, x, a) =>
      [
        [x, -a],
        [a, x],
        [-x, a],
        [-a, -x],
      ][s],
    inWord = (s, x, k, pad) =>
      s === 0 &&
      NAME.words.some((q) => k >= q.top && k < q.top + q.floors && Math.abs(x) < q.width / 2 + pad);
  const stairs = flight(0.035),
    cut = stairs.index.count,
    unit = join([stairs, flight(0)]),
    edge = box(1.07, 0.15, 0.4, 0.035, 1);
  edge.setIndex(showing(edge, 0.035, [1, 1, 0, 1]));
  const worn = edge.index.count,
    lipG = join([edge, square(1.07, 0.15, 0.4)]);
  // one lot for each side of the well, so that the side behind you isn't drawn
  const side = (g, n, each) =>
    [0, 1, 2, 3].map((s) => {
      const m = new Many(g, mat, 440);
      each(s, m);
      scene.add(m.done().mesh);
      return still(w, twice(w, m.mesh, n));
    });
  w.flights = side(unit, cut, (s, flights) => {
    for (let k = 0; k < N; k++) {
      const a = half(k),
        off = ((k % 2) * UW) / 2;
      for (let x = -Math.ceil(a / UW) * UW + UW / 2 - off; x < a; x += UW) {
        if (Math.abs(x) > a - 1.75 || (s === 1 && Math.abs(x) < HALL + 1) || inWord(s, x, k, 1.9)) continue;
        const p = put(s, x, a);
        flights.put(p[0], -(k + 1) * DH, p[1], 0, spin[s]);
      }
    }
  });
  yield;
  side(lipG, worn, (s, lip) => {
    for (let k = 0; k < N; k++) {
      const a = half(k + 1);
      for (let x = -a + 0.5; x < a; x += 1.1) {
        if (s === 1 && Math.abs(x) < HALL) continue;
        const p = put(s, x + (r() - 0.5) * 0.02, a + 0.14 + (r() - 0.5) * 0.03);
        lip.put(
          p[0],
          -(k + 1) * DH - 0.055 + (r() - 0.5) * 0.018,
          p[1],
          (r() - 0.5) * 0.02,
          spin[s] + (r() - 0.5) * 0.02,
          (r() - 0.5) * 0.012,
        );
      }
    }
  });
  yield;

  /* the letters, stone by stone. The joints fall where the wall's joints fall */
  const block = box(1, 1, 1, 0.05, 1),
    bp = block.attributes.position.array,
    bn = block.attributes.normal.array,
    P = [],
    Nn = [],
    Ix = [],
    Lm = [],
    parts = Array.from({ length: 16 }, (_, i) =>
      showing(
        block,
        0.05,
        [1, 2, 4, 8].map((b) => i & b),
      ),
    ),
    plain = square(),
    pp = plain.attributes.position.array,
    pn = plain.attributes.normal.array,
    slabs = [];
  w.homes = [];
  for (let i = 0; i < 26; i++) w.homes.push(V((r() - 0.5) * 40, 0.53, i % 2 ? 24.55 : -24.55));
  w.steps = [];
  for (const q of NAME.words) {
    q.lamps = [];
    q.courses.forEach((c, i) => {
      const above = q.courses[i - 1]?.runs || [];
      for (const [a, b] of c.runs) {
        let free = [[a, b]];
        for (const [p, e] of above)
          free = free.flatMap(([m, n]) =>
            e <= m || p >= n
              ? [[m, n]]
              : [
                  [m, p],
                  [e, n],
                ].filter((v) => v[1] - v[0] > 0.06),
          );
        for (const [m, n] of free) {
          const l = n - m,
            k = Math.max(1, Math.round(l / 0.85));
          for (let j = 0; j < k; j++) {
            const x = m + (l * (j + 0.5)) / k,
              y = c.y + ROW;
            if (q.lamps.every((o) => Math.hypot(o[0] - x, o[1] - y) > 0.56)) {
              q.lamps.push([x, y]);
              w.steps.push([x, y, -q.face(c.k) - 0.1]);
            }
          }
        }
      }
    });
  }
  for (const q of NAME.words) {
    U.uName.value[NAME.words.indexOf(q)].set(q.width / 2, q.y1, q.y0, 0);
    // every stone gets its size and its missing corners first: what shows of one depends on what its neighbours lost
    for (const c of q.courses) {
      c.laid = [];
      const row = Math.round(c.y * 3),
        sh = shift(row),
        z0 = -half(c.k);
      for (const [a, b] of c.runs) {
        const cuts = [a];
        for (let j = Math.ceil(a / BL + sh); ; j++) {
          const x = (j - sh) * BL;
          if (x > b - 0.24) break;
          if (x > a + 0.24) cuts.push(x);
        }
        cuts.push(b);
        for (let i = 1; i < cuts.length; i++) {
          const x0 = cuts[i - 1],
            x1 = cuts[i],
            L = x1 - x0 - 0.008,
            H = ROW - 0.006,
            D = half(c.k) - q.face(c.k) + 0.1 + (r() - 0.5) * 0.04,
            R0 = 0.022 + r() * 0.016,
            chip = Array.from({ length: 8 }, () => (r() < 0.22 ? 0.015 + r() * r() * 0.11 : r() * 0.01)),
            v0 = P.length / 3,
            mx = (x0 + x1) / 2,
            near = q.lamps
              .map((o) => [Math.hypot(o[0] - mx, o[1] - c.y - 0.2), o])
              .sort((m, n) => m[0] - n[0]),
            l1 = near[0]?.[1] || [99, 99],
            l2 = near[1]?.[1] || l1; // each corner is worn by a different amount
          for (let v = 0; v < bp.length; v += 3) {
            const s = [0, 1, 2].map((n) => Math.sign(bp[v + n])),
              e = [L, H, D].map((l, n) => {
                const t = Math.abs(bp[v + n]),
                  k = (0.5 - t) / 0.05;
                return s[n] * (l / 2 - Math.min(1, k) * R0);
              }),
              id = (s[0] > 0 ? 1 : 0) | (s[1] > 0 ? 2 : 0) | (s[2] > 0 ? 4 : 0),
              m = chip[id] * (s[2] > 0 ? 1 : 0);
            P.push(
              (x0 + x1) / 2 + e[0] - s[0] * m,
              c.y + ROW / 2 + e[1] - s[1] * m * 0.5,
              z0 - 0.1 + D / 2 + e[2] - m * 0.8,
            );
            Nn.push(bn[v], bn[v + 1], bn[v + 2]);
            Lm.push(l1[0], l1[1], l2[0], l2[1]);
          }
          c.laid.push({ x0, x1, chip, v0, first: i === 1, last: i === cuts.length - 1 });
          slabs.push([(x0 + x1) / 2, c.y + ROW / 2, z0 - 0.1 + D / 2, L, H, D, ...l1, ...l2]);
        }
        if (c === q.courses[0])
          for (let x = a + 0.2; x < b - 0.15; x += 0.3 + r() * r() * 1.8)
            w.homes.push(V(x, c.y + ROW + 0.1, -q.face(c.k) - 0.12 - r() * r() * 2));
      }
    }
    const tight = (o, ...at) => at.every((n) => o.chip[n] < 0.02),
      meets = (o, c, d, ...at) =>
        d?.k === c.k &&
        d.runs.some(([a, b]) => a < o.x0 && b > o.x1) &&
        d.laid.every((e) => e.x1 < o.x0 || e.x0 > o.x1 || tight(e, ...at));
    q.courses.forEach((c, n) =>
      c.laid.forEach((o, i) => {
        const hid =
          (!o.last && tight(o, 5, 7) && tight(c.laid[i + 1], 4, 6) ? 1 : 0) |
          (!o.first && tight(o, 4, 6) && tight(c.laid[i - 1], 5, 7) ? 2 : 0) |
          (tight(o, 6, 7) && meets(o, c, q.courses[n - 1], 4, 5) ? 4 : 0) |
          (tight(o, 4, 5) && meets(o, c, q.courses[n + 1], 6, 7) ? 8 : 0);
        for (const m of parts[hid]) Ix.push(m + o.v0);
      }),
    );
    yield;
  }
  const real = Ix.length;
  for (const [x, y, z, L, H, D, ...lamp] of slabs) {
    const v0 = P.length / 3;
    for (let v = 0; v < 60; v += 3) {
      P.push(x + pp[v] * L, y + pp[v + 1] * H, z + pp[v + 2] * D);
      Nn.push(pn[v], pn[v + 1], pn[v + 2]);
      Lm.push(...lamp);
    }
    for (const n of plain.index.array) Ix.push(n + v0);
  }
  const lg = new T.BufferGeometry();
  lg.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  lg.setAttribute('normal', new T.BufferAttribute(new Float32Array(Nn), 3));
  lg.setAttribute('uv', new T.BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  lg.setAttribute('aL', new T.BufferAttribute(new Float32Array(Lm), 4));
  lg.setIndex(Ix);
  const letters = mesh(lg, let2);
  scene.add(letters);
  still(w, twice(w, letters, real));
}
