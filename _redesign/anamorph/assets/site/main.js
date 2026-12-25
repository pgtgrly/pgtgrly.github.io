// Walking round the cloud. Hundreds of things hang on threads in one place, and from a few spots on the ring round them they add up to something.
import { Hall } from './hall.js';
import { STOPS, FRAME, SMALLER, HALL, TILES, PENGUIN, put3 } from './picture.js';
import { guest, before, after, tiles } from './words.js';
import hung from './hang.js';
import { stock } from './things.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { paintWords } from './words-on-walls.js';

const D = document,
  $ = (s, e = D) => e.querySelector(s),
  $$ = (s, e = D) => [...e.querySelectorAll(s)],
  root = D.documentElement,
  TAU = Math.PI * 2;
const Qy = new URLSearchParams(location.search),
  pin = Qy.has('u') ? +Qy.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  held = Qy.has('still');
let still = held || calm.matches;
const stops = $$('.stop'),
  LAST = stops.length - 1,
  copies = stops.map((s) => $('.copy', s)),
  back = $('.back'),
  said = $('.after'),
  plan = $$('.plan a'),
  you = $('.you'),
  title = D.title;
const LEG = [1.9, 3, 2.2, 1.7, 2],
  DIP = [0.7, 1.9, 1.1, 0.7, 0.5],
  EXPO = [0.62, 0.62, 0.74, 0.72, 0.64, 0.6],
  TALL_BLOG = 1.2; // how much scrolling each part of the walk takes, in screens, and how far it leans in towards the cloud; EXPO: the eye getting used to the light
const ITEMS = stock(),
  N = ITEMS.length,
  raw = Uint8Array.from(atob(hung), (c) => c.charCodeAt(0)),
  H_ = { wide: [], tall: [] },
  ever = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
{
  let o = 0;
  const u = (a, b) => {
    const v = raw[o] | (raw[o + 1] << 8);
    o += 2;
    return a + ((b - a) * v) / 65535;
  };
  for (const L of ['wide', 'tall'])
    for (let s = 0; s < 7; s++) {
      const P = new Float32Array(N * 3),
        Q = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) {
        if (L === 'tall' && i % 4 === 3) continue;
        P[i * 3] = u(HALL.x0, HALL.x1);
        P[i * 3 + 1] = u(0, HALL.y);
        P[i * 3 + 2] = u(HALL.z0, HALL.z1);
        let l = 0;
        for (let k = 0; k < 4; k++) {
          const v = raw[o++] / 127.5 - 1;
          Q[i * 4 + k] = v;
          l += v * v;
        }
        l = 1 / Math.sqrt(l);
        for (let k = 0; k < 4; k++) Q[i * 4 + k] *= l;
      }
      H_[L].push({ P, Q });
    }
}

function probe() {
  try {
    const g = D.createElement('canvas').getContext('webgl2');
    return !!g;
  } catch {
    return false;
  }
}
if (!probe()) {
  root.classList.remove('js');
  root.classList.add('flat');
  D.title = title + ' ready';
} else start();

function start() {
  const small = Math.min(innerWidth, innerHeight) < 600,
    hall = new Hall($('.hall'), { still, small }),
    r = rng(4),
    n = hall.n;
  let W = 0,
    H = 0,
    layout = 'wide',
    s = 1,
    u = pin ?? 0,
    five = false,
    time = 0,
    last = 0,
    dirty = true,
    slow = 0,
    dpr = 1,
    shake = 0,
    lit = null,
    idle = 0,
    sound = null,
    alive = true,
    fresh = false,
    heavy = 0,
    tops = [0],
    intro = 0,
    locked = 0,
    done = 0;
  const seed = Array.from({ length: n }, () => [
      r(),
      r() * TAU,
      0.6 + r() * 0.8,
      r() * 2 - 1,
      r() * 2 - 1,
      r() * 2 - 1,
    ]),
    mode = new Uint8Array(n),
    clock = new Float32Array(n),
    vel = new Float32Array(n * 3),
    spin = new Float32Array(n * 3),
    from = new Float32Array(n * 7),
    twist = new Float32Array(n),
    tv = new Float32Array(n),
    knot = new Float32Array(n * 2),
    on = new Float32Array(n).fill(1),
    turnT = new Float32Array(n).fill(9);
  // the last pieces of every picture: they hang a little off until you are there, and then they drop in, one after the other
  const LATE = 18,
    late = Array.from({ length: 7 }, (_, k) => {
      const q = rng(60 + k),
        m = new Map();
      while (m.size < LATE) {
        const i = (q() * n) | 0;
        if (i % 4 !== 3 && !m.has(i)) m.set(i, m.size);
      }
      return m;
    }),
    gap = new Float32Array(n).fill(1),
    gv = new Float32Array(n);
  const W2 = new Float32Array(n),
    F2 = new Uint8Array(n),
    more = after.length > before.length;
  const sway = { x: 0, y: 0, X: 0, Y: 0 },
    walk = { x: 0, X: 0 },
    ptr = { x: 0, y: 0, in: false, down: false, drag: false, over: false },
    E = {},
    slots = [-1, -1];

  /* ---------- where you stand ---------- */
  const eyeOf = (i) => STOPS[layout][i].eye,
    m2 = (p, q, t) => p + (q - p) * t;
  function pose(i, j, t, o = {}, side = 0) {
    const a = eyeOf(i),
      b = eyeOf(j),
      m = i === j ? 0 : Math.sin(t * Math.PI),
      [fw, fh] = FRAME[layout];
    o.phi = m2(a.phi, b.phi, t) + side;
    o.R = m2(a.R, b.R, t) - m * (DIP[i] || 0);
    o.F = m2(a.F, b.F, t) * (1 - (layout === 'wide' ? 0.1 : 0.2) * m);
    o.cx = mix(m2(a.cx, b.cx, t), fw / 2, m);
    o.cy = mix(m2(a.cy, b.cy, t), fh * (layout === 'wide' ? 0.585 : 0.76), m);
    o.fw = fw;
    o.fh = fh;
    o.s = s;
    put3(o, o);
    o.x = clamp(o.x, HALL.x0 + 0.7, HALL.x1 - 0.7);
    return o;
  }
  const wantU = () => {
    const y = scrollY;
    for (let i = 0; i < LAST; i++)
      if (y < tops[i + 1]) return i + clamp((y - tops[i]) / (tops[i + 1] - tops[i]));
    return LAST;
  };
  function size() {
    const w = root.clientWidth,
      h = window.innerHeight;
    if (!w || !h) return false;
    W = w;
    H = h;
    layout = w / h > 1.02 ? 'wide' : 'tall';
    root.classList.toggle('wide', layout === 'wide');
    root.classList.toggle('tall', layout === 'tall');
    const [fw, fh] = FRAME[layout];
    s = Math.min(w / fw, h / fh);
    if (layout === 'tall') s = Math.min(w / fw, Math.max(h / fh, 0.82));
    root.style.setProperty('--s', s.toFixed(4));
    tops = [0];
    stops.forEach((q, i) => {
      if (i < LAST) {
        const k = Math.round(H * LEG[i]);
        q.style.height = k + 'px';
        tops.push(tops[i] + k);
      }
    });
    hall.size(
      w,
      h,
      held ? Math.min(devicePixelRatio || 1, 2) : Math.min(devicePixelRatio || 1, small ? 2 : 1.6) * dpr,
    );
    slots[0] = slots[1] = -1;
    for (let i = 0; i < n; i++) hall.K[i] = layout === 'wide' ? 1 : i % 4 === 3 ? 0 : SMALLER;
    hall.roof.visible = layout === 'wide';
    board();
    dirty = true;
    return true;
  }

  /* ---------- the words, as paint ---------- */
  const M = hall.cam.projectionMatrix.clone(),
    pads = [D.createElement('canvas'), D.createElement('canvas')];
  function words(i, k) {
    const sl = i & 1;
    if (i < 0 || i > LAST) {
      hall.paint(sl, null, null, 0);
      return;
    }
    if (slots[sl] !== i) {
      slots[sl] = i;
      paintWords(pads[sl], copies[i], W, H, small ? 2 : 1.5);
      hall.eye(pose(i, i, 0), M);
      hall.paint(sl, pads[sl], M, k);
    } else hall.paint(sl, null, null, k);
  }
  const repaint = () => {
    slots[0] = slots[1] = -1;
    dirty = true;
  };

  // no game to show, or one with nothing to spell: what would have been its penguin or its boards waits up under the roof
  for (const L of ['wide', 'tall'])
    for (const [st, b] of [
      [2, 0],
      [6, 1],
    ]) {
      const { P } = H_[L][st],
        e = put3(STOPS[L][st].eye, { ...STOPS[L][st].eye }),
        S = Math.sin(e.yaw),
        C = Math.cos(e.yaw),
        up = (r) => {
          for (let i = 0; i < n; i++) {
            const dx = P[i * 3] - e.x,
              dz = P[i * 3 + 2] - e.z,
              d = dx * S - dz * C,
              X = e.cx + ((dx * C + dz * S) / d) * e.F,
              Y = e.cy - ((P[i * 3 + 1] - e.y) / d) * e.F;
            if (X > r[0] - 9 && Y > r[1] - 9 && X < r[0] + r[2] + 9 && Y < r[1] + r[3] + 9)
              P[i * 3 + 1] = 13.4;
          }
        };
      if (!tiles.length) up(TILES[L][b]);
      if (guest !== 'fizz') {
        const [x, y, s] = PENGUIN[L];
        up([x - s * 0.5, y - s * 0.55, s, s * 1.1]);
      }
    }

  /* ---------- the letters on the boards ---------- */
  // they are painted right across the yellow things, from the place where you will stand, so anywhere else they fall to bits
  function board() {
    hall.T.fill(0);
    if (tiles.length) {
      const [a, b] = TILES[layout],
        k = layout === 'wide' ? 2 : 5,
        w = Math.max(a[2], b[2]),
        h = a[3] + b[3],
        cv = D.createElement('canvas'),
        x = cv.getContext('2d'),
        face = getComputedStyle($('h2')).fontFamily;
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
      x.scale(cv.width / w, cv.height / h);
      x.textAlign = 'center';
      x.textBaseline = 'alphabetic';
      [
        [a, tiles.filter((q) => !q.late), 0],
        [b, tiles, a[3]],
      ].forEach(([r, L, y]) => {
        const c = r[2] / L.length,
          g = Math.min(c, r[3]) * 0.055;
        x.fillStyle = '#101218';
        x.fillRect(0, y, r[2], r[3]);
        L.forEach((q, i) => {
          const box = () => {
            x.beginPath();
            x.roundRect(i * c + g / 2, y + g / 2, c - g, r[3] - g, c * 0.17);
          };
          x.globalCompositeOperation = 'destination-out';
          box();
          x.fill();
          x.globalCompositeOperation = 'source-over';
          if (q.late) {
            x.fillStyle = '#f7f3e9';
            box();
            x.fill();
          }
          x.fillStyle = '#101218';
          let px = r[3] * 0.98;
          x.font = `900 ${px}px ${face}`;
          const m = x.measureText(q.letter),
            wide = m.width;
          px *= Math.min(1, (c * 0.74) / wide);
          x.font = `900 ${px}px ${face}`;
          const n = x.measureText(q.letter);
          x.lineWidth = px * 0.035;
          x.strokeStyle = '#101218';
          const by = y + r[3] / 2 + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2;
          x.fillText(q.letter, (i + 0.5) * c, by);
          x.strokeText(q.letter, (i + 0.5) * c, by);
        });
      });
      hall.board(cv, pose(2, 2, 0), a, b, w, h);
      for (let i = 0; i < n; i++) dab(i);
    }
    hall.marked();
  }
  function dab(i) {
    hall.T.fill(0, i * 8, i * 8 + 8);
    if (!tiles.length || !hall.K[i]) return;
    const s = F2[i] ? 1 : 0,
      h = H_[layout][s ? 6 : 2],
      P = h.P.subarray(i * 3, i * 3 + 3),
      Q = h.Q.subarray(i * 4, i * 4 + 4),
      e = pose(2, 2, 0),
      n = rot(Q, [0, 0, 1]),
      d = [P[0] - e.x, P[1] - e.y, P[2] - e.z],
      f = ITEMS[i].fam[n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0 ? 0 : 1];
    if (f !== 4) return;
    const S = Math.sin(e.yaw),
      C = Math.cos(e.yaw),
      z = d[0] * S - d[2] * C,
      X = e.cx + ((d[0] * C + d[2] * S) / z) * e.F,
      Y = e.cy - (d[1] / z) * e.F,
      r = TILES[layout][s];
    if (X < r[0] || Y < r[1] || X > r[0] + r[2] || Y > r[1] + r[3]) return;
    hall.T.set([P[0], P[1], P[2], s ? -1 : 1, Q[0], Q[1], Q[2], Q[3]], i * 8);
  }

  /* ---------- the threads ---------- */
  const say = (t) => {
    if (said) {
      said.textContent = t;
      if (Math.round(u) === 2) repaint();
    }
  };
  const set = (i, P, Q) => {
      const a = i * 3,
        b = i * 4;
      hall.P[a] = P[0];
      hall.P[a + 1] = P[1];
      hall.P[a + 2] = P[2];
      hall.Q[b] = Q[0];
      hall.Q[b + 1] = Q[1];
      hall.Q[b + 2] = Q[2];
      hall.Q[b + 3] = Q[3];
    },
    norm = (q) => {
      const l = 1 / Math.hypot(...q);
      for (let k = 0; k < 4; k++) q[k] *= l;
      return q;
    },
    mul = (a, b) => [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
  const blend = (a, b, t) => {
      const k = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
      return norm([
        a[0] + (b[0] * k - a[0]) * t,
        a[1] + (b[1] * k - a[1]) * t,
        a[2] + (b[2] * k - a[2]) * t,
        a[3] + (b[3] * k - a[3]) * t,
      ]);
    },
    yaw = (a, q) => mul([0, Math.sin(a / 2), 0, Math.cos(a / 2)], q);
  const nail = (i) => (i === 2 && five ? 6 : i);
  function cut(i, vx = 0, vy = 0, vz = 0) {
    if (mode[i] === 1) return;
    mode[i] = 1;
    clock[i] = 0;
    const a = i * 3;
    vel[a] = vx;
    vel[a + 1] = vy;
    vel[a + 2] = vz;
    for (let k = 0; k < 3; k++) spin[a + k] = (r() - 0.5) * (2.4 + Math.abs(vy) * 0.8);
  }
  const rot = (q, v) => {
    const [x, y, z, w] = q,
      a = y * v[2] - z * v[1] + w * v[0],
      b = z * v[0] - x * v[2] + w * v[1],
      c = x * v[1] - y * v[0] + w * v[2];
    return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)];
  };
  // a loose thing: it falls, turns, and bounces on whichever corner gets there first
  function loose(i, dt) {
    const a = i * 3,
      b = i * 4,
      P = hall.P,
      Q = hall.Q,
      h = hall.half,
      z = hall.K[i],
      R = hall.R[i] * z,
      I = 0.32 * R * R;
    let q = [Q[b], Q[b + 1], Q[b + 2], Q[b + 3]];
    vel[a + 1] -= 9.8 * dt;
    for (let k = 0; k < 3; k++) P[a + k] += vel[a + k] * dt;
    const w = [spin[a], spin[a + 1], spin[a + 2]],
      dq = mul([(w[0] * dt) / 2, (w[1] * dt) / 2, (w[2] * dt) / 2, 0], q);
    q = norm(q.map((v, k) => v + dq[k]));
    let hit = 0;
    if (P[a + 1] < R + 0.02)
      for (let c = 0; c < 8; c++) {
        const o = rot(q, [
            (c & 1 ? 1 : -1) * h[a] * z * 0.92,
            (c & 2 ? 1 : -1) * h[a + 1] * z * 0.96,
            (c & 4 ? 1 : -1) * h[a + 2] * z * 0.92,
          ]),
          y = P[a + 1] + o[1];
        if (y >= 0) continue;
        P[a + 1] -= y * 0.6;
        const v = [
          spin[a + 1] * o[2] - spin[a + 2] * o[1] + vel[a],
          spin[a + 2] * o[0] - spin[a] * o[2] + vel[a + 1],
          spin[a] * o[1] - spin[a + 1] * o[0] + vel[a + 2],
        ];
        if (v[1] >= 0) continue;
        const j = (-(1 + (v[1] < -0.7 ? 0.42 : 0)) * v[1]) / (1 + (o[0] * o[0] + o[2] * o[2]) / I),
          fr = Math.min(0.45 * j, Math.hypot(v[0], v[2]) / (1 + (R * R) / I)),
          l = Math.hypot(v[0], v[2]) + 1e-6,
          J = [(-v[0] / l) * fr, j, (-v[2] / l) * fr];
        for (let k = 0; k < 3; k++) vel[a + k] += J[k];
        spin[a] += (o[1] * J[2] - o[2] * J[1]) / I;
        spin[a + 1] += (o[2] * J[0] - o[0] * J[2]) / I;
        spin[a + 2] += (o[0] * J[1] - o[1] * J[0]) / I;
        hit = Math.max(hit, -v[1]);
      }
    for (const [k, lo, hi] of [
      [0, HALL.x0 + 0.3, HALL.x1 - 0.3],
      [2, HALL.z0 + 0.3, HALL.z1 - 0.3],
    ])
      if (P[a + k] < lo || P[a + k] > hi) {
        P[a + k] = clamp(P[a + k], lo, hi);
        vel[a + k] *= -0.4;
      }
    const f = Math.exp(-dt * (P[a + 1] < R ? 1.6 : 0.2));
    for (let k = 0; k < 3; k++) spin[a + k] = clamp(spin[a + k] * f, -16, 16);
    [Q[b], Q[b + 1], Q[b + 2], Q[b + 3]] = q;
    if (hit > 1 && sound) sound.thud(R, hit);
  }
  // where thing i should be. It keeps to its own thread: mostly it is let down or pulled up, and it turns on the way. While it does, you are walking
  function goal(i, A, B, t, near) {
    const g = seed[i],
      h = H_[layout],
      k = clamp(((t - 0.14) / 0.72) * 1.55 - g[0] * 0.55),
      c = k * k * (3 - 2 * k),
      HA = h[A === 2 && F2[i] ? 6 : A],
      HB = h[B === 2 && F2[i] ? 6 : B],
      a = i * 3,
      b = i * 4,
      arc = Math.sin(c * Math.PI),
      p = [0, 1, 2].map((j) => mix(HA.P[a + j], HB.P[a + j], c));
    let q =
      c <= 0
        ? [...HA.Q.subarray(b, b + 4)]
        : c >= 1
          ? [...HB.Q.subarray(b, b + 4)]
          : blend([...HA.Q.subarray(b, b + 4)], [...HB.Q.subarray(b, b + 4)], c);
    if (arc > 0.002) {
      p[1] = clamp(p[1] + (g[4] * 2.6 + 0.5) * arc, 0.9, 12.6);
      q = yaw(arc * g[5] * 2.6, q);
    }
    const j = late[near === 2 && F2[i] ? 6 : near].get(i);
    if (j != null) {
      const w = gap[i] * smooth(0.34, 0.12, Math.min(t, 1 - t)) * (still ? 0 : 1);
      if (Math.abs(w) > 1e-3) {
        p[1] = clamp(p[1] + w * (j & 1 ? 0.95 : -0.7) * (0.7 + g[0] * 0.6), 0.8, 13);
        q = yaw(w * g[5] * 1.5, q);
      }
    }
    knot[i * 2] = p[0];
    knot[i * 2 + 1] = p[2];
    if (!still) {
      const L = HALL.top - p[1],
        w = Math.sqrt(9.8 / Math.max(L, 0.4)),
        am = 0.0009 * L;
      p[0] += Math.sin(time * w + g[1]) * am;
      p[2] += Math.cos(time * w * 0.97 + g[1] * 2) * am;
    }
    if (Math.abs(twist[i]) > 1e-4) q = yaw(twist[i], q);
    return [p, q];
  }
  function hang(dt, A, B, t, near) {
    let next = -1;
    if (!still && r() < dt * 0.55) next = (r() * n) | 0;
    // you are on the spot: the last pieces go home
    const there = Math.min(t, 1 - t) < 0.006 && !lit;
    locked = there ? locked + dt : 0;
    let home = 0;
    const lt = late[nail(near)];
    for (const [i, j] of lt) {
      const to = there && locked > 0.12 + j * 0.05 ? 0 : 1;
      if (still) {
        gap[i] = 0;
        home++;
        continue;
      }
      gv[i] += ((to - gap[i]) * (to ? 26 : 330) - gv[i] * (to ? 8 : 17)) * dt;
      const was = gap[i];
      gap[i] += gv[i] * dt;
      if (!to) {
        if (was > 0.02 && gap[i] <= 0.02) sound?.click(j);
        if (Math.abs(gap[i]) + Math.abs(gv[i]) < 0.02) home++;
      }
    }
    if (home === lt.size) {
      if (!done) {
        done = 1;
        sound?.lock();
      }
    } else if (!there) done = 0;
    for (let i = 0; i < n; i++) {
      if (!hall.K[i]) continue;
      if (next === i && turnT[i] > 8) turnT[i] = 0;
      if (turnT[i] <= 8) {
        turnT[i] += dt;
        const k = clamp(turnT[i] / 8);
        twist[i] = TAU * k * k * (3 - 2 * k);
        if (turnT[i] > 8) twist[i] = 0;
      } else if (tv[i] || twist[i]) {
        tv[i] += (-twist[i] * 9 - tv[i] * 1.1) * dt;
        twist[i] += tv[i] * dt;
        if (Math.abs(tv[i]) + Math.abs(twist[i]) < 1e-3) tv[i] = twist[i] = 0;
      }
      if (mode[i] === 1) {
        clock[i] += dt;
        const m = 3;
        for (let k = 0; k < m; k++) loose(i, dt / m);
        on[i] = Math.max(0, on[i] - dt * 5);
        if (clock[i] > (W2[i] || 3.4)) {
          mode[i] = 2;
          clock[i] = 0;
          if (F2[i] !== +five) {
            F2[i] = +five;
            dab(i);
            fresh = true;
          }
          from.set(
            [
              hall.P[i * 3],
              hall.P[i * 3 + 1],
              hall.P[i * 3 + 2],
              hall.Q[i * 4],
              hall.Q[i * 4 + 1],
              hall.Q[i * 4 + 2],
              hall.Q[i * 4 + 3],
            ],
            i * 7,
          );
          W2[i] = 0;
        }
        continue;
      }
      const [p, q] = goal(i, A, B, t, near);
      if (mode[i] === 2) {
        clock[i] += dt / 1.9;
        const k = clamp(clock[i]),
          c = 1 - (1 - k) ** 3,
          o = i * 7,
          up = Math.sin(k * Math.PI) * 0.6;
        on[i] = Math.min(1, k * 2.5);
        p[0] = mix(from[o], p[0], c);
        p[1] = Math.max(0.1, mix(from[o + 1], p[1], c) + up);
        p[2] = mix(from[o + 2], p[2], c);
        const q2 = blend([from[o + 3], from[o + 4], from[o + 5], from[o + 6]], q, c);
        set(i, p, q2);
        if (k >= 1) {
          mode[i] = 0;
          on[i] = 1;
          tv[i] = (r() - 0.5) * 0.5;
        }
      } else set(i, p, q);
    }
    if (fresh) {
      fresh = false;
      hall.marked();
    }
    hall.place(knot, on);
  }

  /* ---------- the bomb ---------- */
  const point = (px, py, d) => {
      const e = pose(2, 2, 0),
        X = ((px - e.cx) / e.F) * d,
        Y = ((e.cy - py) / e.F) * d;
      return [
        e.x + Math.sin(e.yaw) * d + Math.cos(e.yaw) * X,
        e.y + Y,
        e.z - Math.cos(e.yaw) * d + Math.sin(e.yaw) * X,
      ];
    },
    spark = () => point(...(layout === 'wide' ? [990, 151, 8] : [162, 105, 8])),
    heart = () => point(...(layout === 'wide' ? [879, 274, 11] : [105, 168, 11]));
  const told = () => (!more ? 'Bang.' : `Bang. ${five ? after : before}.`);
  function light() {
    if (lit != null || mode.some((m) => m)) return;
    if (still) {
      five = more && !five;
      F2.fill(+five);
      board();
      say(told());
      dirty = true;
      return;
    }
    lit = 0;
    say('Lit.');
    sound?.fuse(1.5);
  }
  function bang() {
    lit = null;
    const c = heart();
    five = more && !five;
    shake = 1;
    hall.U.uBlast.value.set(c[0], c[1], c[2], 90);
    sound?.boom();
    for (let i = 0; i < n; i++) {
      if (!hall.K[i]) continue;
      const a = i * 3,
        d = [0, 1, 2].map((k) => hall.P[a + k] - c[k]),
        l = Math.hypot(...d) + 0.4,
        f = (11 / (1 + l * 0.16)) * (0.7 + r() * 0.6);
      mode[i] = 0;
      cut(i, (d[0] / l) * f, (d[1] / l) * f * 0.7 + 1.5 + r() * 2.5, (d[2] / l) * f);
      for (let k = 0; k < 3; k++) spin[a + k] = (r() - 0.5) * 15;
      W2[i] = 2.3 + r() * 1.6;
    }
    say(told());
  }

  /* ---------- hands ---------- */
  const rectIn = (e) => {
    const i = Math.round(u);
    return (
      Math.abs(u - i) < 0.2 &&
      copies[i] &&
      [...copies[i].children].some((q) => {
        const c = q.getBoundingClientRect();
        return (
          c.width &&
          e.clientX > c.left - 40 &&
          e.clientX < c.right + 40 &&
          e.clientY > c.top - 30 &&
          e.clientY < c.bottom + 30
        );
      })
    );
  };
  const pick = (x, y) => {
    const e = E,
      f = e.F * s,
      sx = W / 2 + (e.cx - e.fw / 2) * s,
      sy = H / 2 + (e.cy - e.fh / 2) * s,
      S = Math.sin(e.yaw),
      C = Math.cos(e.yaw);
    let best = -1,
      bd = 1e9;
    for (let i = 0; i < n; i++) {
      if (!hall.K[i] || mode[i] === 1) continue;
      const a = i * 3,
        dx = hall.P[a] - e.x,
        dy = hall.P[a + 1] - e.y,
        dz = hall.P[a + 2] - e.z,
        d = dx * S - dz * C;
      if (d < 0.4 || d > bd) continue;
      const X = sx + ((dx * C + dz * S) / d) * f,
        Y = sy - (dy / d) * f,
        R = Math.max(9, ((hall.R[i] * hall.K[i] * 0.62) / d) * f);
      if ((X - x) ** 2 + (Y - y) ** 2 < R * R) {
        best = i;
        bd = d;
      }
    }
    return best;
  };
  addEventListener(
    'pointermove',
    (e) => {
      const dx = e.clientX - ptr.x,
        dy = e.clientY - ptr.y;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      if (!ptr.in) {
        ptr.in = true;
        return;
      }
      idle = 0;
      if (still) return;
      ptr.over = rectIn(e);
      if (ptr.down) {
        if (!ptr.drag && Math.abs(e.clientX - ptr.x0) > 7) {
          ptr.drag = true;
          root.classList.add('dragging');
        }
        if (ptr.drag) walk.X = clamp(walk.X - (dx / W) * (layout === 'wide' ? 1.5 : 1.1), -1.1, 1.1);
        return;
      }
      if (e.pointerType === 'touch') return;
      if (ptr.over) {
        sway.X *= 0.6;
        sway.Y *= 0.6;
      } else {
        sway.X = clamp(sway.X + (dx / W) * 0.3, -0.15, 0.15);
        sway.Y = clamp(sway.Y - (dy / H) * 1.3, -0.6, 0.8);
      }
      const h = pick(ptr.x, ptr.y);
      if (h >= 0 && h !== ptr.last) {
        tv[h] += clamp(dx * 0.05, -2.6, 2.6) + (dx < 0 ? -0.5 : 0.5);
        if (turnT[h] < 8) {
          turnT[h] = 9;
          twist[h] = ((twist[h] + Math.PI) % TAU) - Math.PI;
        }
        sound?.tick(hall.R[h]);
      }
      ptr.last = h;
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.in = true;
      if (e.button || e.target.closest('a,button')) return;
      ptr.down = true;
      ptr.drag = false;
      ptr.x0 = e.clientX;
      ptr.y0 = e.clientY;
    },
    { passive: true },
  );
  const up = (e) => {
    if (
      ptr.down &&
      !ptr.drag &&
      e.type === 'pointerup' &&
      Math.hypot(e.clientX - ptr.x0, e.clientY - ptr.y0) < 7 &&
      !still
    ) {
      const h = pick(e.clientX, e.clientY);
      if (h >= 0) {
        cut(h, 0, 0.2, 0);
        sound?.snip();
        $('.how')?.classList.add('done');
      }
    }
    ptr.down = ptr.drag = false;
    root.classList.remove('dragging');
    if (e.pointerType === 'touch') ptr.in = false;
  };
  addEventListener('pointerup', up, { passive: true });
  addEventListener('pointercancel', up, { passive: true });
  D.addEventListener('mouseleave', () => {
    ptr.in = false;
  });
  const home = () => {
    walk.X = 0;
    sway.X = sway.Y = 0;
  };
  back.addEventListener('click', () => {
    home();
    back.hidden = true;
  });
  const go = (i) => {
    home();
    scrollTo({ top: tops[i], behavior: still ? 'instant' : 'smooth' });
  };
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const i = stops.findIndex((q) => '#' + q.id === a.getAttribute('href'));
      if (i < 0) return;
      e.preventDefault();
      go(i);
      if (!a.closest('.plan')) {
        copies[i].tabIndex = -1;
        copies[i].focus({ preventScroll: true });
      }
    }),
  );
  D.addEventListener('focusin', (e) => {
    const i = copies.findIndex((c) => c.contains(e.target));
    if (i >= 0 && Math.abs(wantU() - i) > 0.06 && pin == null)
      scrollTo({ top: tops[i], behavior: 'instant' });
    if (i >= 0) home();
  });
  $('.fuse')?.addEventListener('click', light);
  $('.sound')?.addEventListener('click', async (e) => {
    const b = e.currentTarget,
      q = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', q);
    if (q) {
      sound ||= (await import('./sound.js')).make();
      sound.on(true);
    } else sound?.on(false);
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (still) return;
      walk.X = clamp(walk.X + (e.key === 'ArrowLeft' ? -0.1 : 0.1), -1.1, 1.1);
      idle = 0;
    }
    if (e.key === 'Escape') home();
  });

  /* ---------- the clock ---------- */
  function step(dt) {
    time += dt;
    idle += dt;
    const u0 = u;
    if (pin == null) {
      const w = still ? Math.round(wantU()) : wantU();
      u = still ? w : u + (w - u) * (1 - Math.exp(-dt * 5));
      if (Math.abs(w - u) < 0.0004) u = w;
      if (Math.abs(w - u) > 0.02 && walk.X) walk.X *= Math.exp(-dt * 4);
    }
    if (lit != null) {
      lit += dt;
      const c = spark();
      hall.U.uBlast.value.set(c[0], c[1], c[2], (3 + Math.random() * 3.5) * (1 + lit));
      if (lit > 1.5) bang();
    } else if (hall.U.uBlast.value.w > 0.01) hall.U.uBlast.value.w *= Math.exp(-dt * 5);
    else hall.U.uBlast.value.w = 0;
    shake *= Math.exp(-dt * 3.2);
    if (intro > 0) intro = still || wantU() > 0.03 ? 0 : Math.max(0, intro - dt / 1.9);
    const f = Math.exp(-dt * (ptr.over ? 6 : 1.15));
    if (!ptr.down) {
      sway.X *= f;
      sway.Y *= f;
    }
    if (!still && pin == null && !ptr.drag && idle > 5 && Math.abs(u - Math.round(u)) < 0.01 && u < 5) {
      const k = (idle - 5) % 11;
      if (k < 4) sway.X = Math.sin((k / 4) * TAU) * 0.075 * Math.sin((k / 4) * Math.PI);
    }
    const g = 1 - Math.exp(-dt * 7);
    sway.x += (sway.X - sway.x) * g;
    sway.y += (sway.Y - sway.y) * g;
    walk.x += (walk.X - walk.x) * (1 - Math.exp(-dt * 6));
    if (Math.abs(sway.x) < 4e-5 && Math.abs(sway.X) < 4e-5) sway.x = sway.X = 0;
    if (Math.abs(sway.y) < 4e-4) sway.y = 0;
    if (Math.abs(walk.x - walk.X) < 4e-5) walk.x = walk.X;
    const A = Math.min(LAST, Math.floor(u)),
      B = Math.min(LAST, A + 1),
      fr = u - A,
      t = ever(0.05, 0.95, fr),
      side = sway.x + walk.x - 0.62 * ever(0, 1, intro);
    pose(A, B, t, E, side);
    E.y = Math.max(0.4, E.y + sway.y);
    if (shake > 0.01) {
      E.x += Math.sin(time * 61) * shake * 0.05;
      E.y += Math.sin(time * 53) * shake * 0.05;
    }
    const off = Math.abs(side) * 12 + Math.abs(sway.y) + shake;
    hall.sun(m2(A, B, t));
    const near = t < 0.5 ? A : B,
      k = Math.min(t, 1 - t),
      lock = k < 0.004 && off < 0.02;
    hang(dt, A, B, t, near);
    sound?.wind(still ? 0 : Math.min(1, (Math.abs(u - u0) / dt) * 2.2) * Math.sin(Math.PI * t));
    copies.forEach((c, i) => c.classList.toggle('lock', i === near && (lock || (intro > 0 && !i))));
    root.classList.toggle('lined', lock);
    words(A, intro > 0 ? 0 : smooth(0.42, 0.16, t));
    if (t > 0) words(A + 1, smooth(0.58, 0.84, t));
    else hall.paint((A + 1) & 1, null, null, 0);
    hall.look.lens.focus = 9;
    {
      const e = (i) => EXPO[i] * (i === 4 && layout === 'tall' ? TALL_BLOG : 1);
      hall.look.lens.exposure = m2(e(A), e(B), t);
    }
    hall.look.lens.blur =
      (layout === 'wide' ? 0.03 : 0.015) + Math.min(0.1, off * 0.02) + 0.1 * Math.sin(Math.PI * t);
    hall.look.lens.haze = Math.min(0.5, hall.U.uBlast.value.w * 0.006);
    hall.U.uTime.value = time;
    hall.U.uTK.value = near === 2 ? 1 - smooth(0.02, 0.4, k) : 0;
    hall.U.uLine.value = 0.3 + 0.7 * smooth(0, 0.12, Math.max(k, Math.min(0.12, off * 0.04)));
    hall.look.time = time;
    hall.eye(E);
    if (Math.abs(walk.X) > 0.04 && back.hidden && !ptr.drag) back.hidden = false;
    else if (Math.abs(walk.X) < 0.015 && !back.hidden) back.hidden = true;
    plan.forEach((a, i) => {
      if ((a.getAttribute('aria-current') === 'true') !== (i === near))
        i === near ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
    if (you)
      you.style.transform = `translate(${(((E.x - HALL.x0) / (HALL.x1 - HALL.x0)) * 100).toFixed(1)}%,${(((E.z - HALL.z0) / (HALL.z1 - HALL.z0)) * 100).toFixed(1)}%) rotate(${(E.yaw * 57.296).toFixed(1)}deg)`;
    if (near === 2 && lit == null && !still && pin == null) {
      light.t = (light.t || 0) + dt;
      if (light.t > 14 && !light.once && lock) {
        light.once = true;
        light();
      }
    }
    dirty = true;
  }
  const draw = () => {
    hall.render();
    dirty = false;
  };
  function frame(now) {
    requestAnimationFrame(frame);
    if (!alive || !W) return;
    const gp = Math.max(0, now - last);
    last = now;
    if (still) {
      const w = Math.round(wantU());
      if (pin == null && w !== u) dirty = true;
      if (dirty) {
        step(0.05);
        draw();
        dirty = false;
      }
      return;
    }
    for (let r = Math.min(gp, 500); r > 0; r -= 50) step(Math.min(50, r) / 1000);
    draw();
    // a gap of over 1.5 seconds is a tab that slept, unless it goes on and on
    heavy = gp < 1500 ? 0 : heavy + 1;
    if (heavy && heavy < 3) return;
    const g = Math.min(gp, 1500);
    slow = slow * 0.92 + g * 0.08;
    if (slow > 30 && dpr > 0.5 && time > 2) {
      dpr = Math.max(0.5, dpr * (g > 200 ? 0.6 : 0.84));
      slow = 18;
      if (dpr < 0.75) hall.thrift();
      size();
      step(0);
      draw();
    }
  }
  D.addEventListener('visibilitychange', () => {
    alive = !D.hidden;
    last = performance.now();
  });
  addEventListener('resize', () => {
    const at = u;
    if (size()) {
      if (pin == null && Math.abs(at - Math.round(at)) < 0.02)
        scrollTo({ top: tops[Math.round(at)], behavior: 'instant' });
      step(0);
      draw();
    }
  });
  calm.addEventListener('change', () => {
    still = held || calm.matches;
    dirty = true;
  });
  D.fonts?.ready.then(() => {
    repaint();
    board();
  });
  $('.hall').addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    root.classList.remove('js');
    root.classList.add('flat');
    alive = false;
  });
  const settle = (k) => {
    home();
    sway.x = sway.y = walk.x = 0;
    for (let i = 0; i < k; i++) step(0.05);
    draw();
  };
  window.world = {
    run(k = 1) {
      for (let i = 0; i < k; i++) step(0.05);
      draw();
    },
    hall,
    get u() {
      return u;
    },
    set u(v) {
      u = v;
    },
    sway,
    walk,
    light,
    bang,
    cut,
    pick,
    mode,
    step,
    draw,
    seen: E,
    gap,
  };
  window.photograph = (v, warm = 20) => {
    u = v;
    five = false;
    F2.fill(0);
    board();
    mode.fill(0);
    on.fill(1);
    for (let i = 0; i < Math.min(Math.max(warm, 36), 60); i++) step(0.05);
    draw();
    return [hall.tris, hall.calls];
  };
  size();
  if (pin == null) u = still ? Math.round(wantU()) : wantU();
  if (pin == null && !still && u < 0.03) intro = 1;
  settle(pin != null ? 40 : 1);
  root.classList.add('live');
  if (pin != null) {
    const w = +(Qy.get('warm') || 0);
    for (let i = 0; i < Math.min(w, 80); i++) step(0.05);
    draw();
    setTimeout(() => {
      D.title = title + ' ready';
    }, 60);
  } else {
    D.title = title;
    last = performance.now();
    requestAnimationFrame(frame);
    const more = [1, 2, 3, 4, 5];
    const next = () => {
      const i = more.shift();
      if (i == null) return;
      hall.radFor(i);
      (window.requestIdleCallback || setTimeout)(next, { timeout: 900 });
    };
    setTimeout(next, 700);
  }
}
