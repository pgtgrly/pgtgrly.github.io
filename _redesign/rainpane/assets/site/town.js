// The town across the glass: everything that shines or moves. All in metres from the foot of this house; the street runs away along z.
import { GLYPH } from './kit/strokes.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';

const EX = 1.2,
  EY = 10.5,
  X = rng(77),
  PINK = [1, 0.06, 0.36],
  CYAN = [0.05, 0.68, 1],
  AMBER = [1, 0.42, 0.06],
  RED = [1, 0.05, 0.035],
  VIOLET = [0.42, 0.14, 1],
  GREEN = [0.05, 1, 0.42],
  WARM = [1, 0.56, 0.2],
  WHITE = [1, 0.84, 0.6];

/* the signs, drawn once: word, tube or box of light, colours */
const SIGNS = [
  ['HOTEL', 0, '#ff2f7d', '#5fe0ff'],
  ['NOODLES', 1, '#ffb01f', '#c21a10'],
  ['CINEMA', 0, '#ff3b22', '#ffd27a'],
  ['JAZZ', 0, '#8f5bff', '#ff5aa8'],
  ['COFFEE', 1, '#fff0d2', '#7a2d10'],
  ['BOOKS', 0, '#35ff9b', '#e9fff4'],
  ['ARCADE', 0, '#22c8ff', '#ff3fa0'],
  ['PIZZA', 1, '#f0321d', '#fff3df'],
  ['TEA', 1, '#19b36a', '#f2ffe9'],
  ['>>>', 0, '#ffc21f', '#ffc21f'],
  ['SUSHI', 1, '#fdfdff', '#d81f2a'],
  ['OOO', 0, '#ff2f7d', '#ffd34d'],
  ['VINYL', 1, '#2447ff', '#eaf2ff'],
  ['BAR', 0, '#ff8a1f', '#ff2f7d'],
  ['TAXI', 1, '#ffd21a', '#141414'],
  ['HATS', 0, '#dff4ff', '#4fd0ff'],
];
export function atlas() {
  const c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = 2048;
  c.height = 512;
  x.lineCap = x.lineJoin = 'round';
  SIGNS.forEach(([word, box, a, b], i) => {
    const X0 = i * 128,
      n = word.length,
      step = Math.min(118, 440 / n),
      h = step * 0.68;
    x.save();
    x.beginPath();
    x.rect(X0, 0, 128, 512);
    x.clip();
    x.fillStyle = box ? a : '#07080d';
    x.fillRect(X0 + 5, 5, 118, 502);
    if (box) {
      const g = x.createLinearGradient(X0, 0, X0 + 128, 0);
      g.addColorStop(0, '#0006');
      g.addColorStop(0.3, '#0000');
      g.addColorStop(0.7, '#0000');
      g.addColorStop(1, '#0006');
      x.fillStyle = g;
      x.fillRect(X0 + 5, 5, 118, 502);
      x.strokeStyle = b;
      x.lineWidth = 5;
      x.strokeRect(X0 + 14, 14, 100, 484);
    }
    const line = (pts, col, w) => {
      const go = () => {
        x.beginPath();
        pts.forEach((p, j) => x[j ? 'lineTo' : 'moveTo'](...p));
        x.stroke();
      };
      if (box) {
        x.strokeStyle = col;
        x.lineWidth = w * 1.7;
        go();
        return;
      }
      x.shadowColor = col;
      x.shadowBlur = 16;
      x.strokeStyle = col;
      x.lineWidth = w;
      go();
      go();
      x.shadowBlur = 0;
      x.strokeStyle = '#fffb';
      x.lineWidth = w * 0.34;
      go();
    };
    if (!box)
      line(
        [
          [X0 + 18, 20],
          [X0 + 110, 20],
          [X0 + 110, 492],
          [X0 + 18, 492],
          [X0 + 18, 20],
        ],
        b,
        5,
      );
    [...word].forEach((k, j) => {
      const cy = 256 + (j - (n - 1) / 2) * step;
      if (k === '>')
        line(
          [
            [X0 + 38, cy - 22],
            [X0 + 64, cy + 20],
            [X0 + 90, cy - 22],
          ],
          a,
          10,
        );
      else if (word === 'OOO')
        for (const q of [30, 14])
          line(
            Array.from({ length: 25 }, (_, t) => [
              X0 + 64 + Math.cos((t / 24) * 6.2832) * q,
              cy + Math.sin((t / 24) * 6.2832) * q,
            ]),
            q > 20 ? a : b,
            7,
          );
      else {
        const [w, st] = GLYPH[k],
          s = Math.min(h, 74 / Math.max(w, 0.5));
        for (const p of st)
          line(
            p.map(([u, v]) => [X0 + 64 + (u - w / 2) * s, cy - (v - 0.5) * h]),
            box ? b : a,
            9,
          );
      }
    });
    x.restore();
  });
  return c;
}

export class Town {
  constructor() {
    this.K = 1;
    this.L = new Float32Array(1500 * 8);
    this.nl = 0;
    this.B = new Float32Array(120 * 8);
    this.nb = 0;
    this.M = new Float32Array(90 * 8);
    this.nm = 0;
    this.blue = 0;
    this.tram = { z: 118, dir: -1, wait: 0 };
    this.bolt = null;
    this.lamps = [];
    for (let z = 22; z < 480; z += 24)
      for (const s of [-1, 1]) this.lamps.push([s * 7.6, 7.4, z + (s > 0 ? 10 : 0)]);
    this.signs = [];
    for (const s of [-1, 1]) {
      let z = s > 0 ? 19 : 15;
      for (let i = 0; z < 330; i++) {
        const w = mix(1.5, 2.9, X()),
          y = 5.2 + X() * (i % 3 ? 7 : 17);
        this.signs.push({
          s,
          w,
          y,
          z,
          cell: (i * 7 + (s > 0 ? 4 : 0)) % 16,
          g: mix(1.1, 2.1, X()),
          r: X(),
          f: X(),
        });
        z += mix(3.6, 12, X()) * (1 + z / 120);
      }
    }
    this.signs.sort((a, b) => b.z - a.z);
    this.shops = Array.from({ length: 54 }, () => {
      const h = X();
      return [
        X() < 0.5 ? -1 : 1,
        2 + X() * 2.4,
        15 + X() * 200,
        h < 0.34 ? WARM : h < 0.5 ? PINK : h < 0.66 ? CYAN : h < 0.8 ? AMBER : h < 0.9 ? WHITE : GREEN,
        0.5 + X() * 1.1,
        X(),
        0.35 + X() * 0.8,
      ];
    });
    this.wins = Array.from({ length: 90 }, () => {
      const h = X();
      return [
        X() < 0.5 ? -1 : 1,
        7 + X() * 21,
        15 + X() * 200,
        h < 0.66 ? WARM : h < 0.82 ? [0.5, 0.74, 1] : h < 0.92 ? [0.2, 0.4, 1] : PINK,
        0.3 + X() * 0.9,
        X(),
        0.28 + X() * 0.55,
      ];
    });
    this.bulbs = [];
    for (const [z, y, n] of [
      [30, 23.6, 21],
      [40, 20.4, 19],
      [56, 20, 17],
      [80, 17.5, 15],
    ])
      for (let i = 0; i < n; i++) {
        const q = ((i + 0.5) / n) * 2 - 1;
        this.bulbs.push([q * 11.4, y + 1.9 * q * q, z, X()]);
      }
    const paint = [
      [0.55, 0.56, 0.6],
      [0.02, 0.022, 0.03],
      [0.5, 0.03, 0.025],
      [0.75, 0.74, 0.7],
      [0.02, 0.06, 0.2],
      [0.85, 0.48, 0.02],
      [0.06, 0.07, 0.08],
      [0.03, 0.16, 0.12],
    ];
    this.cars = Array.from({ length: 30 }, (_, i) => ({
      away: i % 2,
      out: i % 4 > 1 ? 1 : 0,
      z: 26 + X() * 420,
      v: 6 + X() * 7,
      brake: X(),
      c: paint[(X() * 8) | 0],
      j: X() - 0.5,
    }));
    this.wet = Array.from({ length: 46 }, () => {
      const h = X();
      return [
        (X() * 2 - 1) * 8.2,
        24 + X() ** 1.6 * 70,
        h < 0.26 ? PINK : h < 0.46 ? CYAN : h < 0.68 ? AMBER : h < 0.8 ? RED : h < 0.9 ? WHITE : VIOLET,
        0.35 + X() * 0.7,
        X(),
        0.3 + X() ** 2 * 0.95,
      ];
    });
    this.folk = Array.from({ length: 22 }, (_, i) => ({
      s: X() < 0.5 ? -1 : 1,
      x: 8.9 + X() * 2.6,
      z: 24 + X() * 80,
      v: (X() < 0.5 ? -1 : 1) * (0.7 + X() * 0.8),
      c:
        i === 3
          ? [1, 0.03, 0.03]
          : [
              [0.9, 0.55, 0.02],
              [0.04, 0.05, 0.07],
              [0.1, 0.28, 0.8],
              [0.75, 0.78, 0.8],
              [0.05, 0.06, 0.07],
              [0.7, 0.08, 0.3],
              [0.03, 0.35, 0.3],
            ][(X() * 7) | 0],
    }));
  }
  // one light. size: of the glint, wide: of the disc it makes when out of focus
  put(x, y, z, c, g, kind = 1, size = 0.02, wide = 1) {
    if (this.nl >= 1490 || z < 6) return;
    const L = this.L,
      i = this.nl++ * 8,
      f = g * clamp(52 / z, 0.05, 1.5) * (z > 60 && kind < 3 ? (60 / z) ** 1.3 : 1);
    L[i] = (x - EX) / z;
    L[i + 1] = (y - EY) / z;
    L[i + 2] = size * clamp(24 / z, 0.2, 1.6);
    L[i + 3] = wide;
    L[i + 4] = c[0] * f;
    L[i + 5] = c[1] * f;
    L[i + 6] = c[2] * f;
    L[i + 7] = kind;
  }
  both(x, y, z, c, g, size, wide) {
    this.put(x, y, z, c, g, 1, size, wide);
    this.put(x, -y * 0.9, z, c, g * 0.5, -1, size, wide);
  }
  go(dt, t, u, snd) {
    for (const c of this.cars) {
      c.z += (c.away ? 1 : -1) * c.v * dt;
      if (c.z > 450) c.z = 12;
      if (c.z < 12) c.z = 450;
    }
    for (const p of this.folk) {
      p.z += p.v * dt;
      if (p.z > 110) p.z = 22;
      if (p.z < 22) p.z = 110;
    }
    const T = this.tram;
    if (T.wait > 0) T.wait -= dt;
    else {
      T.z += T.dir * 8.5 * dt;
      if (T.z < 6) {
        T.dir = 1;
        T.wait = 9;
      }
      if (T.z > 260) {
        T.dir = -1;
        T.wait = 4;
      }
    }
    if (this.blue > 0) this.blue -= dt * 30;
    else if (X() < dt / 50) {
      this.blue = 400;
      snd.siren();
    }
  }
  // what shines at this hour: n the hour, on 0..1 the power, icy 0..1 the colours of the word game
  shine(n, t, u, on, icy) {
    this.nl = this.nb = this.nm = 0;
    const K = this.K,
      day = smooth(4.3, 5, u),
      dark = 1 - day,
      cool = (c, r) =>
        icy > 0.01
          ? c.map((v, i) =>
              mix(v, (r < 0.4 ? [0.12, 0.6, 1] : r < 0.75 ? [0.62, 0.9, 1] : [1, 0.66, 0.1])[i], icy),
            )
          : c,
      narrow = K < 1;
    const flick = (r, k) => (r < k ? (Math.sin(t * 31 + r * 90) * Math.sin(t * 7.3) > -0.2 ? 1 : 0.12) : 1);
    for (const [x, y, z] of this.lamps)
      this.both(x * K, y, z, WARM, 1.5 * on * dark, 0.03, 0.62 + (0.5 * (z % 7)) / 7);
    for (const [k, s] of this.shops.entries())
      if (s[5] < 0.45 + n.win && !(narrow && k % 3))
        this.both(s[0] * 12.3 * K, s[1], s[2], cool(s[3], s[5]), s[4] * 0.9 * on * dark, 0.0, s[6]);
    for (const [k, s] of this.wins.entries())
      if (s[5] < n.win * 1.3 && !(narrow && k % 3))
        this.put(s[0] * 12.4 * K, s[1], s[2], cool(s[3], s[5]), s[4] * 0.55 * on, 2, 0, s[6]);
    for (const s of this.signs) {
      const g = s.g * on * mix(1, 0.14, day) * (s.f < 0.2 + n.win * 1.6 ? 1 : 0.12) * flick(s.r, 0.07),
        z = s.z,
        h = s.w * 4,
        cx = s.s * (12.3 * K - s.w * 0.5 - 0.25);
      if (z < (narrow ? 24 : 13)) continue;
      for (const wet of [1, 0]) {
        if (wet && g < 0.3) continue;
        const B = this.B,
          i = this.nb++ * 8;
        if (this.nb > 118) break;
        B[i] = (cx - EX) / z;
        B[i + 1] = wet ? (-(s.y + h * 0.5) - EY) / z : (s.y + h * 0.5 - EY) / z;
        B[i + 2] = (s.w * 0.5) / z;
        B[i + 3] = ((h * 0.5) / z) * (wet ? 1.25 : 1);
        B[i + 4] = s.cell;
        B[i + 5] = g;
        B[i + 6] = wet;
        B[i + 7] = 0;
      }
      const box = SIGNS[s.cell][1],
        col = cool(hex(SIGNS[s.cell][2]), s.r),
        two = cool(hex(SIGNS[s.cell][3]), 1 - s.r),
        m = narrow
          ? z < 60
            ? 2
            : z < 100 && s.r < 0.5
              ? 1
              : 0
          : z < 60
            ? 5
            : z < 100
              ? 2
              : s.r < 0.5
                ? 1
                : 0;
      for (let k = 0; k < m; k++)
        this.put(
          cx + ((k % 2) - 0.5) * s.w * 0.4,
          s.y + (h * (k + 0.5)) / m,
          z,
          k % 3 === 1 && !box ? two : col,
          g * 0.62,
          2,
          0,
          0.55 + 0.75 * ((s.r * 7 + k * 0.37) % 1),
        );
      this.put(cx, -(s.y + h * 0.4) * 0.9, z, col, g * 0.55, -1, 0, 1.2);
    }
    for (const [x, z, c, g, r, s] of this.wet)
      if (!(narrow && r > 0.6))
        this.put(
          x * K,
          0,
          z,
          cool(c, r),
          g * on * dark * (0.55 + 0.45 * Math.sin(t * (1 + r * 2) + r * 40)),
          2,
          0,
          s,
        );
    for (const [x, y, z, r] of this.bulbs) {
      const g = (r > 0.93 ? 0.1 : 1) * on * dark;
      this.put(x * K, y, z, cool([1, 0.6, 0.22], r), 1.15 * g, 1, 0.017, 0.46 + 0.3 * r);
    }
    const sig = Math.floor(t / 6) % 2;
    for (const z of [58, 128, 230])
      for (const s of [-1, 1])
        this.both(
          s * 6.7 * K,
          5.4,
          z,
          sig ^ (z > 100) ? [0.04, 1, 0.5] : [1, 0.05, 0.035],
          1.9 * (on > 0.5 ? 1 : 0.4),
          0.024,
          1.15,
        );
    for (let i = 0; i < 9; i++)
      if (Math.sin(t * 1.7 + i * 1.9) > -0.2)
        this.put((((i * 37) % 100) - 50) * 4, 82 + ((i * 17) % 40), 400, RED, 5 * dark, 1, 0.1, 0.35);
    // traffic, far to near
    const busy = mix(1, 0.3, smooth(1, 3.6, u)) + smooth(4, 5, u) * 0.4,
      M = [],
      T = this.tram;
    this.cars.forEach((c, i) => {
      if (i / this.cars.length > busy || (narrow && c.out)) return;
      const x = (c.away ? 1 : -1) * ((c.out ? 5.7 : 3.0) * (narrow ? 1.02 : 1) + c.j * 0.4),
        red = c.away && c.brake > 0.6 && c.z > 40 && c.z < 56 ? 1 : 0;
      if (c.z > 17 && c.z < 210) M.push([x, c.z, 0, c.away ? 1 : -1, ...c.c, red]);
      for (const s of [-0.68, 0.68])
        if (c.away)
          this.both(
            x + s,
            0.72,
            c.z,
            RED,
            (0.85 + red * 0.9) * mix(1, 0.35, day),
            0.017,
            0.66 + 0.24 * c.brake,
          );
        else {
          this.both(
            x + s,
            0.72,
            c.z,
            WHITE,
            mix(0.5, 1.9, smooth(150, 30, c.z)) * mix(1, 0.3, day),
            0.024,
            0.8 + 0.5 * c.brake,
          );
        }
    });
    if (T.z > 12 && T.z < 240) {
      M.push([-0.1, T.z, 1, T.dir, 0.03, 0.2, 0.13, 0]);
      const f = T.z - 8.6;
      if (f > 8) {
        for (const s of [-0.78, 0.78]) this.both(-0.1 + s, 1, f, T.dir < 0 ? WHITE : RED, 1.7, 0.026, 0.95);
        this.put(-0.1, 3.3, f, AMBER, 1.3, 2, 0, 0.8);
        for (let k = 0; k < 6; k++) this.put(-1.4, 2.3, f + 1.5 + k * 2.6, WARM, 1.1, 2, 0, 0.6);
        this.put(-1.4, -2.1, f + 5, WARM, 1.0, -1, 0, 1.6);
        if (Math.sin(t * 13) * Math.sin(t * 2.9) > 0.86)
          this.put(-0.1, 7.2, T.z, [0.5, 0.75, 1], 6, 1, 0.05, 1.5);
      }
    }
    for (const p of this.folk)
      if (p.z > 18) M.push([p.s * p.x * K * (narrow ? 0.93 : 1), p.z, 2, 0, ...p.c, 0]);
    M.sort((a, b) => b[1] - a[1]);
    for (const m of M.slice(-88)) this.M.set(m, this.nm++ * 8);
    if (this.blue > 0) {
      const k = Math.sin(t * 9) > 0;
      this.both(-3, 2.3, this.blue, k ? [0.12, 0.22, 1] : [0.05, 0.08, 0.3], 3.4, 0.04, 1.2);
      this.both(-2, 2.3, this.blue, k ? [0.3, 0.02, 0.02] : [1, 0.06, 0.05], 2.6, 0.04, 1.2);
    }
    const p = ((t * 0.012 + 0.3) % 1.6) - 0.3;
    if (u < 4.4 && Math.sin(t * 5) > 0.7) {
      this.L.set([p * 1.6 - 0.8, 0.42 + p * 0.06, 0.01, 0.3, 1.6, 1.5, 1.4, 1], this.nl++ * 8);
    }
    if (day > 0) this.L.set([0.016, n.sun[0], 0, 2.3, 5 * day, 3.1 * day, 1.3 * day, 2], this.nl++ * 8);
    if (this.bolt) {
      const g = this.bolt.g;
      if (g > 0.02)
        for (const [x, y, w] of this.bolt.p) {
          if (this.nl > 1480) break;
          this.L.set([x, y, 0.0065 * w, 0.34, 1.5 * g * w, 1.9 * g * w, 2.9 * g * w, 1], this.nl++ * 8);
        }
    }
  }
  // a crooked way down through the sky, with a branch or two
  strike(x) {
    const p = [],
      arm = (x, y, dx, n, w) => {
        for (let i = 0; i < n; i++) {
          const nx = x + dx + (X() - 0.5) * 0.03,
            ny = y - 0.0085 - X() * 0.006;
          for (let k = 0; k < 3; k++) p.push([mix(x, nx, k / 3), mix(y, ny, k / 3), w]);
          x = nx;
          y = ny;
          if (w > 0.9 && X() < 0.1) arm(x, y, (X() < 0.5 ? -1 : 1) * 0.012, (7 + X() * 9) | 0, 0.5);
          w *= 0.995;
        }
      };
    arm(x, 0.56, 0.001, 44, 1);
    this.bolt = { p, g: 1 };
  }
}
const hexes = new Map(),
  hex = (s) => {
    if (!hexes.has(s)) {
      const v = parseInt(s.slice(1), 16);
      hexes.set(
        s,
        [v >> 16, (v >> 8) & 255, v & 255].map((c) => (c / 255) ** 2.2),
      );
    }
    return hexes.get(s);
  };
