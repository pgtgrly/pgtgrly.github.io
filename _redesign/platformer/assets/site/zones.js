// The rest of the desk, zone by zone. D is the desk, L the level. Everything a zone moves, it moves in tick().
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, rng, noise } from './kit/shape.js';
import { at, ball, box, can, join, paint, pipe, sheet, turn, ring, Many, mesh } from './kit/geo.js';
import { stuff } from './kit/look.js';
import { Drawing, width, LINE, GREY, RED, GOLD, ORANGE, U } from './pen.js';
import './route.js';
import words from './words.js';

const { sin, cos, abs, max, min, hypot, PI, floor } = Math,
  smooth = (k) => ((k = clamp(k)), k * k * (3 - 2 * k));
export function addZones(L, D, scene, { tall, soft }) {
  const { art, ledge, zone, boxed, zones } = L,
    P = (d, p) => (tall ? p : d),
    r0 = rng(77),
    late = (f) => {
      const o = new T.Object3D();
      return o;
    };
  const topOf = (x0, x1, y) => [
    [x0, y],
    [x1, y],
  ];
  // a few coins and clips to cross the bare wood on
  const metal = new T.MeshPhysicalMaterial({ color: '#c9a45a', metalness: 1, roughness: 0.32 }),
    silver = new T.MeshPhysicalMaterial({ color: '#c9ccd0', metalness: 1, roughness: 0.28 }),
    coinG = (() => {
      const R = 1.12,
        g = [at(can(R, R, 0.16, 56), 0, 0, 0.08, PI / 2), at(ring(R - 0.06, 0.07, 64, 8), 0, 0, 0.165)];
      for (let i = 0; i < 3; i++) g.push(at(box(1.1, 0.2, 0.06, 0.02), 0, 0, 0.18, 0, 0, (i * PI) / 3));
      for (let i = 0; i < 40; i++)
        g.push(at(ball(0.028, 6, 4), cos((i / 40) * TAU) * 0.86, sin((i / 40) * TAU) * 0.86, 0.165));
      return join(g);
    })();
  const coin = (z, x, y, gold = 1, s = 1) => {
    const m = mesh(coinG, gold ? metal : silver);
    m.position.set(x, y, 0);
    m.scale.setScalar(s);
    m.rotation.z = x * 3;
    scene.add(m);
    ledge(
      z,
      Array.from({ length: 9 }, (_, i) => {
        const a = PI * (0.8 - (0.6 * i) / 8);
        return [x + cos(a) * 1.12 * s, y + sin(a) * 1.12 * s];
      }),
      { z: 0.2 },
    );
    return [x, y + 1.12 * s];
  };
  const clipG = (c) =>
    join([
      paint(
        pipe(
          [
            [0, 0],
            [0, 2.1],
            [0.22, 2.42],
            [0.46, 2.1],
            [0.46, -0.35],
            [0.24, -0.62],
            [0.02, -0.35],
            [-0.12, -0.35],
            [-0.12, 1.7],
          ].map(([a, b]) => [a - 0.17, b - 0.9, 0.05]),
          0.045,
          8,
          70,
        ),
        c,
        0.22,
        0.9,
      ),
    ]);

  /* 1. the bio is a rope bridge over spilt coffee, one word to a plank */
  {
    const cx = P(30.6, 17),
      z = zone(cx, 0, P(27, 13.4), P(16.4, 27.4), { z: 0.9 }),
      Y0 = P(4.6, 8.6);
    z.floor = P(-6.6, -12);
    z.rest = P([cx + 7.4, 6.4], [cx - 3, 12.6]);
    const rows = [],
      rope = new Many(
        at(can(0.045, 0.045, 1, 7), 0, 0, 0.5, PI / 2),
        new T.MeshStandardMaterial({ color: '#c9a878', roughness: 0.95 }),
        150,
      ),
      knots = new Many(ball(0.085, 8, 6), rope.mesh.material, 90);
    scene.add(rope.mesh, knots.mesh);
    const paperM = D.paper([0.96, 0.95, 0.915], { pat: 1, cell: 0.07 }),
      shapes = [];
    boxed(z, '.b-bio', P(cx - 11.6, cx - 5.45), P(Y0 + 2.5, Y0 + 2.6), P(23.4, 11.3), {
      fs: P(60, 55),
      lh: P(4.5, 4.15),
      own: 1,
      wait: 0.3,
    });
    z.onwords = (b) => {
      for (const w of b.words) {
        let row = rows.find((q) => abs(q.y - w.y) < 0.3);
        if (!row) rows.push((row = { y: w.y, w: [], z }));
        row.w.push(w);
      }
      let ly = null;
      b.el.replaceChildren(
        ...b.words.flatMap((w) => {
          const s = document.createElement('span'),
            br = ly != null && abs(ly - w.y) > 0.3;
          ly = w.y;
          s.className = 'wd';
          s.textContent = w.s;
          w.el = s;
          return br ? [document.createElement('br'), s, ' '] : [s, ' '];
        }),
      );
      rows.forEach((row, ri) => {
        const n = row.w.length,
          x0 = row.w[0].x0 - 0.3,
          x1 = row.w[n - 1].x1 + 0.3,
          size = row.w[0].size;
        row.A = [max(P(cx - 12.7, cx - 6.35), x0 - 1.5), row.y + size * 0.5];
        row.B = [min(P(cx + 12.7, cx + 6.35), x1 + 1.5), row.y + size * 0.5];
        const sag = P(0.85, 0.55),
          S0 = (x) => {
            const k = (x - row.A[0]) / (row.B[0] - row.A[0]);
            return -sag * 4 * k * (1 - k);
          };
        row.S0 = S0;
        row.w.forEach((w, i) => {
          const cxw = (w.x0 + w.x1) / 2,
            a = Math.atan2(S0(w.x1) - S0(w.x0), w.x1 - w.x0),
            W = w.x1 - w.x0 + 0.42,
            H = size * 1.9,
            r = rng(i * 13 + ri * 7 + 3),
            top = [],
            bot = [],
            n1 = max(6, Math.ceil(W / 0.16));
          for (let k = 0; k <= n1; k++) {
            const u = -W / 2 + (W * k) / n1;
            top.push([u, H / 2 + (r() - 0.5) * 0.05]);
            bot.push([u, -H / 2 + (r() - 0.5) * 0.05]);
          }
          const g = new T.ShapeGeometry(
            new T.Shape([...top, ...bot.reverse()].map((p) => new T.Vector2(...p))),
          );
          {
            const u = g.attributes.uv;
            for (let k = 0; k < u.count; k++) u.setXY(k, 0, 0);
          }
          const G = new T.Group(),
            m = mesh(g, paperM);
          G.add(m);
          scene.add(G);
          const d = new Drawing({ seed: 60 + i + ri * 20 });
          d.boil = 1;
          d.text(w.s, -(w.x1 - w.x0) / 2, -size * 0.5, size, { w: size * 0.15 });
          d.z = 0;
          const dm = d.mesh();
          dm.renderOrder = 1.6;
          D.ink.add(dm);
          Object.assign(w, {
            cx: cxw,
            y0: row.y + size * 0.5 + S0(cxw),
            a0: a,
            G,
            dm,
            dy: 0,
            vy: 0,
            W,
            H,
            da: 0,
          });
          z.art.push(d);
          z.words = (z.words || []).concat(w);
          w.el.style.transform = `translateY(${-S0(cxw) * 50}px) rotate(${-a}rad)`;
        });
        const pts = [[row.A[0] - 0.5, row.A[1] + 0.35]];
        row.w.forEach((w) => {
          const c = cos(w.a0),
            s = sin(w.a0),
            h = w.H / 2;
          pts.push(
            [w.cx - (c * w.W) / 2 - s * h, w.y0 - (s * w.W) / 2 + c * h],
            [w.cx + (c * w.W) / 2 - s * h, w.y0 + (s * w.W) / 2 + c * h],
          );
        });
        pts.push([row.B[0] + 0.5, row.B[1] + 0.35]);
        const dip = (x) => {
          let a = 0,
            b = 0;
          for (const w of row.w) {
            const d = max(0, 1 - max(0, abs(x - w.cx) - w.W / 2) / 0.8);
            if (d > a) {
              a = d;
              b = w.dy + w.da * (x - w.cx);
            }
          }
          return b * a;
        };
        row.led = ledge(z, pts, {
          dip,
          press: (x) => {
            for (const w of row.w) {
              const d = abs(x - w.cx) - w.W / 2;
              if (d < 0.2) {
                w.vy -= 26 * D.dt;
                w.spin = (w.spin || 0) - (x - w.cx) * 1.6 * D.dt;
              }
            }
          },
          land: (x) => {
            for (const w of row.w) {
              const d = max(0, abs(x - w.cx) - w.W / 2);
              w.vy -= 5 * Math.exp(-d);
            }
          },
        });
        for (const [X, Y] of [row.A, row.B])
          scene.add(mesh(D.pushpin(X, Y, 0.02, ri % 2 ? '#2a6fc4' : '#d8322a'), D.M));
      });
      if (!tall && rows.length > 1) {
        const [u, l] = rows,
          X = (z.chainX = min(u.led.x1 + 0.1, l.led.x1 - 1.0)),
          y0 = l.led.at(X),
          y1 = u.led.at(u.led.x1) + 0.1,
          n = max(1, floor((y1 - y0) / 1.45));
        for (let i = 0; i < n; i++) {
          const m = mesh(clipG(['#d8322a', '#2a6fc4', '#e9a91c', '#3b9a55'][i % 4]), D.M);
          m.position.set(X, y1 - 0.9 - i * 1.45, 0.9);
          m.rotation.z = 0.11 * (i % 2 ? 1 : -1);
          scene.add(m);
        }
        L.ladders.push({ x: X, y0, y1, zone: z });
      }
    };
    z.tick = (dt) => {
      for (const row of rows) {
        const n = row.w.length;
        for (let i = 0; i < n; i++) {
          const w = row.w[i],
            l = row.w[i - 1]?.dy || 0,
            r = row.w[i + 1]?.dy || 0;
          w.vy += (-60 * w.dy + 34 * ((l + r) / 2 - w.dy) - w.vy * 3.0 + 0.8 * sin(D.t * 1.3 + i * 0.8)) * dt;
          w.dy += w.vy * dt;
          w.dy = clamp(w.dy, -0.6, 0.4);
          w.sp = (w.sp || 0) + (w.spin || 0) - ((w.da || 0) * 70 + (w.sp || 0) * 4) * dt;
          w.spin = 0;
          w.da += w.sp * dt;
        }
      }
      rope.clear();
      knots.clear();
      for (const row of rows) {
        for (const w of row.w) {
          w.G.position.set(w.cx, w.y0 + w.dy, z.z);
          w.G.rotation.z = w.a0 + w.da * 0.5;
          w.dm.position.copy(w.G.position);
          w.dm.position.z += 0.004;
          w.dm.rotation.z = w.G.rotation.z;
        }
        const ends = [
          row.A,
          ...row.w.flatMap((w) => {
            const c = cos(w.G.rotation.z),
              s = sin(w.G.rotation.z),
              X = w.G.position.x,
              Y = w.G.position.y,
              h = w.W / 2 - 0.06;
            return [
              [X - c * h, Y - s * h, s, c, w],
              [X + c * h, Y + s * h, s, c, w],
            ];
          }),
          row.B,
        ];
        for (let i = 0; i < ends.length; i += 2) {
          const a = ends[i],
            b = ends[i + 1],
            off = row.w[0].H * 0.32;
          for (const k of [-1, 1]) {
            const p = a[4] ? [a[0] - a[2] * off * k, a[1] + a[3] * off * k, z.z + 0.02] : [a[0], a[1], 0.82],
              q = b[4] ? [b[0] - b[2] * off * k, b[1] + b[3] * off * k, z.z + 0.02] : [b[0], b[1], 0.82],
              d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
              l = hypot(...d);
            rope.aim(...p, ...d, [1, 1, l]);
            for (const e of [p, q]) knots.put(e[0], e[1], e[2] + 0.02, 0, 0, 0, a[4] && b[4] ? 0.8 : 1);
          }
        }
      }
      rope.done();
      knots.done();
    };
    // the coffee, and the cup it came out of
    const R = P(0.86, 0.82),
      ox = P(cx - 0.6, cx - 0.2),
      oy = P(-5.0, -8.3);
    const liquid = new T.MeshPhysicalMaterial({
      color: '#2a1006',
      roughness: 0.05,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
    });
    liquid.onBeforeCompile = (q) => {
      q.uniforms.uTime = U.uTime;
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
      q.fragmentShader = q.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vQ;uniform float uTime;`)
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>\n{vec2 p=vQ.xy-vec2(${(ox - 1.6 * R).toFixed(2)},${(oy + 0.7 * R).toFixed(2)});p+=.10*vec2(sin(p.y*3.+uTime*1.1),cos(p.x*2.6+uTime*.9));p+=normal.xy*2.2;p=mat2(.93,.36,-.36,.93)*p;p.x+=p.y*.35;vec2 a=abs(p);float k=smoothstep(2.9,2.7,a.x)*smoothstep(.98,.84,a.y)*smoothstep(.05,.12,abs(fract(p.x/1.9+.5)-.5)*1.9)*smoothstep(.04,.10,abs(p.y+.22));float lf=sin(p.x*3.1+sin(p.y*4.+uTime*.4)*1.3)*sin(p.y*3.7+sin(p.x*2.3-uTime*.3)*1.4)+sin(p.x*7.+p.y*5.+uTime*.7)*.35;k*=mix(1.,smoothstep(.55,-.25,lf),smoothstep(-2.4,2.2,p.x));totalEmissiveRadiance+=vec3(.62,.72,.84)*k*.50;totalEmissiveRadiance+=vec3(.20,.085,.02)*smoothstep(.35,.95,1.-normal.z)*.9;}`,
        );
    };
    {
      const n = 160,
        m = 14,
        sm = Array.from({ length: n + 1 }, (_, i) => {
          const a = (i / n) * TAU,
            A = P(6.6, 4.3) * R,
            B = P(2.9, 3.1) * R,
            q = (A * B) / hypot(B * cos(a), A * sin(a));
          return (
            q *
            (1 + 0.11 * sin(a * 3 + 1.1) + 0.085 * sin(a * 5 + 2.2) + 0.05 * sin(a * 8 + 0.4)) *
            mix(1, 0.9, sin(a) ** 2)
          );
        });
      const pool = (cx0, cy0, rad) => {
        const g = sheet(n, m, (u, v) => {
          const a = -u * TAU,
            d = rad((n - floor(u * n + 0.5)) % n) * v;
          return [
            cx0 + cos(a) * d,
            cy0 + sin(a) * d,
            0.012 + min(0.11, ((d * 0.16) / max(v, 0.01)) * 0.3) * Math.pow(1 - Math.pow(v, 14), 0.5),
          ];
        });
        g.computeVertexNormals();
        return g;
      };
      const g = join([
        pool(ox, oy, (i) => sm[i]),
        ...P(
          [
            [-8.6, 0.9, 0.42],
            [-9.5, -0.1, 0.2],
            [8.3, 1.4, 0.26],
            [2.4, -3.6, 0.34],
            [3.2, -3.9, 0.16],
          ],
          [
            [-4.6, 1.9, 0.3],
            [4.9, 1.6, 0.22],
            [1.4, 2.6, 0.18],
          ],
        ).map(([a, b, c]) => pool(ox + a, oy + b, () => c)),
      ]);
      scene.add(mesh(g, liquid, { cast: false }));
    }
    const china = new T.MeshPhysicalMaterial({
        color: '#f1ede4',
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        side: T.DoubleSide,
      }),
      cup = join([
        turn(
          [
            [0, 0],
            [1.25, 0],
            [1.35, 0.12],
            [1.3, 0.3],
            [1.7, 1.0],
            [2.15, 2.4],
            [2.3, 3.6],
            [2.36, 3.72],
            [2.22, 3.7],
            [2.05, 2.5],
            [1.6, 1.1],
            [1.1, 0.42],
            [0, 0.38],
          ],
          56,
        ),
        pipe(
          [
            [2.05, 2.9, 0],
            [3.0, 3.1, 0],
            [3.3, 2.2, 0],
            [2.7, 1.3, 0],
            [1.72, 1.15, 0],
          ],
          (t) => 0.2 + 0.04 * sin(t * PI),
          10,
          40,
        ),
      ]),
      c = mesh(cup, china);
    const cg = new T.Group();
    cg.add(c);
    c.rotation.set(-0.1, 0, PI / 2 + 0.0);
    cg.position.set(P(cx + 9.6, cx + 4.2), P(-5.5, -9.8), 2.2);
    cg.rotation.z = P(0.28, 0.5);
    cg.scale.setScalar(P(1, 0.74));
    scene.add(cg);
    const beans = join(
      [0, 1, 2, 3, 4, 5]
        .map((i) => {
          const g = ball(0.42, 18, 12),
            p = g.attributes.position;
          for (let k = 0; k < p.count; k++) {
            const X = p.getX(k),
              Y = p.getY(k),
              Z = p.getZ(k),
              q = Y > 0 ? Math.exp(-((Z - 0.05 * sin(X * 6)) ** 2) * 900) * 0.16 : 0;
            p.setXYZ(k, X * 1.25, Y * 0.62 - q, Z * 0.86);
          }
          g.computeVertexNormals();
          return at(paint(g, i % 2 ? '#3a1d0e' : '#4b2814', 0.42), 0, 0, 0, PI / 2);
        })
        .map((g, i) =>
          at(
            g,
            ...P(
              [
                [cx - 11.2, -5.6],
                [cx - 10.3, -6.6],
                [cx - 9.1, -5.9],
                [cx + 5.0, -6.5],
                [cx + 3.7, -7.0],
                [cx + 11.6, 4.4],
              ],
              [
                [cx - 5.2, -10.9],
                [cx - 4.4, -11.7],
                [cx + 1.6, -11.2],
                [cx + 5.4, 12.2],
                [cx + 4.5, 12.6],
                [cx - 5.6, 3.2],
              ],
            )[i],
            0.26,
            0,
            0,
            i * 2.2,
          ),
        ),
    );
    D.add(beans);
    // stepping stones up from the page
    const c1 = P(
      [
        [14.9, -6.6],
        [15.6, -4.0],
        [16.4, -1.6],
      ],
      [
        [8.7, -4.6],
        [9.6, -1.9],
        [8.9, 0.9],
      ],
    ).map(([a, b], i) => coin(z, a, b, i % 2 === 0, P(1, 0.85)));
    if (tall) {
      const y0 = 1.8,
        X = 9.55,
        n = 5;
      for (let i = 0; i < n; i++) {
        const m = mesh(clipG(['#d8322a', '#2a6fc4', '#e9a91c', '#3b9a55', '#d8322a'][i]), D.M);
        m.position.set(X, y0 + 0.95 + i * 1.42, 0.05);
        m.rotation.z = 0.1 * (i % 2 ? 1 : -1);
        scene.add(m);
      }
      L.ladders.push({ x: X, y0: 1.2, y1: Y0 + 0.35, zone: z });
    }
    z.path = (p) => {
      const led = (k) => rows[min(k, rows.length - 1)].led;
      if (!rows.length) return p.from(cx, 0).do('idle', 1);
      const pg = zones[0];
      p.from(pg.right - 0.15, pg.base)
        .jump(c1[0][0], c1[0][1], 0.7)
        .jump(c1[1][0], c1[1][1], 0.6)
        .jump(c1[2][0], c1[2][1], 0.6);
      if (!tall) {
        const l = led(1),
          u = led(0),
          X = z.chainX;
        p.jump(l.x0 + 0.3, l, 0.6)
          .mark('go')
          .walk(X, l, 5.2)
          .climb(u.at(u.x1) + 0.15, 4.4)
          .jump(u.x1 - 0.4, u, 0.35)
          .walk(cx + 3, u, 5)
          .do('stomp', 1.0, { f: -1 })
          .walk(cx - 6, u, 5)
          .do('look', 0.8, { f: -1 })
          .walk(u.x0 + 0.4, u, 5)
          .jump(l.x0 + 1.2, l, 0.4)
          .do('sit', 2.2, { f: 1 })
          .walk(l.x0 + 0.3, l)
          .mark('end')
          .walk(l.x1 - 0.2, l, 6.4);
      } else {
        p.jump(9.55, 2.2, 0.3).climb(Y0 + 0.4, 5);
        const run = () =>
          rows.forEach((q, i) => {
            const l = q.led,
              a = i % 2 ? l.x1 - 0.5 : l.x0 + 0.5,
              b = i % 2 ? l.x0 + 0.5 : l.x1 - 0.5;
            p.jump(a, l, i ? 0.35 : 0.5);
            if (i === 1) p.do('idle', 0.5, { f: -1 });
            p.walk(b, l, 5);
          });
        run();
        const l = rows[rows.length - 1].led;
        p.mark('go').do('look', 0.8, { f: 1 }).do('sit', 2.4, { f: 1 });
        const e0 = p.x,
          e1 = e0 < (l.x0 + l.x1) / 2 ? l.x1 - 0.5 : l.x0 + 0.5;
        p.walk(e1, l, 5).do('stomp', 1.0, { f: 1 }).walk(e0, l, 5).mark('end').walk(l.x1, l);
      }
    };
    const T0 = Y0;
    z.exitY = P(1.65, 0);
    L.K1 = () => {
      const l = rows[rows.length - 1]?.led;
      return tall ? [l.x1, l.at(l.x1)] : [l.x1 - 0.3, l.at(l.x1 - 0.3)];
    };
  }

  /* 2. the studio's workbench: a black card with its badge and a bomb that works, and on the same card a phone with the next game. The bomb throws the game's letters into another word */
  {
    const cx = P(63.3, 33),
      z = zone(cx, 0, P(33, 13.4), P(20.2, 27.4), { z: 0.3 }),
      bx = [cx - P(16.2, 6.55), cx + P(16.2, 6.55)],
      by = P([-9.3, 9.4], [-12.6, 12.9]),
      R = P(4.95, 2.75),
      X = P(cx - 10.2, cx - 3.5),
      Y = P(3.95, 7.75),
      u = R / 31.5,
      zt = 0.3 + 0.42,
      s = P(1, 0.8),
      phX = P(cx - 7.6, cx),
      phY = P(-5.15, 0.55),
      gy = phY + 3.85 * s,
      ph = {};
    z.floor = P(-10.6, -13);
    z.rest = P([cx + 6.5, -9.75], [cx - 1, -13.4]);
    const card = D.paper([0.043, 0.058, 0.09], { dark: 1, raw: 1, cell: 0.09, rough: 0.9 });
    const cardG = D.block(bx[0], by[0], bx[1], by[1], 0.3, card, 0.28);
    cardG.children[1].material = new T.MeshStandardMaterial({ color: '#12151d', roughness: 0.9 });
    const lit = { value: 0 },
      away = { value: 0 },
      bodyU = { value: 1 },
      badge = D.drawn({
        tile: D.plain,
        scale: 0.3,
        colour: [1, 1, 1],
        raw: 1,
        key: 'badge',
        cell: 0.11,
        coat: 0.5,
        rough: 0.9,
        uniforms: { uLit: lit, uAway: away, uBody: bodyU },
        head: 'uniform float uLit,uAway,uBody;float cap(vec2 p,vec2 a,float r){float h=clamp(dot(p,a)/dot(a,a),0.,1.);return length(p-a*h)-r;}',
        extra: `vec2 q=(W.xy-vec2(${X.toFixed(3)},${Y.toFixed(3)}))/${u.toFixed(5)};q.y=-q.y;vec2 s=q-vec2(15.,-16.5);float d=length(q),e=1e3;for(int i=0;i<3;i++){float a=1.5708+float(i)*1.0472;vec2 v=vec2(cos(a),sin(a))*7.2;e=min(e,min(cap(s,v,1.8),cap(s,-v,1.8)));}c=mix(vec3(1.,.125,.018),vec3(.905,.87,.79),smoothstep(25.8,26.3,d));float on=1.-uAway;vec3 k=vec3(.012,.012,.016);c=mix(c,k,smoothstep(1.9,1.5,e)*on);c=mix(c,vec3(.905,.87,.79),smoothstep(.2,-.2,e)*on);c=mix(c,vec3(1.,.125,.018),smoothstep(1.9,1.5,length(s))*on);glow+=vec3(1.,.42,.08)*uLit*(smoothstep(.6,-.8,e)*2.2+exp(-max(e,0.)*.55)*.5)*on;vec2 b=q-vec2(-3.5,4.);float cr=1e3;{float bd=length(b)+(wn(vec3(q*.9,3.))-.5)*.7;c=mix(c,k*1.3+vec3(.10,.10,.12)*smoothstep(.62,.68,bd/16.6)*smoothstep(.84,.78,bd/16.6)*smoothstep(.45,.75,dot(normalize(b),normalize(vec2(-.62,-.78)))-.15),smoothstep(16.5,15.9,bd)*uBody);vec2 nd=vec2(.5532,-.8330),nm=vec2(dot(b,nd),dot(b,vec2(.8330,.5532)));c=mix(c,k*1.3,smoothstep(.25,-.25,max(abs(nm.x-18.2)-2.9,abs(nm.y)-5.4)+(wn(vec3(q*1.3,7.))-.5)*.5)*uBody);}{vec2 z[5];z[0]=vec2(8.9,-5.6);z[1]=vec2(6.0,-2.4);z[2]=vec2(2.6,-2.1);z[3]=vec2(.3,1.6);z[4]=vec2(-1.6,2.0);for(int i=0;i<4;i++){vec2 v=z[i+1]-z[i];cr=min(cr,cap(q-z[i]-vec2(-.6,-.2),v,mix(.95,.25,float(i)/4.)));}}c=mix(c,vec3(.905,.87,.79),smoothstep(.25,-.1,cr)*on);`,
      });
    const disc = mesh(
      at(can(R, R - 0.05, 0.42, 96), 0, 0, 0, PI / 2),
      new T.MeshStandardMaterial({ color: '#b98d5c', roughness: 0.95 }),
    );
    disc.position.set(X, Y, 0.3 + 0.21);
    scene.add(disc);
    const face = mesh(new T.CircleGeometry(R - 0.02, 96), badge, { cast: false });
    face.position.set(X, Y, zt + 0.004);
    scene.add(face);
    // the bomb is shaded in, round the crack and up to the star
    const B = [X - 3.5 * u, Y - 4 * u],
      br = 16.6 * u,
      star = [X + 15 * u, Y + 16.5 * u],
      crack = [
        [8.3, -5.8],
        [5.4, -2.6],
        [2.0, -2.3],
        [-0.3, 1.4],
        [-2.2, 1.8],
      ].map(([a, b]) => [X + a * u, Y - b * u]),
      nearCrack = (x, y) => {
        let m = 9;
        for (let i = 0; i < 4; i++) {
          const [a, b] = crack[i],
            [c, d] = crack[i + 1],
            k = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2));
          m = min(m, hypot(x - a - (c - a) * k, y - b - (d - b) * k) - mix(0.95, 0.25, (i + k) / 4) * u);
        }
        return m;
      };
    const bomb = art(z, 5, zt + 0.005);
    bomb.speed = 60;
    const inB = (x, y) => hypot(x - B[0], y - B[1]) < br - 0.03 && nearCrack(x, y) > 0.03,
      sheen = (x, y) => {
        const a = Math.atan2(y - B[1], x - B[0]),
          d = hypot(x - B[0], y - B[1]) / br;
        return d > 0.62 && d < 0.82 && a > 1.75 && a < 2.75 ? 1 : 0;
      };
    bomb.ring(B[0], B[1], br, { w: 0.11, press: 1.5 });
    bomb.ring(B[0], B[1], br - 0.05, { w: 0.1, press: 1.4 });
    for (const [a, g] of [
      [0.75, 0.058],
      [2.3, 0.07],
      [1.5, 0.1],
    ])
      bomb.hatch(
        [B[0] - br, B[1] - br, B[0] + br, B[1] + br],
        (x, y) => (inB(x, y) ? (sheen(x, y) ? (a < 1 ? 0.35 : 0) : 1) : 0),
        { angle: a, gap: g, w: 0.09, step: 0.05, kind: LINE, min: 0.1 },
      );
    {
      const a = 0.985,
        c = cos(a),
        s = sin(a),
        o = (n, m) => [B[0] + c * n - s * m, B[1] + s * n + c * m],
        w = 5.4 * u;
      bomb.hatch(
        [B[0], B[1], B[0] + 6, B[1] + 6],
        (x, y) => {
          const n = (x - B[0]) * c + (y - B[1]) * s,
            m = -(x - B[0]) * s + (y - B[1]) * c;
          return n > br - 0.25 && n < br + 4.4 * u && abs(m) < w ? 1 : 0;
        },
        { angle: 0.2, gap: 0.055, w: 0.09, kind: LINE },
      );
      bomb.poly([o(br - 0.1, -w), o(br + 4.4 * u, -w), o(br + 4.4 * u, w), o(br - 0.1, w)], {
        w: 0.08,
        press: 1.4,
      });
      const f = o(br + 4.4 * u, 0);
      bomb.line(
        [
          [f[0], f[1]],
          [f[0] + 0.15, f[1] + 0.42],
          [f[0] + 0.52, f[1] + 0.5],
          [star[0] - 0.35, star[1] + 0.05],
        ],
        { w: 0.3, press: 1.6, taper: 0 },
      );
      z.fuse = f;
    }
    const chalk = art(z, 6, z.z + 0.005);
    chalk.speed = 70;
    const ladX = X - R * 0.8,
      ladTop = Y - 0.5;
    for (const s of [-1, 1])
      chalk.rule(ladX + s * 0.32, gy, ladX + s * 0.3, ladTop + 0.3, { w: 0.07, ink: GREY });
    for (let y = gy + 0.4; y < ladTop + 0.2; y += 0.5)
      chalk.rule(ladX - 0.32, y, ladX + 0.32, y + 0.03, { w: 0.06 });
    const lad = art(z, 7, zt + 0.008);
    for (const s of [-1, 1])
      lad.rule(ladX + s * 0.32, Y - R * 0.55, ladX + s * 0.3, ladTop + 0.3, { w: 0.07 });
    for (let y = gy + 0.4; y < ladTop + 0.2; y += 0.5)
      if (hypot(ladX - X, y - Y) < R) lad.rule(ladX - 0.32, y, ladX + 0.32, y + 0.03, { w: 0.06 });
    L.ladders.push({ x: ladX, y0: gy, y1: ladTop, zone: z });
    ledge(z, topOf(ladX - 0.5, ladX + 0.5, ladTop), { z: zt });
    const crown = Array.from({ length: 16 }, (_, i) => {
        const a = PI * (0.86 - (0.56 * i) / 15);
        return [B[0] + cos(a) * br, B[1] + sin(a) * br];
      }),
      bl = ledge(z, crown, { z: zt }),
      cap = [B[0] + cos(0.985) * (br + 4.4 * u), B[1] + sin(0.985) * (br + 4.4 * u)];
    ledge(z, topOf(cap[0] - 0.62, cap[0] + 0.5, cap[1] + 0.05), {
      z: zt,
      land: () => {
        z.cap = D.t;
      },
    });
    const H = 0.3 + 0.84 * s;
    z.height = (x, y) =>
      x > phX - 7.8 * s - 0.2 && x < phX + 7.8 * s + 0.2 && y < gy + 0.4 && y > gy - 7.7 * s - 0.8
        ? H + 0.01
        : hypot(x - X, y - Y) < R + 0.2 && y > gy + 0.6
          ? zt
          : x > bx[0] - 0.3 && x < bx[1] + 0.2
            ? z.z + 0.07
            : 0.07;
    // smoke, sparks and the redrawing
    let phase = 'whole',
      pt = 0;
    const sparks = [];
    z.fire = (G) => {
      if (phase !== 'whole') return;
      phase = 'fuse';
      pt = 0;
    };
    z.go = (G) => {
      phase = 'gone';
      pt = 0;
      ph.blast();
      G.bang(star[0] - 1.2, star[1] - 1.6);
      const r = Math.random;
      for (let i = 0; i < 90; i++) {
        const a = r() * TAU,
          v = 3 + r() * r() * 17;
        sparks.push({
          x: B[0] + cos(a) * br * 0.6,
          y: B[1] + sin(a) * br * 0.6,
          vx: cos(a) * v,
          vy: sin(a) * v + 3,
          t: 0,
          d: 0.5 + r() * 1.1,
          k: i % 4,
          s: r(),
        });
      }
    };
    z.near = (G) =>
      G.A.mode === 'play' && z.cap && D.t - z.cap < 1 && hypot(G.hero.x - cap[0], G.hero.y - cap[1]) < 0.8;
    z.act = (n, G) => {
      if (n !== 'bomb') return ph.act(n, G);
      if (G.still) {
        G.setStyle((G.style() + 1) % 6);
        ph.turn();
        return;
      }
      if (phase === 'whole') (z.fire(G), (z.byHand = 1));
    };
    z.cue = (n, G) => {
      if (n === 'lit') z.fire(G);
      else ph.cue(n, G);
    };
    z.settle = () => ph.settle();
    z.enter = (G) => ph.enter(G);
    z.again = (G) => {};
    z.tap = (x, y, G) => {
      if (hypot(x - X, y - Y) < R) z.act('bomb', G);
      else ph.tap(x, y);
    };
    z.tick = (dt, G) => {
      ph.tick(dt, G);
      pt += dt;
      if (phase === 'whole' && z.near(G)) {
        z.cap = 0;
        G.hero.act = 0.9;
        z.fire(G);
      }
      lit.value = phase === 'fuse' ? 0.8 + 0.5 * abs(sin(D.t * 31)) : max(0, lit.value - dt * 3);
      if (phase === 'fuse' && pt > 1.25) z.go(G);
      if (phase === 'gone') {
        away.value = 1;
        bodyU.value = 0;
        bomb.t0 = -1;
        if (pt > 1.7) {
          phase = 'back';
          pt = 0;
        }
      }
      if (phase === 'back') {
        away.value = clamp(1 - (pt - 1.2) / 0.5);
        bodyU.value = clamp((pt - 0.5) / 1.2);
        bomb.t0 = (pt * bomb.clock) / 1.7;
        if (pt < 1.7) G.busy(B[0] + sin(D.t * 23) * br * 0.7, B[1] + cos(D.t * 17) * br * 0.7, 0.2);
        if (pt > 1.8) {
          phase = 'whole';
          bomb.t0 = null;
          away.value = 0;
        }
      }
      for (const s of sparks) {
        s.t += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 1 - dt * 2.4;
        s.vy = s.vy * (1 - dt * 2.4) - 7 * dt;
      }
      for (let i = sparks.length; i--;) if (sparks[i].t > sparks[i].d) sparks.splice(i, 1);
    };
    z.marks2 = (m, G) => {
      m.z = zt + 0.01;
      if (phase === 'fuse') {
        const p = clamp(pt / 1.25);
        for (let i = 0; i < 9; i++) {
          const a = noise(i * 7.1, D.t * 14, 0) * TAU,
            l = 0.5 + 1.2 * abs(noise(i, D.t * 11, 3));
          m.line(
            [
              [star[0] + cos(a) * 0.9, star[1] + sin(a) * 0.9],
              [star[0] + cos(a) * (0.9 + l), star[1] + sin(a) * (0.9 + l)],
            ],
            { w: 0.07, ink: i % 2 ? GOLD : RED, press: 1.3 },
          );
        }
      }
      for (const s of sparks) {
        const k = 1 - s.t / s.d,
          h = hypot(s.vx, s.vy) || 1;
        m.z = hypot(s.x - X, s.y - Y) < R ? zt + 0.01 : z.z + 0.01;
        m.line(
          [
            [s.x, s.y],
            [s.x - (s.vx / h) * (0.2 + 0.6 * s.s), s.y - (s.vy / h) * (0.2 + 0.6 * s.s)],
          ],
          { w: 0.06 + 0.1 * s.s * k, ink: [GREY, RED, GOLD, ORANGE][s.k], press: 1.3 * k + 0.2 },
        );
      }
      if (phase === 'gone')
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU + i,
            d = 1.2 + pt * (1.4 + (i % 3) * 0.5),
            q = clamp(1.4 - pt);
          m.z = zt + 0.01;
          m.ring(B[0] + cos(a) * d, B[1] + sin(a) * d * 0.8 + pt * 0.6, 0.55 + pt * 0.6 + (i % 3) * 0.2, {
            w: 0.08,
            press: q * 1.2,
            seed: 2 + i,
            n: 16,
            from: a,
          });
        }
    };
    boxed(z, '.b-studio', P(cx - 3.7, cx - 6.15), P(8.75, 12.35), P(19.2, 12.5), {
      wait: 0.2,
      fs: P(41, 32),
      h: P(7.1, 8.8),
    });
    z.clockOf = (d) => (d === bomb ? bomb.t0 : undefined);
    {
      const PW = 15.6 * s,
        PH = 7.7 * s,
        X = phX,
        Y = phY,
        T0 = phY + 3.85 * s,
        sw = 14.7 * s,
        sh = 6.8 * s,
        sx0 = X - sw / 2,
        gy = Y - sh * 0.26,
        tile = 1.52 * s,
        left = sx0 + 3.3 * s;
      const bodyM = new T.MeshPhysicalMaterial({
          color: '#15181d',
          roughness: 0.35,
          metalness: 0.6,
          clearcoat: 0.6,
        }),
        body = mesh(at(box(PW, PH, H - 0.3, 0.42 * s, 4), X, Y, (H + 0.3) / 2), bodyM);
      scene.add(body);
      const rim = mesh(
        at(box(PW + 0.06, PH + 0.06, (H - 0.3) * 0.5, 0.2 * s, 3), X, Y, (H + 0.3) * 0.5),
        new T.MeshPhysicalMaterial({ color: '#aeb6c2', roughness: 0.25, metalness: 1 }),
      );
      scene.add(rim);
      const cv = document.createElement('canvas'),
        K = soft ? 60 : 84;
      cv.width = Math.round(14.7 * K);
      cv.height = Math.round(6.8 * K);
      const x = cv.getContext('2d'),
        tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 8;
      const on = { value: 0 };
      const glassM = stuff(D.plain, {
        map: 'tri',
        scale: 0.3,
        tint: [0.02, 0.02, 0.025],
        rough: 0.12,
        vary: 0,
        bump: 0.02,
        coat: 1,
        key: 'glass',
        head: 'uniform sampler2D uScreen;uniform float uOn;',
        uniforms: { uScreen: { value: tex }, uOn: on },
        extra: 'vec3 sc=texture2D(uScreen,vT).rgb;c=vec3(.012);rough=.08;glow=sc*sc*(.4+.6*sc)*1.02*uOn;',
      });
      const sg = new T.ShapeGeometry(
        (() => {
          const q = new T.Shape(),
            w = sw / 2,
            h = sh / 2,
            r = 0.62 * s;
          q.moveTo(-w + r, -h);
          q.lineTo(w - r, -h);
          q.quadraticCurveTo(w, -h, w, -h + r);
          q.lineTo(w, h - r);
          q.quadraticCurveTo(w, h, w - r, h);
          q.lineTo(-w + r, h);
          q.quadraticCurveTo(-w, h, -w, h - r);
          q.lineTo(-w, -h + r);
          q.quadraticCurveTo(-w, -h, -w + r, -h);
          return q;
        })(),
        8,
      );
      {
        const p = sg.attributes.position,
          u = sg.attributes.uv;
        for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / sw + 0.5, p.getY(i) / sh + 0.5);
      }
      const glass = mesh(sg, glassM, { cast: false });
      glass.position.set(X, Y, H + 0.006);
      scene.add(glass);
      // the game itself, drawn in the phone's own pixels, in centimetres
      const TURNS = { 3: ['CAT', 'ACT'], 5: ['CATER', 'TRACE', 'REACT', 'CRATE', 'CARET'] },
        g = {
          turn: 0,
          hop: 0,
          tiles: [],
          t: 0,
          wake: 0,
          need: 3,
          edge: left + 3 * tile,
          goal: left + 3 * tile,
          fizz: 1,
          want: 3,
        };
      const drop = (n) => {
        while (g.tiles.length < n) {
          const i = g.tiles.length;
          g.tiles.push({
            c: 'CATER'[i],
            turn: 0,
            x: left + (i + 0.5) * tile,
            y: Y + sh * 0.5 + 0.8,
            v: 0,
            t: -(i % 3) * 0.34 - 0.1,
            on: 0,
            b: 0,
          });
        }
      };
      const reset = () => {
        g.tiles.length = 0;
        g.turn = 0;
        g.turned = 0;
        g.goal = left + 3 * tile;
      };
      const rr = (a, b, w, h, r) => {
          x.beginPath();
          x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
        },
        flakes = Array.from({ length: 40 }, (_, i) => [r0(), r0(), 0.02 + r0() * 0.05]);
      const paintGame = () => {
        const u = K / s,
          px = (a) => (a - sx0) * u,
          py = (b) => (Y + sh / 2 - b) * u,
          W = cv.width,
          Hh = cv.height,
          f = x.createLinearGradient(0, 0, 0, Hh);
        f.addColorStop(0, '#8fd3f2');
        f.addColorStop(0.62, '#d3f0fb');
        f.addColorStop(1, '#eefaff');
        x.fillStyle = f;
        x.fillRect(0, 0, W, Hh);
        x.fillStyle = '#ffffffcc';
        for (const [a, b, c] of [
          [0.16, 0.24, 1.1],
          [0.47, 0.15, 0.8],
          [0.8, 0.27, 1.2],
        ]) {
          const X1 = (((a + D.t * 0.006 * c) % 1.2) - 0.1) * W,
            Y1 = b * Hh,
            q = c * K * 0.55;
          x.beginPath();
          x.ellipse(X1, Y1, q * 1.5, q * 0.46, 0, 0, TAU);
          x.ellipse(X1 - q * 0.5, Y1 - q * 0.3, q * 0.6, q * 0.5, 0, 0, TAU);
          x.ellipse(X1 + q * 0.4, Y1 - q * 0.38, q * 0.75, q * 0.6, 0, 0, TAU);
          x.fill();
        }
        x.fillStyle = '#a9dff2';
        x.beginPath();
        x.moveTo(0, Hh * 0.72);
        for (let i = 0; i <= 12; i++)
          x.lineTo((i / 12) * W, Hh * (0.56 + 0.1 * sin(i * 2.4) - 0.05 * (i % 2)));
        x.lineTo(W, Hh * 0.72);
        x.fill();
        x.fillStyle = '#2f8fc4';
        x.fillRect(0, py(gy - 0.3), W, Hh);
        x.fillStyle = '#4fb0dd';
        for (let k = 0; k < 3; k++) {
          x.beginPath();
          const yy = py(gy - 0.42 - k * 0.5);
          x.moveTo(0, yy);
          for (let i = 0; i <= 40; i++)
            x.lineTo((i / 40) * W, yy + sin(i * 0.9 + D.t * (1.6 - k * 0.3) + k * 2) * K * 0.05);
          x.lineTo(W, yy + K * 0.12);
          x.lineTo(0, yy + K * 0.12);
          x.fill();
        }
        const floe = (a, b) => {
          x.fillStyle = '#8ccbe6';
          rr(px(a), py(gy), (b - a) * u, 1.25 * u, 0.4 * u);
          x.fill();
          x.fillStyle = '#ffffff';
          rr(px(a), py(gy), (b - a) * u, 0.55 * u, 0.26 * u);
          x.fill();
        };
        floe(sx0 - 1, left - 0.06);
        floe(g.edge + 0.06, sx0 + sw + 1);
        // Fizz walks the top and lets go of the letters
        const fx = px((g.fizzX ??= left)),
          fy = py(Y + sh * 0.5 - 0.25 * s) - g.hop * K * 0.3,
          q = K * 0.62;
        x.fillStyle = '#ffffff';
        rr(0, -K * 0.2, W, K * 0.62, K * 0.16);
        x.fill();
        x.save();
        x.translate(fx, fy + K * 0.3 + abs(sin(D.t * 9)) * K * 0.04 * (g.busy ? 1 : 0.2));
        x.fillStyle = '#2b62b8';
        x.beginPath();
        x.ellipse(0, q * 0.55, q * 0.56, q * 0.72, 0, 0, TAU);
        x.fill();
        x.fillStyle = '#ffffff';
        x.beginPath();
        x.ellipse(0, q * 0.72, q * 0.38, q * 0.5, 0, 0, TAU);
        x.fill();
        x.fillStyle = '#17233f';
        for (const k of [-1, 1]) {
          x.beginPath();
          x.arc(k * q * 0.17, q * 0.22, q * 0.07, 0, TAU);
          x.fill();
        }
        x.fillStyle = '#ffa41c';
        x.beginPath();
        x.moveTo(-q * 0.13, q * 0.34);
        x.lineTo(q * 0.13, q * 0.34);
        x.lineTo(0, q * 0.52);
        x.fill();
        for (const k of [-1, 1]) {
          x.beginPath();
          x.ellipse(k * q * 0.22, q * 1.24, q * 0.2, q * 0.09, 0, 0, TAU);
          x.fill();
        }
        x.strokeStyle = '#2b62b8';
        x.lineWidth = q * 0.2;
        x.lineCap = 'round';
        const fl = g.busy || g.hop > 0.05 ? sin(D.t * 20) * 0.5 : 0;
        for (const k of [-1, 1]) {
          x.beginPath();
          x.moveTo(k * q * 0.5, q * 0.45);
          x.lineTo(k * q * 0.78, q * (0.85 - fl * k));
          x.stroke();
        }
        x.restore();
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        g.tiles.forEach((t, i) => {
          const a = tile * u * 0.94,
            X1 = px(t.x),
            Y1 = py(t.y);
          x.save();
          x.translate(X1, Y1 + a * 0.5);
          x.rotate(t.r || 0);
          x.fillStyle = i ? '#b9c9da' : '#d18a12';
          rr(-a / 2, -a / 2 + a * 0.08, a, a, a * 0.2);
          x.fill();
          const w = x.createLinearGradient(0, -a / 2, 0, a / 2);
          w.addColorStop(0, i ? '#ffffff' : '#ffd968');
          w.addColorStop(1, i ? '#eef4fa' : '#ffc02e');
          x.fillStyle = w;
          rr(-a / 2, -a / 2, a, a * 0.97, a * 0.2);
          x.fill();
          x.fillStyle = '#14234a';
          x.font = `800 ${a * 0.66}px "Avenir Next", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif`;
          x.fillText(t.c, 0, a * 0.02);
          x.restore();
        });
        if (g.flash > 0) {
          x.fillStyle = `rgba(255,255,255,${g.flash * 0.6})`;
          x.fillRect(0, 0, W, Hh);
        }
        x.fillStyle = '#fff';
        for (const [a, b, c] of flakes) {
          x.globalAlpha = 0.8;
          x.beginPath();
          x.arc(
            ((a + sin(D.t * 0.5 + b * 9) * 0.02) % 1) * W,
            ((b + D.t * (0.03 + c)) % 1) * Hh,
            c * K * 0.9,
            0,
            TAU,
          );
          x.fill();
        }
        x.globalAlpha = 1;
        tex.needsUpdate = true;
      };
      const lf = ledge(z, topOf(sx0 - 0.3, left - 0.02, gy), { ground: 1, z: H + 0.01 }),
        tl = ledge(z, topOf(left - 0.02, left + 5 * tile, gy), {
          on: true,
          z: H + 0.01,
          dip: (x) => {
            const t = g.tiles[clamp(floor((x - left) / tile), 0, 4)];
            return t?.on ? t.b : 0;
          },
          press: (x) => {
            const t = g.tiles[clamp(floor((x - left) / tile), 0, 4)];
            if (t) t.v -= 12 * D.dt;
          },
        }),
        rf = ledge(z, topOf(left + 3 * tile, sx0 + sw + 0.3, gy), { ground: 1, z: H + 0.01 });
      for (const [a, b, y] of [[X - PW / 2, X + PW / 2, Y + PH / 2]])
        ledge(z, topOf(a - 0.1, b + 0.1, y), { z: H + 0.01 });
      ph.enter = (G) => {
        if (!g.tiles.length) drop(3);
      };
      const want = (n) => {
        if (n === 3) {
          reset();
          drop(3);
        } else {
          drop(5);
          g.goal = left + 5 * tile;
        }
      };
      // the blast: every letter jumps, turns over and comes down as part of another word
      ph.turn = () => {
        const n = g.tiles.length,
          w = TURNS[n];
        if (!w) return;
        g.turn = (g.turn + 1) % w.length;
        g.tiles.forEach((t, i) => {
          t.next = w[g.turn][i];
          if (!g.wake || t.t < 0 || !t.on) t.c = t.next;
        });
        g.turned = 1;
      };
      ph.blast = () => {
        if (!g.tiles.length) drop(3);
        g.later = null;
        ph.turn();
        g.hop = 1;
        g.flash = 0.7;
        g.tiles.forEach((t, i) => {
          t.v = 12 + ((i * 7) % 5) * 1.6;
          t.spin = 1;
          t.dir = i % 2 ? 1 : -1;
        });
      };
      ph.tap = (x, y) => {
        const t = g.tiles.find((t) => t.on && abs(x - t.x) < tile / 2 && y < gy + 0.4 && y > gy - tile);
        if (t) {
          t.v = 9;
          t.spin = 1;
          t.dir = x > t.x ? 1 : -1;
        }
      };
      ph.cue = (n, G) => {
        if (n === 'cat') {
          if (g.turned && g.tiles.length === 3) g.turned = 0;
          else want(3);
        }
        if (n === 'cater') {
          reset();
          drop(3);
          g.later = 1.5;
        }
        if (n === 'flash') g.flash = 1;
      };
      ph.act = (n, G) => {
        if (n !== 'cat' && n !== 'cater') return;
        if (G.still) {
          reset();
          drop(n === 'cat' ? 3 : 5);
          g.goal = left + (n === 'cat' ? 3 : 5) * tile;
          ph.settle();
          return;
        }
        g.turned = 0;
        const m = z.route.marks,
          A = G.A;
        if (A.i !== z.i) return;
        A.mode = 'auto';
        A.run = null;
        const t = m[n],
          p = z.route.at(t);
        const start = () => {
          A.t = t;
        };
        if (hypot(G.hero.x - p.x, G.hero.y - p.y) > 0.3) G.hop(p.x, p.y, start);
        else start();
      };
      ph.tick = (dt, G) => {
        g.hop *= Math.exp(-dt * 5);
        g.wake = clamp(g.wake + dt * (z.seen > 0.15 ? 1.6 : 0));
        on.value = smooth(g.wake);
        g.flash = max(0, (g.flash || 0) - dt * 2);
        if (g.later != null) {
          g.later -= dt;
          if (g.later <= 0) {
            g.later = null;
            want(5);
          }
        }
        g.edge += (g.goal - g.edge) * (1 - Math.exp(-dt * 4));
        g.busy = 0;
        for (const t of g.tiles) {
          t.t += dt;
          if (t.t < 0) continue;
          if (!t.on) {
            g.busy = 1;
            t.v -= 30 * dt;
            t.y += t.v * dt;
            g.fizzX += (t.x - g.fizzX) * min(1, dt * 14);
            if (t.y <= gy) {
              t.y = gy;
              t.on = 1;
              t.v *= 0.3;
            }
          } else {
            t.v += (-90 * t.b - t.v * 5) * dt;
            t.b += t.v * dt;
            t.y = gy + t.b;
            t.r = t.b * 0.15 * sin(t.x);
            if (t.spin > 0) {
              t.spin = max(0, t.spin - dt * 1.9);
              t.r += (1 - smooth(1 - t.spin)) * TAU * t.dir;
              if (t.next && t.spin < 0.55) {
                t.c = t.next;
                t.next = null;
              }
            }
          }
        }
        const w = g.tiles.find((t) => t.t < 0);
        if (w) g.fizzX += (w.x - g.fizzX) * min(1, dt * 9);
        const n = g.tiles.filter((t) => t.on).length;
        tl.x1 = tl.p[1][0] = left + max(0.01, n * tile);
        tl.on = n > 0;
        rf.x0 = rf.p[0][0] = g.edge;
        g.clk = (g.clk || 0) - dt;
        if (g.clk <= 0 || G.shot) {
          g.clk = 0.055;
          paintGame();
        }
      };
      ph.settle = () => {
        g.wake = 1;
        on.value = 1;
        if (!g.tiles.length) {
          drop(3);
        }
        for (const t of g.tiles) {
          t.on = 1;
          t.t = 1;
          t.y = gy;
          t.v = 0;
        }
        g.edge = g.goal;
        paintGame();
      };
      const note = P([cx + 1.55, 0.95, 13.9], [cx - 6.4, -3.1, 12.8]),
        nb = P(-8.85, -11.6),
        sticky = D.paper([0.6, 0.82, 0.93], {});
      D.sheet(note[0] + note[2] / 2, (note[1] + nb) / 2, note[2], note[1] - nb, 0.36, sticky, {
        lift: P(0.7, 0.5),
        corner: P([1, -1], [1, -1]),
      });
      boxed(z, '.b-pop', note[0] + P(0.7, 0.5), note[1] - P(0.6, 0.45), note[2] - P(1.3, 0.9), {
        z: 0.366,
        fs: P(35, 34),
        h: note[1] - nb - 0.9,
      });
      // its charging cable, on its way off the desk
      const cab = pipe(
        P(
          [
            [X - PW / 2 - 0.2, Y, 0.68],
            [cx - 16.7, Y - 0.1, 0.62],
            [cx - 17.9, Y - 1.6, 0.2],
            [cx - 17.4, Y - 4.4, 0.18],
            [cx - 18.6, Y - 9, 0.18],
          ],
          [
            [X - PW / 2 - 0.1, Y, 0.6],
            [cx - 7.2, Y - 0.2, 0.5],
            [cx - 7.5, Y - 3, 0.2],
            [cx - 7.1, -9, 0.18],
            [cx - 7.8, -18, 0.18],
          ],
        ),
        0.15,
        10,
        120,
      );
      D.add(paint(cab, '#f2f1ec', 0.4));
      D.add(join([paint(at(box(1.0, 0.62, 0.5, 0.14), X - PW / 2 - 0.3, Y, 0.68), '#f4f3ee', 0.35)]));
      // the way through: over the phone to the ladder, up on the bomb, down again and into the game, then out past the note
      const lx = cx + 0.88,
        rx = bx[1] - 0.42,
        ky = -5.9,
        a = art(z, 8, 0.33),
        rungs = (x, y0, y1, w = 0.3) => {
          for (const k of [-1, 1]) a.rule(x + k * w, y0, x + k * w * 0.96, y1 + 0.3, { w: 0.07, ink: GREY });
          for (let y = y0 + 0.35; y < y1 + 0.1; y += 0.5) a.rule(x - w, y, x + w, y + 0.03, { w: 0.06 });
          L.ladders.push({ x, y0, y1, zone: z });
        };
      if (!tall) {
        ledge(z, topOf(lx - 0.4, note[0] + note[2] + 0.1, note[1]), { z: 0.4 });
        ledge(z, topOf(X + PW / 2 - 0.2, note[0], gy), { z: 0.33 });
        a.rule(X + PW / 2 + 0.1, gy, note[0] - 0.1, gy, { w: 0.08 });
        rungs(lx, gy, note[1]);
        rungs(rx, ky, note[1], 0.26);
        ledge(z, topOf(note[0] + note[2] + 0.05, cx + 20.2, ky), { z: 0.07 });
        const d = art(z, 9, 0.072);
        d.rule(bx[1] + 0.1, ky, cx + 19.6, ky, { w: 0.08, wob: 0.04 });
        L.K3 = [cx + 19.4, ky];
      } else {
        ledge(z, topOf(cx + 5.9, cx + 8.6, gy - 0.4), { z: 0.05 });
        L.K3 = [cx + 6.6, gy - 0.4];
      }
      const step = tall ? coin(z, cx - 8.1, 0.1, 1, 0.8) : null,
        home = sx0 + sw - P(1.5, 1.0),
        shut = P(cx - 2.6, cx + 5.4);
      z.path = (p) => {
        const [x0, y0] = L.K1();
        p.from(x0, y0);
        if (tall) p.jump(step[0], step[1], 0.7);
        p.jump(X - PW / 2 + P(0.5, 0.3), T0, 0.8)
          .walk(ladX, T0)
          .climb(ladTop, 4.4)
          .mark('climbed')
          .jump(crown[3][0] + 0.1, bl, 0.4)
          .walk(crown[9][0], bl, 3)
          .jump(cap[0] - 0.1, cap[1] + 0.05, 0.35)
          .do('light', 1.0, { f: 1, cue: 'lit' })
          .jump(shut, T0, 0.5)
          .do('ears', 1.0, { f: -1 })
          .do('cheer', 1.4, { f: -1 })
          .jump(home, gy, 0.3);
        p.mark('go')
          .mark('cat')
          .do('look', 1.5, { f: -1, cue: 'cat' })
          .walk(left - 0.7, gy, 4.8)
          .mark('pose')
          .do('cheer', 1.4, { f: 1, cue: 'flash' })
          .mark('cater')
          .do('look', 3.6, { f: 1, cue: 'cater' })
          .walk(home, gy, 5)
          .do('cheer', 1.6, { f: -1, cue: 'flash' })
          .mark('end')
          .do('look', 0.3, { f: 1 });
        if (!tall)
          p.jump(lx, gy, 0.25)
            .climb(note[1] + 0.05, 5.4)
            .walk(rx - 0.55, note[1], 6.4)
            .jump(rx, note[1] - 0.4, 0.25)
            .slide(ky, 9)
            .walk(L.K3[0], ky, 6.4);
        else p.walk(sx0 + sw + 0.1, gy, 6.4).jump(L.K3[0], L.K3[1], 0.4);
      };
    }
  }

  /* 3. the day job: a keyboard to run along, and three slides on a light box, each with a small stage in it */
  {
    const cx = P(98.8, 49),
      z = zone(cx, 0, P(26.8, 13.4), P(16.8, 27.4), { z: 0.95 }),
      ky = P(-5.3, -7.9),
      kp = 1.9,
      kz = 0.95;
    z.floor = ky - 2;
    z.rest = P([cx + 7, -8.6], [cx + 2, -13]);
    const nx = Math.ceil(P(30, 16) / kp),
      kx0 = cx - (nx * kp) / 2,
      rows = P(2, 4),
      keyG = (() => {
        const g = box(1.66, 1.66, 0.75, 0.16, 3),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++)
          if (p.getZ(i) > 0) p.setXY(i, p.getX(i) * 0.9, p.getY(i) * 0.9 + 0.03);
        g.computeVertexNormals();
        return g;
      })(),
      keyM = D.drawn({
        tile: D.plain,
        scale: 0.3,
        colour: [1, 1, 1],
        raw: 1,
        key: 'key',
        cell: 0.09,
        rough: 1.05,
      }),
      keys = new Many(keyG, keyM, nx * rows, { colours: true });
    const deck = mesh(
      at(box(P(32, 17), rows * kp + 0.7, 0.5, 0.12), cx, ky - (rows * kp) / 2 - 0.0, 0.22),
      new T.MeshPhysicalMaterial({ color: '#d9d4c8', roughness: 0.5 }),
    );
    scene.add(deck, keys.mesh);
    const kd = new Float32Array(nx * rows),
      kv = new Float32Array(nx * rows),
      caps = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, ''),
      job = caps(words.project || 'project'),
      half = (words.project || '')
        .split(/(?=[A-Z])/)
        .map(caps)
        .filter(Boolean),
      names = P(
        [
          ['esc', '`', ...[...job, ...'-=[]\\'].slice(0, max(12, min(13, job.length))), 'del', '↵'],
          ['tab', ...'WHILETRUEDOEND'],
        ],
        [
          ['', ...(half[1] ? half[0] : job).slice(0, 7)],
          ['', ...(half[1] || 'RUBYIRB').slice(0, 7)],
          ['', ...'PYTHONS'],
          ['', ...'ZXCVBNM'],
        ],
      );
    const leg = art(z, 9, kz + 0.004);
    leg.boil = 0;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          X = kx0 + (i + 0.5) * kp,
          Y = ky - (j + 0.5) * kp,
          n = names[j]?.[i];
        keys.put(X, Y, kz - 0.375);
        keys.tint(
          k,
          j === 0 && i === P(1, 0) + 1
            ? '#ff5a1f'
            : j === 1 && i === 5
              ? '#e9a91c'
              : (i + j * 2) % 9 === 0
                ? '#c9d3dc'
                : '#f1ece0',
        );
        if (n && n !== '↵') {
          const q = n.length > 1 ? 0.24 : 0.42;
          leg.text(n, X - width(n, q) / 2, Y - q * 0.3, q, { w: q * 0.16 });
        }
      }
    keys.done();
    const kl = ledge(z, topOf(kx0, kx0 + nx * kp, ky), {
      ground: 1,
      z: kz,
      dip: (x) => {
        const i = clamp(floor((x - kx0) / kp), 0, nx - 1);
        return -kd[i] * 0.5;
      },
      press: (x) => {
        const i = clamp(floor((x - kx0) / kp), 0, nx - 1);
        kv[i] += 60 * D.dt;
      },
      land: (x) => {
        kv[clamp(floor((x - kx0) / kp), 0, nx - 1)] += 5;
      },
    });
    // the light box and its slides
    const S = P(6.0, 4.9),
      SH = P(5.5, 4.3),
      pos = P(
        [
          [cx - 3.7, 4.55],
          [cx + 2.95, 4.55],
          [cx + 9.6, 4.55],
        ],
        [
          [cx - 3.85, 5.9],
          [cx + 3.85, 1.1],
          [cx - 3.85, -3.7],
        ],
      ),
      ww = S * 0.8,
      wh = SH * 0.66,
      zl = 0.7,
      zs = zl + 0.16;
    const lb = P([cx - 7.05, 1.45, cx + 13.3, 7.7], [cx - 6.75, -6.35, cx + 6.75, 8.4]),
      box1 = mesh(
        at(box(lb[2] - lb[0], lb[3] - lb[1], zl, 0.12), (lb[0] + lb[2]) / 2, (lb[1] + lb[3]) / 2, zl / 2),
        new T.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.6 }),
      );
    scene.add(box1);
    const pan = mesh(
      new T.PlaneGeometry(lb[2] - lb[0] - 0.5, lb[3] - lb[1] - 0.5),
      D.paper([0.93, 0.94, 0.95], { raw: 1 }),
      { cast: false },
    );
    pan.position.set((lb[0] + lb[2]) / 2, (lb[1] + lb[3]) / 2, zl + 0.004);
    scene.add(pan);
    {
      const m = pan.material,
        f = m.onBeforeCompile;
      m.onBeforeCompile = (q) => {
        f(q);
        q.fragmentShader = q.fragmentShader.replace(
          'totalEmissiveRadiance+=glow;',
          'totalEmissiveRadiance+=glow+diffuseColor.rgb*vec3(.42,.44,.47);',
        );
      };
      m.customProgramCacheKey = () => 'lightbox';
    }
    const lits = [0, 0, 0],
      hues = [
        [0.03, 0.22, 0.3],
        [0.24, 0.05, 0.2],
        [0.33, 0.06, 0.03],
      ];
    const frameG = (() => {
      const q = new T.Shape(),
        w = S / 2,
        h = SH / 2,
        r = 0.28;
      q.moveTo(-w + r, -h);
      q.lineTo(w - r, -h);
      q.quadraticCurveTo(w, -h, w, -h + r);
      q.lineTo(w, h - r);
      q.quadraticCurveTo(w, h, w - r, h);
      q.lineTo(-w + r, h);
      q.quadraticCurveTo(-w, h, -w, h - r);
      q.lineTo(-w, -h + r);
      q.quadraticCurveTo(-w, -h, -w + r, -h);
      const o = new T.Path(
        [
          [-ww / 2, -wh / 2],
          [ww / 2, -wh / 2],
          [ww / 2, wh / 2],
          [-ww / 2, wh / 2],
        ].map((p) => new T.Vector2(...p)),
      );
      q.holes.push(o);
      return new T.ExtrudeGeometry(q, {
        depth: 0.15,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 2,
        curveSegments: 6,
      });
    })();
    const stage = [];
    pos.forEach(([X, Y], i) => {
      const f = mesh(frameG, new T.MeshPhysicalMaterial({ color: '#f3f1ea', roughness: 0.45 }));
      f.position.set(X, Y, zl + 0.02);
      scene.add(f);
      const lu = { value: 0 },
        m = D.drawn({
          tile: D.plain,
          scale: 0.3,
          colour: [0.6, 0.6, 0.6],
          dark: 1,
          raw: 1,
          key: 'film',
          cell: 0.08,
          uniforms: {
            uOnn: lu,
            uHue: { value: new T.Vector3(...hues[i]) },
            uMid: { value: new T.Vector2(X, Y) },
          },
          head: 'uniform float uOnn;uniform vec3 uHue;uniform vec2 uMid;',
          extra:
            'vec2 q=(W.xy-uMid)*vec2(.42,.6);c=uHue*(.65+1.5*exp(-dot(q+vec2(0.,.35),q+vec2(0.,.35))*1.1))*(.85+.3*wn(vec3(W.xy*1.7,2.)));',
          after: 'glow+=c*(.35+1.15*uOnn);c*=.10;',
        });
      const film = mesh(new T.PlaneGeometry(ww + 0.1, wh + 0.1), m, { cast: false });
      film.position.set(X, Y, zs);
      scene.add(film);
      const fy = Y - wh / 2 + 0.42,
        d = art(z, 10 + i, zs + 0.004);
      d.speed = 40;
      stage.push({ X, Y, fy, lu, d, t: 0, on: 0 });
      d.rule(X - ww / 2 + 0.1, fy, X + ww / 2 - 0.1, fy, { w: 0.06 });
      ledge(z, topOf(X - S / 2 + 0.1, X + S / 2 - 0.1, fy), { z: zs, stage: i });
      ledge(z, topOf(X - S / 2 + 0.15, X + S / 2 - 0.15, Y + SH / 2), { z: zs });
    });
    const q = P(1, 0.8),
      A0 = stage[0],
      A1 = stage[1],
      A2 = stage[2],
      bars = [0.55, 0.95, 0.75, 1.35, 1.75].map((h, i) => ({
        x: A2.X - ww * 0.4 + ((i + 0.5) * ww * 0.8) / 5,
        w: ((ww * 0.8) / 5) * 0.72,
        h: h * P(1, 0.74),
        k: 0,
      }));
    bars.forEach((b, i) => {
      b.led = ledge(z, topOf(b.x - b.w / 2, b.x + b.w / 2, A2.fy), { z: zs, dip: () => b.h * b.k });
    });
    z.marks2 = (m, G) => {
      m.z = zs + 0.006;
      {
        const { X, fy } = A0,
          k = smooth(A0.on),
          ox = X + 0.55 * q,
          y = fy + 1.15 * q; // a socket, a plug that goes in, a lamp that comes on
        m.poly(
          [
            [ox, y - 0.55 * q],
            [ox + 1.05 * q, y - 0.55 * q],
            [ox + 1.05 * q, y + 0.55 * q],
            [ox, y + 0.55 * q],
          ],
          { w: 0.06, seed: 2 },
        );
        for (const s of [-1, 1])
          m.rule(ox + 0.06, y + s * 0.22 * q, ox + 0.3 * q, y + s * 0.22 * q, { w: 0.08, seed: 3 });
        const px = ox - 0.72 * q + k * 0.56 * q;
        m.poly(
          [
            [px - 0.62 * q, y - 0.36 * q],
            [px, y - 0.36 * q],
            [px, y + 0.36 * q],
            [px - 0.62 * q, y + 0.36 * q],
          ],
          { w: 0.06, ink: RED, seed: 4 },
        );
        for (const s of [-1, 1])
          m.rule(px, y + s * 0.22 * q, px + 0.2 * q, y + s * 0.22 * q, { w: 0.08, seed: 5 });
        m.line(
          [
            [px - 0.62 * q, y],
            [px - 0.95 * q, y - 0.1],
            [px - 1.15 * q, y - 0.55 * q],
            [px - 1.5 * q, y - 0.7 * q],
          ],
          { w: 0.07, ink: RED, seed: 6 },
        );
        const a = D.t * 2;
        if (k > 0.9) {
          m.line(
            Array.from({ length: 16 }, (_, i) => {
              const c = a + (i / 15) * 4.9;
              return [ox + 0.52 * q + cos(c) * 0.3 * q, y + sin(c) * 0.3 * q];
            }),
            { w: 0.06, ink: GOLD, seed: 7 },
          );
          const e = a + 4.9;
          m.line(
            [
              [
                ox + 0.52 * q + cos(e) * 0.3 * q + 0.16 * cos(e + 0.6),
                y + sin(e) * 0.3 * q + 0.16 * sin(e + 0.6),
              ],
              [ox + 0.52 * q + cos(e) * 0.3 * q, y + sin(e) * 0.3 * q],
              [
                ox + 0.52 * q + cos(e) * 0.3 * q + 0.16 * cos(e + 2.6),
                y + sin(e) * 0.3 * q + 0.16 * sin(e + 2.6),
              ],
            ],
            { w: 0.06, ink: GOLD, seed: 7 },
          );
          for (let i = 0; i < 8; i++) {
            const c = (i / 8) * TAU + 0.3;
            m.rule(
              ox + 0.52 * q + cos(c) * 0.78 * q,
              y + sin(c) * 0.78 * q,
              ox + 0.52 * q + cos(c) * 1.0 * q,
              y + sin(c) * 1.0 * q,
              { w: 0.05, ink: GOLD, seed: 8 + i },
            );
          }
        }
      }
      {
        const { X, fy } = A1,
          k = A1.on * 5.2;
        const L1 = [
          ['{', 0, GOLD],
          ['"get": search', 0.32, GREY],
          ['"index": name', 0.32, GREY],
          ['"size": 10', 0.32, GREY],
          ['}', 0, GOLD],
        ];
        L1.forEach(([s, dx, c], i) => {
          const n = Math.ceil(clamp(k - i) * s.length);
          if (n > 0)
            m.text(s.slice(0, n), X - ww * 0.24 + dx * q, fy + (2.45 - i * 0.46) * q, 0.28 * q, {
              w: 0.042,
              ink: c,
              press: 1.2,
            });
        });
      }
      for (const [i, b] of bars.entries()) {
        const y0 = A2.fy,
          y1 = y0 + b.h * b.k;
        if (b.k > 0.02) {
          m.poly(
            [
              [b.x - b.w / 2, y0],
              [b.x + b.w / 2, y0],
              [b.x + b.w / 2, y1],
              [b.x - b.w / 2, y1],
            ],
            { w: 0.06, ink: i === 4 ? GOLD : GREY, seed: 20 + i },
          );
          for (let v = y0 + 0.1; v < y1 - 0.04; v += 0.13)
            m.rule(b.x - b.w / 2 + 0.05, v, b.x + b.w / 2 - 0.05, min(y1 - 0.02, v + 0.1), {
              w: 0.045,
              ink: i === 4 ? GOLD : RED,
              seed: 30 + i,
            });
        }
      }
    };
    z.cue = (n, G) => {};
    z.settle = () => {
      for (const s of stage) s.on = 1;
      for (const b of bars) b.k = 1;
    };
    z.tick = (dt, G) => {
      for (let i = 0; i < kd.length; i++) {
        kv[i] += (-420 * kd[i] - 26 * kv[i]) * dt;
        kd[i] = clamp(kd[i] + kv[i] * dt, 0, 0.5);
        if (kd[i] > 0.001 || kv[i] > 0.001 || kd[i] < 0) {
          const j = floor(i / nx);
          keys.put(kx0 + ((i % nx) + 0.5) * kp, ky - (j + 0.5) * kp, kz - 0.375 - kd[i], 0, 0, 0, 1, 1, 1, i);
          keys.dirty = 1;
        }
      }
      if (keys.dirty) {
        keys.mesh.instanceMatrix.needsUpdate = true;
        keys.dirty = 0;
      }
      const h = G.hero;
      stage.forEach((s, i) => {
        const here = G.A.i === z.i && abs(h.x - s.X) < S / 2 && abs(h.y + 0.6 - s.Y) < SH / 2 + 0.6;
        if (here) s.seen = 1;
        s.on = clamp(s.on + (s.seen ? dt * [1.6, 0.55, 1.4][i] : 0));
        s.lu.value += ((here ? 1 : s.on * 0.45) - s.lu.value) * (1 - Math.exp(-dt * 6));
      });
      bars.forEach((b, i) => {
        b.k += (smooth(A2.on * 2.2 - i * 0.28) - b.k) * (1 - Math.exp(-dt * 9));
      });
    };
    z.press = (n) => {
      const i = names[0].indexOf(n.toUpperCase());
      if (i >= 0) kv[i] += 9;
    };
    z.height = (x, y) =>
      y < ky + 0.35
        ? kz
        : x > lb[0] && x < lb[2] && y > lb[1] - 0.3
          ? pos.some(([X, Y]) => abs(x - X) < S / 2 && abs(y + 0.5 - Y) < SH / 2 + 0.8)
            ? zs + 0.01
            : zl
          : 0.1;
    // the cable he climbs
    const cbx = P(cx - 7.55, cx - 6.45),
      cy1 = stage[0].fy;
    {
      const c = pipe(
        [
          [cbx - P(0.7, 0.3), P(11, 15), 0.2],
          [cbx - 0.15, P(8.4, 9), 0.2],
          [cbx, cy1 + 1, 0.16],
          [cbx + 0.03, (cy1 + ky) / 2, 0.16],
          [cbx, ky + 1.2, 0.3],
          [cbx + 0.05, ky + 0.1, 0.42],
        ],
        0.15,
        10,
        90,
      );
      D.add(paint(c, '#1d1f24', 0.5));
      D.add(join([paint(at(box(0.62, 0.9, 0.5, 0.1), cbx + 0.05, ky + 0.15, 0.42), '#23262c', 0.5)]));
      L.ladders.push({ x: cbx, y0: ky, y1: cy1 + 0.1, zone: z });
    }
    const nt = P([cx - 13.05, 7.5, 5.15], [cx - 6.4, 13.6, 12.8]),
      nb = P(-0.9, 8.75);
    D.sheet(nt[0] + nt[2] / 2, (nt[1] + nb) / 2, nt[2], nt[1] - nb, 0.06, D.paper([0.98, 0.84, 0.36], {}), {
      lift: 0.6,
      corner: [P(-1, 1), -1],
    });
    boxed(z, '.b-job', nt[0] + 0.42, nt[1] - P(0.5, 0.38), nt[2] - P(0.6, 0.8), {
      z: 0.066,
      fs: P(27, 33),
      h: nt[1] - nb - 0.7,
    });
    pos.forEach(([X, Y], i) => {
      if (!tall) {
        const y1 = 0.95,
          y0 = -3.15;
        D.sheet(
          X,
          (y0 + y1) / 2,
          6.3,
          y1 - y0,
          0.05,
          D.paper([0.95, 0.94, 0.9], { pat: 2, ox: X - 3.15, oy: 0.02 }),
          { lift: 0.25, corner: [i - 1 || 1, -1] },
        );
        boxed(z, `.b-talk${i + 1}`, X - 2.85, 0.72, 5.8, { z: 0.055, fs: 25, h: 3.7, wait: 0.15 + i * 0.12 });
      } else {
        const sgn = X < cx ? 1 : -1,
          x0 = sgn > 0 ? X + S / 2 + 0.1 : cx - 6.45;
        boxed(z, `.b-talk${i + 1}`, x0 + 0.15, Y + 2.05, 7.35, {
          z: zl + 0.008,
          fs: 31,
          h: 4.2,
          wait: 0.15 + i * 0.12,
        });
      }
    });
    L.K4 = [kx0 + nx * kp - P(0.2, 0.1), ky];
    z.path = (p) => {
      p.from(...L.K3).jump(kx0 + P(1.4, 1.1), kl, P(1.0, 0.4));
      if (!tall) p.walk(cx - 11.5, kl);
      p.mark('go')
        .walk(cbx, kl)
        .climb(cy1 + 0.2, 4.6);
      const st = stage;
      p.jump(st[0].X - S * 0.3, st[0].fy, 0.3)
        .do('light', 1.0, { f: 1 })
        .do('cheer', 0.8, { f: 1 });
      if (!tall)
        p.walk(st[0].X + S * 0.42, st[0].fy)
          .jump(st[1].X - S * 0.4, st[1].fy, 0.5)
          .do('look', 2.0, { f: 1 })
          .walk(st[1].X + S * 0.42, st[1].fy)
          .jump(bars[0].x - 0.8, st[2].fy, 0.5);
      else
        p.jump(st[1].X - S * 0.38, st[1].fy, 0.7)
          .do('look', 2.0, { f: 1 })
          .jump(bars[0].x - 0.5, st[2].fy, 0.7);
      p.mark('pose').do('look', 0.9, { f: 1 });
      for (const b of bars) p.jump(b.x, b.led, 0.35);
      p.do('cheer', 1.2, { f: 1 });
      if (!tall) p.jump(cx + 12.8, kl, 0.5).walk(cx - 11.5, kl, 6);
      else p.jump(cx + 1.8, kl, 0.5).walk(kx0 + 1.1, kl, 6);
      p.mark('end').walk(L.K4[0], kl, 6.5);
    };
  }

  /* 4. five pages to leap between. Each has a button; press it and the page lifts */
  {
    const cx = P(128.8, 65),
      z = zone(cx, 0, P(26.8, 13.4), P(16.8, 27.4), { z: 0.3 });
    z.floor = P(-8.4, -13.4);
    z.rest = P([cx - 7.5, -7.9], [cx - 1, -12.6]);
    const w = P(7.9, 10.7),
      h = P(4.75, 3.62),
      kinds = [
        [[0.95, 0.945, 0.91], 1],
        [[0.98, 0.9, 0.5], 2],
        [[0.94, 0.94, 0.95], 3],
        [[0.8, 0.62, 0.42], 4],
        [[0.95, 0.945, 0.915], 2],
      ];
    const pos = P(
        [
          [cx - 8.65, 3.35],
          [cx + 0.05, 4.1],
          [cx + 8.7, 3.2],
          [cx - 4.3, -4.05],
          [cx + 4.7, -4.25],
        ],
        [
          [cx + 1.15, 9.35],
          [cx - 1.15, 5.15],
          [cx + 1.15, 0.95],
          [cx - 1.15, -3.25],
          [cx + 1.15, -7.45],
        ],
      ),
      order = P([3, 0, 1, 2, 4], [4, 3, 2, 1, 0]),
      pages = pos.map(([X, Y], i) => {
        const [c, pat] = kinds[i],
          zz = 0.1 + i * 0.05,
          m = D.paper(c, { pat, ox: X - w / 2, oy: Y + h / 2 - 0.35 }),
          ms = D.sheet(X, Y, w, h, zz, m, { lift: 0.35, corner: [i % 2 ? 1 : -1, -1] }),
          top = Y + h / 2,
          bx = X + w / 2 - P(1.35, 1.5),
          b = new T.Group();
        b.add(
          mesh(
            at(can(0.74, 0.8, 0.24, 40), 0, 0, 0.12, PI / 2),
            new T.MeshPhysicalMaterial({ color: '#23262c', roughness: 0.4 }),
          ),
          mesh(
            at(
              turn(
                [
                  [0, -0.1],
                  [0.56, -0.1],
                  [0.56, 0.08],
                  [0.5, 0.22],
                  [0.3, 0.32],
                  [0, 0.34],
                ],
                40,
              ),
              0,
              0,
              0.26,
              PI / 2,
            ),
            new T.MeshPhysicalMaterial({
              color: ['#e0301e', '#2a6fc4', '#e9a91c', '#3b9a55', '#ff5a1f'][i],
              roughness: 0.22,
              clearcoat: 1,
            }),
          ),
        );
        b.position.set(bx, top + 0.05, zz);
        b.scale.setScalar(P(1, 0.95));
        scene.add(b);
        const o = { i, X, Y, top, zz, m: ms, bx, b, press: 0, v: 0, up: 0, uv: 0 };
        ledge(z, topOf(X - w / 2 + 0.05, X + w / 2 - 0.05, top), {
          z: zz + 0.02,
          page: o,
          land: (x, G) => {
            o.uv -= 1.2;
          },
        });
        ledge(
          z,
          Array.from({ length: 7 }, (_, k) => {
            const a = PI * (0.86 - (0.72 * k) / 6);
            return [bx + cos(a) * 0.72, top + 0.05 + sin(a) * 0.72];
          }),
          {
            z: zz + 0.5,
            page: o,
            dip: () => -o.press * 0.12,
            press: () => {
              o.v += 90 * D.dt;
              o.hit = 1;
            },
            land: () => {
              o.v += 9;
              o.uv += 3;
            },
          },
        );
        boxed(z, `.b-post${i + 1}`, X - w / 2 + P(0.85, 0.85), top - P(0.95, 0.56), w - P(1.5, 1.6), {
          z: zz + 0.006,
          fs: P(26, 31),
          ...(tall ? { lh: 0.77 } : {}),
          h: h - P(1.2, 0.6),
          wait: 0.1 + i * 0.1,
        });
        return o;
      });
    const orig = pages.map((o) => o.m.geometry.attributes.position.array.slice());
    z.tick = (dt, G) => {
      for (const o of pages) {
        o.v += (-300 * o.press - 22 * o.v) * dt;
        o.press = clamp(o.press + o.v * dt, 0, 1);
        o.b.children[1].position.z = -o.press * 0.2;
        const want = o.hit ? 1 : 0;
        o.hit = 0;
        o.hold = want ? 0.5 : max(0, (o.hold || 0) - dt);
        o.uv += ((o.hold > 0 ? 0.9 : 0) - o.up) * 40 * dt - o.uv * 6 * dt;
        o.up += o.uv * dt;
        if (abs(o.up - (o.was || 0)) > 0.004) {
          o.was = o.up;
          const p = o.m.geometry.attributes.position,
            a = orig[o.i],
            sx = o.i % 2 ? 1 : -1;
          for (let k = 0; k < p.count; k++) {
            const x = a[k * 3],
              y = a[k * 3 + 1],
              d = max(0, (x * sx) / w - y / h - 0.42) / 0.58;
            p.setZ(k, a[k * 3 + 2] + d * d * o.up * 2.6);
          }
          p.needsUpdate = true;
          o.m.geometry.computeVertexNormals();
        }
      }
    };
    z.height = (x, y) => {
      const o = pages.find((o) => abs(x - o.X) < w / 2 + 0.1 && abs(y + 0.3 - o.Y) < h / 2 + 0.9);
      return o ? o.zz + 0.03 : 0.06;
    };
    // chains of paper clips hang down the gaps
    const hue = ['#d8322a', '#2a6fc4', '#e9a91c', '#3b9a55', '#ff5a1f', '#c9ccd0'],
      chain = (X, y0, y1) => {
        const n = floor((y1 - y0 + 0.2) / 1.5);
        for (let i = 0; i < n; i++) {
          const m = mesh(clipG(hue[i % 6]), D.M);
          m.position.set(X + 0.02 * (i % 2 ? 1 : -1), y1 - 1.0 - i * 1.5, 0.36);
          m.rotation.z = 0.12 * (i % 2 ? 1 : -1);
          scene.add(m);
        }
        L.ladders.push({ x: X, y0, y1, zone: z });
        return X;
      };
    D.sheet(
      P(cx - 10.9, cx - 3.9),
      P(7.05, 12.35),
      P(4.6, 5.0),
      P(1.35, 1.6),
      0.03,
      D.paper([0.9, 0.84, 0.68], { raw: 1 }),
      { lift: 0.1, turn: 0 },
    );
    boxed(z, '.b-writing', P(cx - 12.8, cx - 5.9), P(7.72, 13.12), P(4.4, 6), { z: 0.04, fs: P(33, 38) });
    const tag = P([cx + 9.6, -5.2, 3.9, 1.5], [cx - 6.1, -10.0, 4.6, 1.7]);
    D.sheet(tag[0] + tag[2] / 2, tag[1] - tag[3] / 2, tag[2], tag[3], 0.06, D.paper([0.99, 0.47, 0.2], {}), {
      lift: 0.3,
    });
    boxed(z, '.b-all', tag[0] + 0.45, tag[1] - 0.32, tag[2] - 0.6, { z: 0.07, fs: P(26, 38) });
    ledge(z, topOf(tag[0], tag[0] + tag[2], tag[1]), { z: 0.08 });
    if (!tall) {
      const c1 = coin(z, cx - 13.2, -4.6, 0, 0.9),
        c2 = coin(z, cx - 10.6, -3.3, 1, 0.9),
        X = chain(cx - 4.35, pages[3].top, pages[1].top - 0.1);
      L.K5 = [tag[0] + tag[2] - 0.2, tag[1]];
      z.path = (p) => {
        const pg = (i) => pages[i],
          btn = (o, d) =>
            p
              .jump(
                o.bx,
                z.ledges.find((l) => l.page === o && l.x1 - l.x0 < 3),
                0.9,
              )
              .do('stomp', 1.0, { f: d })
              .jump(o.bx + d * 1.1, o.top, 0.25);
        p.from(...L.K4)
          .jump(c1[0], c1[1], 0.8)
          .jump(c2[0], c2[1], 0.7)
          .jump(pg(3).X - w / 2 + 0.5, pg(3).top, 0.7)
          .mark('go')
          .walk(X, pg(3).top)
          .climb(pg(0).top + 0.1, 4.4)
          .jump(pg(0).X + w / 2 - 0.3, pg(0).top, 0.4);
        btn(pg(0), 1);
        p.jump(pg(1).X - w / 2 + 0.5, pg(1).top, 0.9)
          .mark('pose')
          .walk(pg(1).X + 0.6, pg(1).top);
        btn(pg(1), 1);
        p.jump(pg(2).X - w / 2 + 0.5, pg(2).top, 0.8);
        p.walk(pg(2).X - 0.6, pg(2).top).do('look', 0.8, { f: 1 });
        p.walk(pg(2).X - w / 2 + 0.3, pg(2).top).jump(pg(4).X + 1.0, pg(4).top, 0.4);
        btn(pg(4), -1);
        p.walk(pg(4).X - w / 2 + 0.4, pg(4).top).jump(pg(3).X + w / 2 - 0.5, pg(3).top, 0.7);
        btn(pg(3), -1);
        p.walk(pg(3).X - w / 2 + 0.5, pg(3).top).mark('end');
        p.walk(pg(3).X + w / 2 - 0.4, pg(3).top, 6.5)
          .jump(pg(4).X - w / 2 + 0.5, pg(4).top, 0.7)
          .walk(pg(4).X + w / 2 - 0.3, pg(4).top, 6.5)
          .jump(L.K5[0], L.K5[1], 0.6);
      };
    } else {
      const xs = [1, 2, 3, 4].map((k) => {
        const a = pages[order[k - 1]],
          b = pages[order[k]],
          X = b.X > cx ? cx - 5.0 : cx + 5.0;
        return chain(X, a.top, b.top - 0.1);
      });
      L.K5 = [pages[0].X + w / 2 - 0.1, pages[0].top];
      const c0 = coin(z, cx - 7.7, -7.3, 1, 0.8);
      z.path = (p) => {
        const o0 = pages[order[0]];
        p.from(...L.K4)
          .jump(c0[0], c0[1], 0.6)
          .jump(o0.X - w / 2 + 0.5, o0.top, 0.8);
        const goUp = (f) =>
          order.forEach((k, i) => {
            const o = pages[k];
            if (i) {
              p.walk(xs[i - 1], p.y, f ? 7 : 5.2)
                .climb(o.top + 0.05, f ? 9 : 4.8)
                .jump(o.X + (o.X > cx ? -1 : 1) * (w / 2 - 0.4), o.top, 0.35);
            }
            if (!f && i % 2 === 0)
              p.walk(o.bx - 1.2, o.top)
                .jump(
                  o.bx,
                  z.ledges.find((l) => l.page === o && l.x1 - l.x0 < 3),
                  0.8,
                )
                .do('stomp', 0.9, { f: 1 })
                .jump(o.bx - 1.1, o.top, 0.25);
            if (i === 2 && !f) p.mark('pose');
          });
        goUp(0);
        const t0 = pages[0];
        p.mark('go')
          .do('look', 2.4, { f: 1 })
          .walk(t0.X - w / 2 + 0.5, t0.top)
          .do('sit', 2.4, { f: 1 })
          .walk(p.x + 5, t0.top)
          .do('wave', 1.6, { f: 1 });
        const e = p.legs.find((l) => l.t0 >= p.marks.go);
        p.walk(e.fn(0).x, t0.top)
          .mark('end')
          .walk(...L.K5);
      };
    }
  }

  /* 5. the end of the desk: a mug, and somewhere to go next */
  {
    const cx = P(158.8, 81),
      z = zone(cx, 0, P(26.6, 13.4), P(16.6, 27.4), { z: 0.1 });
    z.floor = P(-8, -12);
    z.rest = P([cx + 4, -7.8], [cx, -12.4]);
    const mx = P(cx - 8.2, cx - 1.6),
      my = P(-0.2, 8.6),
      MR = P(4.2, 3.7);
    const glaze = new T.MeshPhysicalMaterial({
        color: '#1e4f86',
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        side: T.DoubleSide,
      }),
      k = MR / 4.2,
      mug = join([
        turn(
          [
            [0, 0],
            [3.5, 0],
            [3.9, 0.2],
            [4.15, 0.8],
            [4.2, 2],
            [4.2, 8.6],
            [4.12, 8.85],
            [3.95, 8.9],
            [3.82, 8.7],
            [3.8, 2],
            [3.5, 0.7],
            [0, 0.6],
          ],
          72,
        ),
        pipe(
          [
            [4.1, 7.2, 0],
            [5.6, 7.4, 0],
            [6.6, 6.2, 0],
            [6.6, 4.0, 0],
            [5.7, 2.6, 0],
            [4.1, 2.5, 0],
          ],
          (t) => 0.48,
          14,
          60,
        ),
      ]),
      mm = mesh(at(mug, 0, 0, 0, PI / 2), glaze);
    mm.position.set(mx, my, 0);
    mm.rotation.z = P(2.5, 2.7);
    mm.scale.set(k, k, k * P(0.62, 0.5));
    scene.add(mm);
    const tea = mesh(
      new T.CircleGeometry(3.85 * k, 64),
      new T.MeshPhysicalMaterial({ color: '#3a1908', roughness: 0.05, clearcoat: 1 }),
      { cast: false },
    );
    tea.position.set(mx, my, 7.1 * k * P(0.62, 0.5));
    scene.add(tea);
    const steam = new T.Mesh(
      new T.PlaneGeometry(7, 9),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: U.uTime },
        vertexShader:
          'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 v;uniform float t;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}void main(){vec2 p=v*vec2(3.,4.);p.y-=t*.55;p.x+=(n(p*.8+t*.1)-.5)*1.4;float a=smoothstep(.35,.95,n(p)*.6+n(p*2.3+5.)*.4);a*=smoothstep(0.,.25,v.y)*smoothstep(1.,.35,v.y)*smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x);gl_FragColor=vec4(vec3(1.),a*.42);}',
      }),
    );
    steam.position.set(mx + 0.6, my + 2.4, 9 * k * 0.7 + 2);
    steam.renderOrder = 9;
    scene.add(steam);
    const ledG = (sel, X, Y, w, h, c, fs) => {
      const m = D.sheet(X + w / 2, Y - h / 2, w, h, 0.06 + (Y % 1) * 0.02, D.paper(c, {}), {
        lift: 0.5,
        corner: [1, -1],
      });
      boxed(z, sel, X + P(0.55, 0.5), Y - P(0.38, 0.34), w - 0.8, { z: 0.09, fs, h: h - 0.35 });
      return ledge(z, topOf(X + 0.05, X + w - 0.05, Y), { z: 0.1 });
    };
    boxed(z, '.b-end', P(cx - 1.6, cx - 6.0), P(7.3, 3.5), P(13, 12), { z: 0.02, fs: P(29, 42) });
    const W = P(6.6, 5.95),
      H = P(1.95, 1.95),
      x1 = P(cx - 1.7, cx - 6.2),
      x2 = P(cx + 6.0, cx + 0.25),
      y1 = P(2.9, -2.0),
      y2 = P(-0.6, -5.2);
    const f1 = ledG('.b-link1', x1, y1, W, H, [0.98, 0.82, 0.28], P(38, 46)),
      f2 = ledG('.b-link2', x2, y1 - P(0.5, 0.3), W, H, [0.98, 0.48, 0.22], P(38, 46)),
      f3 = ledG('.b-link3', x1 + P(0.6, 0), y2, W, H, [0.55, 0.8, 0.93], P(38, 46)),
      f4 = ledG('.b-link4', x2 + P(0.4, 0), y2 - P(0.5, 0.3), W, H, [0.68, 0.84, 0.5], P(38, 46)),
      f5 = ledG(
        '.b-again',
        P(cx - 0.6, cx - 3.4),
        P(-4.5, -8.6),
        P(7.4, 7.2),
        P(1.8, 1.8),
        [0.95, 0.94, 0.9],
        P(30, 42),
      );
    const gl = P(-5.6, -8.3);
    if (!tall) ledge(z, topOf(cx - 13.5, cx - 1.6, gl), { ground: 1, z: 0.02 });
    if (!tall) {
      const a = art(z, 14, 0.012);
      a.speed = 40;
      for (const y of [0, -0.06]) a.rule(cx - 13.4, gl + y, cx - 1.6, gl + y, { w: 0.08, wob: 0.05 });
    }
    z.path = (p) => {
      p.from(...L.K5);
      if (!tall)
        p.jump(cx - 12.4, gl, 0.7)
          .walk(cx - 4.6, gl)
          .mark('go')
          .walk(cx - 1.9, gl)
          .jump(f5.x0 + 0.5, f5, 0.7)
          .walk(f5.x0 + 3, f5)
          .jump(f3.x0 + 1.0, f3, 0.7)
          .walk(f3.x1 - 0.4, f3)
          .jump(f4.x0 + 0.5, f4, 0.7)
          .walk(f4.x1 - 1.6, f4)
          .do('look', 0.8, { f: 1 })
          .jump(f2.x1 - 1.6, f2, 0.7)
          .walk(f2.x0 + 0.6, f2)
          .jump(f1.x1 - 0.5, f1, 0.7)
          .walk(f1.x0 + 1.2, f1)
          .mark('pose')
          .do('wave', 2.2, { f: 1 })
          .do('sit', 5.5, { f: 1 })
          .jump(cx - 4.6, gl, 0.4)
          .mark('end')
          .do('idle', 0.5);
      else
        p.jump(f2.x1 - 0.6, f2, 0.6)
          .mark('go')
          .walk(f2.x0 + 0.4, f2)
          .jump(f1.x1 - 0.5, f1, 0.5)
          .walk(f1.x0 + 1.0, f1)
          .do('wave', 1.8, { f: 1 })
          .mark('pose')
          .do('sit', 4, { f: 1 })
          .jump(f3.x0 + 1.0, f3, 0.4)
          .walk(f3.x1 - 0.4, f3)
          .jump(f4.x0 + 0.5, f4, 0.5)
          .jump(f5.x1 - 0.6, f5, 0.5)
          .walk(f5.x0 + 1, f5)
          .do('look', 1, { f: 1 })
          .walk(f5.x1 - 0.5, f5)
          .jump(f4.x1 - 1, f4, 0.5)
          .jump(f2.x1 - 0.6, f2, 0.5)
          .mark('end')
          .do('idle', 0.5);
    };
    D.shavings(
      P(
        [
          [cx - 11.8, 6.4, 0, 0.4, 0.9],
          [cx + 12, -6.2, 0, 2, 0.8],
        ],
        [[cx + 5, 12.2, 0, 1, 0.8]],
      ),
    );
  }
}
