// What lies along the line, and what happens when somebody touches it.
import {
  V,
  paint,
  at,
  join,
  painted,
  mesh,
  Many,
  marigold,
  petal,
  bowl,
  heap,
  plate,
  plateStuff,
  leaf,
  leafStuff,
  ball,
  pipe,
  rng,
  TAU,
  T,
} from './things.js';
import { MARK } from './kit/studio.js';

export default function yard(w) {
  const {
      K,
      $,
      $$,
      on,
      scene,
      F,
      flour,
      air,
      time,
      view,
      figure,
      radial,
      across,
      lamp,
      solids,
      shake,
      stencil,
      letters,
      line1,
      dots,
      raw,
      Line,
      pinch,
      POWDER,
      mix,
      clamp,
      ease,
    } = w,
    WHITE = raw(POWDER.white),
    pick = (a, r = Math.random) => a[Math.floor(r() * a.length)],
    part = (id) => w.plan.parts.find((p) => p.id === id);
  const petals = new Many(paint(petal(), '#ff8a00', 0.6), painted({ side: T.DoubleSide, vary: 0.3 }), 1500),
    heads = new Many(marigold(4), painted({ side: T.DoubleSide, vary: 0.18 }), 260),
    bowls = new Many(bowl(), painted({ side: T.DoubleSide }), 10),
    heaps = new Many(paint(heap(), '#ffffff', 0.95), painted({}), 10, { colours: true }),
    glow = { value: 0.3 },
    plates = new Many(plate(), plateStuff(glow), 4);
  paint(plates.mesh.geometry, '#d9a441', 0.3, 1);
  let leafMesh = null;
  const drops = new Many(paint(ball(1, 14, 10), '#0b1a0a', 0.02), painted({}), 70),
    all = [petals, heads, bowls, heaps, plates, drops];
  for (const m of all) scene.add(m.mesh);
  let R = rng(11);
  const flower = (x, z, r = 0.026) => {
      heads.put(x, r * 0.12, z, (R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3, r);
      solids.push([x, r * 0.3, z, r * 0.7]);
    },
    strew = (x, z, n, d, e = d * 0.8) => {
      for (let i = 0; i < n; i++) {
        const a = R() * TAU,
          k = Math.sqrt(-2 * Math.log(R() + 1e-5)),
          px = x + Math.cos(a) * k * d,
          pz = z + Math.sin(a) * k * e,
          t = [(R() - 0.5) * 0.5, R() * TAU, (R() - 0.5) * 0.5, 0.013 + R() * 0.007];
        petals.put(px, 0.0015, pz, ...t);
      }
    };
  // a garland lying on the floor
  const garland = (pts, r = 0.02, gap = 1.35) => {
    const c = new T.CatmullRomCurve3(pts.map((p) => V(p[0], 0, p[1]))),
      n = Math.round(c.getLength() / (r * gap));
    for (let i = 0; i <= n; i++) {
      const p = c.getPointAt(i / n);
      flower(p.x + (R() - 0.5) * r * 0.5, p.z + (R() - 0.5) * r * 0.5, r * (0.88 + R() * 0.24));
      solids.pop();
    }
  };

  /* the name */
  const PALETTES = [
      ['yellow', 'orange', 'red', 'pink', 'violet'],
      ['blue', 'violet', 'pink', 'orange', 'yellow'],
      ['green', 'yellow', 'orange', 'red'],
      ['pink', 'red', 'orange', 'yellow', 'green'],
      ['violet', 'blue', 'green', 'yellow'],
    ],
    today = () => PALETTES[(w.mornings - 1) % PALETTES.length],
    painter = (f) => (x, r, path) => {
      x.fillStyle = f(x, r);
      x.fill(path, 'evenodd');
    };
  function hero(p) {
    const small = w.small(),
      U = w.U,
      n = part('name'),
      xs = n.D.map((d) => d[0]),
      zs = n.D.map((d) => d[1]),
      e = {
        x1: Math.min(...xs) - U * 0.6,
        x2: Math.max(...xs) + U * 0.6,
        z1: Math.min(...zs) - U * 0.6,
        z2: Math.max(...zs) + U * 0.6,
      },
      half = p.w / 2,
      foot = p.h / 2;
    n.fill = painter(across(...today()));
    w.stand.visible = true;
    if (!small) {
      const lx = e.x1 + U * 2,
        rx = e.x2 - U * 2.7,
        y = e.z2 - U * 2;
      w.stand.position.set(rx, 0, y + U * 0.1);
      w.stand.scale.setScalar(0.36);
      lamp(rx, y + U * 0.1, { kind: 'brass', r: 0.36, at: 0.1 });
      lamp(lx, y - U * 0.4, { turn: 0.5, r: 0.052, at: 0.5 });
      lamp(lx + U * 1.9, y + U * 1.3, { turn: 1.2, r: 0.046, at: 1.1 });
      lamp(lx - U * 1.3, y + U * 1.6, { turn: -0.4, r: 0.046, at: 1.7 });
      flower(lx + U * 0.5, y + U * 1.35, 0.034);
      flower(lx - U * 0.25, y + U * 1.95, 0.027);
      flower(rx - U * 2.3, y + U * 0.3, 0.032);
      flower(rx - U * 1.7, y + U * 1, 0.026);
      strew(lx + 0.02, y + 0.08, 46, 0.1);
      strew(rx - 0.06, y + 0.02, 34, 0.09);
      const f = foot - U * 1.1;
      lamp(-half + U * 1.5, f, { turn: 0.2, r: 0.044, lit: 0 });
      lamp(-half + U * 3.4, f + U * 0.1, { turn: -0.3, r: 0.044, lit: 0 });
      lamp(half - U * 3.4, f + U * 0.1, { turn: 0.4, r: 0.044, lit: 0 });
      lamp(half - U * 1.5, f, { turn: -0.2, r: 0.044, lit: 0 });
    } else {
      const q = p.box('.say'),
        top = q.z + q.h / 2,
        room = Math.max(0.3, foot - top),
        y = top + room * 0.6,
        k = Math.min(0.34, room * 0.62);
      w.stand.position.set(half - k * 0.5, 0, y);
      w.stand.scale.setScalar(k);
      lamp(half - k * 0.5, y, { kind: 'brass', r: k, at: 0.1, power: 0.8 });
      lamp(half - 0.055, e.z1 + U * 2.6, { turn: -0.5, r: 0.034, at: 0.8, power: 0.7 });
      lamp(-half + 0.055, e.z1 + U * 9.4, { turn: 0.5, r: 0.034, at: 1.4, power: 0.7 });
      lamp(-half + 0.1, y - 0.055, { turn: 0.8, r: 0.046, at: 2 });
      lamp(-half + 0.235, y + 0.02, { turn: -0.2, r: 0.04, at: 2.6, power: 0.8 });
      lamp(-half + 0.1, y + 0.085, { turn: 0.3, r: 0.036, lit: 0 });
      if (room > 0.42) lamp(-half + 0.3, y + 0.12, { turn: -0.4, r: 0.034, lit: 0 });
      flower(-half + 0.165, y + 0.035, 0.028);
      flower(-half + 0.175, y - 0.015, 0.022);
      flower(-half + 0.045, y + 0.025, 0.021);
      flower(half - k * 0.96, y + 0.07, 0.024);
      strew(-half + 0.16, y + 0.02, 44, 0.07, 0.05);
      strew(half - k * 0.8, y + 0.06, 26, 0.07, 0.05);
    }
  }

  /* draw one yourself */
  const field = (w.field = { g: null, ways: 8, powder: null, now: new Map() });
  let marker;
  const toXY = (i) => [field.x + field.g.dots[i][0] * field.u, field.z - field.g.dots[i][1] * field.u],
    say = (t) => {
      const c = $('[data-count]');
      if (c.textContent !== t) c.textContent = t;
    };
  function count() {
    const f = K.follow(field.g),
      n = field.g.dots.length - f.lone.length,
      l = f.loops.length;
    say(
      !n
        ? 'Nothing drawn yet.'
        : l === 1
          ? `One line, going round ${n} dots.`
          : `${l} lines, going round ${n} dots.`,
    );
  }
  const pieceLine = (pts) => {
    const q = [];
    for (let i = 0; i < pts.length; i += 2)
      q.push(field.x + pts[i] * field.u, field.z - pts[i + 1] * field.u);
    return new Line(q, { closed: false, w: field.u * 0.15, seed: pts[0] * 7 + pts[1] });
  };
  function change() {
    const p = field.p,
      next = K.pieces(field.g),
      touched = new Set();
    for (const [k, pts] of field.now)
      if (!next.has(k)) {
        p.start(line1(pieceLine(pts), { take: true, time: 0.1 }));
        touched.add(+k.split(':')[0]);
      }
    for (const [k, pts] of next)
      if (!field.now.has(k)) {
        const l = pieceLine(pts),
          v = +k.split(':')[0];
        touched.add(v);
        p.start(line1(l, { wait: 0.1, time: 0.16 + l.len * 1.6 }));
      }
    if (touched.size) p.start(dots([...touched].map(toXY), field.u * 0.1, { wait: 0.1, time: 0.05 }));
    field.now = next;
    count();
  }
  function bond(a, b, take) {
    const g = field.g,
      O = K.orbit(g, a, b, field.ways);
    let did = false;
    if (take) {
      for (const [p, q] of O) {
        const i = g.has(p, q);
        if (i >= 0) {
          g.bonds.splice(i, 1);
          did = true;
        }
      }
    } else {
      if (
        O.some(
          ([p, q], i) =>
            g.crosses(p, q) ||
            O.some(
              ([s, t], j) =>
                j > i &&
                Math.abs(g.dots[p][0] + g.dots[q][0] - g.dots[s][0] - g.dots[t][0]) +
                  Math.abs(g.dots[p][1] + g.dots[q][1] - g.dots[s][1] - g.dots[t][1]) <
                  0.1,
            ),
        )
      )
        return false;
      for (const [p, q] of O)
        if (g.has(p, q) < 0) {
          g.bonds.push([p, q, 0]);
          did = true;
        }
    }
    if (did) change();
    return true;
  }
  const nearest = (x, z, max = 0.62) => {
    const g = field.g,
      i = g.at(Math.round((x - field.x) / field.u), Math.round(-(z - field.zz) / field.u));
    if (i < 0) return -1;
    const d = g.dots[i];
    return Math.hypot((x - field.x) / field.u - d[0], -(z - field.zz) / field.u - d[1]) < max ? i : -1;
  };
  Object.assign(field, {
    near: (x, z) =>
      field.p?.seen && Math.abs(x - field.x) < field.half && Math.abs(z - field.zz) < field.half,
    begin(x, z) {
      field.cur = nearest(x, z, 1);
      field.back = -1;
      if (field.auto) {
        field.auto = false;
        wash();
      }
    },
    go(x, z) {
      const i = nearest(x, z, 0.46);
      if (i < 0) return;
      if (field.cur < 0) {
        field.cur = i;
        return;
      }
      step(i);
    },
    end() {
      field.cur = -1;
    },
  });
  function step(i) {
    const g = field.g;
    let guard = 0;
    while (i !== field.cur && guard++ < 12) {
      const a = g.dots[field.cur],
        b = g.dots[i],
        dx = Math.sign(b[0] - a[0]),
        dy = Math.sign(b[1] - a[1]),
        n = g.at(a[0] + dx, a[1] + dy);
      if (n < 0) {
        field.cur = i;
        return;
      }
      if (n === field.back && g.has(field.cur, n) >= 0) {
        bond(field.cur, n, true);
        field.back = -1;
      } else {
        bond(field.cur, n, false);
        field.back = field.cur;
      }
      field.cur = n;
      w.sound?.pour(field.u * 3);
    }
  }
  function wash(quick) {
    const p = field.p;
    field.g.bonds.length = 0;
    field.now = new Map();
    p.jobs = p.jobs.filter((j) => j.keep);
    /* only as far as its own outline: the line goes on close by */ for (
      let i = 0, n = 44, d = (field.half * 2.04) / n;
      i < n;
      i++
    ) {
      const z = -field.half * 1.02 + i * d,
        h = Math.min(
          field.half * 1.02,
          (field.n - 1 - field.cut + 0.72) * field.u - Math.min(Math.abs(z), Math.abs(z + d)),
        );
      flour.wipe(field.x - h, field.z + z, field.x + h, field.z + z + d);
    }
    p.start(
      dots(
        field.g.dots.map((d, i) => toXY(i)),
        field.u * 0.11,
        { time: quick ? 0.01 : 0.5 },
      ),
    );
    if (!quick) splash(field.x, field.zz, field.half * 0.8);
    count();
  }
  function mine(seed, slow = 3.2) {
    wash(true);
    const g = field.g;
    g.bonds.push(
      ...K.pattern(field.n, seed, {
        ways: 4,
        cut: field.cut,
        loose: [0.02, 0.1, 0.2, 0.05][seed % 4],
        tries: 12,
      }).bonds,
    );
    K.single(g);
    field.now = K.pieces(g);
    const r = rng(seed),
      c = pick(
        [
          ['yellow', 'orange', 'red'],
          ['sky', 'blue', 'violet'],
          ['yellow', 'green', 'blue'],
          ['pink', 'violet', 'blue'],
          ['orange', 'pink', 'violet'],
        ],
        r,
      );
    figure(field.p, g, field.x, field.z, field.u, {
      fill: radial(...c),
      time: slow,
      w: 0.15,
      seed,
      spots: false,
    });
    count();
  }
  // colour a closed shape: find it by letting colour run out from the finger until it meets a line
  function tint(x, z) {
    const N = 420,
      s = N / field.half / 2,
      c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000';
    g.fillRect(0, 0, N, N);
    g.strokeStyle = '#fff';
    g.lineWidth = field.u * 0.15 * s;
    g.lineCap = 'round';
    for (const pts of field.now.values()) {
      g.beginPath();
      for (let i = 0; i < pts.length; i += 2)
        g[i ? 'lineTo' : 'moveTo'](N / 2 + pts[i] * field.u * s, N / 2 - pts[i + 1] * field.u * s);
      g.stroke();
    }
    const wall = g.getImageData(0, 0, N, N).data,
      hit = new Uint8Array(N * N),
      out = g.createImageData(N, N);
    let any = false;
    const px = (x - field.x) * s,
      py = (z - field.zz) * s;
    for (const [a, b, d, e] of K.turns(field.ways)) {
      const sx = Math.round(N / 2 + a * px + b * py),
        sy = Math.round(N / 2 + d * px + e * py),
        st = [sy * N + sx],
        got = [];
      if (sx < 0 || sy < 0 || sx >= N || sy >= N || hit[st[0]] || wall[st[0] * 4] > 90) continue;
      let open = false;
      hit[st[0]] = 1;
      while (st.length) {
        const i = st.pop(),
          X = i % N,
          Y = (i / N) | 0;
        got.push(i);
        if (!X || !Y || X === N - 1 || Y === N - 1) {
          open = true;
          continue;
        }
        for (const j of [i - 1, i + 1, i - N, i + N])
          if (!hit[j] && wall[j * 4] < 90) {
            hit[j] = 1;
            st.push(j);
          }
      }
      if (open) continue;
      any = true;
      for (const i of got) {
        out.data[i * 4] = 1;
        out.data[i * 4 + 3] = 255;
      }
    }
    if (!any) return false;
    g.putImageData(out, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = POWDER[field.powder];
    g.fillRect(0, 0, N, N);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.NoColorSpace;
    t.premultiplyAlpha = true;
    t.generateMipmaps = false;
    t.minFilter = T.LinearFilter;
    field.p.start(
      shake(
        { tex: t, x: field.x, z: field.z, w: field.half * 2, h: field.half * 2 },
        { time: 0.8, seed: Math.random() * 90 },
      ),
    );
    w.sound?.pour(0.3);
    return true;
  }
  w.taps.push((x, z) => {
    if (!field.near(x, z)) return false;
    if (field.powder && tint(x, z)) return true;
    const p = field.p;
    flour.to();
    pinch(flour, x, z, 0.011, raw(POWDER[field.powder || 'white']), 110);
    flour.send();
    w.sound?.pour(0.02);
    return true;
  });
  function drawing(p) {
    const q = part('draw'),
      small = w.small(),
      U = w.U;
    field.p = p;
    field.n = w.plan.M;
    field.cut = small ? 2 : 3;
    field.x = p.x;
    field.z = field.zz = p.y + w.plan.o.drawn.z * U;
    field.u = U;
    field.half = (field.n / 2) * U;
    field.g = q.g;
    field.now = K.pieces(q.g);
    field.cur = -1;
    field.auto = true;
    count();
    letters(p, $('h2', p.el));
    $$('.bowls button', p.el).forEach((e, i) => {
      const b = p.box(e),
        r = Math.min(small ? 0.034 : 0.044, b.h * 0.45),
        x = small ? b.x : b.x - b.w / 2 + r * 1.15,
        z = small ? b.z - b.h / 2 + r * 1.3 : b.z;
      bowls.put(x, 0, z, 0, 0, 0, r);
      const k = heaps.put(x, 0, z, 0, i * 2, 0, r);
      heaps.tint(k, new T.Color(POWDER[e.dataset.powder]));
      solids.push([x, r * 0.35, z, r * 0.95]);
    });
    const s = field.half;
    if (!small) {
      lamp(p.x - s * 0.92, p.y - s * 0.9, { turn: 0.7, r: 0.046 });
      lamp(p.x + s * 0.8, p.y - s * 0.98, { turn: -0.9, r: 0.044 });
      lamp(p.x - s * 0.95, p.y + s * 0.88, { turn: 2.3, r: 0.046 });
      strew(p.x - s * 0.92, p.y - s * 0.8, 14, 0.05);
    } else if (w.plan.o.drawn.free < 1.4) {
      const x = p.w / 2 - U * 0.75;
      lamp(p.x - x, field.z + s * 0.86, { turn: 0.8, r: 0.03 });
      lamp(p.x + x, field.z + s * 0.86, { turn: -0.8, r: 0.03 });
    } else {
      const z = p.y + Math.min(p.h / 2 - U * 1.05, (w.plan.o.drawn.bowls.z + 2.5) * U);
      lamp(p.x - s * 0.62, z, { turn: 0.6, r: 0.032 });
      lamp(p.x + s * 0.38, z + U * 0.15, { turn: -0.4, r: 0.032 });
      flower(p.x - s * 0.3, z + U * 0.1, 0.018);
      strew(p.x - s * 0.2, z, 14, 0.035, 0.02);
    }
  }
  function splash(x, z, r) {
    const t = time.value;
    for (let i = 0; i < 260; i++) {
      const a = Math.random() * TAU,
        q = Math.sqrt(Math.random()) * r,
        v = 0.25 + Math.random() * 0.6;
      air.add(
        t,
        0.5,
        x + Math.cos(a) * q,
        0.01,
        z + Math.sin(a) * q,
        Math.cos(a) * v * 0.5,
        0.6 + Math.random() * 0.8,
        Math.sin(a) * v * 0.5,
        0.55,
        0.65,
        0.75,
      );
    }
    w.sound?.splash();
  }

  /* the day job, inside a glass for looking closely: the ring and the handle are only a different colour of the same pattern */
  function work(p) {
    letters(p, $('h2', p.el));
    const U = w.U,
      X = w.plan.X * U,
      Z = w.plan.Z * U;
    if (!w.small()) {
      lamp(p.x - X - 0.015, p.y - Z * 0.62, { turn: 0.9, r: 0.046 });
      lamp(p.x + X + 0.01, p.y - Z * 0.8, { turn: -0.8, r: 0.046 });
      lamp(p.x + X * 0.98, p.y + Z * 0.86, { turn: -2.4, r: 0.046 });
      lamp(p.x - X * 0.98, p.y + Z * 0.98, { turn: 2.4, r: 0.044 });
    } else {
      lamp(p.x - X * 0.8, p.y - Z * 1.07, { turn: 0.6, r: 0.032, power: 0.8 });
      lamp(p.x + X * 0.8, p.y + Z * 1.07, { turn: 2.6, r: 0.032, power: 0.8 });
    }
  }
  const glass = (x, r, path) => {
    const U = w.U,
      small = w.small(),
      a = w.plan.o.work.rx - 0.1,
      b = w.plan.o.work.rz - 0.1,
      g = x.createRadialGradient(r.x, r.z, 3 * U, r.x, r.z, r.w * 0.55);
    ['#1746d6', '#3a2fd6', '#7a2bd0'].forEach((c, i) => g.addColorStop(i / 2, c));
    x.fillStyle = g;
    x.fill(path, 'evenodd');
    const paintIn = (c, area) => {
      x.save();
      x.clip(area, 'evenodd');
      x.fillStyle = c;
      x.fill(path, 'evenodd');
      x.restore();
    };
    const h = new Path2D(),
      an = small ? 1.12 : 0.56,
      dx = Math.cos(an),
      dz = Math.sin(an),
      l0 = 4.6 * U,
      l1 = 12 * U,
      t = 0.98 * U;
    h.moveTo(r.x + dx * l0 - dz * t, r.z + dz * l0 + dx * t);
    h.lineTo(r.x + dx * l1 - dz * t, r.z + dz * l1 + dx * t);
    h.lineTo(r.x + dx * l1 + dz * t, r.z + dz * l1 - dx * t);
    h.lineTo(r.x + dx * l0 + dz * t, r.z + dz * l0 - dx * t);
    h.closePath();
    paintIn(POWDER.red, h);
    const o = new Path2D();
    o.ellipse(r.x, r.z, (a + 1.55) * U, (b + 1.55) * U, 0, 0, TAU);
    const G = x.createLinearGradient(r.x1, r.z1, r.x2, r.z2);
    G.addColorStop(0.2, POWDER.yellow);
    G.addColorStop(0.8, POWDER.orange);
    paintIn(G, o);
  };

  /* talks, on three plates */
  function talks(p) {
    const small = w.small(),
      U = w.U,
      X = w.plan.X * U,
      Z = w.plan.Z * U;
    $$('.plate', p.el).forEach((e, i) => {
      const b = p.box(e),
        r = (b.w / 2) * 0.97;
      plates.put(b.x, 0, b.z, 0, i * 2.1, 0, r);
      solids.push([b.x, -r * 0.72, b.z, r * 1.12]);
    });
    if (!small) {
      for (const [x, z, t] of [
        [-1, -0.92, 0.7],
        [1, -0.92, -0.7],
        ...(w.plan.o.flat
          ? []
          : [
              [-0.34, -0.93, 0.4],
              [0.34, -0.93, -0.4],
            ]),
      ])
        lamp(p.x + X * x, p.y + Z * z, { turn: t, r: 0.044 });
    } else
      for (const s of [-1, 1])
        lamp(p.x + X * 0.84 * s, p.y - Z * 1.04, { turn: -0.6 * s, r: 0.032, power: 0.8 });
  }
  // the ones without words: garlands, lamps, somebody's flowers
  function corner(p, s) {
    const small = w.small(),
      U = w.U,
      m = (w.plan.M / 2) * U,
      side = p.w / 2 - U * 0.9;
    if (small) {
      for (const s of [-1, 1]) {
        lamp(p.x - m * 0.6, p.y + s * (m + 0.1), { turn: s > 0 ? 2.6 : 0.5, r: 0.034, power: 0.8 });
        lamp(p.x + m * 0.6, p.y + s * (m + 0.1), { turn: s > 0 ? -2.6 : -0.5, r: 0.034, power: 0.8 });
        garland(
          [
            [p.x - m, p.y + s * (m + 0.2)],
            [p.x, p.y + s * (m + 0.235)],
            [p.x + m, p.y + s * (m + 0.2)],
          ],
          0.016,
        );
      }
      return;
    }
    for (const k of [-1, 1]) {
      garland(
        [
          [p.x + k * side, p.y - m * 0.72],
          [p.x + k * (m + U * 1.5), p.y - m * 0.25],
          [p.x + k * (m + U * 1.5), p.y + m * 0.25],
          [p.x + k * side, p.y + m * 0.72],
        ],
        0.021,
      );
      lamp(p.x + k * (side - U * 0.1), p.y, { turn: -k * 1.2, r: 0.05 });
      strew(p.x + k * (m + U * 2.2), p.y, 26, 0.05, 0.16);
      lamp(p.x + k * m * 0.93, p.y - m * 0.9, { turn: -k * 0.7, r: 0.044 });
    }
  }

  /* the studio: its bomb in flour, orange powder and bare black stone, and the letters of its next game, with a cat waiting for them.
     The fuse sets off the bomb, and what the bomb does to the letters is the strange consequence: the word comes down longer than it went up, and the cat gets supper */
  const boom = { on: false, gone: false, s: 0, t: 0 };
  let bangButton;
  const ICE = ['sky', '#5aa4ff', 'blue'],
    FURS = [
      ['#ff9a1a', '#ff7a00', '#e8540a'],
      ['#8fd2ff', '#2f7df0', '#4a2fd0'],
      ['#ffd23a', '#58b53a', '#0f8a6a'],
      ['#ff8fc4', '#f0187a', '#8a1fc0'],
      ['#fff3da', '#c9a06a', '#6a4424'],
    ];
  const roundBox = (x, cx, cz, r, k = 0.24) => {
    x.beginPath();
    x.roundRect(cx - r, cz - r, r * 2, r * 2, r * 2 * k);
    x.fill();
  };
  function tile(p, el, i, wait) {
    const b = p.box(el),
      r = b.w * 0.5,
      ch = el.textContent,
      gold = i === 1 || i === 4;
    p.start(
      shake(
        stencil(
          { x: b.x, z: b.z, w: r * 2.3, h: r * 2.3 },
          (x) => {
            x.fillStyle = gold ? '#ffbe1a' : '#ffffff';
            roundBox(x, b.x, b.z, r);
            x.fillStyle = '#142a78';
            const cs = getComputedStyle(el);
            x.save();
            x.translate(b.x, b.z);
            x.scale(1 / p.S, 1 / p.S);
            x.font = `800 ${cs.fontSize} ${cs.fontFamily}`;
            x.textAlign = 'center';
            const m = x.measureText(ch);
            x.fillText(ch, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
            x.restore();
          },
          1,
        ),
        { wait, time: 0.6, loose: 0.3, seed: i + 2 },
      ),
    );
  }
  // where the cat of the line sits: its own dots are part of the lattice round it
  const catAt = () => {
    const q = part('studio'),
      c = q.g.cat,
      U = w.U;
    return { x: (q.cx + c.ox) * U, z: (q.cz - c.oy) * U, u: c.k * U };
  };
  const coat = (fur, ice) => (x, r, path) => {
    const c = catAt(),
      u = c.u,
      box = new Path2D(),
      rest = new Path2D();
    box.rect(c.x - 2.3 * u, c.z - 8.1 * u, 7 * u, 8.6 * u);
    rest.addPath(box);
    rest.rect(r.x1, r.z1, r.w, r.h);
    x.save();
    x.clip(rest, 'evenodd');
    const G = x.createLinearGradient(r.x1, r.z1, r.x2, r.z2);
    ice.forEach((k, i) => G.addColorStop(i / (ice.length - 1), POWDER[k] || k));
    x.fillStyle = G;
    x.fill(path, 'evenodd');
    x.restore();
    x.save();
    x.clip(box);
    const g = x.createLinearGradient(0, c.z - 8 * u, 0, c.z);
    FURS[fur].forEach((k, i) => g.addColorStop(i / 2, k));
    x.fillStyle = g;
    x.fill(path, 'evenodd');
    x.restore();
  };
  // everything in this yard. after: the bomb has been
  function studio(p) {
    const small = w.small(),
      after = boom.gone,
      b = p.box('.mark'),
      size = b.w * 0.97,
      k = size / 64,
      c = catAt();
    letters(p, $('h2', p.el), { wait: 0.1 });
    Object.assign(boom, { p, x: b.x, z: b.z, r: size / 2, size });
    const mine = (boom.lamps = []),
      put = (...a) => {
        const l = lamp(...a);
        mine.push(l);
        return l;
      };
    const sx = b.x + (47 - 32) * k,
      sz = b.z + (15.5 - 32) * k,
      U = w.U,
      lr = small ? 0.032 : 0.044,
      f = w.plan.o.fuse,
      tx = small ? p.x + f.x * U - 0.008 : c.x + 6.6 * c.u,
      tz = small ? p.y + (f.z - 0.3) * U : c.z - 5.6 * c.u;
    boom.lamp = put(tx + 0.012, tz + lr * 1.15, { turn: -2.9, r: lr });
    put(b.x - size * 0.56, b.z - size * 0.4, { turn: 0.8, r: lr });
    if (!small) {
      put(p.x + w.plan.X * U * 0.99, p.y - w.plan.Z * U * 0.95, { turn: -0.7, r: lr });
      put(p.x + w.plan.X * U * 0.99, p.y + w.plan.Z * U * 0.93, { turn: -2.4, r: lr });
    }
    if (after) scene2(p, 0);
    else {
      const rect = { x: b.x, z: b.z, w: size * 1.04, h: size * 1.04 },
        pic = (keep) =>
          stencil(
            rect,
            (x) => {
              x.translate(b.x - size / 2, b.z - size / 2);
              x.scale(k, k);
              MARK.forEach(([c, d], i) => {
                const q = new Path2D(d),
                  on = keep(c, i);
                if (on && c === '#111215') {
                  /* black powder, and one thin edge of light round the body */ x.fillStyle = '#060507';
                  x.fill(q);
                  if (i === 2) {
                    x.save();
                    x.clip(q);
                    const G = x.createLinearGradient(12, 20, 46, 54);
                    G.addColorStop(0, '#ffe9c4');
                    G.addColorStop(0.5, '#e8c9a0');
                    G.addColorStop(1, '#fff6e6');
                    x.strokeStyle = G;
                    x.lineWidth = 2.1;
                    x.stroke(q);
                    x.restore();
                  }
                } else if (on) {
                  x.fillStyle = c === '#F4F0E6' ? POWDER.white : c === '#FF5A1F' ? '#ff5210' : '#8d8f96';
                  x.fill(q);
                } else {
                  x.globalCompositeOperation = 'destination-out';
                  x.fill(q);
                  x.globalCompositeOperation = 'source-over';
                }
              });
            },
            1,
          );
      p.start(
        shake(
          pic((c, i) => i !== 0 && c === '#FF5A1F'),
          { wait: 0.2, time: 1.6, seed: 3 },
        ),
      );
      p.start(
        shake(
          pic((c) => c !== '#FF5A1F'),
          { wait: 1, time: 1.8, seed: 8, loose: 0.5 },
        ),
      );
      // the fuse: a trail of powder from the bomb's spark to a lamp
      const pts = [
          [sx + 2 * k, sz - 11 * k],
          [sx + 6 * k, sz - 15 * k],
          [sx + 12 * k, sz - 12 * k],
          [sx + 15 * k, sz - 1 * k],
          [mix(sx + 15 * k, tx, 0.5) + 0.006, mix(sz, tz, 0.42)],
          [mix(sx + 15 * k, tx, 0.8) + 0.012, mix(sz, tz, 0.72)],
          [tx, tz],
        ],
        C = new T.CatmullRomCurve3(pts.map((q) => V(q[0], 0, q[1]))),
        q = [];
      for (let i = 0; i <= 160; i++) {
        const v = C.getPointAt(i / 160);
        q.push(v.x, v.z);
      }
      boom.fuse = new Line(q, { closed: false, w: small ? 0.0075 : 0.011, c: raw('#ffb300'), seed: 6 });
      p.start(line1(boom.fuse, { wait: 1.8, time: 1.1 }));
      face(p, 0, false, 1.6, 1.2);
      board(p, false, 0.3);
    }
    if (bangButton) bangButton.textContent = after ? 'Draw it again' : 'Light the fuse';
  }
  // the same lattice poured once more, all at once, in other colours
  function again(p, colour, wait, tm) {
    const q = part('studio'),
      g = q.geo,
      L = q.D,
      U = w.U,
      xs = L.map((d) => d[0]),
      zs = L.map((d) => d[1]),
      x1 = Math.min(...xs) - U * 0.6,
      x2 = Math.max(...xs) + U * 0.6,
      z1 = Math.min(...zs) - U * 0.6,
      z2 = Math.max(...zs) + U * 0.6,
      r = { x: (x1 + x2) / 2, z: (z1 + z2) / 2, w: x2 - x1, h: z2 - z1, x1, x2, z1, z2 };
    p.start(
      shake(
        stencil(
          r,
          (x) => {
            colour(x, r, q.path);
            x.globalCompositeOperation = 'destination-out';
            x.lineWidth = U * 0.1;
            x.stroke(q.path);
          },
          0.7,
        ),
        { wait: wait + tm * 0.15, time: tm * 0.8, seed: 77 },
      ),
    );
    p.start(dots(L, U * 0.1, { wait, time: Math.min(0.5, tm * 0.2), n: 60 }));
    let i0 = 0;
    p.start({
      wait: wait + tm * 0.1,
      time: tm * 0.9,
      go(a, b) {
        const i1 = Math.round(b * (g.n - 1));
        if (i1 > i0) flour.run(g.g, i0, i1, g.box, { w: U * 0.052, seed: 2.7 });
        i0 = i1;
      },
    });
  }
  // what is there afterwards: a pattern nobody asked for, the longer word, a cat of another colour and three fish
  function scene2(p, slow) {
    const r = rng(boom.next * 31 + 7),
      k = pick([5, 6, 7, 8, 9, 10, 12], r),
      g = K.wheel(k, k > 8 ? 4 : 5, boom.next * 5 + 1),
      ext = Math.max(...g.dots.map((d) => Math.hypot(...d))) + 0.6,
      c = catAt();
    figure(p, g, boom.x, boom.z, (boom.r * 1.02) / ext, {
      fill: radial(
        ...pick(
          [
            ['yellow', 'orange', 'red'],
            ['sky', 'blue', 'violet'],
            ['yellow', 'green', 'blue'],
            ['yellow', 'pink', 'violet'],
            ['orange', 'red', 'violet'],
          ],
          r,
        ),
      ),
      time: slow * 3 || 0.1,
      wait: slow * 0.9,
      seed: boom.next,
    });
    again(
      p,
      coat(
        1 + (boom.next % 4),
        pick(
          [
            ['green', 'yellow'],
            ['pink', 'violet'],
            ['violet', 'blue'],
            ['orange', 'pink'],
          ],
          r,
        ),
      ),
      slow * 0.5,
      slow * 3 || 0.1,
    );
    face(p, 1 + (boom.next % 4), true, slow * 2.6, slow || 0.1);
    board(p, true, slow * 0.6);
    if (w.small())
      fish(
        p,
        c.x,
        c.z - c.u * 4.45,
        c.u * 1.25,
        slow * 2.6,
        -1,
      ); /* no room for a pile, so the cat holds the one it caught */
    else
      for (let i = 0; i < 3; i++)
        fish(
          p,
          c.x - c.u * 3.1 + (i % 2) * 0.008,
          c.z - c.u * 1.2 - i * 0.054,
          0.029,
          slow * (2.4 + i * 0.35),
          -1,
        );
  }
  // the row of letters on its icy blue ground, with Fizz at the end of it
  function board(p, longer, wait) {
    const el = $$('.tiles i', p.el);
    if (!el.length) return;
    const show = longer ? el : el.filter((e) => !e.classList.contains('late')),
      t = p.box('.tiles'),
      r = p.box(el[0]).w * 0.5,
      F0 = p.box('.tiles b');
    p.start(
      shake(
        stencil(
          { x: t.x, z: t.z, w: t.w * 1.15 + r * 3, h: r * 3.6 },
          (x) => {
            x.fillStyle = '#8fd2ff';
            x.beginPath();
            const a = p.box(el[0]).x - r * 1.35,
              e = p.box(el.at(-1)).x + r * 1.35;
            x.roundRect(a, t.z - r * 1.35, e - a, r * 2.7, r * 0.7);
            x.fill();
            x.globalCompositeOperation = 'destination-out';
            for (const q of el) roundBox(x, p.box(q).x, t.z, r * 1.04);
          },
          0.8,
        ),
        { wait: wait * 0.3, time: 1, seed: 4 },
      ),
    );
    show.forEach((e, i) => tile(p, e, i, wait + i * (longer ? 2.5 / el.length : 0.35) * (wait ? 1 : 0)));
    fizz(p, F0.x, F0.z - r * 0.1, r * 1.45, wait);
    if (longer && wait) w.sound?.chime(1.2);
  }
  function face(p, fur, wide, wait, time) {
    const { x: cx, z: cz, u } = catAt(),
      at = (x, y) => [cx + x * u, cz - y * u],
      e = u * (wide ? 0.38 : 0.27);
    p.start(
      shake(
        stencil(
          { x: cx, z: cz - 5.3 * u, w: u * 3.6, h: u * 2.4 },
          (x) => {
            for (const s of [-1, 1]) {
              const [a, b] = at(s * 0.72, 5.62);
              x.fillStyle = '#d8f04a';
              x.beginPath();
              x.ellipse(a, b, e, e * (wide ? 1.1 : 0.8), 0, 0, TAU);
              x.fill();
              x.fillStyle = '#0c0b0a';
              x.beginPath();
              x.ellipse(a, b, e * (wide ? 0.55 : 0.24), e * 0.72, 0, 0, TAU);
              x.fill();
            }
            const [a, b] = at(0, 5.02);
            x.fillStyle = '#ff5f9a';
            x.beginPath();
            x.moveTo(a - u * 0.19, b - u * 0.12);
            x.lineTo(a + u * 0.19, b - u * 0.12);
            x.lineTo(a, b + u * 0.13);
            x.fill();
          },
          1,
        ),
        { wait, time, loose: 0.2, seed: 5 },
      ),
    );
    for (const s of [-1, 1])
      for (const [y, d] of [
        [5.12, 0.16],
        [4.98, -0.02],
      ]) {
        const [a, b] = at(s * 0.45, y),
          [c, f] = at(s * 1.35, y + d);
        p.start(
          line1(
            new Line([a, b, (a + c) / 2, (b + f) / 2 - u * 0.03, c, f], {
              closed: false,
              w: Math.max(0.0022, u * 0.07),
            }),
            { wait: wait + time * 0.8, time: 0.3 },
          ),
        );
      }
  }
  function fish(p, x, z, r, wait, d) {
    const q = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU + Math.PI;
      q.push(x + d * r * Math.cos(a), z + Math.sin(a) * r * 0.46);
    }
    const tail = [
      x + d * r * 0.92,
      z,
      x + d * r * 1.5,
      z - r * 0.42,
      x + d * r * 1.34,
      z,
      x + d * r * 1.5,
      z + r * 0.42,
      x + d * r * 0.92,
      z,
    ];
    p.start(
      shake(
        stencil(
          { x, z, w: r * 3.4, h: r * 1.6 },
          (c) => {
            c.fillStyle = '#58b8ff';
            c.beginPath();
            c.ellipse(x, z, r * 0.92, r * 0.42, 0, 0, TAU);
            c.fill();
            c.beginPath();
            c.moveTo(tail[0], tail[1]);
            for (let i = 2; i < tail.length; i += 2) c.lineTo(tail[i], tail[i + 1]);
            c.fill();
            c.fillStyle = '#0c1430';
            c.beginPath();
            c.arc(x - d * r * 0.52, z - r * 0.08, r * 0.1, 0, TAU);
            c.fill();
          },
          1,
        ),
        { wait, time: 0.5, loose: 0.3 },
      ),
    );
    p.start(line1(new Line(q, { w: r * 0.14 }), { wait: wait + 0.1, time: 0.4 }));
    p.start(line1(new Line(tail, { closed: false, w: r * 0.14 }), { wait: wait + 0.4, time: 0.3 }));
  }
  function fizz(p, x, z, r, wait) {
    const E = (c, col, a, b, q, e, t = 0) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x + a * r, z + b * r, q * r, e * r, t, 0, TAU);
      c.fill();
    };
    p.start(
      shake(
        stencil(
          { x, z, w: r * 1.9, h: r * 2.1 },
          (c) => {
            E(c, '#ff9d1c', -0.2, 0.76, 0.2, 0.1);
            E(c, '#ff9d1c', 0.2, 0.76, 0.2, 0.1);
            E(c, '#1d5fd8', -0.56, 0.06, 0.15, 0.4, 0.5 + Math.PI * 0.72);
            E(c, '#1d5fd8', 0.56, 0.16, 0.15, 0.4, -0.5);
            E(c, '#2f86f2', 0, 0.02, 0.56, 0.76);
            E(c, '#ffffff', 0, 0.22, 0.4, 0.5);
            E(c, '#ffffff', -0.19, -0.28, 0.22, 0.25);
            E(c, '#ffffff', 0.19, -0.28, 0.22, 0.25);
            E(c, '#101a3c', -0.15, -0.26, 0.09, 0.12);
            E(c, '#101a3c', 0.15, -0.26, 0.09, 0.12);
            E(c, '#ff9d1c', 0, -0.09, 0.15, 0.09);
          },
          1,
        ),
        { wait, time: 0.9, loose: 0.25, seed: 13 },
      ),
    );
  }
  function light() {
    if (boom.on) return;
    const p = boom.p;
    if (boom.gone || w.still) {
      if (w.still) boom.next = (((boom.next || 0) * 7) % 900) + 3;
      boom.gone = !boom.gone;
      flour.wipe(p.x - p.w / 2, p.y - p.h / 2, p.x + p.w / 2, p.y + p.h / 2);
      p.jobs = [];
      const L = w.lamps.length,
        n = solids.length;
      const keep = boom.lamps;
      if (!boom.gone) again(p, coat(0, ICE), 0, 1.6);
      studio(p);
      w.lamps.length = L;
      solids.length = n;
      boom.lamps = keep;
      w.sound?.splash();
      return;
    }
    boom.on = true;
    boom.t = 0;
    boom.s = boom.fuse.len;
    w.sound?.fuse(1.9);
  }
  w.every.push((dt) => {
    F.uBang.value.w *= Math.exp(-dt * 5.5);
    w.spark = null;
    if (!boom.on) return;
    const p = boom.p,
      t = time.value;
    boom.t += dt;
    if (boom.s > 0) {
      const from = boom.s;
      boom.s = Math.max(0, boom.s - (boom.fuse.len * dt) / 1.9);
      flour.to(true);
      for (let i = 0; i < 260; i++) {
        const q = boom.fuse.at(mix(boom.s, from, Math.random())),
          a = Math.random() * TAU,
          d = Math.random() * 0.011;
        flour.add(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, 6, 0.8, 1, 1, 1);
      }
      flour.send();
      const q = boom.fuse.at(boom.s),
        x = q[0],
        z = q[1];
      w.spark = [x, 0.035, z, 0.16 + 0.1 * Math.random()];
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * TAU,
          v = 0.15 + Math.random() * 0.7;
        air.add(
          t,
          0.12 + Math.random() * 0.3,
          x,
          0.012,
          z,
          Math.cos(a) * v,
          0.3 + Math.random() * 0.9,
          Math.sin(a) * v,
          14,
          6 + Math.random() * 5,
          1.6,
        );
      }
      w.puff.add(t, 1.1, x, 0.02, z, 0, 0.12, -0.02, 0.6, 0.6, 0.62, 0);
      if (boom.s <= 0) blast();
      return;
    }
    // the blast goes out across the whole yard and takes the cat and the letters with it
    const reach = p.w * (w.small() ? 1.9 : 1.05),
      near = (x, z) => Math.abs(x - p.x) < p.w / 2 && Math.abs(z - p.y) < p.h / 2;
    if (boom.wave < 1) {
      const a = boom.wave,
        b = Math.min(1, a + dt / 0.42);
      boom.wave = b;
      const R0 = reach * a,
        R1 = reach * b;
      flour.to(true);
      const n = Math.min(26000, (((R1 * R1 - R0 * R0) / (0.011 * 0.011)) * 4) | 0);
      for (let i = 0; i < n; i++) {
        const q = Math.random() * TAU,
          d = Math.sqrt(mix(R0 * R0, R1 * R1, Math.random())),
          x = boom.x + Math.cos(q) * d,
          z = boom.z + Math.sin(q) * d;
        if (!near(x, z) || (boom.said && z > boom.said.a && z < boom.said.b && x > boom.said.l)) continue;
        flour.add(x, z, 22, 0.92, 1, 1, 1);
      }
      flour.send();
    } else if (!boom.fell) {
      boom.fell = true;
      flour.wipe(
        boom.x - boom.r * 1.2,
        boom.z - boom.r * 1.1,
        boom.x + boom.r * 1.1,
        w.small() ? boom.said.a : p.y + p.h / 2,
      );
      flour.to();
      for (let i = 0; i < 6200; i++) {
        const q = Math.random() * TAU,
          d =
            boom.r *
            (1.05 +
              Math.abs(Math.sqrt(-2 * Math.log(Math.random() + 1e-5)) * Math.cos(6.28 * Math.random())) *
                0.8),
          c = Math.random() < 0.45 ? [1, 0.33, 0.06] : WHITE,
          x = boom.x + Math.cos(q) * d,
          z = boom.z + Math.sin(q) * d;
        if (near(x, z)) flour.add(x, z, 2.4 + Math.random() * 1.4, 0.35, ...c);
      }
      flour.send();
      p.jobs = [];
      scene2(p, 1);
    }
    if (boom.t > 4.4 && !boom.lit) {
      boom.lit = true;
      for (const l of boom.lamps) l.want = 1;
    }
    if (boom.t > 6.4) {
      boom.on = false;
      if (bangButton) bangButton.textContent = 'Draw it again';
    }
  });
  function blast() {
    const t = time.value,
      p = boom.p,
      x = boom.x,
      z = boom.z,
      h = p.box('h2');
    boom.said = { a: h.z - h.h / 2 - 0.01, b: h.z + h.h / 2 + 0.01, l: h.x - h.w / 2 - 0.02 };
    F.uBang.value.set(x, z, 0, 9);
    boom.wave = 0;
    boom.fell = boom.lit = false;
    boom.gone = true;
    boom.next = 1 + Math.floor(Math.random() * 900);
    for (const l of boom.lamps) {
      l.want = 0;
      l.told = 1;
    }
    for (let i = 0; i < 2600; i++) {
      const a = Math.random() * TAU,
        d = Math.sqrt(Math.random()) * boom.r,
        v = 0.4 + Math.random() * 2.6,
        c = Math.random();
      air.add(
        t,
        0.5 + Math.random() * 0.5,
        x + Math.cos(a) * d,
        0.01,
        z + Math.sin(a) * d,
        Math.cos(a) * v,
        0.7 + Math.random() * 2.2,
        Math.sin(a) * v,
        ...(c < 0.16 ? [16, 7, 1.5] : c < 0.55 ? [1, 0.34, 0.05] : [1, 0.97, 0.9]),
      );
    }
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * TAU,
        v = 0.1 + Math.random() * 0.5;
      w.puff.add(
        t + Math.random() * 0.2,
        1.6 + Math.random(),
        x + Math.cos(a) * 0.05,
        0.05,
        z + Math.sin(a) * 0.05,
        Math.cos(a) * v,
        0.2 + Math.random() * 0.4,
        Math.sin(a) * v,
        0.9,
        0.86,
        0.8,
        0,
      );
    }
    w.sound?.bang();
    w.scare?.(x, z, 9);
    w.jolt = w.reduced ? 0 : 1;
  }

  /* writing, on a plantain leaf */
  function writing(p) {
    const small = w.small(),
      b = p.box('.leaf'),
      U = w.U,
      X = w.plan.X * U,
      Z = w.plan.Z * U;
    letters(p, $('h2', p.el));
    if (leafMesh) {
      scene.remove(leafMesh);
      leafMesh.geometry.dispose();
    }
    leafMesh = mesh(
      small ? leaf(b.h, b.w, true) : leaf(b.w, b.h, false),
      small ? (writing.a ||= leafStuff(true)) : (writing.b ||= leafStuff(false)),
    );
    leafMesh.position.set(b.x, 0, b.z);
    if (small) leafMesh.rotation.y = Math.PI / 2;
    else leafMesh.rotation.y = 0.012;
    scene.add(leafMesh);
    for (let i = 0; i < 46; i++) {
      const s = R() < 0.5 ? -1 : 1,
        x = b.x + (R() - 0.5) * b.w * 0.86,
        z = b.z + s * b.h * (small ? 0.5 : 0.33 + R() * 0.12) * (small ? R() : 1),
        r = 0.0022 + R() * R() * 0.005;
      drops.put(x, 0.008 + r * 0.3, z, 0, 0, 0, r, r * 0.62, r);
    }
    if (!small) {
      for (const [x, z, t] of [
        [-1, -0.95, 0.7],
        [1, -0.95, -0.7],
        [-1, 0.95, 2.3],
        [1, 0.95, -2.3],
      ])
        lamp(p.x + X * x, p.y + Z * z, { turn: t, r: 0.044 });
    } else
      for (const s of [-1, 1])
        lamp(p.x + X * 0.84 * s, p.y - Z * 1.04, { turn: -0.6 * s, r: 0.032, power: 0.5 });
  }

  /* bare feet, dusted with flour: whoever drew this went along beside it, and out by the gate */
  function foot(x, z, dir, left, k = 1) {
    const s = w.small() ? 0.62 : 0.92,
      c = Math.cos(dir),
      d = Math.sin(dir),
      m = left ? -1 : 1,
      put = (u, v, ru, rv, n, a) => {
        for (let i = 0; i < n * k; i++) {
          const t = R() * TAU,
            q = Math.sqrt(R()),
            e = (u + Math.cos(t) * q * ru) * s * m,
            f = (v + Math.sin(t) * q * rv) * s;
          if (Math.sin(e * 900 + f * 340) * Math.sin(f * 760 - e * 210) > 0.55) continue;
          flour.add(
            x + c * f - d * e,
            z + d * f + c * e,
            2.2 + R() * 2.2,
            a * (0.75 + 0.9 * R()),
            0.93,
            0.9,
            0.85,
          );
        }
      };
    put(0, -0.088, 0.024, 0.029, 520, 0.3);
    put(0.013, -0.03, 0.013, 0.048, 330, 0.2);
    put(0, 0.046, 0.037, 0.03, 760, 0.32);
    put(-0.028, 0.098, 0.0115, 0.0135, 130, 0.34);
    [
      [-0.008, 0.106, 0.0085],
      [0.009, 0.102, 0.0078],
      [0.024, 0.094, 0.0072],
      [0.037, 0.081, 0.0066],
    ].forEach(([a, b, r]) => put(a, b, r, r * 1.15, 70, 0.32));
  }
  function walk(pts, step = 0.3) {
    const c = new T.CatmullRomCurve3(pts.map((p) => V(p[0], 0, p[1]))),
      L = c.getLength(),
      n = Math.floor(L / step);
    flour.to();
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        p = c.getPointAt(t),
        d = c.getTangentAt(t),
        a = Math.atan2(d.z, d.x),
        s = i % 2 ? 1 : -1;
      foot(p.x - d.z * s * 0.055, p.z + d.x * s * 0.055, a + s * 0.1, s < 0, 0.55 + 0.45 * R());
    }
    flour.send();
  }

  // lamps, flowers and the prints of bare feet all along the way, wherever there is room for them
  function along() {
    const sayAt = on('name').box('.say'),
      U = w.U,
      small = w.small(),
      taken = [];
    for (const p of w.plan.parts)
      for (const d of p.D || p.dots.map((d) => [d[0] * U, d[1] * U])) taken.push(d);
    const free = (x, z, r) =>
      taken.every((d) => Math.hypot(d[0] - x, d[1] - z) > r) &&
      w.lamps.every((l) => Math.hypot(l.x - x, l.z - z) > r * 1.6) &&
      w.places.every(
        (p) =>
          p.id === 'end' ||
          ['name', 'sw', 'nw', 'ne'].includes(p.id) ||
          Math.abs(x - p.x) > p.w * 0.49 ||
          Math.abs(z - p.y) > p.h * 0.49,
      ) &&
      (Math.abs(x) > sayAt.w / 2 + 0.02 || Math.abs(z - sayAt.z) > sayAt.h / 2 + 0.03);
    const bare = (x, z) =>
      taken.every((d) => Math.hypot(d[0] - x, d[1] - z) > U * 0.86) &&
      w.lamps.every((l) => Math.hypot(l.x - x, l.z - z) > l.r * 1.5 + 0.02) &&
      w.places.every(
        (p) =>
          p.id === 'end' ||
          ['name', 'sw', 'nw', 'ne'].includes(p.id) ||
          Math.abs(x - p.x) > p.w * 0.42 ||
          Math.abs(z - p.y) > p.h * 0.42,
      ) &&
      (Math.abs(x) > sayAt.w / 2 + 0.05 || Math.abs(z - sayAt.z) > sayAt.h / 2 + 0.05);
    const set = (x, z, r, k) => {
      if (!free(x, z, U * 1.15)) return false;
      lamp(x, z, { turn: R() * TAU, r });
      if (R() < k) {
        const a = R() * TAU,
          d = r * 2.1,
          fx = x + Math.cos(a) * d,
          fz = z + Math.sin(a) * d;
        if (free(fx, fz, U * 0.8)) flower(fx, fz, r * 0.56);
        strew(x, z, 12, r * 1.5);
      }
      return true;
    };
    for (const p of w.plan.parts)
      if (p.chain) {
        const L = p.len0,
          rim = p.id === 'rim',
          every = rim ? 17 : 7.5,
          n = Math.max(1, Math.round(L / every));
        for (let i = 0; i < n; i++) {
          const q = p.base(((i + 0.5) / n) * L);
          for (const k of rim ? [-2.4] : [2.2, -2.2, 3])
            if (set((q[0] - q[3] * k) * U, (q[1] + q[2] * k) * U, small ? 0.03 : 0.043, 0.7)) break;
        }
        // whoever pours it goes along beside it, on whichever side there is room to put a foot down
        const size = small ? 0.62 : 0.92,
          step = rim ? (small ? 0.22 : 0.31) : small ? 0.16 : 0.24,
          c = small ? 0.032 : 0.05,
          m = Math.max(2, Math.floor((L * U) / step));
        p.steps = [];
        for (const out of rim ? [1.75] : [1.9, -1.9, 2.3, -2.3, 2.8, -2.8, 3.4, -3.4, 4, -4, 4.8, -4.8]) {
          const S = [];
          for (let i = 0; i <= m; i++) {
            const s = (i / m) * L,
              q = p.base(s),
              t = i % 2 ? 1 : -1,
              x = (q[0] + q[3] * out) * U - q[3] * t * c,
              z = (q[1] - q[2] * out) * U + q[2] * t * c;
            if ([-0.075, 0, 0.085].every((v) => bare(x + q[2] * v * size, z + q[3] * v * size)))
              S.push({
                s: (s * U * p.len) / (L * U),
                x,
                z,
                d: Math.atan2(q[3], q[2]) + t * 0.1,
                left: t < 0,
              });
          }
          if (S.length > p.steps.length + (p.steps.length ? 1 : 0)) p.steps = S;
        }
        if (p.steps.length < 2) p.steps = [];
        p.step = 0;
      }
    // and to and fro across the bare stone between the name and what lies round it
    const { NW, NH } = w.plan,
      size = small ? 0.62 : 0.92,
      step = small ? 0.17 : 0.27,
      c = small ? 0.032 : 0.05;
    for (const [id, x0, z0, x1, z1] of [
      ['to s1', NW / 2 + 0.3, -NH * 0.46, NW / 2 + 0.2, NH * 0.5],
      ['to s5', -NW / 2 - 0.3, NH * 0.5, -NW / 2 - 0.2, -NH * 0.46],
      ['to s3', NW * 0.46, NH / 2 + 0.1, -NW * 0.46, NH / 2 - 0.1],
      ['to s7', -NW * 0.46, -NH / 2 - 0.1, NW * 0.46, -NH / 2 + 0.1],
    ]) {
      const p = part(id),
        dx = x1 - x0,
        dz = z1 - z0,
        l = Math.hypot(dx, dz),
        ux = dx / l,
        uz = dz / l,
        n = Math.floor((l * U) / step);
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n,
          t = i % 2 ? 1 : -1,
          x = (x0 + dx * k) * U - uz * t * c,
          z = (z0 + dz * k) * U + ux * t * c;
        if ([-0.075, 0, 0.085].every((v) => bare(x + ux * v * size, z + uz * v * size)))
          p.steps.push({ s: k * p.len, x, z, d: Math.atan2(uz, ux) + t * 0.1, left: t < 0 });
      }
      p.steps.sort((a, b) => a.s - b.s);
    }
  }

  /* morning */
  function end() {
    const f = w.home,
      U = w.U,
      s = (w.supper = { x: f.x, z: f.z, rx: f.w / 2, rz: (f.w * w.H) / w.W / 2, words: f.words });
    // the squirrel's place: by a line, low on the right, in sight
    const S = f.words,
      G = w.small() ? 1.15 : 1.5,
      tx = s.rx * 0.74,
      tz = s.z + s.rz * (w.small() ? 0.66 : 0.62),
      name = part('name').D,
      clear = (x, z) =>
        name.every((d) => Math.hypot(d[0] - x, d[1] - z) > 0.075) &&
        Math.abs(x) < s.rx * 0.96 &&
        Math.abs(z - s.z) < s.rz * 0.95 &&
        !(Math.abs(x) < S.w + 0.04 && z > S.a - 0.06 && z < S.b + 0.04) &&
        w.lamps.every((l) => Math.hypot(l.x - x, l.z - z) > l.r + 0.07),
      shade = (x, z) =>
        [0.1, 0.2, 0.3, 0.4, 0.5].some((t) =>
          name.some((d) => Math.hypot(d[0] - x + 0.71 * t, d[1] - z - 0.7 * t) < 0.09),
        ); /* nor may its long shadow fall on the name */
    let best = 1e9;
    for (const p of w.plan.parts)
      if (p.id !== 'name')
        for (let i = 4; i < p.geo.n - 4; i += 5)
          for (const o of [-1, 1]) {
            const dx = p.m[i * 2 + 2] - p.m[i * 2 - 2],
              dz = p.m[i * 2 + 3] - p.m[i * 2 - 1],
              l = Math.hypot(dx, dz) || 1,
              nx = (dz / l) * o,
              nz = (-dx / l) * o,
              x = p.m[i * 2] + nx * 0.1 * G,
              z = p.m[i * 2 + 1] + nz * 0.1 * G,
              d = Math.hypot(x - tx, z - tz);
            if (
              d < best &&
              [0, 0.09, 0.19].every((v) => clear(x + nx * v * G, z + nz * v * G)) &&
              !shade(x, z)
            ) {
              best = d;
              s.seat = [x, z, Math.atan2(-nx, -nz)];
            }
          }
    s.seat ||= [tx, tz, -2.1];
  }

  /* washing the floor. A broom of coconut sticks and a bucket of water */
  const broom = (() => {
    const r = rng(9),
      P = [];
    for (let i = 0; i < 74; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 0.02,
        f = 3 + r() * 1.4,
        l = 0.4 + r() * 0.1;
      P.push(
        paint(
          pipe(
            [
              V(Math.cos(a) * d * 0.5, 0, 0.12),
              V(Math.cos(a) * d, Math.sin(a) * d, 0),
              V(Math.cos(a) * d * f, Math.sin(a) * d * 1.2, -l * 0.6),
              V(Math.cos(a) * d * f * 1.5 + (r() - 0.5) * 0.02, Math.sin(a) * d - 0.02, -l),
            ],
            (t) => 0.0016 * (1 - t * 0.6),
            4,
            6,
          ),
          r() < 0.3 ? '#a98650' : '#7a5a30',
          0.7,
        ),
      );
    }
    P.push(
      paint(at(new T.CylinderGeometry(0.022, 0.022, 0.05, 18), 0, 0, 0.03, Math.PI / 2), '#9c2430', 0.8),
    );
    const m = mesh(join(P), painted({ side: T.DoubleSide }));
    m.visible = false;
    scene.add(m);
    return m;
  })();
  const water = { on: false };
  let washButton;
  function washFloor() {
    if (water.on) return;
    if (water.clean) {
      water.clean = false;
      F.uSweep.value.w = 0;
      washButton.textContent = 'Wash the floor';
      w.tomorrow();
      return;
    }
    if (w.still) {
      w.tomorrow();
      return;
    }
    water.on = true;
    water.t = 0;
    water.k = Math.max(1, view.h / 1.3);
    water.from = view.z - view.h * 0.5 - 0.1;
    water.to = view.z + view.h * 0.5 + 0.6 * water.k;
    water.z = water.wiped = water.from;
    w.sound?.splash(1);
    w.scare?.(view.x, view.z, 99);
  }
  w.every.push((dt) => {
    const s = F.uSweep.value;
    if (water.clean) {
      s.z += dt;
      s.w = Math.max(0, s.w - dt * 0.4);
    }
    if (!water.on) return;
    water.t += dt;
    s.z += dt;
    const span = water.to - water.from,
      k = clamp(water.t / 3.8),
      z = (water.z = water.from + span * k),
      back = z - 0.3;
    s.set(0, z, s.z, 1);
    {
      const n = 64,
        dx = (view.w * 1.1) / n;
      for (let i = 0; i < n; i++) {
        const x = view.x - view.w * 0.55 + i * dx,
          q = 0.07 * Math.sin(x * 6.1 + 1) + 0.035 * Math.sin(x * 17.3) + 0.012 * Math.sin(x * 61) - 0.02;
        flour.wipe(x, water.wiped - 0.01 + q, x + dx, back + q);
      }
    }
    for (const p of w.places) for (const j of p.jobs) j.over = true;
    water.wiped = back;
    const x = Math.sin(water.t * 5.2) * view.w * 0.36,
      vx = Math.cos(water.t * 5.2);
    broom.visible = z < view.z + view.h * 0.5 + 0.3;
    broom.scale.setScalar(Math.min(2.2, water.k));
    broom.position.set(x, 0.035, z + 0.36 * water.k);
    broom.rotation.set(-0.12, -vx * 0.55, vx * 0.2);
    const t = time.value;
    for (let i = 0; i < 40; i++) {
      const q = view.x + (Math.random() - 0.5) * view.w;
      air.add(
        t,
        0.3 + Math.random() * 0.2,
        q,
        0.006,
        z - Math.random() * 0.04,
        (Math.random() - 0.5) * 0.4,
        0.3 + Math.random() * 0.7,
        0.3 + Math.random() * 0.5,
        0.7,
        0.78,
        0.85,
      );
    }
    for (let i = 0; i < 18; i++)
      air.add(
        t,
        0.35,
        x + (Math.random() - 0.5) * 0.12,
        0.01,
        z - 0.03,
        vx * (0.6 + Math.random()),
        0.3 + Math.random() * 0.8,
        0.2 + Math.random() * 0.4,
        0.7,
        0.78,
        0.85,
      );
    if (k >= 1) {
      water.on = false;
      water.clean = true;
      broom.visible = false;
      washButton.textContent = 'See tomorrow’s floor';
    }
  });

  /* the buttons */
  const press = (s, f) => {
    const b = $(s);
    b?.addEventListener('click', () => {
      f(b);
      w.poke();
    });
    return b;
  };
  for (const b of $$('[data-ways]'))
    b.addEventListener('click', () => {
      field.ways = +b.dataset.ways;
      for (const o of $$('[data-ways]')) o.setAttribute('aria-pressed', o === b);
    });
  for (const b of $$('[data-powder]'))
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      field.powder = on ? b.dataset.powder : null;
      for (const o of $$('[data-powder]')) o.setAttribute('aria-pressed', on && o === b);
    });
  press('[data-do=mine]', () => {
    field.auto = true;
    mine(Math.floor(Math.random() * 9999));
  });
  press('[data-do=clear]', () => {
    field.auto = false;
    wash();
  });
  bangButton = press('[data-do=bang]', light);
  washButton = press('[data-do=wash]', washFloor);
  press('[data-lamp]', () => {
    const seen = w.lamps.filter(
        (l) => Math.abs(l.z - view.z) < view.h / 2 && Math.abs(l.x - view.x) < view.w / 2,
      ),
      l = seen.find((l) => l.want < 0.5);
    if (l) {
      l.want = 1;
      l.told = 2;
      w.sound?.light();
    } else
      for (const l of seen) {
        l.want = 0;
        l.told = 2;
        w.smoke(l);
      }
    const left = seen.some((l) => l.want < 0.5);
    $('[data-lamp]').textContent = left
      ? seen.some((l) => l.want > 0.5)
        ? 'Light another lamp'
        : 'Light a lamp'
      : 'Blow them all out';
  });
  $('.field')?.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const g = field.g;
    if (!(field.cur >= 0)) field.cur = g.at(0, 0);
    else {
      const a = g.dots[field.cur],
        n = g.at(a[0] + d[0], a[1] + d[1]);
      if (n >= 0) {
        field.auto = false;
        if (g.has(field.cur, n) >= 0 && n === field.back) {
          bond(field.cur, n, true);
          field.back = -1;
        } else {
          bond(field.cur, n, false);
          field.back = field.cur;
        }
        field.cur = n;
      }
    }
    if (!marker) {
      marker = document.createElement('span');
      marker.className = 'at';
      $('.field').append(marker);
    }
    const q = g.dots[field.cur];
    marker.style.left = 50 + ((q[0] * field.u) / field.half) * 50 + '%';
    marker.style.top = 50 - ((q[1] * field.u) / field.half) * 50 + '%';
    w.poke();
  });
  $('.field')?.addEventListener('blur', () => {
    marker?.remove();
    marker = null;
    field.cur = -1;
  });
  w.every.push(() => {
    glow.value = mix(w.small() ? 0.56 : 0.48, 0.3, ease(0.3, 0.6, w.u));
  });

  /* what colour the powder is, part by part */
  const ROUND = {
    draw: ['yellow', 'orange', 'pink', 'violet'],
    sw: ['yellow', 'orange', 'red', 'pink'],
    nw: ['sky', '#4f8dff', 'violet', 'pink'],
    ne: ['yellow', 'green', 'blue', 'violet'],
    s1: ['yellow', 'orange', 'red'],
    s2: ['sky', 'blue'],
    s3: ['yellow', 'red'],
    s4: ['pink', 'violet'],
    s5: ['yellow', 'orange'],
    s6: ['pink', 'orange'],
    s7: ['yellow', 'green'],
    s8: ['orange', 'pink', 'violet'],
  };
  const COLOUR = {
    work: glass,
    talks: painter((x, r) => {
      const G = x.createLinearGradient(0, r.z1, 0, r.z2);
      ['yellow', 'orange', 'pink', 'violet'].forEach((c, i) => G.addColorStop(i / 3, POWDER[c]));
      return G;
    }),
    studio: (x, r, path) => coat(0, ICE)(x, r, path),
    writing: painter(across('yellow', 'orange', 'pink', 'orange', 'yellow')),
  };
  const PLAN = {
    work,
    draw: drawing,
    talks,
    studio,
    writing,
    sw: (p) => corner(p),
    nw: (p) => corner(p),
    ne: (p) => corner(p),
  };
  return {
    fill: (p) => COLOUR[p.id] || (ROUND[p.id] ? painter(radial(...ROUND[p.id])) : null),
    first(p) {
      R = rng(11);
      for (const m of all) m.clear();
      if (leafMesh) leafMesh.visible = false;
      hero(p);
      for (const m of all) m.done();
    },
    rest() {
      for (const p of w.places) PLAN[p.id]?.(p);
      end(on('end'));
      along();
      for (const m of all) m.done();
    },
    foot: (x, z, d, left) => foot(x, z, d, left, 1.15),
  };
}
