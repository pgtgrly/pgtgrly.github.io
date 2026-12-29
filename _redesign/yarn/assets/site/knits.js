/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pieces that are knitted from a chart: how they are laid, their pictures, and where each one sits.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { mix, rng } from './kit/shape.js';
import { mesh, sheet, Many } from './kit/geo.js';
import { write } from './kit/strokes.js';
import { name, blanket, woolBall, chain, label, needle, hook, poms } from './make.js';
import { crew } from './crew.js';
import { kitten, sheep, moth, puppet, jumper, bomb, granny, hat, swatch } from './toys.js';
import words, { tiles as LETTERS } from './speller.js';
import {
  band,
  phone,
  $,
  $$,
  scene,
  rest,
  parts,
  LAST,
  tall,
  Z,
  LEAN,
  FOV,
  GROUND,
  TRIM,
  SEW,
  lin,
  dye,
  hillAt,
  stand,
  under,
  pxAt,
  G,
  N,
  ground,
  table,
} from './stage.js';
import { trail, ropeStart, ropeLay } from './strand.js';
import { BM } from './studio.js';
import { all } from './scene.js';

export function* make() {
  table();
  const w0 = band ? 2.2 : tall ? 1.55 : 2.5,
    c0 = w0 * 0.8,
    z0 = band ? -26 : -state.stride * 0.72,
    z1 = band ? 16 : LAST * state.stride + 26;
  const g1 = GROUND.map(lin),
    t1 = TRIM.map(lin),
    kd = new T.Color(),
    cut = band
      ? []
      : parts.map((_, i) =>
          i
            ? Math.max(
                under(stand(rest, i * state.stride, LEAN[i]), state.W / 2, state.H * 0.015).z - 1,
                under(stand(rest, (i - 1) * state.stride, LEAN[i - 1]), state.W / 2, state.H).z + 1,
              )
            : -1e9,
        ),
    stripe = (i, z, j) => {
      if (band)
        return kd.copy(
          g1[
            band
              ? document.body.classList.contains('lost')
                ? 3
                : document.body.classList.contains('post')
                  ? 4
                  : 0
              : 0
          ],
        );
      let k = LAST;
      while (k && z < cut[k]) k--;
      if (k < LAST) {
        const q = Math.floor((cut[k + 1] - z) / c0);
        if (q === 0 || q === 2) return t1[k];
        if (q === 1) return kd.copy(g1[k + 1]);
      }
      return kd.copy(g1[k]).multiplyScalar(0.96 + (0.08 * ((j * 7) % 3)) / 2);
    };
  const wide = band ? Math.max(46, (state.D * 1.15 * state.W) / state.H) : tall ? 27 : 60;
  yield* blanket(
    z0,
    z1,
    wide,
    {
      w: w0,
      c: c0,
      high: hillAt,
      detail: state.light ? 0.68 : phone ? 0.75 : 1,
      colour: stripe,
      poke: true,
      middle: (2.35 * Math.tan((FOV * Math.PI) / 360) * state.D * state.W) / state.H,
    },
    ground,
  );
  scene.add(ground.g);
  ground.show(1e9);
  G.ball = woolBall(2.1 * Z, 0.13 * Z, (f) => dye(0.2 + f * 0.3), { sides: 4, turn: phone ? 18 : 26 });
  scene.add(G.ball);
  G.cat = kitten();
  G.cat.g.scale.setScalar(tall ? 0.56 : band ? 0.72 : 1.02);
  scene.add(G.cat.g);
  if (band) {
    yield;
    return;
  }
  const HN = tall
    ? {
        sx: 6.4,
        sy: 16.5,
        gap: 0.3,
        lead: 1.19,
        R: 0.84,
        w: 0.6,
        c: 0.47,
        cast: true,
        hairs: 4,
        joints: 1,
        seg: 6,
        sides: 5,
      }
    : {
        sx: 7,
        sy: 7,
        gap: 0.33,
        lead: 1.27,
        R: 0.74,
        w: 0.46,
        c: 0.37,
        cast: true,
        hairs: phone ? 6 : 8,
        seg: phone ? 9 : 10,
      };
  state.word = G.word = name(['PRANAV', 'GARG'], HN, dye, N);
  state.word.R = HN.R;
  scene.add(state.word.g);
  G.hat = hat();
  scene.add(G.hat.g);
  ropeStart();
  G.n1 = needle(8.5 * Z, 0.25 * Z);
  G.n2 = needle(8.5 * Z, 0.25 * Z, '#f6b52c');
  scene.add(G.n1, G.n2);
  G.big = needle(wide * 1.1, 0.62 * Z, '#d8321f');
  G.big2 = needle(26 * Z, 0.62 * Z, '#d8321f');
  scene.add(G.big, G.big2);
  yield;
  G.jumper = jumper(words.employer);
  yield;
  G.bomb = bomb();
  yield;
  G.tiles = LETTERS.map((t) => Object.assign(granny(t.letter, t.late), { late: t.late }));
  G.lates = G.tiles.filter((t) => t.late); // these are only crocheted while you watch
  G.tiles.forEach((t) => scene.add(t.g));
  yield;
  G.crew = crew();
  G.fhat = hat('#25232e', '#ff5a1f', '#f4f0e6');
  G.crew.head.add(G.fhat.g);
  G.fhat.g.position.set(-0.25, 0.8, 0);
  G.fhat.g.scale.setScalar(0.75);
  G.fhat.g.visible = false;
  G.hook = hook(4.6, 0.17);
  scene.add(G.hook);
  yield;
  G.poms = poms(40);
  scene.add(G.poms);
  G.beaks = new T.InstancedMesh(
    new T.ConeGeometry(0.2, 0.5, 8).rotateX(Math.PI / 2),
    new T.MeshStandardMaterial({ color: '#f79a1e', roughness: 0.8 }),
    40,
  );
  G.beaks.count = 0;
  G.beaks.frustumCulled = false;
  scene.add(G.beaks);
  G.poms.count = 0;
  G.socks = $$('.says .sock').map((_, i) => puppet(i)); // one for every talk
  yield;
  G.swatch = swatch();
  G.moth = moth();
  G.moth.g.scale.setScalar(tall ? 0.55 : 0.95);
  scene.add(G.moth.g);
  G.darn = needle(4.6 * Z, 0.09 * Z, null);
  G.darn.children[0].material = new T.MeshStandardMaterial({
    metalness: 0.9,
    roughness: 0.3,
    color: '#dfe4ea',
  });
  scene.add(G.darn);
  yield;
  G.sheep = [0, 1, 2, 3].map((i) =>
    sheep(['#f6ead2', '#f3e2c0', '#4a4048', '#f6ead2'][i], i + 1, i === 3 ? 0.52 : 0),
  );
  G.sheep.forEach((s) => scene.add(s.g));
  G.daisy = poms(tall ? 22 : 34);
  scene.add(G.daisy);
  for (const t of [G.jumper, G.bomb, G.crew, ...G.socks, G.swatch]) scene.add(t.g);
  yield;
}

/* laying it out: every block of the page has a place on the blanket */
const own = (o) => {
  o.userData.gone = true;
  scene.add(o);
  return o;
};
export function lay() {
  if (!state.W || !state.H) return;
  BM.keep = null;
  for (const o of [...scene.children])
    if (o.userData.gone) {
      scene.remove(o);
      o.traverse((c) => {
        if (c.isInstancedMesh) c.dispose?.();
        else if (c.userData.mine) c.geometry.dispose();
      });
    }
  state.movers = [];
  state.places = [];
  G.sewn = [];
  state.zb = parts.map((_, i) => under(stand(rest, i * state.stride, LEAN[i]), state.W / 2, state.H).z);
  if (band) {
    state.zb = [under(stand(rest, 0, LEAN[0]), state.W / 2, state.H).z];
    return;
  }
  // The last blanket rises several rows above the frame. Intersect its
  // actual knitted surface so the greeting and sheep stay in their field
  // on either side of a turn, even with the original loom spacing.
  function meadow(x, y, lift = 0) {
    let lo = lift,
      hi = lift + 5.41;
    const p = under(rest, x, y);
    for (let j = 0; j < 10; j++) {
      const h = (lo + hi) / 2;
      under(rest, x, y, h, p);
      if (h < hillAt(p.x, p.z) + lift) lo = h;
      else hi = h;
    }
    return p;
  }
  parts.forEach((part, i) => {
    const zc = i * state.stride,
      L = (LEAN[i] * Math.PI) / 180;
    stand(rest, zc, LEAN[i]);
    // Apps change inside the pocket. Transform only the sewn label that carries it.
    const labels = $$('[data-on], .tag', part).filter((e) => !e.parentElement.closest('[data-on]'));
    for (const e of labels) {
      e.style.transform = 'none';
      if (state.fold) {
        e.style.removeProperty('--o');
        e.style.pointerEvents = '';
        e.removeAttribute('data-away');
      }
    }
    const spot = (e, foot) => {
      const b = e.getBoundingClientRect(),
        sx = (b.left + b.right) / 2,
        sy = foot ? b.bottom : (b.top + b.bottom) / 2,
        p = state.fold && i === LAST ? meadow(sx, sy, 0.2) : under(rest, sx, sy),
        k = pxAt(rest, p);
      return { b, p, k, w: b.width / k, h: b.height / k };
    };
    labels
      .filter((e) => !state.fold && e.hasAttribute('data-on'))
      .forEach((e, n) => {
        if (!e.offsetWidth) return;
        const { b } = spot(e),
          paper = e.dataset.on === 'paper',
          y = 0.26,
          c = under(rest, (b.left + b.right) / 2, (b.top + b.bottom) / 2, y).clone(),
          kk = pxAt(rest, c),
          ww = b.width / kk,
          d = b.height / kk / Math.cos(L),
          qd = [
            [b.left, b.top],
            [b.right, b.top],
            [b.right, b.bottom],
            [b.left, b.bottom],
          ].map(([x, z]) => under(rest, x, z, y).clone()),
          map = (u, v) => {
            const f = (k) => mix(mix(qd[0][k], qd[1][k], u), mix(qd[3][k], qd[2][k], u), v) - c[k];
            return [f('x'), f('z')];
          },
          g = own(
            paper
              ? leaflet(ww, d, map)
              : label(ww, d, {
                  map,
                  seed: i * 9 + n,
                  thread: ['#d8321f', '#1f7280', '#e0457b', '#23407c'][(i + n) % 4],
                }),
          );
        g.position.set(c.x, y - 0.1, c.z);
        state.movers.push({ e, i, g, c, qd, w: ww, d, w0: b.width, h0: b.height, o: -1 });
      });
    for (const e of $$('[data-chain]', part)) {
      const { b, p, w, h } = spot(e),
        text = e.textContent.trim(),
        two = b.width / b.height < text.length * 0.42,
        cut = () => {
          // break at a space or at a capital inside a word, wherever the letters come out biggest
          const at = [],
            H = b.height;
          for (let j = 1; j < text.length && at.length < 6; j++) {
            if (text[j] === ' ') at.push({ index: j, 0: ' ' });
            else if (/[a-z][A-Z]/.test(text.slice(j - 1, j + 1))) at.push({ index: j, 0: '' });
          }
          let best = [text],
            top = 0;
          for (let m = 0; m < 1 << at.length; m++) {
            const out = [];
            let a = 0;
            at.forEach((q, j) => {
              if ((m >> j) & 1) {
                out.push(text.slice(a, q.index));
                a = q.index + q[0].length;
              }
            });
            out.push(text.slice(a));
            /* a piece of a word never shares its line with another word */ let bad = false,
              from = 0;
            for (const l of out) {
              const s = text.indexOf(l, from),
                e = s + l.length;
              from = e;
              if (l.includes(' ') && ((s > 0 && text[s - 1] !== ' ') || (e < text.length && text[e] !== ' ')))
                bad = true;
            }
            if (bad || out.length > 2) continue;
            const box = write(out, { height: 1, gap: 0.3, lead: 1.83 }).box,
              s = Math.min(b.width / box.w, H / box.h);
            if (s > top * 1.06) {
              top = s;
              best = out;
            }
          }
          return best;
        },
        g = chain(two ? cut() : [text], w * 0.94, h / Math.cos(L), {
          colour: () => lin(SEW[i]),
          w: 0.84 * Z,
          rise: (x, z) => hillAt(x + p.x - w / 2, z + p.z),
        });
      own(g.g);
      g.g.position.set(p.x - w * 0.47 + g.box.w / 2 + g.box.k * 0.09, 0.12, p.z);
      G.sewn.push({ g, i, z: p.z, d: g.box.h / 2 });
    }
    for (const e of $$('[data-put]', part)) {
      const kind = e.dataset.put,
        foot = ['sock', 'crew'].includes(kind),
        o = spot(e, foot);
      o.i = i;
      o.kind = kind;
      state.places.push(o);
    }
    if (!i) {
      const e = $('[data-name]', part),
        { p, w, h } = spot(e),
        k = Math.min(
          w / (state.word.box.w + state.word.R * 2.1),
          h / Math.cos(L) / (state.word.box.h + state.word.R * 2.3),
        );
      state.word.k = k;
      state.word.g.scale.setScalar(k);
      state.word.g.position.set(p.x, 0, p.z);
      state.word.g.updateMatrixWorld();
    }
  });
  const P = (k) => state.places.filter((p) => p.kind === k),
    put = (t, p, s, y = 0) => {
      t.g.scale.setScalar(s);
      t.g.position.set(p.p.x, y, p.p.z);
      t.home = t.g.position.clone();
      t.s = s;
      t.i = p.i;
    },
    cosL = (i) => Math.cos((LEAN[i] * Math.PI) / 180),
    sinL = (i) => Math.sin((LEAN[i] * Math.PI) / 180);
  {
    const p = P('jumper')[0];
    put(G.jumper, p, Math.min(p.w / 26, p.h / (17.6 * cosL(1))));
  }
  {
    const p = P('bomb')[0];
    put(G.bomb, p, Math.min(p.w / 13.2, p.h / (12.2 * cosL(2) + 4.2 * sinL(2))));
    G.bomb.g.position.z += p.h * 0.13;
    G.bomb.home.copy(G.bomb.g.position);
  }
  {
    const p = P('crew')[0];
    const folded = state.fold && state.W > state.H;
    put(G.crew, p, (folded ? 0.89 : 1) * Math.min(p.w / 6.7, p.h / (4.9 * sinL(2) + 2.6 * cosL(2))));
    G.crew.g.position.x = G.crew.home.x -= p.w * (folded ? 0.19 : tall ? 0 : 0.1);
  }
  {
    const p = P('tiles')[0],
      n = G.tiles.length,
      s = Math.min(p.w / Math.max(23.4, n * 4.72 - 0.2), p.h / (4.5 * cosL(2)));
    G.tiles.forEach((t, i) => {
      put(t, p, s);
      t.home.x = t.g.position.x = p.p.x + (i - (n - 1) / 2) * 4.72 * s;
      t.home.z = t.g.position.z = p.p.z + [0.1, -0.18, 0.12, -0.1, 0.14][i % 5] * s;
      t.g.rotation.y = t.ry = [0.05, -0.04, 0.03, 0.05, -0.06][i % 5];
    });
  }
  P('sock').forEach((p, i) => {
    const t = G.socks[i],
      hh = [6.6, 7.4, 6.0][i % 3];
    p.p.z -= 1.2;
    put(t, p, Math.min(p.w / 3.2, p.h / (hh * sinL(3) + 2.6 * cosL(3)), tall ? 0.8 : 2));
  });
  {
    const p = P('swatch')[0];
    put(G.swatch, p, Math.min(p.w / G.swatch.size[0], p.h / (G.swatch.size[1] * cosL(4))));
  }
  {
    const Zc = LAST * state.stride,
      spots = tall
        ? [
            [-3.6, 0.4, 0.9],
            [2.4, -5.0, 0.5],
            [4.4, 0.8, -0.7],
            [-0.6, 4.6, 1.2],
          ]
        : [
            [-5.6, -0.5, 0.8],
            [8.2, -7.0, 0.35],
            [15.4, -2.2, -0.75],
            [5.4, 1.4, 1.1],
          ];
    const field = P('field')[0];
    const flock = [
      [0.233, 0.345, 1],
      [0.724, 0.22, 0.81],
      [0.779, 0.747, 0.91],
      [0.315, 0.808, 0.92],
    ];
    G.sheep.forEach((s, i) => {
      const [x, z, a] = spots[i];
      let k = tall ? 0.74 : [1.55, 1.2, 1.35, 1.6][i];
      if (state.fold && field) {
        const [u, v, scale] = flock[i];
        const { b } = field;
        const X = b.left + u * b.width,
          Y = b.top + v * b.height;
        const size = Math.min(b.width * 0.194, b.height * 0.337) * scale;
        const middle = meadow(X, Y);
        k = size / (4.45 * pxAt(rest, middle));
        const p = meadow(X, Y, 1.84 * k);
        s.g.position.set(p.x, hillAt(p.x, p.z) - 0.12 * k, p.z);
      } else s.g.position.set(x, hillAt(x, Zc + z) - 0.15, Zc + z);
      s.g.rotation.y = a;
      s.g.scale.setScalar(k);
      s.home = s.g.position.clone();
      s.i = LAST;
    });
  }
  {
    const Zc = LAST * state.stride,
      rr = rng(12),
      m = new T.Matrix4(),
      n = G.daisy.count;
    for (let i = 0; i < n; i++) {
      let x,
        z,
        k = 0;
      do {
        x = (rr() - 0.5) * (tall ? 13 : 40);
        z = Zc + (tall ? -15 + rr() * 20 : -12 + rr() * 20);
      } while (k++ < 30 && G.sheep.some((s) => Math.hypot(s.home.x - x, s.home.z - z) < 3.4 * s.g.scale.x));
      const q = (0.26 + rr() * 0.2) * (tall ? 0.8 : 1.15);
      m.makeScale(q, q * 0.8, q).setPosition(x, hillAt(x, z) + q * 0.35, z);
      G.daisy.setMatrixAt(i, m);
      G.daisy.setColorAt(i, lin(['#fff6e2', '#f6b52c', '#fff6e2', '#f08aa4'][i % 4]));
    }
    G.daisy.instanceMatrix.needsUpdate = G.daisy.instanceColor.needsUpdate = true;
  }
  trail();
  ropeLay();
  if (state.built) for (const t of all()) t.p = -1;
}
function leaflet(w, d, map) {
  const g = new T.Group(),
    s = sheet(24, 30, (u, v) => {
      const e = Math.exp(-Math.min(u, 1 - u) * w * 1.2);
      const p = map(u, v);
      return [p[0], 0.1 + 0.16 * e * e + 0.02 * Math.sin(u * 7 + v * 3), p[1]];
    }),
    m = mesh(s, new T.MeshStandardMaterial({ color: '#fbf4e4', roughness: 0.85, side: T.DoubleSide }));
  m.userData.mine = true;
  const cell = 0.3 * Math.max(0.6, Z);
  const n = Math.floor((d * 0.86) / cell),
    H = new Many(
      new T.PlaneGeometry(cell * 0.86, cell * 0.86).rotateX(-Math.PI / 2),
      new T.MeshStandardMaterial({ color: '#fff', roughness: 0.9 }),
      n * 2 + Math.ceil(w / cell) * 2,
      { shadow: false, colours: true },
    );
  const c = ['#d8321f', '#f3d9a4', '#1f7280'];

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < 2; i++) {
      const p = map((cell * (0.95 + i)) / w, 0.07 + ((j + 0.5) * cell) / d),
        o = H.put(p[0], 0.135, p[1], 0, 0, 0, 1);
      H.tint(o, c[(i + j) % 2 ? 1 : j % 6 < 3 ? 0 : 2]);
    }
  }
  H.done();
  g.add(m, H.mesh); // the chart runs down its edge, and two needles hold it down
  const pin = needle(3.4 * Z, 0.1 * Z, '#d8321f');
  pin.position.set(w / 2 - 0.5, 0.12, -d / 2 + 0.3);
  pin.rotation.set(-1.25, 0, -0.7);
  g.add(pin);
  return g;
}
