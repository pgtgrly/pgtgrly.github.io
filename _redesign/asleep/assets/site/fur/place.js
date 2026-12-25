// Where it sleeps: the sky, the meadow, a house for scale, and the small things that live on it.
import { Program, WHOLE, rng, mix, clamp, smooth, frame } from './gl.js';
import { nets, smin, smax, egg, bone, ball, fbm, noise } from '../kit/shape.js';
import { GLYPH } from '../kit/strokes.js';
import { Solid, MESH_VS, STUFF, LIGHT, DREAM } from './coat.js';
import { LID, nose, toHead, NOSE } from './beast.js';
const block = (x, y, z, cx, cy, cz, a, b, c, r = 0) => {
  const X = Math.abs(x - cx) - a + r,
    Y = Math.abs(y - cy) - b + r,
    Z = Math.abs(z - cz) - c + r;
  return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r;
};
// meshes put together from shapes. paint(x, y, z, nx, ny, nz) says [r, g, b, stuff, weight]
export class Heap {
  constructor() {
    this.pos = [];
    this.ex = [];
    this.col = [];
    this.prt = [];
    this.idx = [];
  }
  shape(f, min, max, cell, paint) {
    const m = nets(f, min, max, cell),
      b = this.pos.length / 3;
    for (let i = 0; i < m.pos.length; i += 3) {
      const [x, y, z] = [m.pos[i], m.pos[i + 1], m.pos[i + 2]],
        n = [m.nor[i], m.nor[i + 1], m.nor[i + 2]],
        c = paint(x, y, z, ...n),
        s = clamp(f(x + n[0] * 0.25, y + n[1] * 0.25, z + n[2] * 0.25) / 0.25);
      this.pos.push(x, y, z);
      this.ex.push(...n.map((v) => v * 127), 0);
      this.col.push(c[0] * 255, c[1] * 255, c[2] * 255, (0.35 + 0.65 * s) * 255);
      this.prt.push(0, (c[4] || 0) * 255, c[3] ?? 1, 0);
    }
    for (const i of m.idx) this.idx.push(i + b);
    return this;
  }
  tri(P, c, w = [0, 0, 0]) {
    const b = this.pos.length / 3;
    for (let s = 0; s < 1; s++)
      P.forEach((p, i) => {
        this.pos.push(...p);
        this.ex.push(0, 127, 0, 0);
        this.col.push(...c.map((v) => v * 255), 255);
        this.prt.push(0, w[i] * 255, 1, 0);
      });
    for (let i = 1; i < P.length - 1; i++) this.idx.push(b, b + i, b + i + 1);
    return this;
  }
  copy(o, p, s, yaw) {
    const b = this.pos.length / 3,
      c = Math.cos(yaw),
      q = Math.sin(yaw);
    for (let i = 0; i < o.pos.length; i += 3) {
      const x = o.pos[i] * s,
        y = o.pos[i + 1] * s,
        z = o.pos[i + 2] * s,
        j = (i / 3) * 4;
      this.pos.push(p[0] + x * c + z * q, p[1] + y, p[2] - x * q + z * c);
      this.ex.push(o.ex[j] * c + o.ex[j + 2] * q, o.ex[j + 1], -o.ex[j] * q + o.ex[j + 2] * c, 0);
      for (let k = 0; k < 4; k++) {
        this.col.push(o.col[j + k]);
        this.prt.push(o.prt[j + k]);
      }
    }
    for (const i of o.idx) this.idx.push(i + b);
    return this;
  }
  done() {
    return new Solid({
      pos: new Float32Array(this.pos),
      ex: new Int8Array(this.ex),
      col: new Uint8Array(this.col),
      prt: new Uint8Array(this.prt),
      idx: new Uint32Array(this.idx),
    });
  }
}

/* ---- small things ---- */
export const land = (x, z) => {
  const d = Math.max(0, Math.hypot(x - 22, (z - 4) * 1.15) - 30);
  return (
    (d * 0.05 +
      3.2 * smooth(0, 50, d) * noise(x * 0.025, 0, z * 0.025) +
      1.2 * smooth(4, 30, d) * noise(x * 0.07, 3, z * 0.07)) *
    smooth(0, 14, d)
  );
};
function fizz() {
  const eye = (x, y, z, s) => ball(x, y, z, 0.135 * s, 0.87, 0.245, 0.05);
  return new Heap()
    .shape(
      (x, y, z) => {
        const m = Math.abs(x);
        let d = smin(
          egg(x, y, z, 0, 0.42, 0, 0.3, 0.4, 0.27),
          egg(x, y, z, 0, 0.84, 0.02, 0.235, 0.22, 0.225),
          0.16,
        );
        d = smin(d, bone(m, y, z, 0.27, 0.6, 0, 0.5, 0.4, -0.03, 0.075, 0.045), 0.06);
        d = Math.min(d, bone(x, y, z, 0, 0.8, 0.22, 0, 0.76, 0.38, 0.075, 0.02));
        d = Math.min(d, bone(m, y, z, 0.12, 0.035, 0.02, 0.14, 0.03, 0.22, 0.055, 0.07));
        return d;
      },
      [-0.65, -0.06, -0.4],
      [0.65, 1.15, 0.5],
      0.045,
      (x, y, z) => {
        const m = Math.abs(x);
        if (y < 0.09 && z > -0.06) return [0.96, 0.55, 0.14];
        if (z > 0.225 && y > 0.7 && y < 0.86 && m < 0.09) return [0.98, 0.6, 0.15];
        if (Math.hypot(m - 0.1, y - 0.885) < 0.045 && z > 0.1) return [0.02, 0.02, 0.03, 3];
        if (
          z > 0.04 &&
          (Math.hypot(x / 0.24, (y - 0.42) / 0.33) < 1 || Math.hypot(m - 0.085, y - 0.85) < 0.125)
        )
          return [0.97, 0.95, 0.9];
        return [0.09, 0.15, 0.27];
      },
    )
    .done();
}
function bomb() {
  const cap = [0.55, 0.83],
    st = [1.42, 1.8];
  return new Heap()
    .shape(
      (x, y, z) => {
        let d = ball(x, y, z, 0, 0, 0, 1);
        const a = x * cap[0] + y * cap[1],
          r = Math.hypot(x - a * cap[0], y - a * cap[1], z);
        d = Math.min(d, smax(r - 0.36, Math.abs(a - 1.08) - 0.2, 0.05));
        d = Math.min(
          d,
          bone(x, y, z, 0.68, 1.03, 0, 0.94, 1.44, 0, 0.1, 0.085),
          bone(x, y, z, 0.94, 1.44, 0, 1.24, 1.6, 0, 0.085, 0.08),
          bone(x, y, z, 1.24, 1.6, 0, st[0], st[1], 0, 0.08, 0.07),
        );
        return d;
      },
      [-1.1, -1.1, -1.1],
      [1.6, 1.95, 1.1],
      0.07,
      (x, y, z) => {
        if (x * cap[0] + y * cap[1] > 1.34) return [0.55, 0.45, 0.33];
        const k = [
          [0.62, 0.5],
          [0.5, 0.36],
          [0.66, 0.3],
          [0.52, 0.12],
          [0.6, 0.06],
          [0.44, -0.1],
        ].map(([u, v]) => [Math.sin(u * 1.1) * Math.cos(v), Math.sin(v), Math.cos(u * 1.1) * Math.cos(v)]);
        for (let i = 0; i < 5; i++)
          if (bone(x, y, z, ...k[i], ...k[i + 1], 0.035, 0.035) < 0.01) return [0.96, 0.94, 0.9];
        return [0.045, 0.048, 0.058, 3];
      },
    )
    .done();
}
const spark = () =>
  new Heap()
    .shape(
      (x, y, z) => {
        let d = 9;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          d = Math.min(
            d,
            bone(
              x,
              y,
              z,
              -Math.cos(a) * 0.34,
              -Math.sin(a) * 0.34,
              0,
              Math.cos(a) * 0.34,
              Math.sin(a) * 0.34,
              0,
              0.085,
              0.085,
            ),
          );
        }
        return d;
      },
      [-0.5, -0.5, -0.15],
      [0.5, 0.5, 0.15],
      0.05,
      () => [1, 0.55, 0.18, 4],
    )
    .done();
function tile(l, c) {
  const S = GLYPH[l];
  const w = S[0],
    seg = [];
  for (const s of S[1]) for (let i = 1; i < s.length; i++) seg.push([s[i - 1], s[i]]);
  const line = (x, y) => {
    let m = 9;
    for (const [a, b] of seg) {
      const ax = (a[0] - w / 2) * 0.56,
        ay = (a[1] - 0.5) * 0.56,
        dx = (b[0] - a[0]) * 0.56,
        dy = (b[1] - a[1]) * 0.56,
        t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
      m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
    }
    return m;
  };
  return new Heap()
    .shape(
      (x, y, z) =>
        Math.min(
          block(x, y, z, 0, 0, 0, 0.5, 0.5, 0.13, 0.1),
          smax(line(x, y) - 0.065, Math.abs(z - 0.13) - 0.035, 0.02),
        ),
      [-0.56, -0.56, -0.2],
      [0.56, 0.56, 0.24],
      0.038,
      (x, y, z) => (line(x, y) < 0.085 && z > 0.1 ? [0.07, 0.07, 0.08] : c),
    )
    .done();
}
function sheep() {
  return new Heap()
    .shape(
      (x, y, z) => {
        let d = egg(x, y, z, 0, 0.3, 0, 0.27, 0.19, 0.17) - 0.035 * noise(x * 11, y * 11, z * 11);
        d = Math.min(d, egg(x, y, z, 0.31, 0.34, 0, 0.1, 0.075, 0.065));
        const m = Math.abs(z);
        return Math.min(d, bone(Math.abs(x + 0.01), y, m, 0.15, 0.18, 0.09, 0.15, 0.02, 0.09, 0.03, 0.025));
      },
      [-0.36, -0.03, -0.24],
      [0.46, 0.56, 0.24],
      0.038,
      (x, y) => (x > 0.24 || y < 0.13 ? [0.1, 0.09, 0.1] : [0.96, 0.93, 0.86]),
    )
    .done();
}
function bird() {
  return new Heap()
    .shape(
      (x, y, z) => smin(egg(x, y, z, 0, 0, 0, 0.06, 0.05, 0.15), ball(x, y, z, 0, 0.02, 0.15, 0.045), 0.04),
      [-0.1, -0.1, -0.24],
      [0.1, 0.1, 0.24],
      0.035,
      () => [0.22, 0.2, 0.24],
    )
    .tri(
      [
        [0.03, 0.02, 0.07],
        [0.03, 0.02, -0.08],
        [0.34, 0.02, -0.12],
        [0.3, 0.02, 0.02],
      ],
      [0.26, 0.24, 0.28],
      [0, 0, 1, 1],
    )
    .tri(
      [
        [-0.03, 0.02, 0.07],
        [-0.03, 0.02, -0.08],
        [-0.34, 0.02, -0.12],
        [-0.3, 0.02, 0.02],
      ],
      [0.26, 0.24, 0.28],
      [0, 0, 1, 1],
    )
    .done();
}
function house() {
  const roof = (x, y, z) => {
    const e = 1.02 - Math.abs(z) * 0.95;
    return smax(smax((y - 1.0 - e * 0.82) * 0.74, 1.0 - y - 0.06, 0.03), Math.abs(x) - 1.14, 0.03);
  };
  return new Heap()
    .shape(
      (x, y, z) => {
        let d = block(x, y, z, 0, 0.55, 0, 1, 0.58, 0.82, 0.03);
        d = smin(d, Math.max(roof(x, y, z), Math.abs(z) - 1.02), 0.01);
        d = Math.min(d, block(x, y, z, 0.58, 1.72, -0.18, 0.13, 0.42, 0.13, 0.02));
        d = Math.max(d, -block(x, y, z, -0.05, 0.4, 0.84, 0.17, 0.36, 0.06));
        d = Math.max(
          d,
          -Math.min(
            block(x, y, z, -0.62, 0.62, 0.84, 0.17, 0.17, 0.05),
            block(x, y, z, 0.56, 0.62, 0.84, 0.17, 0.17, 0.05),
          ),
        );
        d = Math.min(d, block(x, y, z, -0.05, 0.02, 1.0, 0.28, 0.04, 0.16, 0.01));
        return d;
      },
      [-1.3, -0.08, -1.15],
      [1.3, 2.3, 1.2],
      0.036,
      (x, y, z, nx, ny, nz) => {
        if (
          z > 0.74 &&
          z < 0.83 &&
          Math.abs(y - 0.62) < 0.17 &&
          (Math.abs(x + 0.62) < 0.17 || Math.abs(x - 0.56) < 0.17)
        )
          return Math.abs(Math.abs(x) - 0.59) < 0.022 || Math.abs(y - 0.62) < 0.02
            ? [0.3, 0.18, 0.1]
            : [1, 0.74, 0.36, 4];
        if (z > 0.7 && Math.abs(x + 0.05) < 0.17 && y < 0.76 && z < 0.83) return [0.16, 0.34, 0.36];
        if (y > 1.02 && !(Math.abs(x - 0.58) < 0.16 && Math.abs(z + 0.18) < 0.16))
          return [0.5, 0.2, 0.13].map((v) => v * (0.8 + 0.3 * noise(x * 7, y * 9, z * 9)));
        if (y > 1.1) return [0.55, 0.32, 0.24];
        return [0.93, 0.89, 0.8].map((v) => v * (0.94 + 0.1 * noise(x * 5, y * 5, z * 5)));
      },
    )
    .done();
}
function tree(seed, cell = 0.13) {
  const r = rng(seed),
    B = Array.from({ length: 6 }, (_, i) => [
      (r() - 0.5) * 0.7,
      0.95 + r() * 0.75,
      (r() - 0.5) * 0.7,
      0.34 + r() * 0.16,
    ]);
  return new Heap().shape(
    (x, y, z) => {
      let d = 9;
      for (const b of B) d = smin(d, ball(x, y, z, ...b), 0.12);
      d -= 0.09 * noise(x * 6 + seed, y * 6, z * 6);
      return Math.min(d, bone(x, y, z, 0, 0, 0, 0, 1.0, 0, 0.075, 0.05));
    },
    [-1, -0.04, -1],
    [1, 2.4, 1],
    cell,
    (x, y, z) =>
      y < 0.72 && Math.hypot(x, z) < 0.12
        ? [0.3, 0.21, 0.14]
        : [
            ...[0.36, 0.47, 0.21].map((v) => v * (0.66 + (0.34 * y) / 2 + 0.34 * noise(x * 4, y * 4, z * 4))),
            7,
          ],
  );
}
function snout() {
  const { f, min, max } = nose();
  return new Heap()
    .shape(f, min, max, 0.034, (x, y, z) => {
      const [a, b, c] = toHead(x, y, z),
        m = Math.abs(c),
        hole = smooth(
          0.13,
          0.06,
          bone(a, b, m, NOSE[0] + 0.26, NOSE[1] - 0.02, 0.2, NOSE[0] + 0.1, NOSE[1] - 0.1, 0.5, 0.02, 0.02),
        );
      return [
        ...[0.8, 0.43, 0.37].map((v, i) =>
          mix(v * (0.94 + 0.08 * noise(x * 14, y * 14, z * 14)), [0.16, 0.06, 0.06][i], hole),
        ),
        6,
      ];
    })
    .done();
}
export const HOUSE = [35.6, 0, 13.4];
export class Place {
  constructor(small) {
    this.house = house();
    this.snout = snout();
    this.fizz = fizz();
    this.bomb = bomb();
    this.spark = spark();
    this.sheep = sheep();
    this.bird = bird();
    this.tiles = null;
    const r = rng(77);
    let T = [tree(3), tree(8), tree(15)],
      h = new Heap(),
      n = 0;
    const spot = (x, z, s) => {
      h.copy(T[n++ % 3], [x, land(x, z) - 0.03, z], s, r() * 6.3);
    };
    for (const [x, z, s] of [
      [33.4, 11.2, 0.95],
      [38.6, 12.6, 1.15],
      [39.8, 14.8, 0.9],
      [37.6, 16.2, 0.8],
      [25.8, 12.4, 1.1],
      [24.2, 14.6, 0.9],
      [22.4, 13.4, 1.25],
      [19.6, 15.2, 1],
      [-3.4, 10, 1.2],
      [-4.6, 7.2, 1.35],
      [51.6, 9.4, 1.2],
      [53.4, 12.2, 1],
      [50.6, 3.6, 1.1],
    ])
      spot(x, z, s);
    this.trees = h.done();
    h = new Heap();
    T = [tree(3, 0.19), tree(8, 0.19), tree(15, 0.19)];
    for (let i = 0; i < (small ? 80 : 160); i++) {
      const a = r() * 6.283,
        d = 30 + 60 * r() ** 0.8,
        x = 22 + Math.cos(a) * d,
        z = 4 - Math.abs(Math.sin(a)) * d * 0.95 - 6;
      if (noise(x * 0.05, 1, z * 0.05) < -0.25) continue;
      spot(x, z, 1.1 + r() * 1.1);
    }
    this.woods = h.done();
    const g = new Heap(),
      N = small ? 60 : 90,
      at = (i, j) => {
        const u = (i / N - 0.5) * 2,
          v = (j / N - 0.5) * 2;
        return [22 + Math.sign(u) * Math.abs(u) ** 1.8 * 170, 0, 4 + Math.sign(v) * Math.abs(v) ** 1.8 * 170];
      };
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const p = at(i, j),
          y = land(p[0], p[2]),
          e = 0.6,
          n = [
            land(p[0] - e, p[2]) - land(p[0] + e, p[2]),
            2 * e,
            land(p[0], p[2] - e) - land(p[0], p[2] + e),
          ],
          l = Math.hypot(...n),
          k = 0.75 + 0.35 * fbm(p[0] * 0.06, 0, p[2] * 0.06, 3),
          under = smooth(9, 4, Math.hypot((p[0] - 20) * 0.32, p[2] + 1));
        g.pos.push(p[0], y, p[2]);
        g.ex.push(...n.map((v) => (v / l) * 127), 0);
        g.col.push(0.45 * k * 255, 0.54 * k * 255, 0.235 * k * 255, 255 * (1 - 0.6 * under));
        g.prt.push(0, 0, 5, 0);
        if (i && j) {
          const a = j * (N + 1) + i;
          g.idx.push(a - N - 2, a - 1, a, a - N - 2, a, a - N - 1);
        }
      }
    this.ground = g.done();
    this.p = new Program(MESH_VS, SOLID, STUFF);
    this.s = new Program(MESH_VS, 'void main(){}', STUFF);
    this.sky = new Program(WHOLE, SKY);
    this.eye = new Program(BALL_VS, BALL_FS, ['aP']);
    this.ball = (() => {
      const P = [],
        I = [],
        a = 40,
        b = 26;
      for (let j = 0; j <= b; j++)
        for (let i = 0; i <= a; i++) {
          const u = (i / a) * 6.28319,
            v = (j / b) * 3.14159;
          P.push(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u));
          if (i && j) {
            const q = j * (a + 1) + i;
            I.push(q - a - 2, q - 1, q, q - a - 2, q, q - a - 1);
          }
        }
      const z = new Uint8Array((P.length / 3) * 4);
      return new Solid({
        pos: new Float32Array(P),
        ex: new Int8Array(z.length),
        col: z,
        prt: z,
        idx: new Uint32Array(I),
      });
    })();
  }
  letters(word) {
    this.tiles = [...word].map((l, i) =>
      GLYPH[l]?.[1]?.length
        ? tile(
            l,
            [
              [0.96, 0.94, 0.88],
              [1, 0.42, 0.16],
              [0.76, 0.95, 0.64],
              [0.98, 0.8, 0.3],
              [0.62, 0.78, 0.98],
            ][i % 5],
          )
        : null,
    );
  }
  item(mesh, M, u = {}) {
    this.p.set({ uM: M, uTint: [1, 1, 1, 0], uFlap: 0, ...u });
    mesh.draw();
  }
}
const I4 = frame([0, 0, 0]);
export { I4 };

const SOLID = `in vec3 vW, vN; in vec4 vC; flat in float vM; out vec4 oC; uniform float uT, uWindow, uOwn, uBare; uniform vec4 uTint; uniform sampler2D uGrain; ${LIGHT}${DREAM}
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vW), C = vC.rgb * vC.rgb; int m = int(vM + .5); if (uOwn < .5 && m == 1 && dot(N, V) < 0. && vN.y > .99) N = -N; float ao = vC.a, nl = dot(N, uSun), sh = seen(vW + N * .06, .05); vec3 sky = mix(uLowC, uSkyC, N.y * .5 + .5); vec3 c;
  if (uOwn > .5 && m < 2) { C *= mix(vec3(.36, .27, .22), vec3(.82, .72, .64), max(uBare, smoothstep(.22, .55, C.b / max(C.r, .01)))); vec3 d = dream(vW); c = C * (uSunC * max(0., nl) * sh * mix(.25, .8, uBare) + sky * ao * mix(.35, .9, uBare)) + d * 1.35; oC = vec4(air(c, vW), 1.); return; }
  C = mix(C, uTint.rgb, uTint.a); if (m == 4) { oC = vec4(air(C * mix(.25, 5., uWindow), vW), 1.); return; }
  if (m == 5) { vec4 g = texture(uGrain, vW.xz * .09), g2 = texture(uGrain, vW.xz * .021 + .3); C *= .72 + .46 * g.g + .4 * (g2.r - .5); C = mix(C, C * vec3(1.35, 1.12, .6), smoothstep(.45, .75, g2.b)); N = normalize(N + vec3(g.r - .5, 0., g.b - .5) * .8); nl = dot(N, uSun); }
  if (m == 7) { vec3 q = vW * 1.15, b = abs(N); vec4 g = b.y > max(b.x, b.z) ? texture(uGrain, q.xz) : b.x > b.z ? texture(uGrain, q.zy) : texture(uGrain, q.xy), g2 = b.y > max(b.x, b.z) ? texture(uGrain, q.xz * 2.9) : b.x > b.z ? texture(uGrain, q.zy * 2.9) : texture(uGrain, q.xy * 2.9); float l = g.a * .55 + g2.a * .45; if (dot(N, V) < .42 && l < .52 - dot(N, V) * .5) discard; N = normalize(N + (vec3(g2.r, g2.g, g2.b) - .5) * 1.9 + (g.rgb - .5) * 1.2); nl = dot(N, uSun); C *= .45 + 1.15 * l; ao *= .45 + .95 * l; c = C; }
  float w = m == 2 ? .15 : .28; c = C * (uSunC * clamp((nl + w) / (1. + w), 0., 1.) * mix(sh, 1., m == 5 ? 0. : .0) + sky * ao + lamp(vW, N) * ao); vec3 H = normalize(V + uSun); float fr = pow(1. - max(0., dot(N, V)), 5.);
  if (m == 3) { vec3 R = reflect(-V, N); c += (uSunC * pow(max(0., dot(N, H)), 220.) * 3. * sh + mix(uLowC, uSkyC * 1.6, smoothstep(-.2, .5, R.y)) * (.05 + .9 * fr)); }
  if (m == 6) { vec4 g = texture(uGrain, vW.xy * 2.3 + vW.z), g2 = texture(uGrain, vW.xy * 5.1 + vW.z * 1.7); vec3 Q = normalize(N + (g.rgb - .5) * .28 + (g2.gbr - .5) * .5); c = C * (uSunC * clamp((nl + .4) / 1.4, 0., 1.) * mix(sh, 1., .25) + sky * ao * 1.1); c += C * uSunC * vec3(.22, .05, .03) * pow(1. - abs(dot(N, V)), 1.5); c += uSunC * (pow(max(0., dot(Q, H)), 70.) * .5 + pow(max(0., dot(Q, H)), 14.) * .06) * sh + mix(uLowC, uSkyC * 1.5, smoothstep(-.1, .5, reflect(-V, Q).y)) * (.05 + .5 * fr); }
  if (m == 2) { vec4 g = texture(uGrain, vW.xy * 1.6); vec3 Q = normalize(N + (g.rgb - .5) * .9); c *= .75 + .5 * g.g; c += uSunC * pow(max(0., dot(Q, H)), 46.) * .55 * sh + uSkyC * pow(1. - max(0., dot(Q, V)), 3.) * .30; }
  oC = vec4(air(c, vW), 1.); }`;
// the sky it sleeps under
const SKY = `in vec2 vU; out vec4 oC; uniform vec3 uX, uY, uZ, uSun, uSunC, uTop, uMid, uHor, uMoon; uniform vec4 uCam; uniform float uT, uStars, uCloud; uniform sampler2D uGrain;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ vec2 s = vU * 2. - 1.; vec3 d = normalize(uX * s.x * uCam.x + uY * (s.y * uCam.y) + uZ); float e = d.y, k = 1. - exp(-max(e, 0.) * 3.4); vec3 c = mix(uHor, uMid, smoothstep(0., .5, k)); c = mix(c, uTop, smoothstep(.4, 1., k)); float g = max(0., dot(d, normalize(vec3(uSun.x, max(.02, uSun.y * .4), uSun.z)))); c += uSunC * (pow(g, 8.) * .10 + pow(g, 90.) * .28);
  float o = 1. / (max(e, 0.) + .10); vec2 p = d.xz * o; vec2 dr = vec2(uT * .0016, 0.); float a = texture(uGrain, p * .035 + dr).r * .6 + texture(uGrain, p * .09 + dr * 2.).g * .28 + texture(uGrain, p * .23 + dr * 3.).b * .12, b = texture(uGrain, p * .035 + dr - uSun.xz * .02).r * .6 + texture(uGrain, p * .09 + dr * 2. - uSun.xz * .02).g * .28; float cov = smoothstep(.68 - uCloud * .22, .92 - uCloud * .2, a) * smoothstep(.0, .16, e); c = mix(c, mix(mix(uMid, uHor, .4) * .8, uHor + uSunC * .30, clamp((a * .88 - b) * 6. + .5, 0., 1.)), cov * .85);
  if (uStars > 0.) { vec2 q = vec2(atan(d.x, -d.z) * 60., d.y * 95.), i = floor(q); float r = h(i); vec2 f = fract(q) - .5 - (vec2(h(i + 5.), h(i + 9.)) - .5) * .7; if (r > .80) c += vec3(.85, .92, 1.) * uStars * smoothstep(.09, 0., length(f)) * (r - .8) * 9. * (1. - cov) * smoothstep(.02, .2, e) * (.75 + .25 * sin(uT * 2. + r * 90.)); if (uMoon.y > -1.) { vec3 M = normalize(uMoon); float t = acos(clamp(dot(d, M), -1., 1.)); vec2 mq = vec2(dot(d, normalize(cross(vec3(0., 1., 0.), M))), d.y - M.y) / .045; float disc = smoothstep(.0465, .0445, t); c = mix(c, vec3(.60, .585, .52) * (1.12 - .62 * smoothstep(.38, .68, texture(uGrain, mq * .085 + .4).r) - .16 * texture(uGrain, mq * .3).g) * mix(1., .8, dot(mq, mq)), disc * smoothstep(.62, .95, uStars)); c += vec3(.5, .56, .7) * exp(-t * 9.) * .28 * smoothstep(.55, .95, uStars); } }
  for (int i = 0; i < 3; i++) { float f = float(i), az = atan(d.x, -d.z), hh = .022 + .034 * (2. - f) + (texture(uGrain, vec2(az * (.30 + f * .13) + f * .3, .2 + f * .3)).r - .5) * (.16 - f * .03) + (texture(uGrain, vec2(az * (1.1 + f * .6), .7 + f * .2)).g - .5) * (.030 + f * .006) + (texture(uGrain, vec2(az * (7. + f * 5.), .1 + f * .2)).b - .5) * (.002 + .006 * f); c = mix(c, mix(uHor * .92 + uMid * .12, uMid * .26 + vec3(.0, .012, .0), .26 + f * .25) * mix(.86, 1.06, smoothstep(hh - .07, hh, e)), smoothstep(hh + .002, hh - .002, e)); } oC = vec4(c, 1.); }`;
// the eye: a ball with a clear front, an iris set back inside it, and a slit that opens and closes with the light
const BALL_VS = `in vec3 aP; out vec3 vN, vW; uniform mat4 uVP; uniform vec4 uAt; void main(){ vN = aP; vW = uAt.xyz + aP * uAt.w; gl_Position = uVP * vec4(vW, 1.); }`;
const BALL_FS = `in vec3 vN, vW; out vec4 oC; uniform vec3 uLook, uUpE; uniform float uPupil, uLidA, uT; uniform sampler2D uGrain; ${LIGHT}
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vW), F = normalize(uLook), S = normalize(cross(uUpE, F)), U = cross(F, S); vec3 R = refract(-V, N, .75); float b = dot(N, F); vec3 c;
  float depth = .80, t = (depth - dot(N, F)) / min(-.05, dot(R, F)); vec3 q = N + R * max(t, 0.); vec2 p = vec2(dot(q, S), dot(q, U)); float r = length(p), an = atan(p.y, p.x); float fib = texture(uGrain, vec2(an * 1.6, r * .35)).g * .55 + texture(uGrain, vec2(an * 4.5, r * .9 + .3)).b * .45; vec3 iris = mix(vec3(.95, .62, .10), vec3(.42, .58, .16), smoothstep(.16, .62, r + (fib - .5) * .25)); iris *= .35 + 1.15 * fib; iris = mix(iris, vec3(.10, .07, .02), smoothstep(.56, .70, r)); iris += vec3(.9, .6, .15) * smoothstep(.26, .10, r) * .35;
  float slit = length(vec2(p.x / max(.02, uPupil * (1. - .25 * p.y * p.y)), p.y / .60)) - 1.; float pu = smoothstep(.10, -.02, slit * max(.12, uPupil)); iris = mix(iris, vec3(.003, .003, .006), pu); float rim = smoothstep(.74, .66, r) * smoothstep(.45, .62, b); vec3 white = vec3(.78, .60, .42) * (.6 + .3 * fib); c = mix(white * .5, iris, rim);
  float shade = smoothstep(-.2, .5, dot(N, uSun)), top = smoothstep(uLidA - .02, uLidA - .42, asin(clamp(dot(N, U), -1., 1.))); vec3 caus = uSunC * pow(max(0., dot(normalize(vec3(p.x, p.y, .5).x * S + p.y * U + F * .6), -uSun) + 1.), 2.) * .18; c *= (uSunC * (.35 + .45 * shade) + uSkyC * .75 + caus) * mix(.18, 1., top); vec3 H = normalize(V + uSun), Q = reflect(-V, N); float fr = .035 + .75 * pow(1. - max(0., dot(N, V)), 5.); vec3 sky = mix(uLowC * .5, uSkyC * 2.2, smoothstep(-.05, .30, Q.y + .05 * texture(uGrain, Q.xz * .3).r)); c += sky * fr * mix(.4, 1., top) + sky * .07 * smoothstep(.1, .5, Q.y) * top; c += uSunC * (smoothstep(.9965, .9985, dot(N, H)) * 5. + pow(max(0., dot(N, H)), 60.) * .10); oC = vec4(air(c, vW), 1.); }`;
export const eyes = (P, u, o) => {
  P.eye.use(u);
  for (const [i, L] of LID.entries()) {
    if (o.far && i) continue;
    P.eye.set({ uAt: [...L.c, L.r], uLook: o.look[i], uUpE: L.v, uPupil: o.pupil, uLidA: o.lid });
    P.ball.draw();
  }
};
