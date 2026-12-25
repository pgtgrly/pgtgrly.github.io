// The inside of your own truck: a painted dash, a wrapped wheel, a cloth with tassels, marigolds, and a lemon with green chillies for luck. All of it hangs on the camera.
import * as T from './kit/three.min.js';
import { at, can, ball, ring, pipe, join, paint, V } from './kit/geo.js';
import { mix, rng, TAU, clamp } from './kit/shape.js';
import * as A from './paint.js';
import { enamel, chromeM, solidM, tassels } from './rig.js';
export const bloom = (fine) => {
  const L = [],
    r = rng(5);
  for (const [n, R, y, s] of [
    [9, 0.95, -0.1, 0.5],
    [9, 0.8, 0.25, 0.46],
    [7, 0.55, 0.55, 0.42],
    [5, 0.28, 0.78, 0.34],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r(),
        q = new T.SphereGeometry(s, fine ? 8 : 5, fine ? 5 : 3);
      if (fine) {
        const p = q.attributes.position;
        for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + 0.1 * Math.sin((p.getZ(k) / s) * 5));
      }
      q.scale(1.15, fine ? 0.34 : 0.5, 0.8);
      q.rotateZ(0.5);
      q.translate(R, y, 0);
      q.rotateY(a);
      L.push(q);
    }
  const c = new T.SphereGeometry(0.8, 10, 6);
  L.push(c);
  const g = paint(join(L), '#ffffff', 0.75),
    p = g.attributes.position,
    tint = g.attributes.color;
  for (let k = 0; k < p.count; k++) {
    const d = Math.min(1, Math.hypot(p.getX(k), p.getY(k), p.getZ(k)) / 1.35),
      v = 0.3 + 0.85 * d ** 2.4;
    tint.setXYZ(k, v, v * (0.55 + 0.45 * d), v * d);
  }
  g.computeVertexNormals();
  return g;
};
export function cab(cam) {
  const g = new T.Group(),
    petal = bloom(false);
  cam.add(g);
  const mari = new T.InstancedMesh(petal, solidM, 150),
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    P = V(),
    S = V(),
    col = new T.Color();
  for (let i = 0; i < 150; i++)
    mari.setColorAt(i, col.set(['#ff7a08', '#ffb20a', '#ff8f0c', '#ffc61c'][i % 4]));
  mari.frustumCulled = false;
  g.add(mari);
  const db = A.board(200, 34, 2048, A.RED, 12);
  A.band('roses', 0, 0, 200, 13, A.NAVY, A.YEL, A.W);
  A.band('petals', 0, 13, 200, 6, A.GRN, A.YEL, A.VERM);
  A.rays(100, 36, 130, 40, '#c9141b', '#a80f18');
  A.band('beads', 0, 19, 200, 4, A.K, A.YEL, A.W);
  for (const q of [-1, 1]) A.garden(q < 0 ? 0 : 130, 23, 70, 11, [], { size: 3, n: 0 });
  A.rect(0, 23, 200, 11, '#a80f18');
  const dash = new T.Mesh(new T.PlaneGeometry(2, 0.34), enamel(db)),
    rail = new T.Mesh(at(can(0.011, 0.011, 2.4, 14), 0, 0, 0, 0, 0, Math.PI / 2), chromeM),
    top = new T.Group(),
    tb = A.board(200, 26, 2048, '#6d0a16', 9);
  A.band('vine', 0, 0, 200, 13, '#6d0a16', A.YEL, A.PNK);
  A.band('petals', 0, 13, 200, 5, A.GRN, A.YEL, A.RED);
  A.band('mirrors', 0, 18, 200, 8, A.NAVY, A.YEL, A.TUR);
  {
    const m = new T.Mesh(new T.PlaneGeometry(2.4, 0.3), enamel(tb, { clearcoat: 0.1, bumpScale: 0.8 }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.01;
    top.add(m);
  }
  const dg = new T.Group();
  dash.rotation.x = -0.22;
  dash.position.y = -0.17;
  rail.position.set(0, 0.004, 0.006);
  top.position.set(0, -0.012, -0.15);
  dg.add(dash, rail, top);
  g.add(dg);
  // the wheel, wrapped in ribbon
  const R = 0.205,
    wrap = [];
  for (let i = 0; i < 56; i++)
    wrap.push(
      paint(
        at(new T.TorusGeometry(R, 0.0165, 8, 3, (TAU / 56) * 1.06), 0, 0, 0, 0, 0, (i / 56) * TAU),
        ['#c9141b', '#ffc917', '#0b7a43', '#ffc917'][i % 4],
        0.35,
      ),
    );
  const wheel = new T.Group();
  wheel.add(new T.Mesh(join(wrap), solidM));
  wheel.add(
    new T.Mesh(
      join(
        [0, 1, 2].map((i) => {
          const a = -Math.PI / 2 + (i / 3) * TAU;
          return pipe(
            [
              [Math.cos(a) * 0.05, Math.sin(a) * 0.05, -0.03],
              [Math.cos(a) * 0.12, Math.sin(a) * 0.12, -0.02],
              [Math.cos(a) * R, Math.sin(a) * R, 0],
            ],
            0.009,
            8,
            10,
          );
        }),
      ),
      chromeM,
    ),
  );
  const hb = A.board(20, 20, 384, A.RED, 3);
  A.medal(10, 10, 10);
  A.lotus(10, 12.6, 5.4);
  const hub = new T.Mesh(new T.CircleGeometry(0.062, 40), enamel(hb));
  hub.position.z = 0.006;
  wheel.add(hub, new T.Mesh(at(ring(0.064, 0.007, 40, 10), 0, 0, 0), chromeM));
  const wg = new T.Group();
  wg.add(wheel);
  g.add(wg);
  // cloth over the windscreen
  const vb = A.board(240, 18, 2048, A.GRN, 14);
  A.band('mirrors', 0, 0, 240, 9, A.RED, A.YEL, A.TUR);
  at_(vb);
  function at_() {
    A.band('petals', 0, 9, 240, 5, A.NAVY, A.YEL, A.RED);
    A.band('zig', 0, 14, 240, 4, A.MAG, A.YEL, A.W);
  }
  const cloth = new T.Mesh(new T.PlaneGeometry(2.4, 0.18), enamel(vb, { clearcoat: 0.15, bumpScale: 0.6 })),
    fr = tassels(76, (t) => [mix(-1.2, 1.2, t), -0.086, 0.004], 0.3),
    cg = new T.Group();
  cg.add(cloth, fr);
  g.add(cg);
  // nimbu mirchi
  const lm = [
    paint(at(ball(0.024, 14, 10), 0, -0.115, 0, 0, 0, 0, [1, 1.2, 1]), '#ffd91c', 0.32),
    paint(at(can(0.0012, 0.0012, 0.13, 5), 0, -0.05, 0), '#111111', 0.8),
  ];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    lm.push(
      paint(
        pipe(
          [
            [0, 0, 0],
            [Math.cos(a) * 0.012, -0.018, Math.sin(a) * 0.012],
            [Math.cos(a) * 0.02, -0.045, Math.sin(a) * 0.02],
            [Math.cos(a + 0.4) * 0.017, -0.066, Math.sin(a + 0.4) * 0.017],
          ].map((p) => [p[0], p[1] - 0.045 - i * 0.0035, p[2]]),
          (t) => 0.0058 * (1 - t * 0.85),
          7,
          10,
        ),
        i === 5 ? '#d01818' : '#2f8a1c',
        0.28,
      ),
    );
  }
  const luck = new T.Mesh(join(lm), solidM);
  g.add(luck);
  const st = { a: 0, v: 0, tilt: 0 };
  g.traverse((o) => {
    o.receiveShadow = false;
    o.castShadow = false;
  });
  return {
    g,
    st,
    place({ aspect, fov, tall, dashH, hub: hb2, wheelTurn, bounce, t, dt, fast }) {
      const half = Math.tan((fov * Math.PI) / 360),
        z = 0.85,
        H = half * z,
        W = H * aspect;
      dg.position.set(0, -H + H * 2 * dashH + bounce * 0.3, -z);
      dg.scale.set(Math.max(1, W / 0.8), 1, 1);
      {
        const zw = z - 0.1,
          Hw = half * zw;
        wg.position.set(hb2[0] * Hw * aspect, hb2[1] * Hw, -zw);
        wg.rotation.set(-0.3, hb2[0] * 0.25, 0);
        wg.scale.setScalar((hb2[2] * Hw) / R);
      }
      wheel.rotation.z = -wheelTurn;
      const zc = 1.02,
        Hc = half * zc,
        Wc = Hc * aspect;
      cg.position.set(0, Hc + (tall ? 0.012 : 0.04), -zc);
      cg.scale.setScalar(tall ? 0.8 : 1);
      const acc = -wheelTurn * 2.2 + bounce * 14 + Math.sin(t * 2.1) * 0.25;
      st.v += (acc - st.a * 22 - st.v * 1.6) * Math.min(dt, 0.05);
      st.a += st.v * Math.min(dt, 0.05);
      luck.position.set(Wc * (tall ? 0.8 : 0.74), Hc - 0.03, -zc + 0.06);
      luck.rotation.z = clamp(st.a, -0.7, 0.7);
      luck.rotation.x = -fast * 0.12;
      luck.scale.setScalar(tall ? 1.05 : 1.35);
      // two swags of marigolds
      let n = 0;
      const sw = tall ? 2 : 3,
        r = tall ? 0.0105 : 0.0135,
        y0 = Hc - (tall ? 0.03 : 0.012);
      for (let s = 0; s < sw; s++) {
        const m = Math.floor(150 / sw);
        for (let i = 0; i < m; i++) {
          const u = i / (m - 1),
            X = mix(-Wc * 1.04, Wc * 1.04, (s + u) / sw),
            dip = (tall ? 0.05 : 0.06) * 4 * u * (1 - u),
            a = clamp(st.a, -0.6, 0.6) * dip * 1.4 + Math.sin(t * 1.7 + X * 5) * 0.004;
          P.set(X + a, y0 - dip, -zc + 0.03 + Math.sin(i * 2.1) * 0.003);
          Q.setFromEuler(E.set(i * 1.3, i * 2.1, st.a));
          S.setScalar(r * (0.9 + 0.2 * Math.sin(i * 7.7)));
          mari.setMatrixAt(n++, M.compose(P, Q, S));
        }
      }
      mari.count = n;
      mari.instanceMatrix.needsUpdate = true;
    },
  };
}
