// The runner: a pencil drawing about the size of your thumbnail. Joints, a scarf with real drag, and a body that is redrawn a dozen times a second.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, noise } from './kit/shape.js';
import { stuff } from './kit/look.js';
import { Drawing, INK_HEAD, inkU, U, HATCH, TONE, RUB, GREY, RED, BLUE, GOLD, ORANGE } from './pen.js';

const { sin, cos, abs, max, min, hypot, PI } = Math,
  SIZE = 4.2,
  LOW = -0.9;
const knee = (ax, ay, bx, by, l, side) => {
  const dx = bx - ax,
    dy = by - ay,
    L = min(hypot(dx, dy), l * 2 - 0.001) || 0.001,
    h = Math.sqrt(max(0, l * l - (L * L) / 4)),
    k = hypot(dx, dy) || 1;
  return [
    ax + ((dx / k) * L) / 2 - (dy / k) * h * side,
    ay + ((dy / k) * L) / 2 + (dx / k) * h * side,
    ax + (dx / k) * L,
    ay + (dy / k) * L,
  ];
};

export class Hero {
  constructor(look, scene, D, { still, size = 1 }) {
    this.hs = size;
    this.still = still;
    this.look = look;
    this.D = D;
    this.x = this.y = 0;
    this.z = 0;
    this.face = 1;
    this.pose = 'idle';
    this.ph = 0;
    this.t = 0;
    this.torn = 0;
    this.tear = 0;
    this.look2 = [1, 0];
    this.sq = 0;
    this.spin = 0;
    this.shown = 1;
    this.beat = 0;
    this.v = 0;
    this.swingA = 0;
    this.gone = 0;
    this.J = null;
    this.tails = [0, 1].map((k) =>
      Array.from({ length: 7 }, (_, i) => ({ x: -0.1 * i, y: 1.05, px: -0.1 * i, py: 1.05 })),
    );
    this.ox = this.oy = 0;
    this.pen = new Drawing({ max: 900, local: 1, seed: 5, cm: SIZE / 512 });
    this.pen.mat.uniforms.uPad.value = 0.03;
    this.scene = new T.Scene();
    this.scene.add(this.pen.mesh());
    this.cam = new T.OrthographicCamera(-SIZE / 2, SIZE / 2, LOW + SIZE, LOW, -5, 5);
    const R = 512;
    this.rt = new T.WebGLRenderTarget(R, R, {
      type: T.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    const u = (this.u = {
      tMe: { value: this.rt.texture },
      uTorn: { value: 0 },
      uFlip: { value: 1 },
      uAt: { value: new T.Vector2() },
      uFade: { value: 1 },
    });
    const m = stuff(D.paperT, {
      map: 'tri',
      scale: 0.16,
      tint: [0.95, 0.945, 0.92],
      vary: 0,
      bump: 0.5,
      local: true,
      head: INK_HEAD + 'uniform sampler2D tMe;uniform float uTorn,uFlip,uFade;uniform vec2 uAt;',
      uniforms: { ...inkU(), ...u },
      key: 'me',
      extra: `{int s=styleAt(uAt);vec4 A=uA[s],B=uB[s];if(A.z>.5)c=uPap[s]*1.25;vec2 uu=vT;vec3 k;float m;float gr=tooth(W.xy*A.y);if(B.x>.5){uu=(floor(vT*${(SIZE / 0.1).toFixed(1)})+.5)/${(SIZE / 0.1).toFixed(1)};k=textureLod(tMe,uu,2.6).rgb;float a=max(k.r,max(k.g,k.b));m=step(.22,a);}else{k=textureLod(tMe,uu,A.w*1.4).rgb;float a=max(k.r,max(k.g,k.b));m=1.-exp(-a*1.75);float t=(gr-.5)*A.x*.6;m=clamp(m*smoothstep(-.1+t*.8,.4+t*1.3,m)*1.05,0.,1.);}float top=max(k.r,max(k.g,k.b));vec3 u=k/max(top,1e-3);if(A.z>.5)c=mix(c,vec3(.93,.95,1.),m);else c*=exp(-u*m*2.75);}`,
    });
    const old = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      old(s);
      s.fragmentShader = s.fragmentShader.replace(
        '#include <alphatest_fragment>',
        `{vec2 q=vT+(vec2(vn(vT*${(SIZE * 9).toFixed(1)}),vn(vT.yx*${(SIZE * 9).toFixed(1)}+5.))-.5)*.011*uTorn;if(uB[styleAt(uAt)].x>.5)q=(floor(vT*${(SIZE / 0.1).toFixed(1)})+.5)/${(SIZE / 0.1).toFixed(1)};float a=textureLod(tMe,q,.6).a*uFade;diffuseColor.a=smoothstep(.35,.65,a);if(diffuseColor.a<.02)discard;}`,
      );
    };
    m.alphaToCoverage = true;
    this.mesh = new T.Mesh(new T.PlaneGeometry(SIZE, SIZE), m);
    this.mesh.geometry.translate(0, LOW + SIZE / 2, 0);
    this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = new T.MeshDepthMaterial({
      map: this.rt.texture,
      alphaTest: 0.5,
      side: T.DoubleSide,
    });
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }
  // where every joint wants to be, facing right, feet at 0,0
  aim() {
    const p = this.pose,
      ph = this.ph,
      t = this.t,
      J = {},
      br = sin(t * 2.2) * 0.012;
    let hx = 0,
      hy = 0.62,
      lean = 0.02,
      F,
      H,
      head = [0, 0];
    const feet = (a, b, c, d) => {
        F = [
          [a, b],
          [c, d],
        ];
      },
      hands = (a, b, c, d) => {
        H = [
          [a, b],
          [c, d],
        ];
      };
    feet(-0.13, 0, 0.15, 0);
    hands(-0.22, 0.56, 0.2, 0.55);
    if (p === 'run') {
      const k = clamp(abs(this.v) / 6, 0.35, 1.25),
        f = (q) => [cos(q) * 0.46 * min(1, k + 0.15) + 0.02, max(0, sin(q)) * 0.34 * k];
      F = [f(ph), f(ph + PI)];
      hy = 0.57 + 0.05 * abs(sin(ph)) * k;
      lean = 0.2 * k;
      const s = cos(ph) * 0.34 * k;
      H = [
        [lean * 0.4 + s + 0.02, 0.74 + abs(s) * 0.28],
        [lean * 0.4 - s + 0.02, 0.74 + abs(s) * 0.28],
      ];
      head = [0.03, 0];
    } else if (p === 'up') {
      feet(-0.3, 0.12, 0.24, 0.3);
      hands(-0.3, 1.25, 0.34, 1.42);
      lean = 0.08;
      hy = 0.7;
    } else if (p === 'down') {
      feet(-0.2, 0.02, 0.2, 0.12);
      hands(-0.44, 1.22, 0.42, 1.3);
      hy = 0.64;
      lean = -0.03;
    } else if (p === 'climb') {
      const s = sin(ph * 1.1);
      feet(-0.1 + 0.0, 0.1 + 0.16 * s, 0.1, 0.1 - 0.16 * s);
      hands(-0.07, 1.3 - 0.15 * s, 0.09, 1.3 + 0.15 * s);
      hy = 0.66;
      lean = 0;
    } else if (p === 'swing') {
      const s = this.swingA;
      feet(-0.12 - s * 0.8, 0.12, 0.06 - s * 0.9, 0.04);
      hands(-0.04, 1.74, 0.05, 1.66);
      hy = 0.7;
      lean = -s * 0.3;
    } else if (p === 'sit') {
      hy = 0.1;
      lean = -0.06;
      const s = sin(t * 2.4) * 0.06;
      feet(0.4, -0.4 + s, 0.46, -0.42 - s);
      hands(-0.24, 0.1, 0.16, 0.22);
    } else if (p === 'sleep') {
      hy = 0.1;
      lean = 1.32;
      feet(-0.55, 0.03, -0.5, 0.1);
      hands(0.42, 0.1, 0.62, 0.16);
    } else if (p === 'wave') {
      hands(-0.22, 0.56, 0.4 + sin(t * 9) * 0.12, 1.55);
      head = [0.02, 0];
    } else if (p === 'cheer') {
      const s = abs(sin(t * 6));
      hands(-0.36, 1.55 + s * 0.08, 0.36, 1.55 + s * 0.08);
      feet(-0.18, s * 0.1, 0.18, s * 0.1);
      hy = 0.62 + s * 0.1;
    } else if (p === 'light') {
      hands(-0.24, 0.6, 0.5, 0.98 + sin(t * 17) * 0.015);
      lean = 0.1;
    } else if (p === 'ears') {
      hands(-0.2, 1.32, 0.2, 1.32);
      hy = 0.44;
      lean = 0.1;
      feet(-0.2, 0, 0.2, 0);
    } else if (p === 'push') {
      const f = (q) => [cos(q) * 0.3 - 0.15, max(0, sin(q)) * 0.14];
      F = [f(ph), f(ph + PI)];
      hands(0.52, 0.84, 0.54, 0.72);
      lean = 0.34;
      hy = 0.52;
    } else if (p === 'look') {
      hands(-0.22, 0.56, 0.2, 1.28);
      head = [0.05, 0.02];
      lean = 0.1;
    } else if (p === 'land') {
      hy = 0.4;
      lean = 0.16;
      feet(-0.26, 0, 0.24, 0);
      hands(-0.42, 0.74, 0.42, 0.66);
    } else if (p === 'stomp') {
      const s = max(0, sin(t * 11));
      feet(-0.13, 0, 0.15, s * 0.24);
      hands(-0.3, 0.7, 0.3, 0.7);
    }
    hy += br;
    const n = [hx + sin(lean) * 0.46, hy + cos(lean) * 0.46];
    J.hip = [hx, hy];
    J.neck = n;
    J.head = [n[0] + sin(lean) * 0.3 + head[0], n[1] + cos(lean) * 0.32 + head[1]];
    J.f0 = F[0];
    J.f1 = F[1];
    J.h0 = H[0];
    J.h1 = H[1];
    return J;
  }
  step(dt) {
    this.t += dt;
    this.ph += dt * clamp(abs(this.v) * 1.95, 5, 17) * (this.pose === 'climb' && abs(this.v) < 0.1 ? 0 : 1);
    const w = this.aim(),
      J = (this.J ||= w),
      k = this.pose === 'run' ? 1 - Math.exp(-dt * 34) : 1 - Math.exp(-dt * 20);
    for (const n in w) {
      J[n] = [mix(J[n][0], w[n][0], k), mix(J[n][1], w[n][1], k)];
    }
    this.sq += (0 - this.sq) * min(1, dt * 11);
    this.torn += clamp(this.tear - this.torn, -dt * 2.2, dt * 2.2);
    // the scarf hangs from the neck and feels the air. It lives in world space so it trails behind
    const hs = this.hs,
      nx = this.x / hs + J.neck[0] * this.face,
      ny = this.y / hs + J.neck[1] + 0.05,
      h = min(0.033, dt);
    this.tails.forEach((R, s) => {
      const d0 = R[0].x - nx,
        d1 = R[0].y - ny;
      if (d0 * d0 + d1 * d1 > 9)
        for (const p of R) {
          p.x -= d0;
          p.px -= d0;
          p.y -= d1;
          p.py -= d1;
        }
      R[0].x = R[0].px = nx - 0.1 * this.face;
      R[0].y = R[0].py = ny;
      for (let i = 1; i < 7; i++) {
        const p = R[i],
          g = sin(this.t * 5 + i * 0.9 + s * 1.7),
          vx = (p.x - p.px) * 0.86,
          vy = (p.y - p.py) * 0.86;
        p.px = p.x;
        p.py = p.y;
        p.x += vx - this.face * h * h * (6 + 5 * g) * (this.pose === 'sleep' ? 0 : 1);
        p.y += vy - h * h * (15 - 6 * g * abs(this.v) * 0.14);
      }
      for (let k = 0; k < 4; k++)
        for (let i = 1; i < 7; i++) {
          const a = R[i - 1],
            b = R[i],
            dx = b.x - a.x,
            dy = b.y - a.y,
            L = hypot(dx, dy) || 1e-4,
            e = (L - 0.135) / L;
          if (i > 1) {
            a.x += dx * e * 0.5;
            a.y += dy * e * 0.5;
            b.x -= dx * e * 0.5;
            b.y -= dy * e * 0.5;
          } else {
            b.x -= dx * e;
            b.y -= dy * e;
          }
          if (
            b.y < this.y / hs + 0.06 &&
            this.pose !== 'swing' &&
            this.pose !== 'up' &&
            this.pose !== 'down' &&
            this.pose !== 'sit'
          )
            b.y = this.y / hs + 0.06;
        }
    });
  }
  draw(force) {
    const beat = Math.floor(this.t * 15);
    if (beat === this.beat && !force) return;
    this.beat = beat;
    const J = this.J,
      p = this.pen.clear(),
      f = this.face,
      X = (a) => a * f,
      sy = 1 - this.sq * 0.34,
      sx = 1 + this.sq * 0.22;
    p.boil = this.still ? 0 : 1;
    if (this.still) p.r = () => 0.43;
    const Q = ([a, b]) => [X(a) * sx, b * sy];
    const rub = (pts, w) => p.line(pts, { w, kind: RUB, taper: 0, seed: 0 }),
      limb = (a, b, l, side, w, o = {}) => {
        const [kx, ky, ex, ey] = knee(a[0], a[1], b[0], b[1], l, side),
          A = Q(a),
          K = Q([kx, ky]),
          E = Q([ex, ey]),
          pts = [
            A,
            [mix(A[0], K[0], 0.55), mix(A[1], K[1], 0.55)],
            K,
            [mix(K[0], E[0], 0.5), mix(K[1], E[1], 0.5)],
            E,
          ];
        rub(pts, w + 0.05);
        p.line(pts, { w, ink: GREY, taper: 0, press: 1.1, ...o });
        return E;
      };
    const hip = J.hip,
      neck = J.neck,
      sh = [mix(hip[0], neck[0], 0.88), mix(hip[1], neck[1], 0.88)],
      shoe = (E, a) => {
        const s = [
          [E[0] - X(0.05), E[1] + 0.03],
          [E[0] + X(0.07), E[1] + 0.045],
          [E[0] + X(0.15), E[1] + 0.02],
        ];
        rub(s, 0.15);
        p.line(s, { w: 0.11, taper: 0, press: 1.25 });
      };
    limb(sh, J.h0, 0.285, -1, 0.062);
    shoe(limb([hip[0] - 0.04, hip[1]], J.f0, 0.325, 1, 0.1), 0);
    for (const s of [1, 0]) {
      const R = this.tails[s],
        pts = R.map((q) => [q.x - this.x / this.hs, q.y - this.y / this.hs]);
      rub(pts, 0.17 - s * 0.03);
      p.line(pts, { w: 0.115 - s * 0.02, ink: RED, taper: 0, press: (t) => 1.15 - 0.2 * t });
      p.line(
        pts.slice(1).map(([a, b]) => [a + 0.02, b + 0.03]),
        { w: 0.03, ink: RED, press: 0.8 },
      );
      const [a, b] = pts[6],
        [c, d] = pts[5];
      for (const k of [-0.04, 0, 0.04])
        p.line(
          [
            [a, b + k],
            [a + (a - c) * 0.6, b + (b - d) * 0.6 + k * 1.6],
          ],
          { w: 0.022, ink: RED, taper: 0 },
        );
    }
    // body
    {
      const a = Q(hip),
        b = Q(neck),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        L = hypot(dx, dy) || 1,
        nx = -dy / L,
        ny = dx / L,
        at = (t, s) => [a[0] + dx * t + nx * s, a[1] + dy * t + ny * s];
      rub([at(-0.05, 0), at(0.5, 0), at(1, 0)], 0.42);
      const out = [
        at(-0.12, -0.17),
        at(0.3, -0.195),
        at(0.75, -0.17),
        at(1.02, -0.08),
        at(1.02, 0.08),
        at(0.75, 0.17),
        at(0.3, 0.195),
        at(-0.12, 0.17),
        at(-0.12, -0.17),
      ];
      p.line(out, { w: 0.05, taper: 0, press: 1.1 });
      for (let i = 0; i < 8; i++) {
        const t = -0.06 + i * 0.125;
        p.line([at(t, 0.16 * f), at(t + 0.1, 0.0), at(t + 0.13, (-0.1 + i * 0.012) * f)], {
          w: 0.036,
          kind: HATCH,
          press: 1.25,
          taper: 0.3,
        });
      }
      p.line([at(0.02, -0.17), at(0.42, -0.15), at(0.8, -0.14)], {
        w: 0.13,
        kind: TONE,
        ink: BLUE,
        taper: 0,
      });
      p.line([at(0.02, 0.1), at(0.42, 0.1), at(0.8, 0.1)], {
        w: 0.2,
        kind: TONE,
        ink: BLUE,
        taper: 0,
        press: 1.3,
      });
    }
    shoe(limb([hip[0] + 0.05, hip[1]], J.f1, 0.325, 1, 0.1), 1);
    // head
    {
      const [cx, cy] = Q(J.head),
        r = 0.3,
        tilt = (J.head[0] - J.neck[0]) * 0.5 * f;
      p.line(
        [
          [cx - 0.15, cy],
          [cx + 0.15, cy],
        ],
        { w: 0.6, kind: RUB, taper: 0, seed: 0 },
      );
      const ring = [];
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * TAU + 1;
        ring.push([cx, cy].map((q, k) => q + (k ? sin(a) * r * 0.5 * 0.98 : cos(a) * r * 0.5)));
      }
      p.line(ring, { w: r, kind: RUB, taper: 0, seed: 0 });
      p.ring(cx, cy, r, { w: 0.05, press: 1.05, n: 18, wob: 0.02, from: 2 });
      const lx = clamp(this.look2[0], -1, 1),
        ly = clamp(this.look2[1], -1, 1),
        ex = cx + lx * 0.07 + X(0.05),
        ey = cy - 0.01 + ly * 0.06,
        shut =
          this.pose === 'sleep' ||
          this.pose === 'ears' ||
          (!this.still && noise(this.t * 1.6 + 4, 3, 0) > 0.78);
      for (const s of [-1, 1]) {
        const q = ex + s * 0.095;
        if (shut)
          p.line(
            [
              [q - 0.045, ey],
              [q, ey - 0.015],
              [q + 0.045, ey],
            ],
            { w: 0.035, taper: 0, press: 1.3 },
          );
        else
          p.line(
            [
              [q, ey + 0.035],
              [q + 0.002, ey - 0.035],
            ],
            { w: 0.072, taper: 0, press: 1.6 },
          );
      }
      const mouth =
        this.pose === 'cheer' || this.pose === 'wave' || this.pose === 'swing' || this.pose === 'up';
      if (mouth)
        p.line(
          [
            [ex - 0.06, ey - 0.1],
            [ex - 0.02, ey - 0.15],
            [ex + 0.04, ey - 0.145],
            [ex + 0.075, ey - 0.09],
          ],
          { w: 0.04, taper: 0 },
        );
      else
        p.line(
          [
            [ex - 0.035, ey - 0.115],
            [ex + 0.045, ey - 0.11],
          ],
          { w: 0.03, taper: 0 },
        );
      p.dot(ex - 0.17, ey - 0.06, 0.045, { kind: TONE, ink: RED });
      p.dot(ex + 0.17, ey - 0.06, 0.045, { kind: TONE, ink: RED });
      const wind = -f * clamp(this.v * f * 0.03, 0, 0.16),
        tuft = (a, len, w, k) => {
          const R0 = r * 0.8,
            d = a + 0.22 * f * sin(k * 3.7);
          p.line(
            [
              [cx + cos(a) * R0, cy + sin(a) * R0],
              [cx + cos(a) * (r + len * 0.5) + wind * 0.4, cy + sin(a) * (r + len * 0.5)],
              [cx + cos(d) * (r + len) + wind, cy + sin(d) * (r + len * 0.92)],
            ],
            { w, press: (t) => 1.5 - t * 0.9, taper: 0 },
          );
        };
      p.line(
        [
          [cx - X(0.2), cy + r * 0.62],
          [cx - X(0.02), cy + r * 0.84],
          [cx + X(0.17), cy + r * 0.7],
        ],
        { w: 0.17, press: 1.2, taper: 0 },
      );
      p.line(
        [
          [cx - X(0.3), cy + r * 0.3],
          [cx - X(0.24), cy + r * 0.62],
        ],
        { w: 0.12, press: 1.2, taper: 0 },
      );
      for (let i = 0; i < 24; i++)
        tuft(PI / 2 + X(0.38) + (i / 23 - 0.5) * 3.2, 0.12 + 0.11 * abs(sin(i * 5.1)), 0.068, i);
      for (let i = 0; i < 7; i++) {
        const u = (i - 3) * 0.075;
        p.line(
          [
            [cx + u - X(0.02), cy + r * 0.86],
            [cx + u + X(0.05), cy + r * (0.44 + 0.1 * sin(i * 4))],
          ],
          { w: 0.062, press: 1.3, taper: 0.2 },
        );
      }
    }
    {
      const [a, b] = Q([J.neck[0], J.neck[1] + 0.05]),
        w = [
          [a - 0.15, b + 0.02],
          [a, b - 0.035],
          [a + 0.15, b + 0.02],
        ];
      rub(w, 0.19);
      p.line(w, { w: 0.135, ink: RED, taper: 0, press: 1.2 });
      p.line(
        [
          [a - 0.12, b + 0.05],
          [a, b],
          [a + 0.13, b + 0.05],
        ],
        { w: 0.025, ink: RED, press: 1.2 },
      );
    }
    const E = limb(sh, J.h1, 0.285, -1, 0.065);
    this.hand = E;
    if (this.pose === 'light') {
      p.line([E, [E[0] + X(0.22), E[1] + 0.12]], { w: 0.035, taper: 0 });
      p.dot(E[0] + X(0.25), E[1] + 0.15, 0.06, { ink: ORANGE, seed: 3 });
      p.dot(E[0] + X(0.26), E[1] + 0.22, 0.04, { ink: GOLD, seed: 4 });
    }
    if (this.pose === 'sleep')
      for (let i = 0; i < 3; i++) {
        const q = (this.t * 0.5 + i / 3) % 1,
          x = J.head[0] * f + X(0.2) + q * 0.5 * f,
          y = J.head[1] + 0.4 + q * 0.8,
          s = 0.1 + q * 0.12;
        p.line(
          [
            [x - s, y + s],
            [x + s, y + s],
            [x - s, y - s],
            [x + s, y - s],
          ],
          { w: 0.035, taper: 0, press: 1 - q * 0.8 },
        );
      }
    p.send();
    const u = this.pen.mat.uniforms;
    u.uPad.value = 0.02 + 0.065 * this.torn;
    this.pen.t = this.still ? 1e6 : 1e6;
    const r = this.look.r;
    r.setRenderTarget(this.rt);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.scene, this.cam);
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
  }
  place() {
    const m = this.mesh,
      k = this.torn;
    m.position.set(this.x, this.y, this.z + 0.012 + 0.16 * k + (this.lift || 0) * 0.5 * k);
    m.castShadow = k > 0.3;
    this.u.uTorn.value = k;
    this.u.uAt.value.set(this.x, this.y + 0.8);
    this.u.uFade.value = this.shown;
    m.visible = this.shown > 0.02;
    m.rotation.z = this.spin;
    m.scale.set(this.hs, this.hs, 1);
    this.pen.mat.uniforms.uLocal.value =
      hypot(this.x - U.uBlast.value.x, this.y + 0.8 - U.uBlast.value.y) < U.uBlast.value.z ? 2 : 1;
  }
}
