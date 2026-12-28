/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The inner pages are the same white page, resting on one length of ply. A few of the crew stand on it: they hold up the word on the blog, read along with a post, and on the 404 page they are still chasing the nought.
import { surface } from './surface.js';
import { whileVisible } from './visible.js';
const cv = document.querySelector('.crew'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  say = cv.dataset.say;
const go = async () => {
  const [
    T,
    { House },
    { Crew },
    { LOOKS },
    { G, crate, beam },
    { piece, join, stock },
    { outline, plate, scaled },
    { box },
    M,
    { clamp, mix },
  ] = await Promise.all(
    [
      './kit/three.min.js',
      './house.js',
      './crew.js',
      './cast.js',
      './parts.js',
      './wood.js',
      './glyph.js',
      './kit/geo.js',
      './moves.js',
      './kit/shape.js',
    ].map((p) => import(p)),
  );
  const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap ?? 1;
  r.toneMapping = 7;
  r.toneMappingExposure = 1.12;
  r.setClearColor(0, 0);
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(16, 1, 1, 200),
    sun = new T.DirectionalLight('#fff1dc', 3.1),
    wood = stock({ key: 'timber' }),
    crew = new Crew(8),
    g = new T.Group();
  s.environment = House.prototype.room.call({ r });
  s.environmentIntensity = 0.75;
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 512);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.02;
  s.add(sun, sun.target, new T.HemisphereLight('#ffffff', '#c9a67a', 1.1), crew.group, g);
  const S = { eye: [0, 1, 14] };
  let W = 0,
    H = 0,
    w = 0,
    t = 1.2,
    x0 = 0,
    mouse = null,
    props = [],
    shelf;
  const mesh = (l, to = g) => {
      const m = new T.Mesh(Array.isArray(l) ? join(l) : l, wood);
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    },
    one = (k, o) =>
      Object.assign(crew.add({ home: g, seed: (crew.hands.length * 0.618 + 0.2) % 1 }), LOOKS[k], o),
    look = () => mouse || S.eye;
  const tile = (ch, i) => {
    const q = new T.Group(),
      o = outline(ch, `700 200px ${getComputedStyle(document.body).fontFamily}`),
      b = o
        .flatMap((z) => z.out)
        .reduce((m, p) => [Math.min(m[0], p[0]), Math.max(m[1], p[0]), Math.max(m[2], p[1])], [9, -9, 0]),
      X = (-(b[0] + b[1]) / 2) * 0.74,
      Y = (-b[2] / 2) * 0.74;
    mesh(
      [
        piece(box(0.86, 0.86, 0.2, 0.09, 3), { k: 'paint', c: i % 2 ? '#fffaf0' : '#ffc53a', rough: 0.35 }),
        ...o.map((z) =>
          piece(
            plate(
              scaled(z.out, 0.74, X, Y),
              z.holes.map((h) => scaled(h, 0.74, X, Y)),
              0.1015,
            ),
            { k: 'paint', c: '#17356b', rough: 0.5 },
          ),
        ),
      ],
      q,
    );
    g.add(q);
    return q;
  };
  const hold = (q, k, x, i) =>
    one(k, {
      x: 0,
      z: -0.1,
      job: (f, t) => {
        f.x = x();
        const d = 0.04 * Math.abs(M.wave(t, 0.23, i * 2));
        M.lift(f, [f.x - 0.2, 1.15 - d, -0.1], [f.x + 0.2, 1.15 - d, -0.1], t, { down: d });
        f.look = M.loop(t + i * 1.7, 8) > 4 ? look() : [f.x + 3 * (i % 2 ? 1 : -1), 1, 2];
        q.position.set(f.x, 1.61 - d, -0.1);
        q.rotation.z = 0.02 * M.wave(t, 0.3, i);
      },
    });

  if (say === 'BLOG')
    [...'BLOG'].forEach((c, i) => hold(tile(c, i), [6, 3, 0, 4][i], () => x0 + i * 1.02, i));
  else if (say) {
    hold(tile('4', 0), 0, () => x0, 0);
    hold(tile('4', 2), 3, () => x0 + 2.1, 1);
    const o = tile('0', 1),
      run = (t) => {
        const q = M.loop(t * 0.1, 2),
          u = q < 1 ? q : 2 - q,
          a = x0 + 3.2,
          b = w / 2 - 0.7;
        return [mix(a, b, u * u * (3 - 2 * u)), q < 1 ? 1 : -1, 6 * u * (1 - u) * 0.1 * (b - a)];
      };
    one(10, {
      z: 0.1,
      job: (f, t) => {
        const [x, d, v] = run(t - 0.55);
        f.x = x - d * 0.5;
        f.yaw = (d * Math.PI) / 2;
        f.walk(f.x, clamp(v * 1.2, 0, 2));
        f.set({ lf: 0.45, lx: 0.12, ly: 0.75, lz: 0.42, rx: -0.12, ry: 0.7, rz: 0.42, open: 0.6, brow: 0.8 });
        const [X] = run(t);
        o.position.set(X, 0.43, -0.1);
        o.rotation.z = -X / 0.5;
      },
    });
  } else {
    one(1, {
      z: -0.1,
      job: (f, t) => {
        f.x = w / 2 - 1.1;
        f.yaw = -0.35;
        M.sit(f, 0.27, { out: 0.33, feet: 0, lean: 0.05 });
        f.set({
          lx: 0.17,
          ly: 0.5,
          lz: 0.3,
          rx: -0.17,
          ry: 0.5,
          rz: 0.3,
          np: -0.3 + 0.06 * M.wave(t, 0.1),
          ny: 0.12 * M.wave(t, 0.16),
        });
        f.lid = 0.15;
        if (M.loop(t, 9) > 7) f.look = look();
      },
    });
    one(4, {
      z: 0.22,
      job: (f, t) => {
        f.x = w / 2 - 2.5;
        f.y = 0;
        M.sit(f, 0.01, { out: 0.28, feet: -0.16 });
        f.fl[1] = f.fr[1] = -0.2;
        M.swing(f, t, 0.06);
        f.set({ lx: 0.2, ly: 0.2, lz: -0.02, rx: -0.2, ry: 0.2, rz: -0.02, mouth: 0.7 });
        f.look = look();
      },
    });
    const b = one(11, {
      z: -0.25,
      job: (f, t) => {
        f.x = w / 2 - 3.5;
        f.yaw = 0.3;
        M.idle(f, t);
        M.drink(f, t, 9, 5);
        if (M.loop(t, 9) < 4.5) f.look = [w / 2 - 1.1, 0.7, 0];
      },
    });
    props.push(
      [
        mesh(G.paper()),
        () => {
          const f = crew.hands[0];
          props[0][0].position.copy(f.spot(0, 0.53, 0.36, props[0][0].position));
          props[0][0].rotation.set(-0.35, f.yaw, 0);
        },
      ],
      [mesh(G.mug()), () => props[1][0].position.copy(b.R)],
      [mesh(crate(0, 0, 0, 0.4, 0.25, 0.34, 0.2)), () => props[2][0].position.set(w / 2 - 1.1, 0, -0.14)],
    );
  }
  const size = () => {
    W = cv.clientWidth;
    H = cv.clientHeight;
    if (!W || !H) return false;
    const k = H / 2.35;
    w = W / k;
    x0 = -w / 2 + (document.querySelector('h1').getBoundingClientRect().left + 4) / k + 0.43;
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    r.setSize(W, H, false);
    cam.aspect = W / H;
    const D = H / k / 2 / Math.tan((8 * Math.PI) / 180),
      y = say ? 1 : 0.8;
    cam.position.set(0, y + D * 0.16, D);
    cam.lookAt(0, y, 0);
    cam.updateProjectionMatrix();
    S.eye = [0, 1.4, D];
    shelf?.removeFromParent();
    shelf = mesh(
      [0, 1, 2, 3].flatMap((i) => {
        const a = -w / 2 - 1 - ((i * 1.7) % 3),
          n = Math.ceil((w + 5) / 5.4);
        return Array.from({ length: n }, (_, j) =>
          beam(
            [a + j * 5.4, -0.05, 0.24 - i * 0.345],
            [a + j * 5.4 + 5.385, -0.05, 0.24 - i * 0.345],
            0.335,
            0.1,
            { over: [0, 1, 0], c: ['#f3dcb8', '#ead0a8', '#f7e4c4', '#e4c79d'][(i * 3 + j) % 4] },
          ),
        );
      }),
    );
    sun.position.set(w * 0.3 + 3, 7, 9);
    sun.target.position.set(0, 0.5, 0);
    Object.assign(sun.shadow.camera, {
      left: -w / 2 - 2,
      right: w / 2 + 2,
      top: 4,
      bottom: -2,
      near: 1,
      far: 40,
    });
    sun.shadow.camera.updateProjectionMatrix();
    return true;
  };
  const step = (dt) => {
      t += dt;
      for (const f of crew.hands) f.tick(dt, t, S);
    },
    draw = (dt) => {
      step(dt);
      s.updateMatrixWorld(true);
      crew.draw();
      for (const p of props) p[1]();
      r.render(s, cam);
    };
  let last = 0;
  const ready = () => {
    if (size()) {
      for (let i = 0; i < 20; i++) step(0.05);
      draw(0.01);
      cv.classList.add('up');
    }
  };
  ready();
  addEventListener(
    'click',
    (e) => {
      if (e.target.closest?.('a, button') || calm) return;
      const b = cv.getBoundingClientRect(),
        k = b.height / 2.35 || 1;
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return;
      mouse = [(e.clientX - b.left - b.width / 2) / k, 1 - (e.clientY - b.top - b.height / 2) / k, 5];
    },
    { passive: true },
  );
  addEventListener('resize', () => {
    if (cv.clientWidth !== W || cv.clientHeight !== H) {
      if (size()) draw(calm ? 0 : 0.02);
    }
  });
  if (!calm)
    whileVisible(
      (now) => {
        if (now - last < 30) return;
        const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
        last = now;
        if (W) draw(dt);
      },
      {
        target: cv,
        resume(time) {
          last = time;
        },
      },
    );
};
if (
  await surface(cv, {
    alpha: true,
    depth: true,
    antialias: true,
    powerPreference: 'low-power',
    colour: false,
  })
) {
  go().catch((e) => console.info('The crew have the day off.', e));
}
