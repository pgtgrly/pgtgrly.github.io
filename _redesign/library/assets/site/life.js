/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things that live among the shelves.
import * as T from './kit/three.min.js';
import { V, at, join, ball, blob, paint, pipe, turn, can, box } from './kit/geo.js';
import { smin, egg, rng } from './kit/shape.js';
import { hall, U, TX, TZ, TR, TTOP, BAY, RH, Y0 } from './light.js';
import { solid } from './timber.js';
import { WALLS } from './pics.js';
import { BOOK, pick, words } from './stack.js';
import { body, loaded } from './faces.js';
await loaded;

/* the matrix that lays a flat w by h box on four points of the screen */
export function lay(w, h, p) {
  const [a, b, c, d] = p,
    dx1 = b.x - c.x,
    dx2 = d.x - c.x,
    dx3 = a.x - b.x + c.x - d.x,
    dy1 = b.y - c.y,
    dy2 = d.y - c.y,
    dy3 = a.y - b.y + c.y - d.y,
    q = dx1 * dy2 - dx2 * dy1,
    g = (dx3 * dy2 - dx2 * dy3) / q,
    k = (dx1 * dy3 - dx3 * dy1) / q,
    m = [
      (b.x - a.x + g * b.x) / w,
      (b.y - a.y + g * b.y) / w,
      0,
      g / w,
      (d.x - a.x + k * d.x) / h,
      (d.y - a.y + k * d.y) / h,
      0,
      k / h,
      0,
      0,
      1,
      0,
      a.x,
      a.y,
      0,
      1,
    ];
  return m.some((v) => !isFinite(v)) ? null : `matrix3d(${m.map((v) => +v.toFixed(7)).join()})`;
}

/* the penguin from the studio's next game, on the ledge under its letters */
export function penguin() {
  const f = (x, y, z) => {
      const X = Math.abs(x);
      let d = egg(X, y, z, 0, 0.14, 0, 0.088, 0.145, 0.078);
      d = smin(d, egg(X, y, z, 0, 0.255, 0.004, 0.066, 0.062, 0.062), 0.03);
      d = smin(d, egg(X - (0.35 - y) * 0.06, y, z, 0.083, 0.15, -0.004, 0.018, 0.085, 0.038), 0.012);
      return d;
    },
    pm = hall({
      key: 'pen2',
      mode: 1,
      frag: `float X=abs(vP.x);float be=smoothstep(.006,-.004,length(vec2(X/.062,(vP.y-.115)/.108))*.07-.07)*step(0.,vP.z);float fa=smoothstep(.003,-.003,length(vec2((X-.026)/.033,(vP.y-.262)/.036))*.033-.033)*step(0.,vP.z);c=mix(vec3(.02,.17,.52),vec3(.86,.92,.97),max(be,fa));r=.16;`,
    }),
    pg = new T.Group();
  pg.add(new T.Mesh(blob(f, [-0.13, -0.02, -0.1], [0.13, 0.34, 0.1], 0.0075), pm));
  const o = (q, c, r = 0.2, kd = 3) => paint(q, c, r, 0, kd),
    ex = [
      o(at(ball(0.02, 16, 10).scale(1.25, 0.55, 1.3), 0, 0.238, 0.07), '#ff9a1f'),
      o(at(ball(0.03, 16, 10).scale(1.1, 0.35, 1.4), -0.04, 0.006, 0.06), '#ff9a1f'),
      o(at(ball(0.03, 16, 10).scale(1.1, 0.35, 1.4), 0.04, 0.006, 0.06), '#ff9a1f'),
    ];
  for (const s of [-1, 1]) {
    ex.push(
      o(at(ball(0.0115, 14, 10), s * 0.026, 0.266, 0.0525), '#0a0f22', 0.05),
      o(at(ball(0.0036, 8, 6), s * 0.026 + 0.004, 0.271, 0.0625), '#ffffff', 0.05),
    );
  }
  pg.add(new T.Mesh(join(ex), solid({ key: 'pbits', mode: 1 })));
  return pg;
}
/* dust in the lamplight */
export function dust(n = 900) {
  const R = rng(4),
    P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    P[i * 3] = R() * 16;
    P[i * 3 + 1] = R() * 9;
    P[i * 3 + 2] = R() * 14;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  const u = { ...U, uAt: { value: V() }, uPx: { value: 800 } },
    m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: u,
      vertexShader:
        'uniform float uT,uPx,uDim;uniform vec3 uAt;varying float vA;void main(){vec3 s=vec3(16.,9.,14.),q=position+vec3(sin(uT*.13+position.y*3.),-uT*.035+sin(uT*.21+position.x*2.)*.2,cos(uT*.11+position.x*5.))*.35;q.x=uAt.x+mod(q.x-uAt.x,s.x)-8.;q.y=mod(q.y,s.y)+.3;q.z=.6+mod(q.z,s.z);vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;float d=-v.z,tw=.5+.5*sin(uT*1.7+position.x*40.),bx=abs(fract(q.x/2.4)-.5),near=min(q.z,15.-q.z);gl_PointSize=clamp(uPx*.0052/d,1.,7.);vA=uDim*tw*(.25+exp(-near*near*.8)*exp(-bx*bx*14.)*1.6)*smoothstep(.4,1.4,d)*min(1.,uPx*.0052/d);}',
      fragmentShader:
        'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.42)*vA*smoothstep(1.,.2,d)*.5,1.);}',
    }),
    o = new T.Points(g, m);
  o.frustumCulled = false;
  return { o, u };
}

/* moths, who think the lamps in the tower are the moon */
export function moths(n = 16) {
  const g = new T.InstancedBufferGeometry(),
    R = rng(9),
    P = [],
    S = [],
    I = [];
  for (const s of [-1, 1]) {
    const k = P.length / 3;
    P.push(0, 0.035, 0, s * 0.09, 0.06, 0, s * 0.075, -0.02, 0, 0, -0.04, 0);
    S.push(s, s, s, s);
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('aS', new T.Float32BufferAttribute(S, 1));
  g.setIndex(I);
  const L = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const w = 1 + (i % 2),
      j = 1 + ((R() * 3) | 0),
      a = R() < 0.5 ? -1.2 : 1.2;
    L.set(
      [
        TX + (w === 0 ? a : w === 1 ? TR - 0.43 : 0.43 - TR),
        2.96 + j * 3.6,
        TZ + (w === 0 ? TR - 0.43 : a),
        R() * 90,
      ],
      i * 4,
    );
  }
  g.setAttribute('aL', new T.InstancedBufferAttribute(L, 4));
  g.instanceCount = n;
  const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: U,
      vertexShader:
        'attribute vec4 aL;attribute float aS;uniform float uT;varying float vA;varying vec2 vP;void main(){float s=aL.w,t=uT*(1.6+fract(s)*1.3)+s,r=.24+.16*sin(t*.7+s);vec3 c=aL.xyz+vec3(cos(t)*r,sin(t*1.7+s)*.2+.05,sin(t)*r)+vec3(sin(t*3.1),cos(t*4.3),sin(t*3.7))*.05;float f=sin(uT*34.+s*9.)*1.1;vec3 q=vec3(position.x*cos(f),position.y,abs(position.x)*sin(f));float y=t+1.57;q.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*q.xz;vP=position.xy;vA=.5+.5*cos(f);gl_Position=projectionMatrix*viewMatrix*vec4(c+q*1.25,1.);}',
      fragmentShader:
        'varying float vA;varying vec2 vP;uniform float uDim;void main(){gl_FragColor=vec4(mix(vec3(.5,.34,.18),vec3(1.5,1.1,.62),vA)*(.75+.35*sin(vP.x*150.))*uDim,1.);}',
    }),
    o = new T.Mesh(g, m);
  o.frustumCulled = false;
  return o;
}
/* an announcer's microphone, let down on its cable from the skylight */
// a board on four ropes, for sending books up the tower
export function lift() {
  const wood = (g, c = '#6b3519') => paint(g, c, 0.4, 0, 1),
    rope = (a, b) => paint(pipe([a, b], 0.018, 5, 3), '#b48a52', 0.9, 0, 3),
    L = [-0.25, 0, 0.25].map((z, i) =>
      wood(at(box(1.16, 0.05, 0.2, 0.02, 2), 0, -0.025, z), ['#a4683a', '#8f5730', '#a96f40'][i]),
    );
  for (const x of [-0.44, 0.44]) L.push(wood(at(box(0.08, 0.06, 0.78, 0.02, 1), x, -0.08, 0), '#5d3018'));
  for (const [x, z] of [
    [-0.5, -0.34],
    [0.5, -0.34],
    [-0.5, 0.34],
    [0.5, 0.34],
  ])
    L.push(rope(V(x, -0.12, z), V(0, 2.5, 0)));
  L.push(
    rope(V(0, 2.5, 0), V(0, 26, 0)),
    paint(at(ball(0.07, 14, 10), 0, 2.5, 0), '#e8a83c', 0.3, 1, 3),
    // what has been sent for so far
    paint(at(box(0.24, 0.09, 0.36, 0.012, 2), 0.42, 0.045, -0.06, 0, 0.3), '#7a1d1a', 0.5, 0, 3),
    paint(at(box(0.22, 0.07, 0.33, 0.012, 2), 0.43, 0.125, -0.06, 0, -0.1), '#1d5148', 0.5, 0, 3),
    paint(at(box(0.21, 0.1, 0.3, 0.012, 2), 0.41, 0.21, -0.06, 0, 0.5), '#b0782e', 0.5, 0, 3),
  );
  const G = new T.Group();
  G.add(new T.Mesh(join(L), solid()));
  return G;
}
export function mic() {
  const G = new T.Group(),
    L = [],
    p = (g, c, r, m, k = 3) => L.push(paint(g, c, r, m, k)),
    S = '#f3efe6',
    D = '#1a1410';
  // hung head down: a ball of wire mesh, a brass collar, a black handle
  const R = 0.19,
    c = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    c.push([Math.max(0.001, Math.sin(a) * R * 0.93), -Math.cos(a) * R * 0.93]);
  }
  p(turn(c, 24), '#5c4630', 0.7, 0);
  for (const f of [-1, 1])
    for (let i = 0; i < 16; i++) {
      const q = [];
      for (let j = 1; j < 16; j++) {
        const a = (j / 16) * Math.PI,
          t = (i / 16) * Math.PI * 2 + f * a * 0.8;
        q.push(V(Math.cos(t) * Math.sin(a) * R, -Math.cos(a) * R, Math.sin(t) * Math.sin(a) * R));
      }
      p(pipe(q, 0.0062, 4, 15), S, 0.4, 0.35);
    }
  p(at(can(R * 1.05, R * 1.05, 0.05, 36), 0, 0.02, 0), S, 0.3, 0.4);
  p(
    turn(
      [
        [0.12, 0.15],
        [0.142, 0.17],
        [0.142, 0.22],
        [0.118, 0.24],
      ],
      30,
    ),
    '#e8a83c',
    0.35,
    0.4,
  );
  p(
    turn(
      [
        [0.118, 0.235],
        [0.112, 0.3],
        [0.084, 0.72],
        [0.075, 0.76],
        [0.04, 0.78],
        [0.001, 0.78],
      ],
      30,
    ),
    '#2a211d',
    0.35,
    0,
  );
  p(
    turn(
      [
        [0.09, 0.665],
        [0.096, 0.67],
        [0.094, 0.69],
        [0.088, 0.695],
      ],
      30,
    ),
    '#e8a83c',
    0.35,
    0.4,
  );
  p(at(box(0.03, 0.09, 0.02, 0.006, 1), 0, 0.4, -0.108, 0.05), '#c22a1c', 0.4, 0);
  p(at(can(0.022, 0.03, 0.09, 14), 0, 0.81, 0), D, 0.6, 0);
  const m = new T.Mesh(
    join(L),
    solid({
      mode: 2,
      key: 'mic',
      frag: 'e+=c*(.10+.22*pow(max(dot(N,normalize(vec3(.55,.45,-.7))),0.),2.)+.2*pow(1.-max(dot(N,V),0.),3.));',
    }),
  );
  m.scale.setScalar(1.5);
  const w = new T.Mesh(
    join([paint(at(can(0.013, 0.013, TTOP - 4, 7), 0, (TTOP - 4) / 2, 0), D, 0.6, 0, 3)]),
    m.material,
  );
  G.userData.w = w;
  G.userData.m = m;
  G.add(m, w);
  return G;
}

/* the reading glass works: behind it stands the same shelf, eight times as large, and it slides as you move */
export class Lens {
  constructor(scene, stack, disc, M = 8) {
    this.stack = stack;
    this.d = disc;
    this.M = M;
    const row = Math.round((disc.y + (disc.up || 0) - 0.05 - Y0) / RH),
      O = (this.o = [disc.x, Y0 + row * RH + 0.004]);
    const u = (this.u = {
      uC: { value: new T.Vector4(disc.x, disc.y, disc.r, M) },
      uUpY: { value: disc.up || 0 },
      uShade: { value: 0.05 },
      uO: { value: new T.Vector4(O[0], O[1], 0, 0) },
      uOn: { value: 0 },
    });
    const head = 'uniform vec4 uC,uO;uniform float uOn,uUpY,uShade;',
      bend =
        'vec2 big(vec2 q){vec2 d=(q-uO.xy-uO.zw)*uC.w;d.y+=uUpY;return uC.xy+d*(1.+.16*min(dot(d,d)/(uC.z*uC.z),2.));}',
      clip = 'vec2 lp=vec2(-W.x,W.y)-uC.xy;float lr=length(lp)/uC.z;if(lr>1.)discard;';
    const shade =
      'o*=uOn*mix(uShade,1.,smoothstep(-.16,.03,(lp.y-uUpY)/uC.z))*(1.-.75*smoothstep(.72,1.,lr));rf=0.;';
    const m = (this.mat = hall({
      key: 'lens',
      uniforms: { ...pick, ...words, ...u },
      vhead:
        'attribute vec4 iA,iB,iC;attribute vec2 iN;varying vec4 vB,vK;varying vec3 vL,vNl;varying float vOut;' +
        head +
        bend,
      vert: 'vL=vec3(p.x*iB.x,p.y*iB.y,p.z*iB.z);vNl=n;vec3 q=vL+vec3(iA.xy,0.);p=vec3(big(q.xy),.108+(q.z+iA.z)*.09);vB=vec4(iB.x,iB.y,0.,iB.w);vK=vec4(iC.rgb*uC.w*.62,iC.w);vOut=0.;',
      fhead: BOOK.head + head,
      frag: BOOK.frag() + clip + shade + 'lip=vec2(0.);',
    }));
    // the boards they stand on, and the dark behind
    const b = hall({
      key: 'lensback',
      uniforms: u,
      vhead: head,
      fhead: head,
      frag:
        clip +
        `vec2 d=lp;float k=1.;for(int i=0;i<4;i++)k=1.+.16*min(dot(d/k,d/k)/(uC.z*uC.z),2.);vec2 q=(lp/k-vec2(0.,uUpY))/uC.w+uO.xy+uO.zw;float y=mod(q.y-${Y0.toFixed(3)},${RH.toFixed(3)}),bd=step(${(RH - 0.022).toFixed(3)},y);float g=vn(vec3(q.x*30.,q.y*300.,2.));c=mix(vec3(.012,.005,.003),vec3(.13,.045,.018)*(.7+.6*g),bd);r=.5;` +
        shade,
    });
    this.g = new T.Group();
    this.g.matrixAutoUpdate = false;
    this.g.matrix.copy(WALLS.S.m);
    scene.add(this.g);
    const back = new T.Mesh(new T.CircleGeometry(disc.r * 1.01, 64).translate(disc.x, disc.y, 0.084), b);
    this.books = new T.Mesh(new T.BufferGeometry(), m);
    this.books.frustumCulled = false;
    // the glass itself: a bright rim, a window in the lamplight, a little sky
    const glass = new T.Mesh(
      new T.CircleGeometry(disc.r * 1.01, 64).translate(disc.x, disc.y, 0.114),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { ...u, uDim: U.uDim },
        vertexShader:
          head +
          'varying vec2 vP;void main(){vP=(position.xy-uC.xy)/uC.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          head +
          'uniform float uDim;varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 s=vP+uO.zw*.55;float rim=pow(r,14.),c=smoothstep(.93,.88,length(s))*smoothstep(.72,.8,length(s-vec2(.09,-.1)))*smoothstep(-.1,.7,dot(normalize(s),vec2(-.62,.78)));vec3 k=vec3(1.,.72,.42)*rim*.12+vec3(.62,.78,1.)*c*.045+vec3(.2,.3,.45)*.004;gl_FragColor=vec4(k*uOn*uDim,1.);}',
      }),
    );
    glass.renderOrder = 5;
    this.g.add(back, this.books, glass);
    this.row = row;
    this.fill();
  }
  fill() {
    const A = [],
      B = [],
      C = [],
      N = [];
    for (const b of this.stack.bays)
      if (b.wall === 'S' && Math.abs((b.k + 0.5) * BAY - this.d.x) < 2.6)
        for (let i = 0; i < b.n; i++) {
          const x = b.k * BAY + b.A[i * 4],
            y = b.A[i * 4 + 1],
            r = Math.round((y - Y0) / RH);
          if (Math.abs(x - this.d.x) > 1.3 || r < this.row - 2 || r > this.row + 1) continue;
          A.push(x, y, b.A[i * 4 + 2], 0);
          B.push(b.B[i * 4], b.B[i * 4 + 1], b.B[i * 4 + 2], b.B[i * 4 + 3]);
          C.push(...b.C.subarray(i * 4, i * 4 + 4));
          N.push(-1, 0);
        }
    const g = new T.InstancedBufferGeometry(),
      near = this.stack.lod[0],
      F = (a, n) => new T.Float32BufferAttribute(a, n),
      I = (a, n) => new T.InstancedBufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', F(near[0], 3));
    g.setAttribute('normal', F(near[1], 3));
    g.setAttribute('uv', F(new Float32Array((near[0].length / 3) * 2), 2));
    g.setIndex(near[2]);
    g.setAttribute('iA', I(A, 4));
    g.setAttribute('iB', I(B, 4));
    g.setAttribute('iC', I(C, 4));
    g.setAttribute('iN', I(N, 2));
    g.instanceCount = A.length / 4;
    this.books.geometry.dispose();
    this.books.geometry = g;
  }
  // x and y: how far you've moved from where you'd stand
  step(on, x, y, t, flat) {
    // Leave a dark place for type only while it sits inside the glass.
    this.u.uShade.value = flat ? 0.88 : 0.05;
    this.g.visible = on > 0.004;
    this.u.uOn.value = on;
    this.u.uO.value.z = Math.sin(t * 0.13) * 0.17 + x * 0.16;
    this.u.uO.value.w = y * 0.05;
  }
}

/* two books that fly beside you, near enough to see the pages turn */
export class Beside {
  constructor(scene) {
    const P = [],
      K = [],
      I = [],
      S = 14,
      strip = (kind, s, k0) => {
        const b = P.length / 3;
        for (let i = 0; i <= S; i++)
          for (const y of [-0.5, 0.5]) {
            P.push(i / S, y, 0);
            K.push(kind, s, k0);
          }
        for (let i = 0; i < S; i++) {
          const k = b + i * 2;
          I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      };
    for (const s of [1, -1]) {
      strip(0, s, 0);
      strip(1, s, 0);
      strip(2, s, 0);
      strip(3, s, 0);
      strip(4, s, 0);
    }
    for (let i = 0; i < 5; i++) strip(5, 1, i / 5);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('aK', new T.Float32BufferAttribute(K, 3));
    g.setIndex(I);
    this.tex = new T.CanvasTexture(
      Object.assign(document.createElement('canvas'), { width: 1024, height: 768 }),
    );
    this.tex.colorSpace = T.SRGBColorSpace;
    this.tex.anisotropy = 8;
    this.print([]);
    const mk = (hue, seed) => {
      const m = new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: { ...U, tP: { value: this.tex }, uHue: { value: new T.Color(hue) }, uS: { value: seed } },
          vertexShader: `attribute vec3 aK;uniform float uT,uS;varying vec3 vP;varying vec2 vQ;varying float vK;
vec2 leaf(float a,float th,float bow){float m=th+bow*(a-.45);return a*vec2(cos(m),sin(m));}
void main(){float t=uT+uS*7.,a=position.x,y=position.y,s=aK.y,op=.34+.24*sin(t*5.2);vec2 c;float z=0.;vQ=vec2(a,y+.5);vK=aK.x;
if(aK.x<.5){c=leaf(a*1.03,op,0.);y*=1.05;c.x*=s;c.y-=.012;}
else if(aK.x<1.5){c=leaf(a*.97,op,0.)+vec2(-sin(op),cos(op))*(.012+.075*sin(min(a*1.25,1.)*3.14159*.62)*(1.-.25*a));c.x*=s;}
else if(aK.x<3.5){float h=.075*sin(min(a*1.25,1.)*3.14159*.62)*(1.-.25*a);c=leaf(a*.97,op,0.)+vec2(-sin(op),cos(op))*(position.y>0.?.012+h:.002);y=aK.x<2.5?.5:-.5;vQ.y=position.y>0.?h:0.;c.x*=s;}
else if(aK.x<4.5){c=leaf(.97,op,0.)+vec2(-sin(op),cos(op))*(position.x*.052+.002);c.x*=s;vQ.y=position.x*.05;y=position.y;}
else{float f=fract(t*.62+aK.z),e=f*f*(3.-2.*f),lift=.1;float th=mix(op+lift,3.14159-op-lift,e);c=leaf(a*.95,th,-1.5*sin(f*3.14159)*cos(e*3.14159*.6+.3))+vec2(0.,.05);vQ.x=a;}
vec4 w=modelMatrix*vec4(c.x*.74,y,c.y*.74,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
          fragmentShader: `varying vec3 vP;varying vec2 vQ;varying float vK;uniform sampler2D tP;uniform vec3 uHue;uniform float uDim;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP))),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;vec3 c;float g=h2(floor(vQ*vec2(420.,560.)));if(vK<.5){c=uHue*(.75+.4*g);float e=max(smoothstep(.93,.95,vQ.x)*step(vQ.x,.965),step(min(vQ.y,1.-vQ.y),.045)*step(.03,min(vQ.y,1.-vQ.y)));c=mix(c,vec3(.95,.6,.2),e*.8);}else if(vK<1.5||vK>4.5){c=texture2D(tP,vec2(vK>4.5?(gl_FrontFacing?.5+vQ.x*.5:.5-vQ.x*.5):.5+vQ.x*.5,vQ.y)).rgb;c*=mix(.55,1.,smoothstep(0.,.16,vQ.x));}else c=vec3(.7,.56,.34)*(.72+.4*step(.5,fract(vQ.y*260.)));
vec3 al=vec3(1.,.68,.4)*(1.5*max(dot(N,normalize(vec3(.35,.8,-.25))),0.)+.9*max(dot(N,normalize(vec3(-.5,-.4,.5))),0.)+.34)+vec3(.12,.2,.4)*pow(1.-max(dot(N,V),0.),2.);if(vK>4.5)al+=vec3(.5,.3,.14)*max(-N.y,0.);gl_FragColor=vec4(c*al*uDim,1.);}`,
        }),
        o = new T.Mesh(g, m);
      o.frustumCulled = false;
      o.visible = false;
      scene.add(o);
      return o;
    };
    this.a = mk('#5c0f0b', 1);
    this.b = mk('#0e2a4a', 2);
  }
  // both pages carry the start of a real post
  print(list) {
    const c = this.tex.image,
      x = c.getContext('2d'),
      F = body;
    x.fillStyle = '#ecdcb4';
    x.fillRect(0, 0, 1024, 768);
    x.fillStyle = '#2a160c';
    x.textBaseline = 'alphabetic';
    let i = 0;
    for (const X of [52, 552]) {
      let y = 78;
      x.font = `22px ${F}`;
      while (y < 720 && i < list.length) {
        let l = '';
        while (i < list.length && list[i] !== '¶' && x.measureText(l + list[i]).width < 416)
          l += list[i++] + ' ';
        const end = list[i] === '¶';
        if (end) i++;
        else if (!l) i++;
        x.fillText(l, X, y);
        y += end ? 36 : 27;
      }
    }
    this.tex.needsUpdate = true;
  }
  // f runs from 0 to 1 while you're on your way
  step(cam, f, dir, tall) {
    const go = (o, f0, f1, path, tilt, size) => {
      const s = (f - f0) / (f1 - f0);
      o.visible = s > 0 && s < 1;
      if (!o.visible) return;
      const [x, y, z] = path(s),
        k = Math.tan((cam.fov * Math.PI) / 360),
        t = U.uT.value;
      o.position.set(x * -z * k * cam.aspect, y * -z * k + Math.sin(t * 5.2) * 0.02, z);
      o.rotation.set(
        tilt[0] + Math.sin(t * 1.1) * 0.12,
        tilt[1] + (s - 0.5) * 0.9 * dir,
        tilt[2] * dir + Math.sin(t * 0.9) * 0.15,
        'ZYX',
      );
      o.scale.setScalar(size);
      o.updateMatrix();
      o.matrixAutoUpdate = false;
      o.matrix.premultiply(cam.matrixWorld);
      o.matrixWorldNeedsUpdate = true;
    };
    const lazy = (s) => {
      const q = s * 2 - 1;
      return (q * 0.45 + q * q * q * q * q * 0.75) * 1.18;
    };
    go(
      this.a,
      0.1,
      0.84,
      (s) => [dir * (lazy(s) - 0.3), -0.42 + s * 0.8, -1.35],
      [0.95, 0, -0.35],
      tall ? 0.36 : 0.46,
    );
    go(
      this.b,
      0.2,
      0.95,
      (s) => [dir * -(lazy(s) - 0.42), 0.5 - s * 0.75, -1.9],
      [0.75, 0, 0.4],
      tall ? 0.34 : 0.46,
    );
  }
}
