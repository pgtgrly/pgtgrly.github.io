/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brush. A stroke is a path with pressure; here it becomes a ribbon, and the shader works out, hair by hair, where ink still touches the paper: full and wet at the start, streaked with white as the brush runs dry, ragged where it lifts.
// Everything written or painted on a sheet is made of these, so all of it can move, dry and wash away together.
import { FONT, PAIRS, trace, rng } from './brush.js';
import { NOISE } from './glass.js';
export const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k;
// inks are kept as what they take out of the light, for red, green and blue, so that layers mix as pigments do
export const ink = (h, k = 1) =>
  [1, 3, 5].map((i) => -Math.log(Math.max(0.012, Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2))) * k);
export const SUMI = ink('#17161b'),
  INDIGO = ink('#1f3a86'),
  VERM = ink('#d33a1c'),
  SEPIA = ink('#6d4323'),
  GOLD = ink('#d79a1c'),
  PINE = ink('#2f6b52');
// a ribbon is cut a little wider than the brush, so that ink which creeps past the edge is not cut off straight
const EDGE = 1.14;
const N = 16,
  VERT = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; layout(location=3) in vec4 d;
uniform vec2 uSize; uniform vec4 uMove; out vec2 uv; flat out vec4 vD; out vec4 vB; out vec3 vC; out float vP;
void main(){ uv=a.zw; vB=b; vD=d; vC=c.rgb; vP=c.w; vec2 p=a.xy; gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.); }`;
// uv: x along in brush widths, y across -1..1. vB: distance from the start, from the end (in half widths), time, half width in px. vD: seed, dryness, softness, hollow side
const FRAG =
  NOISE +
  `flat in vec4 vD; in vec4 vB; in vec3 vC; in float vP; uniform float uT,uK,uAdd; uniform sampler2D uPaper;
void main(){ vec2 g=gl_FragCoord.xy/uK; vec4 pap=texture(uPaper,g/520.); float seed=vD.x,dry=vD.y,soft=vD.z,side=vD.w,hw=max(vB.w,.4); float v=uv.y,u=uv.x;
  float hairs=clamp(hw*1.1,3.,64.); float lane=v*hairs+seed*17.; float b1=vn(vec2(lane*.5,u*.22+seed)),b2=vn(vec2(lane*1.3+9.,u*.5)),lock=vn(vec2(v*2.6+seed*3.,u*.16+seed));
  float hair=b1*.55+b2*.45; if(soft!=0.)hair=.5; float s0=vB.x+(hair-.5)*.55,s1=vB.y+(hair-.5)*mix(.5,2.4,dry)*min(1.,hw/14.);
  float e=length(vec2(v,min(0.,s0)))-1.; float e2=length(vec2(v,min(0.,s1)))-1.; float edge=max(e,e2); float px=1.1/hw; edge+=(pap.r-.5)*min(.28,1.6/hw+.05)+(vn(vec2(u*3.+seed,v*.5+3.))-.5)*.07;
  if(abs(soft)>.001){ float w=fbm(g/(min(hw,90.)*.55+8.)+seed*7.),dd=max(e,e2),amp=min(.55,26./hw+.05),body,rim; if(soft<0.){ float f=dd+(w-.47)*min(.3,9./hw)+(pap.r-.5)*min(.2,3./hw),q=max(px*2.,-soft*.2); body=smoothstep(px,-q,f); rim=smoothstep(px,-q,f)*smoothstep(-min(.5,9./hw+.03),0.,f)*.75; } else { float f=dd+.10+(w-.47)*amp; body=smoothstep(0.,-mix(.10,.95,soft),f); rim=smoothstep(.02,-.05,f)*smoothstep(-min(.34,.05+16./hw),-.03,f)*(1.-soft)*.45; } float back=fbm(g/(60.+hw*.5)+seed*3.); float grad=side!=0.?mix(1.,smoothstep(-1.,1.,v*sign(side)),abs(side)):1.; float gr=.86+.08*(pap.g-.2)+.34*(back-.5)+.22*(w-.5)+.16*(vn(g*.7)-.5); float on=smoothstep(vB.z,vB.z+.05,uT); vec3 k=vC*(body+rim*body)*grad*gr*on*vP; o=vec4(k,min(1.,on*body*grad*vP)); return; }
  float cov=smoothstep(px,-px,edge); float left=1.35-dry*(u*.085+.12)-pow(abs(v),3.)*.25*dry; float hold=hair*.62+lock*.42+pap.r*.42-.18; float wet=smoothstep(-.10,.10,left+(vP-.55)*.5-hold); float streak=mix(1.,wet,smoothstep(.0,.10,dry)*min(1.,hw/3.));
  float pool=smoothstep(.70,.97,abs(v))*.22+smoothstep(.8,.0,vB.x)*.10+smoothstep(1.,.0,vB.y)*.12; float tone=vn(vec2(v*1.1+seed*5.,u*.10+seed*2.)); float dens=.74+.44*tone+.46*(hair-.5)+.25*(lock-.5)+pool+.10*(pap.g-.4)-.12*smoothstep(.3,1.6,u*.12)*dry; float on=smoothstep(vB.z+hair*.02,vB.z+hair*.02+.02,uT); float al=cov*streak*on; o=vec4(vC*dens*al,al); }`;

export class Sheet {
  // a list of strokes, kept as triangles
  constructor(max = 4000) {
    this.v = new Float32Array(max * N);
    this.n = 0;
    this.max = max;
    this.dirty = true;
    this.parts = [];
    this.t = 0;
  }
  release(gl) {
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.buf) gl.deleteBuffer(this.buf);
    this.vao = this.buf = null;
    this.capacity = 0;
  }
  clear() {
    this.n = 0;
    this.parts.length = 0;
    this.dirty = true;
    this.t = 0;
    return this;
  }
  room(k) {
    if (this.n + k <= this.max) return;
    this.max = Math.ceil((this.n + k) * 1.6);
    const v = new Float32Array(this.max * N);
    v.set(this.v.subarray(0, this.n * N));
    this.v = v;
  }
  // pts: [x, y, pressure 0..1]; w: width at full pressure; at/for: when it is painted, in seconds; add: layers darken (washes) instead of joining (writing)
  stroke(
    pts,
    {
      w = 20,
      c = SUMI,
      dry = 0.5,
      soft = 0,
      side = 0,
      at = this.t,
      take = 0.3,
      seed = (this.n * 0.013) % 9,
      k = 1,
      step = 0,
      add = !!soft,
      resist = 0,
      flat = 0,
      long = 0,
      open = 0,
    } = {},
  ) {
    const st = step || Math.max(1.5, w * 0.1),
      q = trace(
        pts.map((p) => [p[0], p[1], p[2] ?? 1]),
        st,
      ),
      n = q.length;
    if (n < 2) return this;
    let L = 0;
    const s = [0];
    for (let i = 1; i < n; i++) {
      L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      s.push(L);
    }
    const half = (p) => w * 0.5 * (flat ? 1 : 0.14 + 0.86 * p),
      at0 = (i) => {
        const a = q[Math.max(0, i - 1)],
          b = q[Math.min(n - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      };
    this.room((n + 3) * 6);
    const kind = resist ? 2 : add ? 1 : 0;
    let part = this.parts[this.parts.length - 1];
    if (!part || part.add !== kind) this.parts.push((part = { add: kind, from: this.n, n: 0 }));
    const V = this.v;
    const row = (x, y, dx, dy, h, sl, p, t) => {
        for (const m of [-1, 1]) {
          const o = this.n * N;
          V[o] = x - dy * h * m * EDGE;
          V[o + 1] = y + dx * h * m * EDGE;
          V[o + 2] = (sl + long) / Math.max(4, w * 0.5);
          V[o + 3] = m * EDGE;
          V[o + 4] = (sl + long) / h;
          V[o + 5] = open ? 9 : (L - sl) / h;
          V[o + 6] = t;
          V[o + 7] = h;
          V[o + 8] = c[0];
          V[o + 9] = c[1];
          V[o + 10] = c[2];
          V[o + 11] = soft ? k : p * k;
          V[o + 12] = seed;
          V[o + 13] = dry;
          V[o + 14] = soft;
          V[o + 15] = side;
          this.n++;
        }
      },
      R = [];
    let dir = null;
    for (let i = 0; i < n; i++) {
      let [dx, dy] = at0(i);
      if (dir) {
        dx = mix(dir[0], dx, 0.55);
        dy = mix(dir[1], dy, 0.55);
        const l = Math.hypot(dx, dy) || 1;
        dx /= l;
        dy /= l;
      }
      dir = [dx, dy];
      R.push([q[i][0], q[i][1], dx, dy, half(q[i][2]) * 1.06, s[i], q[i][2], at + take * (s[i] / L)]);
    }
    const a = R[0],
      z = R[n - 1],
      ext = 1.25;
    const rows = open
      ? long
        ? R
        : [
            [a[0] - a[2] * a[4] * ext, a[1] - a[3] * a[4] * ext, a[2], a[3], a[4], -a[4] * ext, a[6], a[7]],
            ...R,
          ]
      : [
          [a[0] - a[2] * a[4] * ext, a[1] - a[3] * a[4] * ext, a[2], a[3], a[4], -a[4] * ext, a[6], a[7]],
          ...R,
          [
            z[0] + z[2] * z[4] * ext * (1 + dry),
            z[1] + z[3] * z[4] * ext * (1 + dry),
            z[2],
            z[3],
            z[4],
            L + z[4] * ext * (1 + dry),
            z[6],
            z[7],
          ],
        ];
    // strips would need restarts, so write separate triangles
    for (let i = 0; i + 1 < rows.length; i++) {
      const f = this.n;
      row(...rows[i]);
      row(...rows[i + 1]);
      V.copyWithin((f + 4) * N, (f + 1) * N, (f + 3) * N);
      this.n += 2;
    }
    part.n = this.n - part.from;
    this.t = Math.max(this.t, at + take);
    this.dirty = true;
    return this;
  }
  // a wash between two lines, for hills, water and sky: top and foot are lists of [x, y]
  band(
    top,
    foot,
    {
      c = SUMI,
      k = 1,
      soft = 0.2,
      side = 0,
      at = this.t,
      take = 0.5,
      seed = (this.n * 0.017) % 9,
      scale = 0,
    } = {},
  ) {
    const n = top.length;
    this.room(n * 6);
    const V = this.v;
    let part = this.parts[this.parts.length - 1];
    if (!part || part.add !== 1) this.parts.push((part = { add: 1, from: this.n, n: 0 }));
    let u = 0;
    const put = (i, m) => {
        const q = m < 0 ? top[i] : foot[i],
          h = Math.max(2, Math.hypot(top[i][0] - foot[i][0], top[i][1] - foot[i][1]) / 2),
          e = Math.min(i, n - 1 - i) / (n * 0.04),
          o = this.n * N;
        V.set(
          [
            q[0],
            q[1],
            U[i],
            m,
            2 + e,
            2 + e,
            at + take * (i / n),
            scale || h,
            c[0],
            c[1],
            c[2],
            k,
            seed,
            0,
            soft,
            side,
          ],
          o,
        );
        this.n++;
      },
      U = top.map((p, i) => {
        u += i ? Math.hypot(p[0] - top[i - 1][0], p[1] - top[i - 1][1]) * 0.02 : 0;
        return u;
      });
    for (let i = 0; i + 1 < n; i++) {
      put(i, -1);
      put(i, 1);
      put(i + 1, -1);
      put(i, 1);
      put(i + 1, -1);
      put(i + 1, 1);
    }
    part.n = this.n - part.from;
    this.t = Math.max(this.t, at + take);
    this.dirty = true;
    return this;
  }
  // text in the brush alphabet; x, y is the baseline. Returns the width
  write(
    text,
    x,
    y,
    size,
    {
      c = SUMI,
      weight = 1,
      dry = 0.5,
      at = this.t,
      pace = 0.05,
      wander = 1,
      seed = 1,
      slant = 0.075,
      track = 0,
      con = 1,
    } = {},
  ) {
    const R = rng(seed * 131 + 7),
      ch = [...text],
      u = size / 100;
    let cx = x,
      t = at;
    const cap = (k) => k && k >= 'A' && k <= 'Z';
    ch.forEach((k, i) => {
      if (k === ' ') {
        cx += 27 * u;
        t += pace;
        return;
      }
      const g = FONT[k];
      if (!g) return;
      const dy = (R() - 0.5) * 2.6 * wander,
        rot = (R() - 0.5) * 0.035 * wander,
        sc = 1 + (R() - 0.5) * 0.035 * wander;
      g.strokes.forEach((s, j) => {
        const mx = (R() - 0.5) * 1.6 * wander,
          my = (R() - 0.5) * 1.6 * wander,
          pts = s.map(([px, py, p]) => {
            const X = px * sc + mx + (R() - 0.5) * 1.7 * wander,
              Y = py * sc + dy + my + (R() - 0.5) * 1.7 * wander,
              S = X + Y * slant;
            return [
              cx + (S - Y * rot) * u,
              y - (Y + S * rot) * u,
              clamp(Math.pow(p / 10, con) * (0.94 + R() * 0.12)),
            ];
          }),
          take = pace * (0.5 + s.length * 0.28);
        this.stroke(pts, { w: size * 0.172 * weight, c, dry, at: t, take, seed: seed + i * 1.7 + j * 0.37 });
        t += take * 0.9;
      });
      const nx = ch[i + 1];
      cx += (g.adv + track + (cap(k) && cap(nx) ? 5 : 0) + (PAIRS[k + (nx || '')] || 0)) * u;
    });
    this.t = t;
    return cx - x;
  }
}
// The name is not set from the alphabet: it is one piece of calligraphy, written for this page. Same units, but the letters lean on each other and the last stroke of the g sweeps back under the word.
const at = (x, s) => s.map((q) => q.map(([a, y, p]) => [a + x, y, p])),
  aa = [
    [
      [33, 43, 5],
      [20, 49, 5],
      [6, 39, 8],
      [0, 20, 10],
      [7, 2, 8.5],
      [20, 6, 3],
      [32, 26, 2],
      [36, 48, 4],
      [35, 30, 9],
      [35, 9, 9],
      [43, -1, 6],
      [54, 10, 1.5],
    ],
  ],
  rr = [
    [
      [0, 49, 5],
      [3, 40, 9.5],
      [0, 18, 9],
      [-3, -3, 5],
    ],
    [
      [0, 20, 1.5],
      [9, 39, 3],
      [21, 50, 9],
      [31, 44, 6],
    ],
  ],
  nn = [
    [
      [0, 49, 5],
      [3, 40, 9.5],
      [0, 18, 9],
      [-3, -3, 5],
    ],
    [
      [0, 20, 1.5],
      [10, 39, 3],
      [22, 49, 7],
      [31, 38, 10],
      [29, 15, 9],
      [35, -1, 7],
      [47, 9, 1.5],
    ],
  ];
export const NAME = {
  Pranav: {
    w: 316,
    s: [
      [
        [13, 84, 4],
        [17, 74, 10],
        [14, 42, 9.5],
        [10, 8, 8],
        [3, -13, 3],
      ],
      [
        [-14, 62, 2],
        [2, 80, 5],
        [30, 88, 8],
        [54, 74, 10],
        [50, 51, 9],
        [32, 37, 5],
        [13, 37, 1.5],
      ],
      ...at(65, rr),
      ...at(99, aa),
      ...at(157, nn),
      ...at(207, aa),
      [
        [262, 50, 4],
        [270, 42, 9.5],
        [279, 14, 10],
        [283, -2, 5],
      ],
      [
        [282, 0, 3],
        [291, 20, 5],
        [303, 46, 4],
        [322, 66, 2],
      ],
    ],
  },
  Garg: {
    w: 226,
    s: [
      [
        [60, 58, 7],
        [54, 76, 8],
        [32, 82, 6],
        [9, 58, 9],
        [3, 26, 10],
        [18, 0, 9.5],
        [42, 2, 7],
        [56, 20, 5],
        [55, 37, 4],
      ],
      [
        [30, 34, 3],
        [50, 40, 8],
        [72, 41, 3],
      ],
      ...at(75, aa),
      ...at(134, rr),
      [
        [202, 43, 5],
        [189, 49, 5],
        [175, 39, 8],
        [169, 20, 10],
        [176, 2, 8],
        [189, 6, 3],
        [201, 26, 2],
        [205, 48, 4],
        [205, 24, 10],
        [202, -12, 9.5],
        [180, -34, 8],
        [130, -40, 6.5],
        [70, -36, 5],
        [4, -26, 3],
      ],
    ],
  },
};
export const letters = (
  sheet,
  name,
  x,
  y,
  size,
  { c = SUMI, dry = [0.5], at = sheet.t, pace = 0.1, w = 0.2, slant = 0.06, spray = 1 } = {},
) => {
  const R = rng(name.length * 77 + 5),
    u = size / 100;
  let t = at;
  NAME[name].s.forEach((s, i) => {
    const pts = s.map(([a, b, p]) => [x + (a + b * slant) * u, y - b * u, p / 10]),
      take = pace * (0.4 + s.length * 0.16),
      d = dry[i % dry.length];
    sheet.stroke(pts, { w: size * w, c, dry: d, at: t, take, seed: i * 1.9 + name.length * 0.7 });
    t += take * 0.94;
    if (spray) {
      const [ex, ey] = pts[pts.length - 1],
        [px, py] = pts[pts.length - 2],
        l = Math.hypot(ex - px, ey - py) || 1,
        k = s.length > 9 ? 9 : s.length < 6 ? 5 : 2;
      for (let j = 0; j < k; j++) {
        const f = 0.25 + R() * R() * 1.5,
          o = (R() - 0.5) * 0.7,
          X = ex + (((ex - px) / l) * f - ((ey - py) / l) * o) * size * 0.34,
          Y = ey + (((ey - py) / l) * f + ((ex - px) / l) * o) * size * 0.34;
        sheet.stroke(
          [
            [X, Y, 1],
            [X + 1 + ((ex - px) / l) * R() * size * 0.02, Y + 1, 0.8],
          ],
          { w: size * (0.008 + R() * R() * 0.034), c, dry: 0, at: t, take: 0.02, seed: R() * 9 },
        );
      }
    }
  });
  sheet.t = t;
};
export const span = (text, size, track = 0) => {
  let w = 0;
  const c = [...text],
    cap = (k) => k && k >= 'A' && k <= 'Z';
  c.forEach((k, i) => {
    w +=
      k === ' '
        ? 27
        : (FONT[k]?.adv || 0) +
          track +
          (cap(k) && cap(c[i + 1]) ? 5 : 0) +
          (PAIRS[k + (c[i + 1] || '')] || 0);
  });
  return (w * size) / 100;
};

export function painter(G) {
  const { gl } = G,
    P = G.program('brush', FRAG, VERT);
  return {
    // draws a sheet into whatever is bound; T is how far the painting has got
    // alpha keeps count of where paper was left bare, so a living picture can cut through the wash it stands on
    draw(sheet, size, k, T, paper) {
      if (!sheet.n) return;
      if (!sheet.vao) {
        sheet.vao = gl.createVertexArray();
        sheet.buf = gl.createBuffer();
        gl.bindVertexArray(sheet.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, sheet.buf);
        for (let i = 0; i < 4; i++) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, N * 4, i * 16);
        }
        sheet.dirty = true;
      }
      gl.bindVertexArray(sheet.vao);
      if (sheet.dirty) {
        gl.bindBuffer(gl.ARRAY_BUFFER, sheet.buf);
        const used = sheet.n * N;
        if (!sheet.capacity || sheet.capacity < used) {
          sheet.capacity = Math.ceil(used * 1.16);
          gl.bufferData(gl.ARRAY_BUFFER, sheet.capacity * 4, gl.DYNAMIC_DRAW);
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, sheet.v, 0, used);
        sheet.dirty = false;
      }
      G.set(P, { uSize: size, uK: k, uT: T, uPaper: paper });
      gl.enable(gl.BLEND);
      for (const p of sheet.parts) {
        if (p.add > 1) {
          gl.blendEquation(gl.FUNC_ADD);
          gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        } else {
          gl.blendEquationSeparate(p.add ? gl.FUNC_ADD : gl.MAX, gl.FUNC_ADD);
          gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
        }
        gl.drawArrays(gl.TRIANGLES, p.from, p.n);
      }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    },
  };
}

// Washi: long fibres laid at random, a grain that holds ink, a few flecks of bark
export const PAPER =
  NOISE +
  `
float fibre(vec2 p,float n,float len,float wid){ float s=0.; vec2 q=p*n; vec2 i=floor(q); for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 c=i+vec2(x,y),m=mod(c,n); vec2 r=h22(m+n*3.); float a=h2(m+n*7.)*6.283,bend=(h2(m+n*11.)-.5)*1.6; vec2 d=q-c-r; float ca=cos(a),sa=sin(a); vec2 l=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca); l.y-=bend*l.x*l.x*.35+.05*sin(l.x*6.+a*9.); float t=abs(l.x)/len; s=max(s,smoothstep(wid,0.,abs(l.y))*smoothstep(1.,.7,t)*(.35+.65*h2(m+n*13.))); } return s; }
float tv(vec2 p,float n){ vec2 i=floor(p*n),f=fract(p*n); f=f*f*(3.-2.*f); return mix(mix(h2(mod(i,n)),h2(mod(i+vec2(1,0),n)),f.x),mix(h2(mod(i+vec2(0,1),n)),h2(mod(i+vec2(1),n)),f.x),f.y); }
void main(){ float fine=tv(uv,256.)*.5+tv(uv,128.)*.3+tv(uv+.3,64.)*.2; float f1=fibre(uv,9.,1.7,.016),f2=fibre(uv+.37,17.,1.8,.028),f3=fibre(uv+.71,31.,1.8,.05); float f=max(f1,max(f2*.8,f3*.6)); float cloud=tv(uv,4.)*.5+tv(uv,8.)*.3+tv(uv,16.)*.2; float fl=fibre(uv+.13,5.,.10,.022)*step(.5,h2(floor(uv*5.)+2.)); o=vec4(clamp(.5+(fine-.5)*1.5+(f-.25)*.28,0.,1.),f,cloud,fl); }`;
