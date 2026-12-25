// The hall: a dark stone room at the foot of the window. All of it is one shape in one draw, so the light can be the expensive part.
import * as T from './kit/three.min.js';
import { V, paint, at, join, box, can, turn, pipe, mesh, sheet } from './kit/geo.js';
import { rng, mix, clamp, TAU } from './kit/shape.js';
import { matter } from './light.js';

const PALE = [0.52, 0.47, 0.41],
  DIM = [0.3, 0.27, 0.245],
  OAK = [0.62, 0.4, 0.24],
  IRON = [0.06, 0.055, 0.05],
  BRASS = [0.62, 0.42, 0.15],
  WAX = [0.85, 0.74, 0.52];
const C = (a) => new T.Color(...a),
  P = (g, c, r, k, e = 0) => paint(g, C(c), r, k, e);
export function tiles(look) {
  return {
    stone: look.tile({
      size: 1024,
      bump: 0.9,
      height:
        'float u=tf(p,5.),b=tf(p+.37,22.);vec3 k=cells(p,34.);h=.030*u+.010*b;float pit=smoothstep(.62,.75,tn(p*46.,46.))*smoothstep(.45,.62,tn(p*9.,9.));h-=pit*.005;h-=.010*smoothstep(.035,.0,abs(tf(p+.11,6.)-.47))*smoothstep(.5,.7,tn(p*5.,5.));id=vec3(k.z,u,pit);',
      colour:
        'float u=tf(p+.2,4.),b=tf(p+.6,17.);c=mix(vec3(.62,.58,.52),vec3(.94,.90,.82),smoothstep(.25,.75,u));c=mix(c,c*vec3(.80,.72,.62),smoothstep(.45,.75,b)*.6);c*=mix(1.,.90,id.z);rough=.75;',
    }),
    oak: look.tile({
      size: 512,
      bump: 0.7,
      height:
        'float w=tf(p+.3,3.);float g=tf(vec2(p.x+.02*w,p.y*9.),6.),f=tn(vec2(p.x*4.,p.y*96.),96.);h=.018*g+.007*f*f;id=vec3(g,f,w);',
      colour:
        'c=mix(vec3(.20,.105,.05),vec3(.56,.34,.18),smoothstep(.2,.8,id.x*.7+id.y*.35));c*=.8+.4*id.z;rough=.5;',
    }),
  };
}
export function hall(light, look, pl, sill) {
  const tall = pl.tall,
    half = pl.half,
    L = [],
    r = rng(12),
    add = (...g) => L.push(...g),
    up = (y) => y + sill,
    arch = (x) => up(pl.arch(x));
  const T1 = tiles(look);
  // the stone the glass sits in: one slab with a hole for every light
  const s = new T.Shape(),
    M = 0.1;
  s.moveTo(-half - M, sill - M);
  s.lineTo(half + M, sill - M);
  for (let i = 0; i <= 90; i++) {
    const x = half - (2 * half * i) / 90;
    s.lineTo(x + (Math.sign(x) * M * Math.abs(x)) / half, arch(x) + M);
  }
  s.closePath();
  for (const o of pl.open) {
    const h = new T.Path();
    o.pts.forEach(([x, y], i) => (i ? h.lineTo(x, up(y)) : h.moveTo(x, up(y))));
    h.closePath();
    s.holes.push(h);
  }
  const tr = new T.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.034,
    bevelOffset: -0.034,
    bevelSegments: 2,
    curveSegments: 1,
  });
  tr.translate(0, 0, 0.0);
  add(P(tr, PALE, 0.7, 0));
  // the wall round it, with a deep splay and three rolls of moulding
  const ring = (grow, z) => {
      const p = [];
      for (let i = 0; i <= 80; i++) {
        const x = half - (2 * half * i) / 80;
        p.push(V(x * (1 + grow / half), arch(x) + grow, z));
      }
      return [
        V(half + grow, sill - 0.3, z),
        V(half + grow, sill + 1.6, z),
        ...p,
        V(-half - grow, sill + 1.6, z),
        V(-half - grow, sill - 0.3, z),
      ];
    },
    R0 = ring(0.05, 0.14),
    R1 = ring(0.62, 0.92),
    pos = [],
    uv = [];
  for (let i = 0; i < R0.length - 1; i++) {
    const a = R0[i],
      b = R0[i + 1],
      c = R1[i + 1],
      d = R1[i];
    for (const q of [a, c, b, a, d, c]) {
      pos.push(q.x, q.y, q.z);
      uv.push(0, 0);
    }
  }
  const sp = new T.BufferGeometry();
  sp.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  sp.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
  sp.computeVertexNormals();
  add(P(sp, PALE, 0.75, 0));
  for (const [g, z, q] of [
    [0.12, 0.26, 0.06],
    [0.33, 0.55, 0.085],
    [0.6, 0.92, 0.11],
  ])
    add(P(pipe(ring(g, z), q, 8, 170), PALE, 0.7, 0));
  const w = new T.Shape();
  w.moveTo(-16, -0.5);
  w.lineTo(16, -0.5);
  w.lineTo(16, 15);
  w.lineTo(-16, 15);
  w.closePath();
  const h = new T.Path();
  R1.forEach((q, i) => (i ? h.lineTo(q.x, q.y) : h.moveTo(q.x, q.y)));
  h.closePath();
  w.holes.push(h);
  const wl = new T.ShapeGeometry(w);
  wl.translate(0, 0, 0.92);
  add(P(wl, DIM, 0.85, 1));
  // the sill, a string course under it, a step
  const W2 = half + 0.75;
  add(
    P(at(box(W2 * 2, 0.16, 0.95, 0.04), 0, sill - 0.06, 0.62), PALE, 0.6, 0),
    P(at(box(W2 * 2 + 0.2, 0.11, 0.34, 0.05), 0, sill - 0.24, 1.02), PALE, 0.7, 0),
  );
  if (!tall) add(P(at(box(half * 2 + 2.4, 0.17, 1.9, 0.03), 0, 0.085, 1.3), PALE, 0.5, 0));
  const fl = new T.PlaneGeometry(34, 26);
  fl.rotateX(-Math.PI / 2);
  fl.translate(0, 0, 11);
  add(P(fl, [0.6, 0.55, 0.5], 0.3, 2));
  /* columns: a bundle of shafts on a turned base, with a leafy cap */
  const col = (x, z, H, k = 1) => {
    const t = [];
    const prof = [
      [0.62, 0],
      [0.62, 0.22],
      [0.56, 0.26],
      [0.56, 0.42],
      [0.6, 0.46],
      [0.6, 0.54],
      [0.5, 0.6],
      [0.47, 0.66],
    ].map((p) => [p[0] * k, p[1] * k]);
    t.push(at(turn(prof, 28), x, 0, z));
    t.push(at(can(0.33 * k, 0.34 * k, H, 20, true), x, H / 2, z));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + TAU / 16;
      t.push(
        at(
          can(0.095 * k, 0.1 * k, H, 10, true),
          x + Math.cos(a) * 0.36 * k,
          H / 2,
          z + Math.sin(a) * 0.36 * k,
        ),
      );
    }
    const cap = turn(
      [
        [0.44, 0],
        [0.5, 0.03],
        [0.46, 0.08],
        [0.47, 0.16],
        [0.58, 0.46],
        [0.7, 0.58],
        [0.74, 0.6],
        [0.74, 0.72],
        [0.66, 0.76],
      ].map((p) => [p[0] * k, p[1] * k]),
      32,
    );
    t.push(at(cap, x, H - 0.5 * k, z));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        e = sheet(3, 5, (u, v) => {
          const q = (u - 0.5) * 0.24 * Math.sin(Math.min(1, v * 1.25) * 2.4),
            l = 0.48 + v * 0.16 + Math.pow(v, 5) * 0.13;
          return [
            (Math.cos(a) * l - Math.sin(a) * q) * k + x,
            H + (-0.36 + v * 0.46 - Math.pow(v, 6) * 0.1) * k,
            (Math.sin(a) * l + Math.cos(a) * q) * k + z,
          ];
        });
      t.push(e);
    }
    return t.map((g) => P(g, PALE, 0.6, 0));
  };
  const X = tall ? 2.75 : 6.75,
    zs = tall ? [3.1, 7.4] : [3.0, 7.6, 12.2],
    H = tall ? 6.4 : 5.9;
  for (const q of [-1, 1])
    for (const [i, z] of zs.entries()) {
      add(...col(q * X, z, H, tall ? 0.62 : 1));
      const z2 = zs[i + 1] ?? z + 4.6;
      for (const o of [-0.17, 0.17]) {
        const p = [];
        for (let j = 0; j <= 14; j++) {
          const a = (j / 14) * Math.PI;
          p.push(V(q * X + o, H + 0.25 + Math.sin(a) * 2.1, mix(z, z2, 0.5 - Math.cos(a) * 0.5)));
        }
        add(P(pipe(p, 0.15, 8, 26), PALE, 0.7, 0));
      } // ribs that climb towards the middle
      for (const e of [-1, 0, 1]) {
        const p = [];
        for (let j = 0; j <= 12; j++) {
          const t = j / 12;
          p.push(V(q * X * (1 - t), H + 0.25 + (1 - Math.pow(1 - t, 2.1)) * 4.6, z + e * t * 2.3));
        }
        add(P(pipe(p, e ? 0.09 : 0.13, 8, 24), PALE, 0.7, 0));
      }
    }
  for (const q of [-1, 1]) {
    const g = new T.PlaneGeometry(24, 15);
    g.rotateY((-q * Math.PI) / 2);
    g.translate(q * (X + (tall ? 1.6 : 2.6)), 7, 12);
    add(P(g, DIM, 0.85, 1));
  }
  /* pews: oak, worn round at the ends */
  const pew = (x, z, l) => {
    const g = [],
      e = (t, c = OAK) => g.push(P(t, c, 0.4, 3));
    e(at(box(l, 0.06, 0.42, 0.02), x, 0.46, z));
    e(at(box(l, 0.5, 0.045, 0.012), x, 0.76, z + 0.25, 0.13));
    e(at(box(l, 0.07, 0.1, 0.03), x, 1.03, z + 0.285));
    e(at(box(l, 0.05, 0.22, 0.015), x, 0.72, z + 0.42));
    e(at(box(l, 0.09, 0.05, 0.01), x, 0.12, z + 0.1));
    for (const q of [-1, 1]) {
      const sh = new T.Shape();
      sh.moveTo(-0.3, 0);
      sh.lineTo(0.44, 0);
      sh.lineTo(0.42, 0.55);
      sh.quadraticCurveTo(0.4, 0.95, 0.4, 1.05);
      sh.quadraticCurveTo(0.44, 1.3, 0.28, 1.3);
      sh.quadraticCurveTo(0.16, 1.28, 0.2, 1.08);
      sh.quadraticCurveTo(0.2, 0.72, -0.06, 0.66);
      sh.quadraticCurveTo(-0.32, 0.62, -0.3, 0.4);
      sh.closePath();
      const t = new T.ExtrudeGeometry(sh, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
        curveSegments: 6,
      });
      t.rotateY(-Math.PI / 2);
      t.translate(x + (q * l) / 2 + 0.03, 0, z);
      e(t);
    }
    return g;
  };
  const rows = tall ? [4.9, 6.0, 7.1] : [5.2, 6.35, 7.5, 8.65];
  for (const q of [-1, 1])
    for (const z of rows) add(...(tall ? pew(q * 2.05, z, 1.5) : pew(q * 4.15, z, 3.5)));
  /* candles: one tall stand each side, and a rack of small lights */
  const flames = [],
    candle = (x, y, z, h, q) => {
      add(P(at(can(q, q * 1.05, h, 14), 0, -h / 2, 0), WAX, 0.5, 5).translate(x, y + h, z));
      add(P(at(can(0.004, 0.004, 0.03, 5), x, y + h + 0.012, z), IRON, 0.8, 7));
      flames.push([x, y + h + 0.03, z, q]);
    },
    stand = (x, z, y) => {
      add(
        P(
          at(
            turn(
              [
                [0.24, 0],
                [0.25, 0.03],
                [0.12, 0.08],
                [0.05, 0.16],
                [0.035, 0.3],
                [0.06, 0.36],
                [0.035, 0.42],
                [0.028, y * 0.55],
                [0.055, y * 0.57],
                [0.028, y * 0.6],
                [0.028, y - 0.16],
                [0.06, y - 0.12],
                [0.03, y - 0.08],
                [0.12, y - 0.02],
                [0.13, y],
                [0.02, y],
              ],
              24,
            ),
            x,
            0,
            z,
          ),
          BRASS,
          0.32,
          4,
        ),
      );
    };
  if (tall) {
    stand(-1.75, 2.3, 1.2);
    candle(-1.75, 1.2, 2.3, 0.42, 0.035);
    stand(1.75, 2.3, 1.2);
    candle(1.75, 1.2, 2.3, 0.36, 0.035);
  } else {
    for (const q of [-1, 1]) {
      stand(q * 5.1, 3.3, 1.5);
      candle(q * 5.1, 1.5, 3.3, q > 0 ? 0.5 : 0.42, 0.04);
    }
  }
  {
    const x = tall ? 0 : 7.6,
      z = tall ? -9 : 2.1,
      n = tall ? 0 : 3;
    for (let j = 0; j < n; j++) {
      add(P(at(box(1.5, 0.025, 0.16, 0.005), x, 0.75 + j * 0.16, z - j * 0.17), IRON, 0.5, 4));
      for (let i = 0; i < 7; i++)
        if (r() > 0.15) candle(x - 0.6 + i * 0.2, 0.765 + j * 0.16, z - j * 0.17, 0.05 + r() * 0.06, 0.026);
    }
    if (n)
      for (const q of [-1, 1]) add(P(at(box(0.03, 1.1, 0.03), x + q * 0.7, 0.55, z - 0.17), IRON, 0.5, 4));
  }
  const mat = matter(light, T1),
    m = mesh(join(L), mat);
  m.frustumCulled = false;
  const fg = turn(
    [
      [0.0, 0],
      [0.55, 0.1],
      [0.85, 0.3],
      [0.8, 0.55],
      [0.45, 1.05],
      [0.12, 1.6],
      [0, 1.8],
    ],
    10,
  );
  P(fg, [1, 1, 1], 0.5, 6);
  const F = new T.InstancedMesh(fg, mat, flames.length);
  F.frustumCulled = false;
  const D = new T.Object3D();
  return {
    group: [m, F],
    mat,
    tiles: T1,
    flames,
    lit: flames.map(() => 0),
    rows,
    X,
    flame(t, k) {
      flames.forEach(([x, y, z, q], i) => {
        const a = clamp(k[i]),
          j = Math.sin(t * 7 + i * 4) * 0.06 + Math.sin(t * 13 + i) * 0.04;
        D.position.set(x, y, z);
        D.rotation.set(j * 0.6, 0, j);
        D.scale.set(q * 0.42 * a, q * 1.1 * a * (1 + j), q * 0.42 * a);
        D.updateMatrix();
        F.setMatrixAt(i, D.matrix);
      });
      F.instanceMatrix.needsUpdate = true;
    },
  };
}
