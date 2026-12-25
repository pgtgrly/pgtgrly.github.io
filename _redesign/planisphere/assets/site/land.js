// The four places you lie down in, built from sums: a hill near Bangalore, dry hills above San Jose, a canal in Amsterdam and a slope above Los Angeles.
// Every place is made in its own frame: y is the way you look, x is to your right, z is up from your eye. This file also runs as a worker, so building a place never holds up the page.
import {
  Mesh,
  MAT,
  M,
  SIT,
  TAU,
  rng,
  mix,
  clamp,
  smooth,
  fbm,
  tree,
  palm,
  person,
  unit,
  sub,
  add,
  mul,
  cross,
  rgb,
} from './make.js';
const RAD = Math.PI / 180,
  at = (az, r) => [Math.sin(az * RAD) * r, Math.cos(az * RAD) * r];

/* ---------- shared ---------- */
// land as rings round the eye, fine where it is near. h gives the height, look gives colour and how much bare rock shows
function ground(
  m,
  h,
  look,
  { r0 = 0.35, r1 = 26000, water = null, fine = 1, from = -Math.PI, to = Math.PI } = {},
) {
  m.mat = MAT.turf;
  m.sway = 0;
  const part = (a, b, rings, W) => {
      const id = [];
      for (let j = 0; j <= rings; j++) {
        const r = a * (b / a) ** (j / rings),
          row = [];
        for (let i = 0; i <= W; i++) {
          const t = from + ((to - from) * i) / W,
            x = Math.sin(t) * r,
            y = Math.cos(t) * r,
            z = h(x, y),
            e = r * 0.012 + 0.03,
            n = unit([h(x - e, y) - h(x + e, y), h(x, y - e) - h(x, y + e), 2 * e]),
            [c, rock, ao] = look(x, y, z, n, r);
          row.push([m.put([x, y, z], n, ao, c, 0, rock), z]);
        }
        id.push(row);
        if (j)
          for (let i = 0; i < W; i++) {
            const q = [id[j - 1][i], id[j - 1][i + 1], row[i + 1], row[i]];
            if (water != null && q.every((v) => v[1] < water - 0.02)) continue;
            m.quad(...q.map((v) => v[0]));
          }
      }
    },
    W = (q) => Math.round((q * fine * (to - from)) / TAU);
  part(r0, 42, Math.round(54 * fine), W(300));
  part(42, r1, Math.round(84 * fine), W(880));
}
// blades of grass, thick near the eye: where, how tall, which way, how bent
function grass(
  h,
  n,
  { seed = 3, r0 = 0.5, r1 = 30, tall = 0.3, keep = () => 1, from = -Math.PI, to = Math.PI, k = 16 } = {},
) {
  const r = rng(seed),
    L = Array.from({ length: k }, () => []);
  for (let i = 0; i < n * 3 && L.n !== n; i++) {
    const q = r0 * (r1 / r0) ** (r() ** 0.82),
      t = from + (to - from) * r(),
      x = Math.sin(t) * q,
      y = Math.cos(t) * q,
      w = keep(x, y, q),
      c = fbm(x * 0.9 + 40, y * 0.9 + 40, seed, 3);
    if (w <= 0 || r() > w * smooth(0.28, 0.55, c) * 1.25 + 0.12) continue;
    const s = tall * (0.45 + r() * 0.8) * (0.55 + c * 0.9) * w * mix(0.55, 1, smooth(0.4, 2.4, q));
    L[Math.floor((t / TAU + 1) * k) % k].push([x, y, h(x, y) - 0.03, s, r(), r(), r(), c]);
    L.n = (L.n || 0) + 1;
  }
  const b = new ArrayBuffer((L.n || 0) * 20),
    f = new Float32Array(b),
    u = new Uint8Array(b),
    cut = [0];
  let i = 0;
  for (const l of L) {
    for (const g of l) {
      f.set(g.slice(0, 4), i * 5);
      u.set([g[4] * 255, g[5] * 255, g[6] * 255, g[7] * 255], i * 20 + 16);
      i++;
    }
    cut.push(i);
  }
  return { v: b, at: cut, n: i };
}
class Lights {
  constructor() {
    this.a = [];
  }
  add(p, s, c, v = [0, 0], tw = 0) {
    this.a.push([p, s, rgb(c), v, tw]);
    return this;
  }
  bytes() {
    const b = new ArrayBuffer(this.a.length * 28),
      f = new Float32Array(b),
      u = new Uint8Array(b);
    this.a.forEach(([p, s, c, v, tw], i) => {
      f.set([...p, s, ...v], i * 7);
      u.set([...c, tw * 255], i * 28 + 24);
    });
    return { v: b, n: this.a.length };
  }
}
// a dry stem with a feathered head, close enough to touch
function plume(m, x, y, z, h, { lean = [0.1, 0], r, col = '#8f9a68', head = '#c9b98a', n = 44, fat = 1 }) {
  const P = [],
    q = 7;
  for (let i = 0; i <= q; i++) {
    const t = i / q;
    P.push([x + lean[0] * h * t * t, y + lean[1] * h * t * t, z + h * t * (1 - 0.12 * t)]);
  }
  m.mat = MAT.leaf;
  m.seed = r();
  const c = rgb(col),
    d = rgb(head);
  for (let i = 0; i < q; i++) {
    const a = P[i],
      b = P[i + 1],
      w = 0.0026 * fat * (1 - (i / q) * 0.5),
      s = [w, 0, 0],
      sw = (t) => (t / q) ** 1.6 * 0.8;
    m.quad(
      m.put(sub(a, s), [0, -1, 0.3], 0.7, c, sw(i)),
      m.put(add(a, s), [0, -1, 0.3], 0.7, c, sw(i)),
      m.put(add(b, s), [0, -1, 0.3], 0.9, c, sw(i + 1)),
      m.put(sub(b, s), [0, -1, 0.3], 0.9, c, sw(i + 1)),
    );
  }
  for (let i = 0; i < n; i++) {
    const t = 0.66 + (0.34 * i) / n,
      j = Math.min(q - 1, Math.floor(t * q)),
      p = add(P[j], sub(P[j + 1], P[j]), t * q - j),
      a = i * 2.4,
      D = unit([Math.cos(a) * 0.42 + lean[0], Math.sin(a) * 0.42 + lean[1], 1]),
      l = h * 0.05 * Math.sin(Math.PI * (0.15 + (0.8 * i) / n)) * (0.8 + r() * 0.5);
    m.leaf(p, D, unit(cross(D, [0, 1, 0])), l + 0.012, 0.0032 * fat, [0, -0.6, 0.8], 0.95, d, t ** 1.6 * 0.8);
  }
  for (let i = 0; i < 3; i++) {
    const p = P[1 + i],
      a = r() * TAU,
      D = unit([Math.cos(a) * 0.7, Math.sin(a) * 0.4, 0.8]);
    m.leaf(p, D, unit(cross(D, [0, 1, 0])), h * 0.34, 0.006 * fat, [0, -0.6, 0.8], 0.7, c, 0.3);
  }
}
const bands = (h, r, list) => {
  let z = 0;
  for (const [az, d, top, w, p = 2.4] of list) {
    const [x, y] = at(az, d),
      q = Math.hypot(h[0] - x, h[1] - y) / w;
    z = Math.max(z, top * Math.exp(-(q ** p)));
  }
  return z;
};

/* ---------- a hill near Bangalore: granite, tall grass, a village tank ---------- */
function hill({ lampAt = -100, lampFar = 9.4, penTall = 6.8, penAt = -270, north = 200, rich = 1 }) {
  const m = new Mesh(260000),
    r = rng(5),
    L = new Lights(),
    TANK = -40,
    domes = [
      [-25, 1900, 235, 470],
      [-9, 3300, 190, 620],
      [9, 3600, 235, 700],
      [27, 2300, 215, 460],
      [42, 2300, 330, 600],
      [-46, 2100, 310, 560],
      [62, 1500, 170, 420],
      [-72, 1900, 190, 520],
      [96, 2600, 210, 800],
      [150, 2300, 230, 640],
      [-120, 2100, 240, 700],
      [-150, 2700, 300, 600],
      [120, 3300, 260, 700],
    ],
    T = at(north, 120),
    pond = (x, y) =>
      ((x - 14) / 215) ** 2 + ((y - 262) / 142) ** 2 + (fbm(x / 60 + 9, y / 60, 4, 3) - 0.5) * 0.55;
  const h = (x, y) => {
    const R = Math.hypot(x, y),
      f = y / (R + 1e-6),
      front = smooth(0.1, 0.75, f),
      n = fbm(x / 7 + 30, y / 7 + 30, 2, 4) - 0.5,
      top =
        -0.42 -
        0.115 * Math.min(R, 26) * front -
        0.012 * Math.min(R, 40) * (1 - front) +
        n * 0.9 * smooth(2, 12, R),
      plain = -47 + 12 * (fbm(x / 240 + 4, y / 240 + 4, 6, 4) - 0.4),
      t = mix(smooth(40, 230, R), smooth(5, 112, y), front);
    let z = mix(top, plain, t);
    const e = pond(x, y);
    if (e < 2.4 && y > 60) z = e < 1 ? TANK - 3 * smooth(1, 0.7, e) : Math.min(z, TANK + (e - 1) * 13);
    const q = Math.hypot(x - T[0], y - T[1]) / 62;
    if (q < 2) z = Math.max(z, mix(-60, 13.2 + n * 0.7, Math.exp(-(q ** 3.4) * 1.25)));
    if (R > 500) {
      z = Math.max(z, -47 + bands([x, y], R, domes) * (0.74 + 0.52 * fbm(x / 210, y / 210, 8, 5)));
    }
    return z;
  };
  const look = (x, y, z, n, R) => {
    const g = fbm(x / 3, y / 3, 21, 3),
      dome = Math.hypot(x - T[0], y - T[1]) < 78,
      rock =
        R > 500
          ? smooth(0.16, 0.5, 1 - n[2] + g * 0.3)
          : dome
            ? smooth(0.35, 0.55, g + 0.12)
            : smooth(0.7, 0.8, g) * smooth(3, 7, R) * 0.9,
      c = [mix(58, 96, g), mix(78, 104, g), mix(48, 60, g)];
    return [c.map((v, i) => mix(v, [128, 120, 112][i], rock)), rock, clamp(0.62 + g * 0.4)];
  };
  ground(m, h, look, { water: TANK, fine: rich });
  // granite lying about
  m.col('#8d857c');
  m.mat = MAT.rock;
  m.glow = 0;
  const stone = (az, d, a, b, c, s, o) => {
    const [x, y] = at(az, d);
    m.seed = r();
    m.rock(x, y, h(x, y), a, b, c, { seed: s, ...o });
    return [x, y, h(x, y) + 2 * c * 0.75];
  };
  stone(30, 7.2, 0.9, 0.7, 0.4, 9);
  stone(38, 8.6, 1.5, 1.1, 0.7, 3);
  stone(47, 10.5, 1.2, 1.5, 0.85, 12);
  stone(-33, 9.5, 1.5, 1.1, 0.5, 5);
  stone(-44, 7.5, 0.7, 0.8, 0.4, 6);
  stone(3.5, 6.1, 0.34, 0.26, 0.15, 14, { n: 12 });
  for (let i = 0; i < 26; i++) {
    const a = r() * 360,
      d = 16 + r() * 50,
      s = 0.4 + r() * 1.6;
    if (Math.abs(((a + 180) % 360) - 180) < 34 && d > 26) continue;
    stone(a, d, s, s * 0.8, s * 0.6, 20 + i, { n: 12 });
  }
  // the tent, with a lamp and a reader inside it
  const tp = at(15, 7.3),
    tz = h(...tp) - 0.06,
    tw = 15 * RAD,
    TM = M.all(M.at(tp[0], tp[1], tz), M.rz(-tw - 0.34));
  m.m = TM;
  m.mat = MAT.tent;
  const dome = (u, v) => {
    const a = u * TAU,
      e = (v * Math.PI) / 2,
      k = Math.cos(e) ** 0.82,
      sag = 1 - 0.055 * Math.abs(Math.sin(a * 2)) * Math.sin(v * Math.PI);
    return [Math.cos(a) * 1.62 * k * sag, Math.sin(a) * 1.18 * k * sag, 1.24 * Math.sin(e) ** 0.92 * sag];
  };
  {
    const A = 72,
      B = 20,
      id = [];
    for (let j = 0; j <= B; j++) {
      id.push([]);
      for (let i = 0; i <= A; i++) {
        const p = dome(i / A, j / B),
          e = 0.004,
          a = dome(i / A + e, j / B),
          b = dome(i / A, Math.min(0.999, j / B + e)),
          N = unit(cross(sub(a, p), sub(b, p))),
          s = Math.floor((((i + 0.5) / A) * 8 + 1) % 8),
          two = s === 6 || s === 5;
        m.seed = two ? 0.9 : 0.2;
        id[j].push(m.put(p, j === B ? [0, 0, 1] : N, 1, two ? [226, 206, 168] : [208, 128, 66]));
      }
      if (j) for (let i = 0; i < A; i++) m.quad(id[j - 1][i], id[j - 1][i + 1], id[j][i + 1], id[j][i]);
    }
  }
  m.mat = MAT.plain;
  m.col('#3a3230');
  for (const o of [0.125, 0.375]) {
    const P = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28,
        p = dome(o + (t > 0.5 ? 0.5 : 0), t > 0.5 ? 2 - 2 * t : 2 * t);
      P.push(mul(p, 1.012));
    }
    m.pipe(P, 0.012, { n: 5 });
  }
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU,
      p = dome((i + 0.5) / 6, 0.55),
      g = [Math.cos(a) * 2.6, Math.sin(a) * 2.1, 0.02];
    m.pipe([p, g], 0.005, { n: 3 });
  }
  m.m = null;
  const inTent = (p) => M.point(TM, p),
    lamp = inTent([0.1, 0.6, 0.3]);
  // a telescope and the person bent over it
  {
    const [x, y] = at(-1.5, 8.6),
      z = h(x, y);
    m.mat = MAT.plain;
    m.col('#6d6f76');
    const top = [x, y, z + 1.22];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      m.pipe([[x + Math.cos(a) * 0.52, y + Math.sin(a) * 0.52, z - 0.05], top], 0.017, { n: 5 });
    }
    const d = unit([-0.5, 0.35, 0.74]),
      b = add(top, d, -0.42),
      e = add(top, d, 0.62);
    m.mat = MAT.wet;
    m.col('#c8ccd4').pipe([b, add(b, d, 0.8), e], [0.062, 0.066, 0.078], { n: 12 });
    m.col('#23252b').pipe([add(b, d, -0.12), b], [0.02, 0.03], { n: 8 });
    person(
      m,
      x + 0.62,
      y - 0.36,
      z,
      -60 * RAD,
      {
        hip: 0.9,
        lean: 0.82,
        head: [-0.25, 0, 0],
        armL: [1.1, 0.1],
        armR: [0.9, 0.1],
        elbL: 0.7,
        elbR: 0.6,
        legL: [0.12, 0.06],
        legR: [-0.12, 0.06],
        kneeL: 0.22,
        kneeR: 0.12,
      },
      { coat: '#3f6470', legs: '#39414f', hat: '#c9a45a', long: 0.16 },
    );
  }
  // trees on the brow and round the tank, coconut palms on the far bank
  const grow = (az, d, o) => {
    const [x, y] = at(az, d);
    return tree(m, x, y, h(x, y), o);
  };
  grow(33, 12.5, { seed: 4, h: 5.6, n: 11000 * rich, leaf: 0.13, kind: 'umbrella' });
  grow(-50, 25, { seed: 9, h: 7, n: 7000 * rich, leaf: 0.17, kind: 'umbrella' });
  for (let i = 0; i < 9; i++)
    grow(60 + i * 34 + r() * 14, 36 + r() * 34, {
      seed: 30 + i,
      h: 6 + r() * 5,
      n: 1500 * rich,
      leaf: 0.34,
      kind: r() < 0.4 ? 'gum' : 'umbrella',
    });
  for (let i = 0; i < 46; i++) {
    const t = r() * TAU,
      k = 1.1 + r() * 0.28,
      x = 14 + Math.cos(t) * 215 * k,
      y = 262 + Math.sin(t) * 142 * k;
    if (y < 150 || pond(x, y) < 1.03) continue;
    i % 3
      ? palm(m, x, y, h(x, y), {
          seed: 60 + i,
          h: 11 + r() * 8,
          lean: (r() - 0.5) * 5,
          turn: r() * 6,
          rich: 0.4,
        })
      : tree(m, x, y, h(x, y), { seed: 60 + i, h: 8 + r() * 6, n: 420, leaf: 0.75, kind: 'umbrella' });
  }
  // the village on the far bank, and one round boat with a lamp in it
  for (let i = 0; i < 15; i++) {
    const x = -120 + i * 19 + r() * 12,
      y = 262 + 142 * Math.sqrt(Math.max(0.05, 1 - ((x - 14) / 215) ** 2)) * 1.12 + 14 + r() * 24,
      z = h(x, y),
      w = 5 + r() * 4;
    m.mat = MAT.plain;
    m.col(['#a89478', '#9a8f86', '#b58e6a'][i % 3]);
    m.box(x - w / 2, y, z, w, 6, 3.2);
    m.col('#6a4638');
    m.flat(
      [x - w / 2 - 0.5, y - 0.5, z + 3.1],
      [x + w / 2 + 0.5, y - 0.5, z + 3.1],
      [x + w / 2, y + 3, z + 4.9],
      [x - w / 2, y + 3, z + 4.9],
    );
    if (r() < 0.7) {
      m.mat = MAT.glow;
      m.col('#ffb45a');
      m.glow = 0.8;
      m.flat(
        [x - 0.5, y - 0.04, z + 0.8],
        [x + 0.5, y - 0.04, z + 0.8],
        [x + 0.5, y - 0.04, z + 2.1],
        [x - 0.5, y - 0.04, z + 2.1],
      );
      m.glow = 0;
      L.add([x, y - 0.4, z + 1.7], 2.2, r() < 0.8 ? '#ffb05c' : '#d8e6ff', [0, 0], 0.2);
    }
  }
  const boat = [26, 168, TANK];
  m.mat = MAT.wood;
  m.col('#4c3a28');
  m.bone = 1;
  m.turned(
    ...boat,
    [
      [0.02, 0.9],
      [0.42, 1.25],
      [0.46, 1.2],
      [0.12, 0.8],
    ],
    { n: 14 },
  );
  person(
    m,
    boat[0] - 0.3,
    boat[1] + 0.2,
    boat[2] + 0.1,
    1.2,
    { ...SIT },
    { coat: '#d8d2c2', legs: '#d8d2c2', hat: '#c9b48a', bones: {} },
  );
  m.bone = 0;
  L.add([boat[0] + 0.4, boat[1] - 0.3, boat[2] + 1.1], 2.6, '#ffc274', [0, 0], 0.5);
  // the boulder somebody climbed, to look for things with a lamp
  const up = at(lampAt, lampFar),
    uz = h(...up);
  m.mat = MAT.rock;
  m.col('#938a80');
  m.seed = 0.3;
  m.rock(up[0], up[1], uz, 2.5, 1.9, 1.25, { seed: 41, n: 34, rough: 0.2 });
  stone(lampAt + 14, lampFar - 0.8, 1.0, 0.8, 0.5, 44);
  stone(lampAt - 17, lampFar + 1.2, 1.4, 1.1, 0.8, 45, { n: 16 });
  let rz = -9;
  for (let i = 0; i < m.n; i++) {
    const f = i * 6;
    if (m.u8[i * 24 + 15] === MAT.rock && Math.hypot(m.f[f] - up[0], m.f[f + 1] - up[1]) < 0.42)
      rz = Math.max(rz, m.f[f + 2]);
  }
  const seeker = person(
      m,
      up[0],
      up[1],
      rz - 0.02,
      lampAt * RAD + 0.35,
      {
        legL: [0.05, 0.13],
        legR: [-0.03, 0.13],
        head: [-0.72, -0.12, 0],
        armL: [0.2, 0.16],
        armR: [0.1, 0.18],
        elbL: 0.5,
        elbR: 0.45,
        lean: -0.08,
      },
      { coat: '#b5562e', legs: '#2f3a4a', hat: '#2c4a5c', long: 0.14, tall: 1.76 },
    ),
    lampOn = add(seeker.head, seeker.look, 0.06);
  // the tree somebody writes under
  const pa = at(penAt, 9.4),
    pz = h(...pa);
  tree(m, pa[0], pa[1], pz, {
    seed: 17,
    h: penTall,
    n: 13000 * rich,
    leaf: 0.14,
    kind: 'umbrella',
    girth: 1.5,
    lean: 0.5,
  });
  const ps = at(penAt - 6.5, 7.6),
    qz = h(...ps);
  person(
    m,
    ps[0],
    ps[1],
    qz,
    penAt * RAD + 2.2,
    { ...SIT, lean: 0.22, head: [0.42, 0.1, 0], armR: [1.0, 0.02], elbR: 0.85, armL: [0.8, 0.1], elbL: 1.1 },
    { coat: '#3f6472', legs: '#6a5a48', bun: true, long: 0.1 },
  );
  m.mat = MAT.plain;
  m.col('#efe6cf');
  {
    const q = at(penAt - 5.7, 7.25);
    m.flat(
      [q[0] - 0.17, q[1] - 0.12, qz + 0.4],
      [q[0] + 0.17, q[1] - 0.12, qz + 0.4],
      [q[0] + 0.17, q[1] + 0.12, qz + 0.5],
      [q[0] - 0.17, q[1] + 0.12, qz + 0.5],
    );
  }
  const pl = at(penAt - 2.0, 7.3),
    lz = h(...pl);
  m.col('#2b2a2c');
  m.turned(
    pl[0],
    pl[1],
    lz - 0.02,
    [
      [0, 0.09],
      [0.05, 0.09],
      [0.07, 0.05],
    ],
    { n: 10 },
  );
  m.turned(
    pl[0],
    pl[1],
    lz + 0.24,
    [
      [0, 0.07],
      [0.03, 0.075],
      [0.09, 0.02],
    ],
    { n: 10 },
  );
  m.mat = MAT.glow;
  m.col('#ffd08a');
  m.glow = 1;
  m.turned(
    pl[0],
    pl[1],
    lz + 0.05,
    [
      [0, 0.05],
      [0.09, 0.062],
      [0.19, 0.05],
    ],
    { n: 10 },
  );
  m.glow = 0;
  // an old stone pavilion on the next rock, with a flame in it, under the pole
  {
    const z = h(...T) - 0.3,
      f = -north * RAD;
    m.m = M.all(M.at(T[0], T[1], z), M.rz(f), M.size(1.55));
    m.mat = MAT.rock;
    m.col('#a69a8a');
    m.ao = 0.8;
    m.box(-4, -3, 0, 8, 6, 0.55);
    m.box(-3.6, -2.7, 0.55, 7.2, 5.4, 0.3);
    for (const x of [-3, -1, 1, 3])
      for (const y of [-2.1, 0, 2.1]) {
        m.box(x - 0.2, y - 0.2, 0.85, 0.4, 0.4, 0.5);
        m.turned(
          x,
          y,
          1.3,
          [
            [0, 0.17],
            [0.5, 0.15],
            [0.55, 0.21],
            [0.7, 0.21],
            [0.75, 0.15],
            [1.5, 0.15],
            [1.55, 0.24],
            [1.75, 0.28],
          ],
          { n: 8 },
        );
        m.box(x - 0.42, y - 0.3, 3.0, 0.84, 0.6, 0.22);
      }
    m.box(-3.9, -2.9, 3.2, 7.8, 5.8, 0.35);
    m.box(-4.4, -3.4, 3.5, 8.8, 6.8, 0.18);
    for (let i = 0; i < 4; i++)
      m.box(-1.9 + i * 0.4, -1.9 + i * 0.4, 3.68 + i * 0.55, 3.8 - i * 0.8, 3.8 - i * 0.8, 0.56);
    m.turned(
      0,
      0,
      5.85,
      [
        [0, 0.5],
        [0.25, 0.72],
        [0.6, 0.55],
        [0.8, 0.2],
        [1.2, 0.04],
      ],
      { n: 12 },
    );
    m.m = null;
    m.ao = 1;
  }
  const flame = add([T[0], T[1], h(...T)], mul(unit([T[0], T[1], 0]), -0.4));
  flame[2] += 2.4;
  L.add(flame, 3.4, '#ffb258', [0, 0], 0.6);
  // the city, beyond the plain
  for (let i = 0; i < 2600 * rich; i++) {
    const a = (62 - (360 - north) + (r() + r() + r() - 1.5) * 62) * RAD,
      d = 5200 + r() ** 1.4 * 15000,
      x = Math.sin(a) * d,
      y = Math.cos(a) * d;
    L.add(
      [x, y, -44 + r() * r() * 34],
      9 + r() * 15,
      r() < 0.62 ? '#ffb469' : r() < 0.7 ? '#fff0d8' : '#cfe0ff',
      [0, 0],
      0.5,
    );
  }
  // stems right beside your face
  const pr = rng(12);
  for (let i = 0; i < 80; i++) {
    const s = pr() < 0.5 ? -1 : 1,
      a = pr() < 0.7 ? s * (34 + pr() * 40) : pr() * 360,
      d = 1.2 + pr() * 2.4,
      [x, y] = at(a, d);
    if ([lampAt, penAt].some((b) => Math.abs(((a - b + 540) % 360) - 180) < 24)) continue;
    plume(m, x, y, h(x, y), 0.5 + pr() * 0.5, {
      lean: [(pr() - 0.5) * 0.7 - s * 0.12, (pr() - 0.5) * 0.4],
      r: pr,
    });
  }
  const clear = (x, y) => {
    const d = (p, q) => Math.hypot(x - p[0], y - p[1]) - q;
    return Math.min(d(tp, 1.75), d(up, 1.6), d(pl, 0.4)) > 0 ? 1 : 0;
  };
  return {
    m,
    grass: grass(h, Math.round(52000 * rich), {
      r1: 34,
      tall: 0.3,
      keep: (x, y, q) => clear(x, y) * mix(0.34, 1, smooth(0.25, 0.8, Math.abs(Math.atan2(x, y)))),
    }),
    lights: L.bytes(),
    water: TANK,
    calm: 1,
    haze: 3000,
    blade: [
      [0.05, 0.085, 0.042],
      [0.2, 0.235, 0.105],
    ],
    lamps: [
      { p: lamp, c: [1, 0.52, 0.19], k: 3.4, id: 'tent' },
      { p: [pl[0], pl[1], lz + 0.28], c: [1, 0.62, 0.27], k: 2.6, id: 'pen' },
      { p: lampOn, c: [0.75, 0.88, 1], k: 0.5, id: 'seek' },
      { p: [flame[0], flame[1], flame[2] + 0.8], c: [1, 0.55, 0.2], k: 60, id: 'flame' },
    ],
    tent: { m: TM, lamp: [0.1, 0.6, 0.3] },
    boat,
    seek: lampOn,
    near: 62,
  };
}

/* ---------- dry hills above San Jose, in September ---------- */
function bay({ rich = 1 }) {
  const m = new Mesh(200000),
    r = rng(11),
    L = new Lights(),
    D = at(17, 250),
    far = [
      [-34, 16500, 1250, 3600, 2],
      [-14, 18500, 1300, 3600, 2],
      [6, 17500, 1500, 3900, 2],
      [30, 15500, 1250, 3300, 2],
      [48, 14500, 1150, 3000, 2],
      [-58, 14000, 1100, 3000, 2],
      [70, 12500, 1000, 3000, 2],
      [96, 10000, 800, 3000, 2],
      [-84, 11500, 900, 3000, 2],
    ],
    VAL = -520;
  const h = (x, y) => {
    const R = Math.hypot(x, y),
      n = fbm(x / 9 + 12, y / 9 + 3, 3, 4) - 0.5,
      roll = fbm(x / 95 + 2, y / 95 + 7, 5, 4) - 0.5;
    let z =
      -0.42 -
      0.1 * Math.min(R, 26) * smooth(-0.2, 0.6, y / (R + 0.001)) +
      n * 0.7 * smooth(2, 14, R) +
      roll * 22 * smooth(14, 120, R) -
      48 * smooth(10, 150, y) -
      150 * smooth(330, 1500, R) -
      330 * smooth(900, 4200, R);
    const [dx, dy] = [x - D[0], y - D[1]],
      q = Math.hypot(dx * 0.55 + dy * 0.1, dy) / 74;
    z = mix(z, Math.max(z, 11.5 + n), Math.exp(-(q ** 2.4)));
    const q2 = Math.hypot(x + 210, y - 420) / 170;
    z = mix(z, Math.max(z, -4 + roll * 14), Math.exp(-(q2 ** 2.2)));
    if (R > 3000)
      z = Math.max(z, VAL + bands([x, y], R, far) * (0.52 + 0.96 * fbm(x / 1500 + 3, y / 1500, 9, 6)));
    return z;
  };
  const look = (x, y, z, n, R) => {
    const g = fbm(x / 4, y / 4, 31, 3),
      oak = R > 260 && R < 5000 ? smooth(0.52, 0.62, fbm(x / 46, y / 46, 13, 4)) : 0;
    const c = R > 4200 ? [58, 66, 62] : [mix(150, 186, g), mix(118, 150, g), mix(64, 88, g)];
    return [
      c.map((v, i) => mix(v, [38, 50, 32][i], oak)),
      smooth(0.8, 0.88, g) * (R < 60 ? 0.8 : 0),
      clamp(0.7 + g * 0.35),
    ];
  };
  ground(m, h, look, { fine: rich, from: -2, to: 2 });
  // the observatory on the ridge: one big dome open to the sky, a small one, and the long low building between
  {
    const z = h(...D) - 0.8;
    m.m = M.all(M.at(D[0], D[1], z), M.rz(-0.16));
    m.mat = MAT.plain;
    m.col('#d9d8d2');
    const drum = (x, y, a, hh, slit) => {
      m.mat = MAT.plain;
      m.col('#d2cfc6');
      m.turned(
        x,
        y,
        0,
        [
          [0, a * 1.02],
          [hh * 0.92, a * 1.02],
          [hh * 0.94, a * 1.07],
          [hh, a * 1.07],
        ],
        { n: 40 },
      );
      const A = 48,
        B = 14,
        id = [],
        gap = 0.17;
      m.col('#e9e8e4');
      for (let j = 0; j <= B; j++) {
        id.push([]);
        for (let i = 0; i <= A; i++) {
          const t = -Math.PI / 2 + slit + gap + ((TAU - 2 * gap) * i) / A,
            e = (((j / B) * Math.PI) / 2) * 0.985,
            k = Math.cos(e),
            rib = 1 + (i % 4 === 0 ? 0.008 : 0),
            q = Math.min(1, k * 1.0);
          id[j].push(
            m.put(
              [x + Math.cos(t) * a * q * rib, y + Math.sin(t) * a * q * rib, hh + Math.sin(e) * a * rib],
              [Math.cos(t) * k, Math.sin(t) * k, Math.sin(e)],
            ),
          );
        }
        if (j) for (let i = 0; i < A; i++) m.quad(id[j - 1][i], id[j - 1][i + 1], id[j][i + 1], id[j][i]);
      } // the dark inside, with a dim red lamp for the eyes
      const s = [-Math.sin(-Math.PI / 2 + slit), Math.cos(-Math.PI / 2 + slit), 0];
      m.mat = MAT.glow;
      m.glow = 0.3;
      for (let j = 0; j < 8; j++) {
        const e0 = (j / 8) * 1.45,
          e1 = ((j + 1) / 8) * 1.45,
          P = (e, o) => [
            x + Math.cos(-Math.PI / 2 + slit) * a * 0.9 * Math.cos(e) + s[0] * o * a * 0.17,
            y + Math.sin(-Math.PI / 2 + slit) * a * 0.9 * Math.cos(e) + s[1] * o * a * 0.17,
            hh + Math.sin(e) * a * 0.9,
          ];
        m.c = [mix(170, 60, j / 8), mix(38, 12, j / 8), mix(20, 8, j / 8)];
        m.flat(P(e0, -1), P(e0, 1), P(e1, 1), P(e1, -1));
      }
      m.glow = 0;
      m.mat = MAT.plain;
      m.col('#c9c7bf');
      for (const o of [-1, 1]) {
        const P = [];
        for (let j = 0; j <= 14; j++) {
          const e = (j / 14) * 1.55;
          P.push([
            x + Math.cos(-Math.PI / 2 + slit) * a * 1.03 * Math.cos(e) + s[0] * o * a * 0.185,
            y + Math.sin(-Math.PI / 2 + slit) * a * 1.03 * Math.cos(e) + s[1] * o * a * 0.185,
            hh + Math.sin(e) * a * 1.03,
          ]);
        }
        m.pipe(P, a * 0.028, { n: 5 });
      }
    };
    drum(0, 0, 12, 9.5, -0.45);
    drum(-46, 3, 5.2, 7, 0.5);
    m.col('#cbc6ba');
    m.box(-42, -3.5, 0, 32, 8, 6.2);
    m.col('#8a5140');
    m.flat([-42.5, -4, 6.2], [-9.5, -4, 6.2], [-9.5, 0.5, 8.6], [-42.5, 0.5, 8.6]);
    m.mat = MAT.glow;
    for (let i = 0; i < 9; i++) {
      const lit = [2, 3, 7].includes(i);
      m.glow = lit ? 0.55 : 0.02;
      m.c = lit ? [255, 176, 96] : [40, 46, 60];
      m.flat(
        [-40 + i * 3.4, -3.56, 2],
        [-38.6 + i * 3.4, -3.56, 2],
        [-38.6 + i * 3.4, -3.56, 4.6],
        [-40 + i * 3.4, -3.56, 4.6],
      );
    }
    m.glow = 0;
    m.m = null;
    const w = M.point(M.all(M.at(D[0], D[1], z), M.rz(-0.16)), [-28, -4.5, 3.4]);
    L.add(w, 1.6, '#ffb870');
  }
  // oaks, a fence going downhill, and two deer who have stopped to look
  const grow = (az, d, o) => {
    const [x, y] = at(az, d);
    tree(m, x, y, h(x, y), { kind: 'oak', col: '#414a2c', bark: '#574c40', ...o });
  };
  grow(47, 21, { seed: 3, h: 8.2, n: 15000 * rich, leaf: 0.13, girth: 1.4, lean: -0.6 });
  grow(-52, 27, { seed: 8, h: 9, n: 10000 * rich, leaf: 0.17, girth: 1.4 });
  for (let i = 0; i < 34; i++) {
    const a = -70 + r() * 140,
      d = 70 + r() ** 1.5 * 330,
      [x, y] = at(a, d);
    if (Math.hypot(x - D[0], y - D[1]) < 56 || (Math.abs(a - 17) < 8 && d < 250 && h(x, y) > -14)) continue;
    tree(m, x, y, h(x, y), { kind: 'oak', seed: 40 + i, h: 7 + r() * 5, n: 700, leaf: 0.62, col: '#3b452a' });
  }
  m.mat = MAT.wood;
  m.col('#7d7163');
  let was = null;
  for (let i = 0; i < 17; i++) {
    const y = 5.5 + i * 3.1,
      x = -4.6 - i * 0.75 + Math.sin(i * 0.8) * 0.5,
      z = h(x, y),
      t = [x + (r() - 0.5) * 0.1, y, z + 1.12 + (r() - 0.5) * 0.1];
    m.pipe([[x, y, z - 0.2], t], [0.055, 0.045], { n: 6 });
    if (was)
      for (const k of [0.95, 0.62, 0.3]) {
        const a = [was[0], was[1], was[2] - 1.12 + k * 1.1],
          b = [t[0], t[1], t[2] - 1.12 + k * 1.1],
          c = mul(add(a, b), 0.5);
        c[2] -= 0.06;
        m.pipe([a, c, b], 0.006, { n: 3, cap: false });
      }
    was = t;
  }
  for (const [az, d, tn, s, up] of [
    [7.6, 24, 1.3, 1, 1],
    [10.6, 26.5, 1.9, 0.92, 0],
  ]) {
    const [x, y] = at(az, d),
      z = h(x, y);
    deer(m, x, y, z, tn, s, up);
  }
  // the valley, full of lamps, and the road down to it
  for (let i = 0; i < 15000 * rich; i++) {
    const a = (-58 + r() * 108) * RAD,
      d = 3900 + r() ** 1.25 * 8200,
      s = 170,
      x = Math.round((Math.sin(a) * d) / s) * s,
      y = Math.cos(a) * d,
      q = r() < 0.5,
      X = q ? x + (r() - 0.5) * 26 : Math.sin(a) * d,
      Y = q ? y : Math.round(y / s) * s + (r() - 0.5) * 26,
      z = h(X, Y);
    if (z > VAL + 45 || r() > smooth(0.3, 0.62, fbm(X / 900 + 5, Y / 900, 15, 3))) continue;
    const mv = q && r() < 0.1 ? [0, (r() < 0.5 ? -1 : 1) * 22] : [0, 0];
    L.add(
      [X, Y, z + 9],
      4 + r() * r() * 9,
      mv[1] > 0
        ? '#ff5a3c'
        : mv[1] < 0
          ? '#fff4e0'
          : r() < 0.66
            ? '#ffb062'
            : r() < 0.8
              ? '#fff2dc'
              : '#cfe2ff',
      mv,
      0.6,
    );
  }
  const pr = rng(7);
  for (let i = 0; i < 110; i++) {
    const s = pr() < 0.5 ? -1 : 1,
      a = s * (28 + pr() * 48),
      d = 1.2 + pr() * 2.8,
      [x, y] = at(a, d);
    plume(m, x, y, h(x, y), 0.42 + pr() * 0.5, {
      lean: [(pr() - 0.5) * 0.8 - s * 0.1, (pr() - 0.5) * 0.4],
      r: pr,
      col: '#b39a5e',
      head: '#e0c98c',
      fat: 1.1,
    });
  }
  return {
    m,
    grass: grass(h, Math.round(50000 * rich), {
      r1: 40,
      tall: 0.36,
      seed: 9,
      from: -1.5,
      to: 1.5,
      keep: (x, y, q) => (Math.abs(Math.atan2(x, y)) < 0.36 && q < 3 ? 0.6 : 1),
    }),
    lights: L.bytes(),
    water: null,
    haze: 9000,
    blade: [
      [0.3, 0.2, 0.085],
      [0.62, 0.47, 0.24],
    ],
    lamps: [],
    near: 60,
  };
}
function deer(m, x, y, z, turn, s, up) {
  const was = m.m,
    k = s;
  m.m = M.all(M.at(x, y, z), M.rz(-turn), M.size(k));
  m.mat = MAT.cloth;
  m.col('#8a6a48');
  const R = (P, X, Z) => ({ p: P, x: X, z: Z, s: [1, 0, 0], f: [0, 0, 1] });
  m.loft(
    [
      R([0, -0.72, 0.98], 0.05, 0.06),
      R([0, -0.62, 0.96], 0.13, 0.16),
      R([0, -0.3, 0.93], 0.165, 0.2),
      R([0, 0.15, 0.93], 0.16, 0.205),
      R([0, 0.45, 0.97], 0.14, 0.19),
      R([0, 0.58, 1.02], 0.08, 0.12),
    ],
    { n: 10 },
  );
  const neck = up
      ? [
          [0, 0.48, 1.02],
          [0, 0.68, 1.28],
          [0, 0.78, 1.5],
        ]
      : [
          [0, 0.48, 0.98],
          [0, 0.78, 0.86],
          [0, 1.02, 0.62],
        ],
    e = neck[2];
  m.pipe(neck, [0.115, 0.075, 0.062], { n: 8 });
  const nose = add(e, unit(up ? [0.45, 0.8, -0.18] : [0, 0.45, -0.9]), 0.27);
  m.pipe(
    [
      add(e, unit(sub(nose, e)), -0.06),
      add(e, unit(sub(nose, e)), 0.06),
      add(e, unit(sub(nose, e)), 0.2),
      nose,
    ],
    [0.05, 0.07, 0.042, 0.026],
    { n: 8 },
  );
  for (const o of [-1, 1]) {
    m.pipe(
      [add(e, [o * 0.05, 0, 0.04]), add(e, [o * 0.16, -0.03, 0.13]), add(e, [o * 0.21, -0.03, 0.15])],
      [0.03, 0.035, 0.006],
      { n: 5 },
    );
    for (const [Y, b] of [
      [0.42, 0],
      [-0.52, 1],
    ])
      m.pipe(
        [
          [o * 0.09, Y, 0.86],
          [o * 0.1, Y + (b ? 0.06 : 0.01), 0.48],
          [o * 0.1, Y - (b ? 0.04 : 0), 0.24],
          [o * 0.1, Y + 0.02, 0],
        ],
        [0.075, 0.032, 0.021, 0.026],
        { n: 6 },
      );
  }
  m.col('#e8dfcf');
  m.pipe(
    [
      [0, -0.72, 1.0],
      [0, -0.82, 0.84],
    ],
    [0.045, 0.02],
    { n: 5 },
  );
  m.m = was;
}

/* ---------- a canal in Amsterdam, from the bottom of a small boat ---------- */
function canal({ rich = 1 }) {
  const m = new Mesh(220000),
    r = rng(23),
    L = new Lights(),
    W = -1.25,
    Q = 0.55,
    HALF = 11.5,
    WALL = 19.5,
    lamps = [];
  m.mat = MAT.rock;
  m.col('#5f5a55');
  m.glow = 0;
  for (const s of [-1, 1])
    for (let y = -14; y < 250; y += 6) {
      const a = [s * HALF, y, W - 0.3],
        b = [s * HALF, y + 6, W - 0.3],
        c = [s * HALF, y + 6, Q],
        d = [s * HALF, y, Q];
      m.mat = MAT.brick;
      m.col('#6a5a50');
      m.seed = 0.5;
      s > 0 ? m.flat(a, d, c, b, 0.7) : m.flat(a, b, c, d, 0.7);
      m.mat = MAT.rock;
      m.col('#8d8880');
      m.box(s > 0 ? s * HALF - 0.05 : s * HALF - 0.45, y, Q - 0.16, 0.5, 5.96, 0.2);
      m.mat = MAT.brick;
      m.col('#75594c');
      m.flat(
        [Math.min(s * HALF, s * WALL), y, Q],
        [Math.max(s * HALF, s * WALL), y, Q],
        [Math.max(s * HALF, s * WALL), y + 6, Q],
        [Math.min(s * HALF, s * WALL), y + 6, Q],
        0.8,
      );
    }
  // the houses
  const BR = ['#7a3f33', '#5e3a34', '#8a5a44', '#4a3d3f', '#6d2f2c', '#94705a', '#3f4246', '#7b4a3a'],
    win = (x, z, w, h, lit, c) => {
      m.mat = MAT.plain;
      m.col('#e6e0d2');
      m.ao = 0.85;
      const f = 0.09;
      for (const [a, b, e, g] of [
        [x - f, z - f, w + 2 * f, f],
        [x - f, z + h, w + 2 * f, f],
        [x - f, z, f, h],
        [x + w, z, f, h],
      ])
        m.flat([a, -0.05, b], [a + e, -0.05, b], [a + e, -0.05, b + g], [a, -0.05, b + g]);
      m.box(x - 0.16, -0.14, z - f - 0.07, w + 0.32, 0.14, 0.08);
      m.mat = MAT.glow;
      m.c = lit ? c : [30, 38, 54];
      m.glow = lit || 0.03;
      m.seed = r();
      const a = m.put([x, 0.1, z], [0, -1, 0], 0.9),
        b = m.put([x + w, 0.1, z], [0, -1, 0], 0.9),
        e = m.put([x + w, 0.1, z + h], [0, -1, 0], lit ? 0.45 : 1),
        g = m.put([x, 0.1, z + h], [0, -1, 0], lit ? 0.45 : 1);
      m.quad(a, b, e, g);
      m.glow = 0;
      m.mat = MAT.plain;
      m.col('#ded8ca');
      for (const k of [0.5])
        m.flat(
          [x + w * k - 0.03, 0.02, z],
          [x + w * k + 0.03, 0.02, z],
          [x + w * k + 0.03, 0.02, z + h],
          [x + w * k - 0.03, 0.02, z + h],
        );
      for (const k of h > 1.7 ? [0.33, 0.66] : [0.5])
        m.flat(
          [x, 0.02, z + h * k - 0.025],
          [x + w, 0.02, z + h * k - 0.025],
          [x + w, 0.02, z + h * k + 0.025],
          [x, 0.02, z + h * k + 0.025],
        );
      m.ao = 1;
    };
  const house = (s, y, w, i) => {
    const was = m.m,
      hh = 9.5 + r() * 4.5,
      st = [0, 1, 2, 3, 1, 2][Math.floor(r() * 6)],
      g = 2.6 + w * 0.32 + r() * 0.8,
      cols = w > 6.4 ? 3 : 2 + (r() < 0.35),
      fl = 4,
      br = BR[Math.floor(r() * BR.length)];
    m.m = M.all(M.at(s * WALL, s > 0 ? y + w : y, Q), M.rz(s > 0 ? -Math.PI / 2 : Math.PI / 2));
    m.mat = MAT.brick;
    m.col(br);
    m.seed = r();
    m.ao = 1;
    const half = [[w / 2, 0]];
    if (st === 0) {
      const n = 5;
      for (let k = 0; k < n; k++) {
        const a = (w / 2) * (1 - k / n),
          b = (g * (k + 1)) / n;
        half.push([a, b], [(w / 2) * (1 - (k + 1) / n) + (k === n - 1 ? 0.45 : 0), b]);
      }
    } else if (st === 1) {
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        half.push([mix(w / 2, w * 0.17, smooth(0, 0.62, t) * (1 + 0.14 * Math.sin(t * 6))), g * t]);
      }
      half.push([w * 0.19, g], [w * 0.19, g + 0.18], [0, g + 0.62]);
    } else if (st === 2) {
      half.push(
        [w * 0.22, 0.1],
        [w * 0.235, 0.55],
        [w * 0.2, 1.0],
        [w * 0.2, g * 0.86],
        [w * 0.26, g * 0.88],
        [w * 0.26, g * 0.93],
        [0, g + 0.5],
      );
    } else half.push([w / 2 + 0.12, 0], [w / 2 + 0.12, 0.55], [0, 0.55]);
    // wall below, gable above
    m.flat([0, 0, 0], [w, 0, 0], [w, 0, hh], [0, 0, hh], 0.9);
    const c = m.put([w / 2, 0, hh], [0, -1, 0]);
    for (let k = 1; k < half.length; k++)
      for (const o of [-1, 1])
        m.tri(
          c,
          m.put([w / 2 + o * half[k - 1][0], 0, hh + half[k - 1][1]], [0, -1, 0]),
          m.put([w / 2 + o * half[k][0], 0, hh + half[k][1]], [0, -1, 0]),
        );
    m.mat = MAT.rock;
    m.col('#cfc6b2');
    for (let k = 1; k < half.length; k++)
      for (const o of [-1, 1]) {
        const a = [w / 2 + o * half[k - 1][0], -0.06, hh + half[k - 1][1]],
          b = [w / 2 + o * half[k][0], -0.06, hh + half[k][1]];
        if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.05) m.pipe([a, b], 0.075, { n: 5 });
      }
    if (st === 3) m.box(-0.1, -0.35, hh - 0.25, w + 0.2, 0.4, 0.4);
    m.mat = MAT.brick;
    m.col(br);
    m.flat([0, 9, 0], [0, 0, 0], [0, 0, hh], [0, 9, hh], 0.7);
    m.flat([w, 0, 0], [w, 9, 0], [w, 9, hh], [w, 0, hh], 0.7);
    m.mat = MAT.plain;
    m.col('#3b3336');
    const rg = st === 3 ? 1.6 : g * 0.92;
    m.flat([0, 0.15, hh], [w / 2, 0.15, hh + rg], [w / 2, 9, hh + rg], [0, 9, hh]);
    m.flat([w / 2, 0.15, hh + rg], [w, 0.15, hh], [w, 9, hh], [w / 2, 9, hh + rg]);
    m.mat = MAT.brick;
    m.col('#5a3a32');
    const cx = r() < 0.5 ? 0.3 : w - 1.1;
    m.box(cx, 4, hh + 0.5, 0.8, 0.8, rg + 0.4);
    m.mat = MAT.wood;
    m.col('#3a2c22');
    m.box(w / 2 - 0.09, -0.95, hh + g * 0.62, 0.18, 1, 0.2);
    const fh = [3.3, 3, 2.8, 2.4].map((v) => (v * hh) / 11.5);
    let z = 0.55;
    for (let f = 0; f < fl; f++) {
      const n = f ? cols : cols - 1,
        ww = Math.min(1.25, (w / cols) * 0.58),
        h1 = fh[f] * [0.62, 0.68, 0.64, 0.55][f];
      for (let k = 0; k < n; k++) {
        const x = (f ? (k + 0.5) / cols : (k + 1.5) / cols) * w - ww / 2,
          lit = r() < 0.46 ? 0.32 + r() * 0.6 : 0;
        win(x, z + 0.35, ww, h1, lit, [255, 150 + r() * 50, 66 + r() * 56]);
        if (lit > 0.4 && f === 0) L.add(M.point(m.m, [x + ww / 2, -0.3, z + 0.35 + h1 / 2]), 0.8, '#ffb066');
      }
      if (!f) {
        m.mat = MAT.wood;
        m.col(['#1f3a30', '#2a3550', '#5a1f22', '#20242a'][i % 4]);
        const x = (0.5 / cols) * w;
        m.box(x - 0.55, -0.04, 0, 1.1, 0.08, 2.9);
        m.mat = MAT.glow;
        m.glow = 0.5;
        m.col('#ffc27a');
        m.flat(
          [x - 0.45, -0.06, 2.35],
          [x + 0.45, -0.06, 2.35],
          [x + 0.45, -0.06, 2.8],
          [x - 0.45, -0.06, 2.8],
        );
        m.glow = 0;
        m.mat = MAT.rock;
        m.col('#a19a8c');
        for (let k = 0; k < 3; k++) m.box(x - 0.8, -0.35 * (3 - k), -0.02, 1.6, 0.35, 0.16 * (k + 1));
      }
      z += fh[f];
      if (f < fl - 1) {
        m.mat = MAT.rock;
        m.col('#c4baa6');
        m.box(0, -0.05, z - 0.06, w, 0.06, 0.1);
      }
    }
    if (st !== 3)
      win(w / 2 - 0.42, hh + g * 0.16, 0.84, Math.min(1.3, g * 0.36), r() < 0.4 ? 0.5 : 0, [255, 170, 90]);
    m.m = was;
    m.ao = 1;
  };
  for (const s of [-1, 1]) {
    let y = -12,
      i = 0;
    while (y < 236) {
      const w = 4.8 + r() * 2.6;
      if (y < 63 || y > 71) house(s, y, w, i++);
      y += w;
    }
  }
  // the bridge, with its arches picked out in lamps
  const BY = 64,
    BD = 7,
    deck = (x) => Q + 1.35 * Math.cos((clamp(x / 14, -1, 1) * Math.PI) / 2),
    arch = (x) => {
      for (const [c, w, t] of [
        [0, 3.6, 2.4],
        [-7.6, 2.7, 1.75],
        [7.6, 2.7, 1.75],
      ]) {
        const q = (x - c) / w;
        if (Math.abs(q) < 1) return W + t * Math.sqrt(1 - q * q) + 0.15;
      }
      return W - 0.3;
    },
    X = Array.from({ length: 97 }, (_, i) => -12 + i * 0.25);
  for (const [y, n] of [
    [BY, -1],
    [BY + BD, 1],
  ]) {
    m.mat = MAT.brick;
    m.col('#7a5246');
    m.seed = 0.3;
    for (let i = 1; i < X.length; i++) {
      const a = X[i - 1],
        b = X[i],
        A = [
          [a, y, arch(a)],
          [b, y, arch(b)],
          [b, y, deck(b)],
          [a, y, deck(a)],
        ];
      n < 0 ? m.flat(...A, 0.85) : m.flat(...A.reverse(), 0.85);
    }
  }
  m.mat = MAT.rock;
  m.col('#5d504a');
  for (let i = 1; i < X.length; i++) {
    const a = X[i - 1],
      b = X[i];
    if (arch(a) > W || arch(b) > W)
      m.flat([a, BY, arch(a)], [a, BY + BD, arch(a)], [b, BY + BD, arch(b)], [b, BY, arch(b)], 0.35);
    m.flat([a, BY, deck(a)], [b, BY, deck(b)], [b, BY + BD, deck(b)], [a, BY + BD, deck(a)], 0.8);
    m.box(a, BY - 0.12, deck(a) - 0.05, 0.25, 0.3, 0.16);
  }
  m.mat = MAT.plain;
  m.col('#23282a');
  {
    const P = [],
      P2 = [];
    for (let x = -12; x <= 12; x += 0.75) {
      P.push([x, BY, deck(x) + 1.05]);
      P2.push([x, BY, deck(x) + 0.6]);
      m.pipe(
        [
          [x, BY, deck(x)],
          [x, BY, deck(x) + 1.05],
        ],
        0.025,
        { n: 4 },
      );
    }
    m.pipe(P, 0.035, { n: 5 });
    m.pipe(P2, 0.02, { n: 4 });
  }
  for (const [c, w, t] of [
    [0, 3.6, 2.4],
    [-7.6, 2.7, 1.75],
    [7.6, 2.7, 1.75],
  ])
    for (let i = 0; i <= 16; i++) {
      const a = (Math.PI * i) / 16;
      L.add([c - Math.cos(a) * w, BY - 0.22, W + 0.2 + Math.sin(a) * t], 0.34, '#ffd091', [0, 0], 0.1);
    }
  lamps.push({ p: [0, BY - 2.4, W + 1.4], c: [1, 0.66, 0.32], k: 9, id: 'arch' });
  {
    const a = person(
      m,
      -2.2,
      BY + 1,
      deck(-2.2),
      Math.PI + 0.3,
      { armL: [0.95, 0.1], armR: [0.95, 0.1], elbL: 0.4, elbR: 0.4, lean: 0.22, head: [-0.5, 0, 0] },
      { coat: '#8a3b34', long: 0.5 },
    );
    person(
      m,
      -1.5,
      BY + 1,
      deck(-1.5),
      Math.PI - 0.2,
      { armR: [1.9, 0.2], elbR: 0.3, head: [-0.55, 0, 0] },
      { coat: '#3a5070', legs: '#23283a', hat: '#c9a24a' },
    );
  }
  // elms, lamps, bicycles against the rail, boats tied up
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const y = 7 + i * 17 + r() * 4 + (s > 0 ? 6 : 0);
      if (Math.abs(y - 67) < 7) continue;
      tree(m, s * (HALF + 1.5), y, Q, {
        kind: 'elm',
        seed: 70 + i + (s > 0 ? 20 : 0),
        h: 9.5 + r() * 2.5,
        n: (i < 3 ? 5200 : 1500) * rich,
        leaf: i < 3 ? 0.15 : 0.28,
        col: '#5c7038',
        bark: '#4c443c',
        lean: -s * 0.5,
      });
    }
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = s * (HALF + 0.7),
        y = 15 + i * 24 + (s > 0 ? 11 : 0),
        z = Q;
      if (Math.abs(y - 67) < 5) continue;
      m.mat = MAT.plain;
      m.col('#1e2a26');
      m.turned(
        x,
        y,
        z,
        [
          [0, 0.14],
          [0.5, 0.12],
          [0.55, 0.07],
          [2.9, 0.045],
          [3.0, 0.1],
          [3.06, 0.1],
        ],
        { n: 8 },
      );
      m.turned(
        x,
        y,
        z + 3.62,
        [
          [0, 0.26],
          [0.12, 0.2],
          [0.3, 0.05],
          [0.42, 0.02],
        ],
        { n: 6 },
      );
      m.mat = MAT.glow;
      m.glow = 1;
      m.col('#ffdba0');
      m.turned(
        x,
        y,
        z + 3.06,
        [
          [0, 0.12],
          [0.56, 0.22],
        ],
        { n: 6 },
      );
      m.glow = 0;
      L.add([x, y, z + 3.4], 1.25, '#ffc47e', [0, 0], 0.05);
      if (i < 4) lamps.push({ p: [x - s * 0.2, y, z + 3.3], c: [1, 0.64, 0.31], k: 5.5 });
    }
  const bike = (x, y, z, turn, c) => {
    const was = m.m;
    m.m = M.all(M.at(x, y, z), M.rz(turn), M.ry(0.12));
    m.mat = MAT.plain;
    m.col('#1c1d20');
    for (const o of [-0.54, 0.54]) {
      m.pipe(
        Array.from({ length: 17 }, (_, i) => [
          0,
          o + Math.cos((i / 16) * TAU) * 0.34,
          0.35 + Math.sin((i / 16) * TAU) * 0.34,
        ]),
        0.022,
        { n: 4, cap: false },
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        m.pipe(
          [
            [0, o - Math.cos(a) * 0.33, 0.35 - Math.sin(a) * 0.33],
            [0, o + Math.cos(a) * 0.33, 0.35 + Math.sin(a) * 0.33],
          ],
          0.003,
          { n: 3, cap: false },
        );
      }
    }
    m.col(c);
    const A = [0, -0.54, 0.35],
      B = [0, -0.06, 0.3],
      S = [0, -0.2, 0.86],
      F = [0, 0.4, 0.86],
      E = [0, 0.54, 0.35];
    for (const l of [
      [A, B],
      [B, S],
      [S, F],
      [B, F],
      [A, S],
      [F, E],
    ])
      m.pipe(l, 0.019, { n: 5 });
    m.col('#1b1716');
    m.pipe(
      [
        [0, -0.36, 0.96],
        [0, -0.12, 0.97],
      ],
      [0.075, 0.03],
      { n: 6 },
    );
    m.pipe(
      [
        [-0.26, 0.26, 1.08],
        [-0.1, 0.36, 1.06],
        [0.1, 0.36, 1.06],
        [0.26, 0.26, 1.08],
      ],
      0.014,
      { n: 4 },
    );
    m.pipe([F, [0, 0.37, 1.06]], 0.014, { n: 4 });
    m.m = was;
  };
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? -1 : 1,
      y = 9 + i * 3.4 + r();
    if (Math.abs(y - 67) < 6) continue;
    bike(
      s * (HALF + 0.55),
      y,
      Q,
      (r() - 0.5) * 0.5,
      ['#2f5a4c', '#8a2f2a', '#2e3f66', '#b08a3a', '#3a3a3c'][i % 5],
    );
  }
  const hull = (x, y, l, w, c, dir = 1, cover) => {
    const was = m.m;
    m.m = M.at(x, y, W);
    m.mat = MAT.wood;
    m.col(c);
    const n = 14,
      id = [],
      prof = [
        [0, -0.15],
        [0.72, 0.02],
        [0.96, 0.34],
        [1, 0.62],
      ];
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        b =
          (w / 2) *
          Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.9)), 0.55) *
          (t > 0.5 ? 1 : mix(0.72, 1, t * 2)),
        rise = 0.22 * (2 * t - 1) ** 2,
        row = [];
      for (const s of [-1, 1])
        for (let k = 0; k < 4; k++) {
          const q = s < 0 ? 3 - k : k;
          row.push(
            m.put(
              [s * prof[q][0] * b, (t - 0.5) * l * dir, prof[q][1] + rise * (q / 3)],
              unit([s * (q ? 1 : 0.2), 0, q > 1 ? 0.2 : -0.6]),
              0.5 + q * 0.16,
            ),
          );
        }
      id.push(row);
      if (j) for (let k = 0; k < 7; k++) m.quad(id[j - 1][k], id[j - 1][k + 1], row[k + 1], row[k]);
    }
    m.mat = MAT.cloth;
    m.col(cover);
    const P = [],
      up = (t, s) => {
        const b =
          (w / 2) *
          Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.9)), 0.55) *
          (t > 0.5 ? 1 : mix(0.72, 1, t * 2));
        return [
          s * b * 0.97,
          (t - 0.5) * l * dir,
          0.6 + 0.22 * (2 * t - 1) ** 2 + (1 - s * s) * 0.34 * Math.sin(Math.PI * t),
        ];
      };
    for (let j = 0; j <= n; j++) {
      P.push([]);
      for (let k = 0; k <= 8; k++) P[j].push(m.put(up(j / n, k / 4 - 1), unit([(k / 4 - 1) * 0.8, 0, 1])));
      if (j) for (let k = 0; k < 8; k++) m.quad(P[j - 1][k], P[j - 1][k + 1], P[j][k + 1], P[j][k]);
    }
    m.m = was;
  };
  hull(-9.6, 13, 7, 2.3, '#6b4a30', 1, '#3b5a4c');
  hull(9.7, 19, 6.4, 2.2, '#3a2a22', 1, '#7a3a30');
  hull(-9.7, 24, 6, 2.1, '#2b3946', 1, '#a89670');
  hull(9.6, 43, 7.4, 2.4, '#7a5a3c', 1, '#30445c');
  hull(9.6, 51.5, 6, 2.1, '#4a2f2a', 1, '#5c6b4a');
  {
    m.m = M.at(-9.2, 42, W);
    m.mat = MAT.wood;
    m.col('#26352f');
    m.box(-1.9, -8.5, -0.2, 3.8, 17, 1.0);
    m.col('#8c3f2c');
    m.box(-1.6, -7, 0.8, 3.2, 13.5, 1.75);
    m.col('#d9d2c0');
    m.box(-1.75, -7.2, 2.5, 3.5, 13.9, 0.14);
    for (let i = 0; i < 6; i++) {
      m.mat = MAT.glow;
      m.glow = [0.8, 0.7, 0.08, 0.75, 0.6, 0.1][i];
      m.col('#ffb869');
      m.flat(
        [1.62, -6.2 + i * 2.2, 1.25],
        [1.62, -4.9 + i * 2.2, 1.25],
        [1.62, -4.9 + i * 2.2, 2.15],
        [1.62, -6.2 + i * 2.2, 2.15],
      );
      m.glow = 0;
      m.mat = MAT.plain;
    }
    m.m = null;
    lamps.push({ p: [-6.6, 42, W + 1.6], c: [1, 0.62, 0.3], k: 3 });
  }
  m.mat = MAT.leaf;
  for (let i = 0; i < 260; i++) {
    const y = 35.5 + Math.floor(r() * 7) * 2 + r() * 0.7,
      D = unit([r() - 0.5, r() - 0.5, 0.8]);
    m.leaf(
      [-7.9 + r() * 0.3, y, W + 2.65],
      D,
      unit(cross(D, [1, 0, 0])),
      0.34,
      0.06,
      [0, 0, 1],
      0.9,
      [64, 92, 48],
      0.3,
    );
  }
  // a church tower far off, where the canal bends
  {
    const y = 330;
    m.m = M.at(-16, y, Q);
    m.mat = MAT.brick;
    m.col('#7b5a4a');
    m.box(-5, 0, 0, 10, 10, 34);
    m.mat = MAT.rock;
    m.col('#b9ae99');
    m.box(-5.6, -0.6, 34, 11.2, 11.2, 1.2);
    m.turned(
      0,
      5,
      35,
      [
        [0, 4.4],
        [9, 4.4],
        [9.3, 5],
        [10, 5],
        [10.2, 3.6],
        [15, 3.4],
        [15.4, 4],
        [18, 3.2],
        [20, 1.4],
        [23, 0.8],
        [30, 0.1],
      ],
      { n: 8 },
    );
    m.mat = MAT.glow;
    m.glow = 0.8;
    m.col('#ffe2b0');
    m.pipe(
      [
        [0, -0.1, 28],
        [0, -0.35, 28],
      ],
      2.1,
      { n: 20 },
    );
    m.glow = 0;
    m.m = null;
    L.add([-16, y - 1, 45], 5, '#ffcf90');
    lamps.push({ p: [-16, y - 9, 30], c: [1, 0.7, 0.38], k: 300 });
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      m.mat = MAT.brick;
      m.col(BR[i % 8]);
      m.seed = r();
      const w = 7,
        x = -34 + i * 7.2;
      if (s > 0) {
        m.box(x, 262 + r() * 3, Q, w, 9, 11 + r() * 5);
        m.mat = MAT.glow;
        for (let k = 0; k < 6; k++) {
          const lit = r() < 0.5;
          m.glow = lit ? 0.6 : 0.03;
          m.c = lit ? [255, 176, 96] : [34, 40, 52];
          const a = x + 1 + (k % 3) * 2,
            z = 3 + Math.floor(k / 3) * 4;
          m.flat([a, 261.9, z], [a + 1.1, 261.9, z], [a + 1.1, 261.9, z + 2.2], [a, 261.9, z + 2.2]);
        }
        m.glow = 0;
      }
    }
  // your own boat: the inside of the bow, a rope, a blanket and a jar with a candle in it
  {
    m.bone = 2;
    m.mat = MAT.wood;
    const side = (t, s, k) => {
      const y = -1 + 4.5 * t,
        b = 1.02 * Math.pow(1 - Math.pow(clamp(t), 2.6), 0.62);
      return [s * b * k, y, -1.0 + 0.52 * (k > 0.8 ? 1 : 0) + 0.24 * t * t * (k > 0.8 ? 1 : 0)];
    };
    for (const s of [-1, 1])
      for (let j = 0; j < 26; j++) {
        const t0 = j / 26,
          t1 = (j + 1) / 26;
        for (const [a, b, c] of [
          [0.55, 0.9, '#6b4427'],
          [0.9, 1.0, '#7c5030'],
        ]) {
          m.col(c);
          const q = (t, k) => side(t, s, k);
          m.flat(
            ...(s > 0 ? [q(t0, b), q(t0, a), q(t1, a), q(t1, b)] : [q(t0, a), q(t0, b), q(t1, b), q(t1, a)]),
          );
        }
      }
    for (const s of [-1, 1]) {
      m.col('#8a5a34');
      m.pipe(
        Array.from({ length: 27 }, (_, j) => side(j / 26, s, 1.0)),
        0.042,
        { n: 7 },
      );
      m.col('#4b2f1c');
      m.pipe(
        Array.from({ length: 27 }, (_, j) => add(side(j / 26, s, 1.0), [0, 0, -0.12])),
        0.018,
        { n: 5 },
      );
    }
    m.col('#7a4e2c');
    for (let i = 0; i < 7; i++) {
      const y = 1.75 + i * 0.22,
        t = (y + 1) / 4.5,
        b = 1.0 * Math.pow(1 - Math.pow(clamp(t), 2.6), 0.62);
      m.box(-b, y, -0.36 + 0.22 * t * t - 0.1, 2 * b, 0.205, 0.04);
    }
    for (let j = 0; j < 9; j++) {
      const x0 = -0.92 + j * 0.206,
        z = Math.max(W + 0.05, -0.92);
      m.seed = j / 9;
      m.col(j % 2 ? '#6d4628' : '#75502f');
      m.box(x0, -1, z, 0.198, 4.2, 0.03);
    }
    m.mat = MAT.cloth;
    {
      const z = Math.max(W + 0.05, -0.92) + 0.035,
        hues = ['#7c2f2b', '#d9c9a0', '#2f4a63', '#d9c9a0'];
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 14; i++) {
          const X = -0.62 + i * 0.089,
            Y = 1.62 + j * 0.06,
            up = (a, b) => z + 0.012 + 0.016 * Math.sin(a * 9 + b * 3) * Math.sin(b * 7);
          m.col(hues[j % 8 === 3 ? 1 : j % 8 === 5 ? 2 : 0]);
          m.flat(
            [X, Y, up(X, Y)],
            [X + 0.095, Y, up(X + 0.095, Y)],
            [X + 0.095, Y + 0.06, up(X + 0.095, Y + 0.06)],
            [X, Y + 0.06, up(X, Y + 0.06)],
          );
        }
    }
    m.col('#c9b78e');
    m.loft(
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 39) * TAU * 3.4,
          q = 0.2 - i * 0.0022;
        return {
          p: [0.42 + Math.cos(a) * q, 2.15 + Math.sin(a) * q, -0.235 + i * 0.0016],
          x: 0.02,
          z: 0.02,
          s: [Math.cos(a), Math.sin(a), 0],
          f: [0, 0, 1],
        };
      }),
      { n: 6 },
    );
    m.mat = MAT.wet;
    m.col('#c9d8dc');
    m.turned(
      -0.38,
      2.35,
      -0.25,
      [
        [0, 0.055],
        [0.02, 0.062],
        [0.1, 0.062],
        [0.12, 0.05],
        [0.14, 0.052],
      ],
      { n: 12 },
    );
    m.mat = MAT.glow;
    m.glow = 1;
    m.col('#ffd9a0');
    m.turned(
      -0.38,
      2.35,
      -0.2,
      [
        [0, 0.02],
        [0.03, 0.026],
        [0.08, 0.004],
      ],
      { n: 8 },
    );
    m.glow = 0;
    m.bone = 0;
    lamps.unshift({ p: [-0.38, 2.3, -0.06], c: [1, 0.6, 0.26], k: 0.34, id: 'jar', bone: 2 });
    L.add([-0.38, 2.34, -0.15], 0.055, '#ffd49a', [0, 0], 0.5);
  }
  m.ao = 1;
  return {
    m,
    grass: null,
    lights: L.bytes(),
    water: W,
    calm: 0.5,
    haze: 700,
    lamps: lamps.slice(0, 12),
    near: 74,
    boat: [0, 1, 0],
  };
}

/* ---------- a slope above Los Angeles ---------- */
function basin({ rich = 1 }) {
  const m = new Mesh(180000),
    r = rng(37),
    L = new Lights(),
    PL = -230,
    SEA = -236,
    coast = (x, y) => x * 0.52 + y * 0.86 - 17500 + (fbm(x / 5200 + 3, y / 5200, 4, 3) - 0.5) * 5200;
  const h = (x, y) => {
    const R = Math.hypot(x, y),
      n = fbm(x / 8 + 5, y / 8 + 9, 7, 4) - 0.5,
      g = fbm(x / 150 + 1, y / 150 + 8, 9, 4) - 0.5;
    let z =
      -0.42 -
      0.15 * Math.min(R, 16) * smooth(-0.2, 0.6, y / (R + 0.001)) +
      n * 0.9 * smooth(2, 12, R) +
      (PL + 0.42) * smooth(3, 640, Math.hypot(Math.max(0, y), x * 0.35)) ** 0.72 +
      g * 90 * smooth(40, 240, R) * (1 - smooth(500, 900, y));
    const l = Math.hypot(x + 330, y - 470) / 240;
    z = Math.max(z, mix(-240, -34 + g * 40, Math.exp(-(l ** 2.2))));
    if (R > 1000)
      z = Math.max(
        coast(x, y) > 0 ? SEA - 3 : PL,
        PL +
          bands([x, y], R, [
            [-52, 21000, 520, 4600, 2],
            [-72, 17000, 420, 5200, 2],
          ]) *
            (0.6 + 0.8 * fbm(x / 2600, y / 2600, 2, 5)),
      );
    return z;
  };
  const look = (x, y, z, n, R) => {
    const g = fbm(x / 3, y / 3, 41, 3),
      s = smooth(0.52, 0.6, fbm(x / 11, y / 11, 17, 4));
    const c = R > 1100 ? [30, 30, 36] : [mix(112, 150, g), mix(92, 118, g), mix(62, 76, g)];
    return [
      c.map((v, i) => mix(v, R > 1100 ? v : [54, 62, 42][i], s)),
      R > 1100 ? 0 : smooth(0.7, 0.8, g),
      clamp(0.65 + g * 0.4),
    ];
  };
  ground(m, h, look, { water: SEA, fine: rich, from: -2, to: 2 });
  // the city: streets run away from you as strings of lamps, and the long roads move
  const CO = ['#ffa552', '#ffb468', '#ffc788', '#fff0d6', '#dfeaff'],
    put = (x, y, s, c, v, tw = 0.5) => {
      if (coast(x, y) > -150) return;
      const z = h(x, y);
      if (z > PL + 25) return;
      L.add([x, y, z + 8], s, c, v, tw);
    };
  for (let k = 0; k < 74; k++) {
    const x0 = -9000 + k * 270 + (r() - 0.5) * 60,
      big = k % 6 === 0;
    for (let y = 640; y < 21000; y += (big ? 26 : 62) * (1 + y / 2600))
      if (r() < (big ? 0.97 : 0.74))
        put(
          x0 + (r() - 0.5) * 8 + y * -0.05,
          y + r() * 14,
          (big ? 6.5 : 3.6) + r() * r() * 5,
          CO[big ? (r() * 3) | 0 : (r() * 5) | 0],
          [0, 0],
        );
    if (big)
      for (let i = 0; i < 90 * rich; i++) {
        const y = 700 + r() ** 1.6 * 12000,
          dn = r() < 0.5;
        put(
          x0 + (dn ? -13 : 13) + y * -0.05,
          y,
          8,
          dn ? '#fff6e6' : '#ff4a30',
          [0, (dn ? -1 : 1) * (18 + r() * 9)],
          0.1,
        );
      }
  }
  for (let k = 0; k < 80; k++) {
    const y0 = 660 * 1.043 ** k,
      big = k % 5 === 0;
    for (let x = -y0 * 1.7; x < y0 * 1.7; x += (big ? 30 : 74) * (1 + y0 / 2600))
      if (r() < 0.72)
        put(x + r() * 20, y0 + (r() - 0.5) * 12, (big ? 6 : 3.6) + r() * r() * 5, CO[(r() * 5) | 0], [0, 0]);
  }
  // towers
  const tower = (x, y, w, d, hh, i) => {
    m.mat = MAT.plain;
    m.col(['#4c5058', '#5a5550', '#3f4854'][i % 3]);
    m.box(x - w / 2, y - d / 2, PL, w, d, hh);
    if (i % 4 === 1) m.box(x - w / 3, y - d / 3, PL + hh, w / 1.5, d / 1.5, hh * 0.08);
    m.mat = MAT.glow;
    const C = Math.max(3, Math.round(w / 9)),
      F = Math.round(hh / 11);
    for (let f = 1; f < F; f++)
      for (const s of [0, 1])
        for (let c = 0; c < C; c++) {
          if (r() < 0.52) continue;
          m.glow = 0.25 + r() * 0.55;
          m.c = r() < 0.72 ? [255, 206, 140] : [206, 226, 255];
          m.seed = r();
          const z = PL + (f * hh) / F,
            a = -w / 2 + ((c + 0.18) * w) / C,
            b = a + (w / C) * 0.64;
          if (!s)
            m.flat(
              [x + a, y - d / 2 - 0.4, z],
              [x + b, y - d / 2 - 0.4, z],
              [x + b, y - d / 2 - 0.4, z + (hh / F) * 0.5],
              [x + a, y - d / 2 - 0.4, z + (hh / F) * 0.5],
            );
          else {
            const e = x > 0 ? -1 : 1,
              k = d / w;
            m.flat(
              [x + e * (w / 2 + 0.4), y + a * k, z],
              [x + e * (w / 2 + 0.4), y + b * k, z],
              [x + e * (w / 2 + 0.4), y + b * k, z + (hh / F) * 0.5],
              [x + e * (w / 2 + 0.4), y + a * k, z + (hh / F) * 0.5],
            );
          }
        }
    m.glow = 0;
    if (hh > 240) L.add([x, y, PL + hh + 14], 9, '#ff4a3a', [0, 0], 0.9);
  };
  const tx = at(-13, 4300);
  for (let i = 0; i < 24; i++) {
    const q = r() + r() - 1,
      x = tx[0] + q * 620,
      y = tx[1] + (r() - 0.5) * 700,
      hh = (110 + r() * 250) * (1 - 0.6 * Math.abs(q));
    tower(x, y, 38 + r() * 26, 38 + r() * 22, hh, i);
  }
  const t2 = at(24, 6800);
  for (let i = 0; i < 11; i++)
    tower(t2[0] + (r() - 0.5) * 700, t2[1] + (r() - 0.5) * 500, 44 + r() * 20, 44, 90 + r() * 170, i + 40);
  // fan palms, taller than anything has a right to be
  for (const [az, d, hh, s, tn] of [
    [45, 27, 19, 3, 1],
    [50, 31, 23, 5, 2.4],
    [55, 25, 16.5, 7, 0.3],
    [-57, 30, 20, 9, 2],
    [19.5, 62, 20, 11, 1],
    [14, 85, 22, 12, 0],
    [-33, 120, 24, 13, 2],
    [10, 130, 24, 14, 1],
    [63, 48, 21, 15, 3],
  ]) {
    const [x, y] = at(az, d);
    palm(m, x, y, h(x, y), {
      seed: s,
      h: hh,
      kind: 'fan',
      turn: tn,
      lean: 1.8,
      rich: d < 60 ? 1 : 0.5,
      col: '#4a5c38',
    });
  }
  // an agave gone to flower, low scrub, and a car with two people on its bonnet
  const agave = (x, y, k, mast) => {
    const z = h(x, y);
    m.mat = MAT.leaf;
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        u = 0.18 + (i / 34) * 1.05,
        D = unit([Math.cos(a) * Math.cos(u), Math.sin(a) * Math.cos(u), Math.sin(u)]);
      m.seed = r();
      const S = unit(cross(D, [0, 0, 1])),
        U = cross(S, D),
        l = k * (0.95 - (0.2 * i) / 34),
        p = [x, y, z + 0.04],
        q = add(add(p, D, l * 0.55), [0, 0, 1], l * 0.05),
        e = add(add(p, D, l), [0, 0, 1], l * 0.16),
        w = k * 0.085,
        c = [104, 128, 112];
      for (const s of [-1, 1]) {
        const n = unit(add(U, S, -s * 0.6));
        m.quad(
          m.put(p, n, 0.35, c),
          m.put(add(add(p, D, l * 0.3), S, s * w), n, 0.7, c),
          m.put(add(q, S, s * w * 0.8), n, 0.9, c),
          m.put(q, n, 0.8, c),
        );
        m.tri(m.put(q, n, 0.8, c), m.put(add(q, S, s * w * 0.8), n, 0.9, c), m.put(e, n, 1, c));
      }
    }
    if (mast) {
      m.mat = MAT.wood;
      m.col('#6d6248');
      m.pipe(
        [
          [x, y, z],
          [x + 0.05, y, z + mast * 0.6],
          [x + 0.12, y, z + mast],
        ],
        [0.055, 0.04, 0.02],
        { n: 7 },
      );
      m.mat = MAT.leaf;
      for (let i = 0; i < 15; i++) {
        const t = 0.55 + (0.43 * i) / 15,
          a = i * 2.4,
          p = [x + 0.1 * t, y, z + mast * t],
          l = (1.05 - t) * mast * 0.34,
          e = add(p, unit([Math.cos(a), Math.sin(a), 0.35]), l);
        m.mat = MAT.wood;
        m.pipe([p, e], 0.014, { n: 4 });
        m.mat = MAT.leaf;
        for (let j = 0; j < 26; j++) {
          const D = unit([r() - 0.5, r() - 0.5, r() * 0.8]);
          m.leaf(
            add(e, [(r() - 0.5) * 0.2, (r() - 0.5) * 0.2, 0]),
            D,
            unit(cross(D, [1, 0.2, 0])),
            0.15,
            0.02,
            [0, 0, 1],
            0.9,
            [168, 150, 84],
            0.2,
          );
        }
      }
    }
  };
  agave(-1.15, 3.4, 0.72, 0);
  agave(...at(-31, 5.6), 0.95, 4.4);
  agave(...at(36, 4.6), 0.8, 0);
  m.mat = MAT.leaf;
  for (let i = 0; i < 60; i++) {
    const a = -75 + r() * 150,
      d = 5 + r() ** 1.5 * 46,
      [x, y] = at(a, d),
      z = h(x, y),
      s = 0.35 + r() * 0.6;
    if (Math.abs(a - 11) < 13 && d < 14) continue;
    for (let j = 0; j < 230 * rich; j++) {
      const t = r() * TAU,
        v = r() * 1.5,
        D = unit([Math.cos(t) * Math.cos(v), Math.sin(t) * Math.cos(v), Math.sin(v) + 0.1]),
        q = s * (0.4 + r() * 0.6);
      m.seed = r();
      m.leaf(
        [x + D[0] * q, y + D[1] * q, z + D[2] * q * 0.8],
        unit(add(D, [r() - 0.5, r() - 0.5, 0.3])),
        unit(cross(D, [0, 0, 1])),
        0.09,
        0.016,
        D,
        clamp(0.3 + D[2] * 0.7),
        [74 + r() * 24, 82 + r() * 20, 54],
        0.3,
      );
    }
  }
  {
    const c = at(11.5, 8.6);
    car(m, c[0], c[1], h(...c), 0.5, r);
  }
  const pr = rng(17);
  for (let i = 0; i < 46; i++) {
    const s = pr() < 0.5 ? -1 : 1,
      a = s * (34 + pr() * 42),
      d = 1.3 + pr() * 2.4,
      [x, y] = at(a, d);
    plume(m, x, y, h(x, y), 0.38 + pr() * 0.42, {
      lean: [(pr() - 0.5) * 0.8, (pr() - 0.5) * 0.4],
      r: pr,
      col: '#a08c60',
      head: '#d8c79a',
    });
  }
  return {
    m,
    grass: grass(h, Math.round(26000 * rich), {
      r1: 26,
      tall: 0.26,
      seed: 19,
      from: -1.5,
      to: 1.5,
      keep: (x, y, q) => (Math.hypot(x - 1.7, y - 8.4) < 2.6 ? 0 : 0.8),
    }),
    lights: L.bytes(),
    water: SEA,
    calm: 2.2,
    haze: 15000,
    blade: [
      [0.21, 0.16, 0.085],
      [0.5, 0.4, 0.23],
    ],
    lamps: [],
    near: 60,
  };
}
// a long low open car, nobody's in particular
function car(m, x, y, z, turn, r) {
  const was = m.m,
    B = M.all(M.at(x, y, z), M.rz(-turn));
  m.m = B;
  m.mat = MAT.wet;
  m.col('#7c2f2a');
  const R = (Y, w, lo, hi) => ({
    p: [0, Y, (lo + hi) / 2],
    x: w,
    z: (hi - lo) / 2,
    s: [1, 0, 0],
    f: [0, 0, 1],
  });
  m.loft(
    [
      R(-2.35, 0.74, 0.42, 0.72),
      R(-2.2, 0.86, 0.3, 0.84),
      R(-1.4, 0.91, 0.26, 0.9),
      R(-0.6, 0.92, 0.26, 0.86),
      R(0.5, 0.92, 0.26, 0.86),
      R(1.4, 0.9, 0.26, 0.84),
      R(2.15, 0.86, 0.28, 0.76),
      R(2.4, 0.76, 0.38, 0.66),
    ],
    { n: 20, sq: 0.85 },
  );
  m.mat = MAT.cloth;
  m.col('#2a211d');
  m.box(-0.66, -1.15, 0.7, 1.32, 1.5, 0.22);
  m.col('#8d7350');
  m.box(-0.62, -1.25, 0.78, 1.24, 0.2, 0.44);
  m.box(-0.6, -0.32, 0.74, 0.56, 0.2, 0.46);
  m.box(0.04, -0.32, 0.74, 0.56, 0.2, 0.46);
  m.mat = MAT.wet;
  m.col('#aeb6bd');
  m.pipe(
    [
      [-0.74, 0.52, 0.86],
      [-0.62, 0.34, 1.24],
      [0.62, 0.34, 1.24],
      [0.74, 0.52, 0.86],
    ],
    0.022,
    { n: 6 },
  );
  m.pipe(
    [
      [-0.84, 2.4, 0.52],
      [0.84, 2.4, 0.52],
    ],
    0.05,
    { n: 8 },
  );
  m.pipe(
    [
      [-0.84, -2.38, 0.52],
      [0.84, -2.38, 0.52],
    ],
    0.05,
    { n: 8 },
  );
  m.mat = MAT.plain;
  for (const Y of [-1.45, 1.5])
    for (const s of [-1, 1]) {
      m.col('#17171a');
      m.pipe(
        [
          [s * 0.7, Y, 0.32],
          [s * 0.93, Y, 0.32],
        ],
        0.33,
        { n: 20 },
      );
      m.col('#b8bcc0');
      m.pipe(
        [
          [s * 0.92, Y, 0.32],
          [s * 0.945, Y, 0.32],
        ],
        0.17,
        { n: 14 },
      );
    }
  m.mat = MAT.glow;
  m.glow = 0.16;
  m.col('#ff3a22');
  for (const s of [-1, 1])
    m.pipe(
      [
        [s * 0.62, -2.37, 0.66],
        [s * 0.62, -2.42, 0.66],
      ],
      0.07,
      { n: 10 },
    );
  m.glow = 0;
  m.m = was;
  const P = (a, b, c) => M.point(B, [a, b, c]);
  {
    const a = P(-0.32, 1.35, 0.72),
      b = P(0.3, 1.28, 0.72);
    person(
      m,
      ...a,
      turn + 0.05,
      {
        hip: 0.1,
        lean: -0.28,
        legL: [1.15, 0.06],
        legR: [1.0, 0.06],
        kneeL: 0.35,
        kneeR: 0.65,
        armL: [-0.55, 0.16],
        armR: [-0.5, 0.1],
        elbL: 0.1,
        elbR: 0.1,
        head: [-0.3, 0.1, 0],
      },
      { coat: '#cfc7b4', legs: '#3a4a66' },
    );
    person(
      m,
      ...b,
      turn - 0.12,
      {
        hip: 0.1,
        lean: -0.2,
        legL: [1.1, 0.06],
        legR: [1.2, 0.06],
        kneeL: 0.5,
        kneeR: 0.4,
        armL: [-0.4, 0.1],
        armR: [1.75, 0.12],
        elbL: 0.2,
        elbR: 0.12,
        head: [-0.36, -0.1, 0],
      },
      { coat: '#35586b', legs: '#5a4a40', bun: true },
    );
  }
}

export const PLACES = { hill, bay, canal, basin };
export function build(kind, opts = {}) {
  const p = PLACES[kind](opts),
    m = p.m.slices(16);
  return { ...p, m };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  onmessage = ({ data: { kind, opts } }) => {
    try {
      const p = build(kind, opts),
        move = [p.m.v, p.m.i.buffer, p.lights.v];
      if (p.grass) move.push(p.grass.v);
      postMessage({ kind, p }, move);
    } catch (e) {
      postMessage({ kind, error: String(e.stack || e).slice(0, 400) });
    }
  };
