// What the beam draws on each channel. Every figure is a list of paths, worked out again for each frame, in a frame of its own that is
// about 10 across and 6 high. s is what the channel remembers; w has the clock, the pointer and the noises.
import { TAU, clamp, mix, rng, noise } from './kit/shape.js';
import { line, wide, wound, ring, box, spin } from './signal.js';
const P = (p, b = 1) => ({ p, b }),
  PI = Math.PI;

/* the name, wound like springs, with a ripple that runs through the wire */
export function name(s, w, loop, budget, place) {
  const f = (s.f ||= wound(w.lines, w.wound)),
    amp = (0.25 + w.level * 1.2) * (1 + s.hit * 5),
    all = f.S.reduce((a, q) => a + q.len / q.turn, 0),
    per = Math.min(16, Math.max(5, (budget - f.S.length * 14) / all));
  s.hit *= Math.exp(-w.dt * 2.2);
  for (const q of f.S) {
    const turns = Math.max(3, Math.round(q.len / q.turn)),
      n = Math.round(turns * per);
    let j = 1;
    for (let i = 0; i <= n; i++) {
      const d = (q.len * i) / n;
      while (j < q.p.length - 1 && q.L[j] < d) j++;
      const a = q.p[j - 1],
        b = q.p[j],
        g = q.L[j] - q.L[j - 1] || 1,
        t = (d - q.L[j - 1]) / g;
      let tx = (b[0] - a[0]) / g,
        ty = (b[1] - a[1]) / g;
      // round the corners so the coil turns with the stroke instead of snapping
      const e = q.w * 0.9;
      if (j < q.p.length - 1 && q.L[j] - d < e) {
        const c = q.p[j + 1],
          h = q.L[j + 1] - q.L[j] || 1,
          k = 0.5 * (1 - (q.L[j] - d) / e);
        tx = mix(tx, (c[0] - b[0]) / h, k);
        ty = mix(ty, (c[1] - b[1]) / h, k);
      }
      if (j > 1 && d - q.L[j - 1] < e) {
        const c = q.p[j - 2],
          h = q.L[j - 1] - q.L[j - 2] || 1,
          k = 0.5 * (1 - (d - q.L[j - 1]) / e);
        tx = mix(tx, (a[0] - c[0]) / h, k);
        ty = mix(ty, (a[1] - c[1]) / h, k);
      }
      const l = Math.hypot(tx, ty) || 1;
      tx /= l;
      ty /= l;
      const th = (i / n) * turns * TAU + w.t * 2.4,
        x = a[0] + (b[0] - a[0]) * t,
        y = a[1] + (b[1] - a[1]) * t,
        z = Math.sin(x * 1.3 - w.t * 2.1 + y * 0.8) * Math.sin(x * 0.37 + w.t * 0.6),
        W = q.w * (1 + 0.1 * amp * z),
        S = Math.sin(th) * W,
        C = Math.cos(th) * W * 0.34,
        up = 0.045 * amp * Math.sin(x * 1.1 - w.t * 2.6),
        X = place.x + (x - ty * S + tx * C) * place.k,
        Y = place.y + (y + tx * S + ty * C + up) * place.k;
      if (!i) loop.jump(X, Y, 0.1);
      loop.put(X, Y, w.nameGlow * ((4 * q.w * turns) / n) * place.k);
    }
  }
}

/* the studio: a cracked bomb with a very long fuse. The fuse runs under the letters of the next game, and Fizz holds the last two.
   When the bomb goes off, the letters come back as another word */
const FIVE = ['TRACE', 'REACT', 'CRATE', 'CARET', 'CATER'],
  THREE = ['ACT', 'CAT'],
  LET = 'CATER';
const bend = (p, gap) => {
  const c = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)],
      b = p[i],
      d = p[i + 1],
      e = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < 20; k++) {
      const t = k / 20,
        f = (j) =>
          0.5 *
          (2 * b[j] +
            (d[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t +
            (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3);
      c.push([f(0), f(1)]);
    }
  }
  c.push(p.at(-1));
  const o = [c[0]];
  let l = 0;
  for (let i = 1; i < c.length; i++) {
    l += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    if (l >= gap) {
      o.push(c[i]);
      l = 0;
    }
  }
  return o;
};
const WIDE = {
  bx: -4.2,
  by: 0.4,
  m: 0.7,
  x0: -0.85,
  dx: 1.45,
  g: -2.1,
  up: 1.5,
  fx: 4.22,
  fuse: [
    [-3.5, 1.56],
    [-3.1, 2.25],
    [-2.3, 2.4],
    [-1.85, 1.6],
    [-1.8, 0],
    [-1.85, -1.5],
    [-1.4, -2.24],
    [-0.3, -2.3],
    [1.6, -2.25],
    [3.5, -2.34],
    [5.2, -2.27],
    [6.0, -2.1],
    [6.3, -1.55],
  ],
};
const TALL = {
  bx: -1.65,
  by: 1.1,
  m: 0.6,
  x0: -2.84,
  dx: 1.42,
  g: -2.55,
  up: 1.5,
  fx: 2.13,
  fuse: [
    [-1.05, 2.1],
    [-0.72, 2.66],
    [-0.1, 2.72],
    [0.36, 2.1],
    [0.4, 0.6],
    [0.25, -0.75],
    [-0.6, -1.06],
    [-2.2, -1.02],
    [-3.35, -1.15],
    [-3.68, -1.7],
    [-3.5, -2.5],
    [-2.8, -2.72],
    [-1, -2.68],
    [1, -2.76],
    [2.8, -2.7],
    [3.5, -2.5],
    [3.68, -1.9],
  ],
};
export function studio(s, w) {
  const Q = w.tall ? TALL : WIDE,
    out = [],
    fuse = (Q.path ||= bend(Q.fuse, 0.13)),
    { m: M, g } = Q,
    sc = 2.1,
    k = s.state === 'lit' ? clamp(s.when / sc) : 0,
    a = (s.a = (s.a || 0) + w.dt * (0.5 + s.hit * 3)),
    cx = -0.35,
    cy = -0.35,
    R = 1.95,
    B = (p, b) =>
      out.push(
        P(
          p.map(([x, y]) => [Q.bx + x * M, Q.by + y * M]),
          b,
        ),
      );
  s.hit *= Math.exp(-w.dt * 1.5);
  // the bomb
  B(ring(0, 0, 3.0, 0, TAU, 110), 0.9);
  B(ring(0, 0, 2.72, 0.02, TAU + 0.02, 90), 0.28);
  const n = 640;
  let run = null;
  for (let i = 0; i <= n; i++) {
    const v = i / n,
      la = (v - 0.5) * PI,
      lo = v * TAU * 13 + a,
      p = spin([Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)], 0, 0.42),
      x = cx + p[0] * R,
      y = cy + p[1] * R,
      b = p[2] > 0 ? 0.62 : 0.1;
    if (!run || run.b !== b) {
      if (run) {
        run.p.push([x, y]);
        B(run.p, run.b);
      }
      run = P([], b);
    }
    run.p.push([x, y]);
  }
  B(run.p, run.b);
  B(ring(cx, cy, R, 0.8, TAU + 0.8, 70), 1);
  const d = [0.56, 0.83],
    e = [-0.83, 0.56],
    at = (u, v) => [cx + d[0] * u + e[0] * v, cy + d[1] * u + e[1] * v];
  B([at(1.9, 0.45), at(2.42, 0.45), at(2.42, -0.45), at(1.9, -0.45), at(1.9, 0.45)], 1.1);
  B(
    [
      [-0.5, 1.05],
      [0.05, 0.55],
      [-0.35, 0.2],
      [0.5, -0.12],
      [0.1, -0.5],
      [0.75, -1.0],
    ].map(([x, y]) => [cx + 0.25 + x, cy + y + 0.1]),
    2.4,
  );
  // the fuse, and the spark that eats it
  const burnt = Math.max(1, Math.round((fuse.length - 1) * (1 - k))),
    [sx, sy] = fuse[burnt],
    j = k ? 1.35 : 1;
  out.push(P(fuse.slice(0, burnt + 1), 0.9));
  for (let i = 0; i < 3; i++) {
    const t = (i * PI) / 3 + PI / 6 + (k ? w.t * 5 : Math.sin(w.t * 0.7) * 0.12),
      r = (0.36 + 0.06 * Math.sin(w.t * 17 + i * 2.1)) * j;
    out.push(
      P(
        [
          [sx - Math.cos(t) * r, sy - Math.sin(t) * r],
          [sx + Math.cos(t) * r, sy + Math.sin(t) * r],
        ],
        2.0,
      ),
    );
  }
  for (let i = 0; i < 5; i++) {
    const q = (w.t * 1.7 + i * 0.37) % 1,
      t = i * 2.4 + Math.floor(w.t * 1.7 + i * 0.37) * 1.9;
    out.push(
      P(
        [
          [sx + Math.cos(t) * (0.44 + q * 0.5), sy + Math.sin(t) * (0.44 + q * 0.5) - q * q * 0.3],
          [sx + Math.cos(t) * (0.5 + q * 0.52), sy + Math.sin(t) * (0.5 + q * 0.52) - q * q * 0.34],
        ],
        1.2 * (1 - q),
      ),
    );
  }
  // the letters. Wait, and he lets the last two go
  const L = (s.L ||= [...LET].map((c, i) => ({ c, at: i, x: null, y: i > 2 ? Q.up : 0, v: 0, gone: 0 }))),
    X = (i) => Q.x0 + Q.dx * i,
    busy = !!s.state;
  s.now ||= 'CAT';
  s.age = (s.age || 0) + (busy ? 0 : w.dt);
  s.since = (s.since ?? 9) + w.dt;
  if (!s.down && s.age > 5.5) drop(s);
  else if (s.down && s.age > 11) {
    s.down = false;
    s.age = 0;
    s.now = 'CAT';
    L.forEach((q, i) => {
      q.at = i;
    });
  }
  const wobble = !s.down ? 0 : Math.sin(s.since * 16) * Math.exp(-s.since * 0.8);
  L.forEach((q, i) => {
    const held = i > 2 && !s.down,
      to = X(q.at);
    q.x = q.x == null || Q !== s.Q ? to : q.x + (to - q.x) * Math.min(1, w.dt * 9);
    if (held || (s.down && i > 2 && s.since < (i - 3) * 0.28)) {
      q.v += ((Q.up + Math.sin(w.t * 1.6 + i) * 0.04 - q.y) * 60 - q.v * 9) * w.dt;
      q.y += q.v * w.dt;
    } else {
      q.v -= 22 * w.dt;
      q.y += q.v * w.dt;
      if (q.y < 0) {
        q.y = 0;
        if (q.v < -1.5) {
          w.blip?.(i);
          if (q.v < -5)
            L.forEach((o) => {
              if (o !== q && o.y < 0.05) o.v = Math.max(o.v, 1.6);
            });
          q.v *= -0.38;
        } else q.v = 0;
      }
      if (k && q.y < 0.05 && sy < g + 0.3 && Math.abs(sx - q.x) < 0.22) q.v = 5;
    }
    const take = s.taking > 0 && !held;
    q.gone = clamp(q.gone + (take ? w.dt * 3 : -w.dt * 2));
    if (q.gone >= 1) {
      const u = clamp((2.6 - s.taking) / 1.1);
      if (u < 1)
        for (let z = 0; z < 8; z++) {
          const t = (z / 8) * TAU + i,
            r = 0.8 + u * 1.5;
          out.push(
            P(
              [
                [q.x + Math.cos(t) * r * 0.8, g + 0.63 + Math.sin(t) * r * 0.8],
                [
                  q.x + Math.cos(t) * (r + 0.3 * (1 - u)) * 0.8,
                  g + 0.63 + Math.sin(t) * (r + 0.3 * (1 - u)) * 0.8,
                ],
              ],
              1.6 * (1 - u),
            ),
          );
        }
      return;
    }
    const f = 1 - q.gone,
      h = 0.63 * f,
      y = g + 0.63 + q.y,
      glow = s.down && s.since > 1 ? 1.4 : 1;
    out.push(P(box(q.x - h, y - h, 2 * h, 2 * h, 0.19 * f), 0.95 * glow));
    if (i > 2) out.push(P(box(q.x - h * 0.86, y - h * 0.86, 1.72 * h, 1.72 * h, 0.14 * f), 0.4 * glow));
    out.push(...line(q.c, q.x - wide(q.c, 0.7 * f) / 2, y - 0.35 * f, 0.7 * f, [], 1.7 * glow));
  });
  s.taking = Math.max(0, (s.taking || 0) - w.dt);
  s.Q = Q;
  // Fizz
  const Z = Q.fx,
    Y = g + 1.26 + Q.up + 0.93 + Math.sin(w.t * 1.7) * 0.05,
    up = k || s.down ? 0.55 : 0,
    el = (x, y, rx, ry, b, a0 = 0, a1 = TAU, n1 = 30) =>
      out.push(P(ring(Z + x, Y + y, rx, a0, a1, n1, ry), b));
  el(0, 0, 0.72, 0.92, 1, -0.9, PI + 0.9);
  el(0, -0.1, 0.48, 0.66, 0.5, -0.6, PI + 0.6);
  for (const z of [-1, 1]) {
    const o = k ? 0.13 : Math.sin(w.t * 0.9) > 0.985 ? 0.02 : 0.09,
      f = wobble + (k ? Math.sin(w.t * 22) * 0.3 : 0);
    el(z * 0.23, 0.32, k ? 0.11 : 0.075, o, 1.5, 0, TAU, 12);
    out.push(
      P(
        [
          [Z + z * 0.68, Y + 0.2],
          [Z + z * (1.02 + 0.1 * f), Y - 0.25 + f * 0.5 + up],
          [Z + z * 0.92, Y - 0.42 + f * 0.5 + up],
          [Z + z * 0.7, Y - 0.15],
        ],
        0.9,
      ),
      P(
        [
          [Z + z * 0.1, Y - 0.86],
          [Z + z * 0.5, Y - 0.92],
          [Z + z * 0.42, Y - 0.78],
        ],
        1,
      ),
    );
  }
  out.push(
    P(
      [
        [Z - 0.13, Y + 0.18],
        [Z, Y + 0.03],
        [Z + 0.13, Y + 0.18],
        [Z - 0.13, Y + 0.18],
      ],
      1.4,
    ),
  );
  return out;
}
export function drop(s) {
  if (s.down || s.state) return;
  s.down = true;
  s.age = s.since = 0;
  s.now = 'CATER';
  s.L?.forEach((q, i) => {
    q.at = i;
  });
}
// after the blast: the same letters, another word, falling in from the top of the glass
export function shuffle(s) {
  const L = s.down ? FIVE : THREE;
  let t;
  s.nth ||= 0;
  do t = L[s.nth++ % L.length];
  while (t === s.now);
  s.now = t;
  s.age = 0;
  s.L?.forEach((q, i) => {
    const j = t.indexOf(q.c);
    if (j < 0) return;
    q.at = j;
    q.x = null;
    q.y = 4 + j * 0.9;
    q.v = 0;
  });
}
export function touch(s, w, x, y) {
  const Q = w.tall ? TALL : WIDE;
  if (
    Math.hypot(x - Q.bx, y - Q.by) < 3.1 * Q.m ||
    Math.hypot(x - Q.fuse.at(-1)[0], y - Q.fuse.at(-1)[1]) < 0.9
  )
    return 'light';
  const q = s.L?.find((q, i) => (i < 3 || s.down) && Math.abs(q.x - x) < Q.dx / 2 && y < Q.g + 1.6);
  if (q) {
    q.v = 6.5;
    return 'hop';
  }
  if (Math.abs(x - Q.fx) < 1.6) drop(s);
  return '';
}

/* the day job is search, so this is a radar. Three talks are out there, and the sweep finds them */
export const spots = [
  [0.95, 0.62],
  [2.75, 0.8],
  [4.95, 0.56],
];
export function radar(s, w) {
  const out = [],
    R = 2.9,
    a = (s.a = (s.a ?? 1.2) - w.dt * 1.05);
  out.push(
    P(ring(0, 0, R, 0, TAU, 110), 0.8),
    P(ring(0, 0, R * 0.66, 0, TAU, 70), 0.16),
    P(ring(0, 0, R * 0.33, 0, TAU, 40), 0.16),
  );
  for (let i = 0; i < 36; i++) {
    const t = (i * TAU) / 36,
      l = i % 3 ? 0.08 : 0.2;
    out.push(
      P(
        [
          [Math.cos(t) * R, Math.sin(t) * R],
          [Math.cos(t) * (R - l), Math.sin(t) * (R - l)],
        ],
        0.6,
      ),
    );
  }
  const q = [];
  for (let i = 0; i <= 26; i++) {
    const r = (R * i) / 26,
      g = noise(r * 5, Math.cos(a) * 3 + 7, Math.sin(a) * 3) * 0.02 * (i > 3);
    q.push([Math.cos(a + g) * r, Math.sin(a + g) * r]);
  }
  out.push(P(q, 1.7));
  const g = rng(Math.floor(w.t * 9));
  for (let i = 0; i < 5; i++) {
    const t = a + g() * 0.12,
      r = R * (0.15 + g() * 0.8),
      l = 0.02 + g() * 0.05;
    out.push(
      P(
        [
          [Math.cos(t) * r, Math.sin(t) * r],
          [Math.cos(t) * (r + l), Math.sin(t) * (r + l)],
        ],
        0.8,
      ),
    );
  }
  spots.forEach(([t, f], i) => {
    let d = (((a - t) % TAU) + TAU) % TAU;
    d = TAU - d;
    const age = d === TAU ? 0 : d;
    let since = (((t - a) % TAU) + TAU) % TAU;
    if (since < w.dt * 1.4) w.blip?.(i);
    const b = Math.exp(-since * 1.1) * 2.4 + 0.22 + (w.pick === i ? 2 : 0),
      x = Math.cos(t) * R * f,
      y = Math.sin(t) * R * f,
      r = 0.11 + (w.pick === i ? 0.05 + 0.03 * Math.sin(w.t * 9) : 0);
    out.push(P(ring(x, y, r, 0, TAU, 12), b), P(ring(x, y, r * 0.4, 0, TAU, 8), b));
    out.push(...line(String(i + 1), x + 0.22, y - 0.1, 0.26, [], 0.35 + b * 0.4));
    if (w.pick === i)
      out.push(
        P(
          [
            [x - 0.32, y + 0.2],
            [x - 0.32, y + 0.32],
            [x - 0.2, y + 0.32],
          ],
          1.5,
        ),
        P(
          [
            [x + 0.2, y - 0.32],
            [x + 0.32, y - 0.32],
            [x + 0.32, y - 0.2],
          ],
          1.5,
        ),
      );
  });
  return out;
}

/* writing: the title you point at, as a wave. Each letter adds its own tone */
export function wave(s, w) {
  const out = [],
    str = (w.titles[w.pick ?? Math.floor(w.t / 6) % (w.titles.length || 1)] || 'writing').toLowerCase(),
    n = 900;
  if (s.str !== str) {
    s.str = str;
    s.born = w.t;
  }
  const sh = (s.shape ||= new Float32Array(n + 1)),
    W = w.wide;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      k = u * str.length,
      j = Math.min(str.length - 1, Math.floor(k)),
      c = str.charCodeAt(j),
      v = c > 96 && c < 123 ? c - 96 : 0,
      e = Math.sin(PI * (k - j)) ** 0.6,
      y = v
        ? e *
          (Math.sin(k * TAU * (0.5 + (v % 3) * 0.5) - w.t * 5) * (0.5 + (v % 7) / 10) +
            0.3 * Math.sin(k * TAU * (1 + (v % 2)) + w.t * 3))
        : 0.02 * Math.sin(i * 2.1 + w.t * 40);
    sh[i] += (y - sh[i]) * Math.min(1, w.dt * 9);
  }
  const p = [];
  for (let i = 0; i <= n; i++) p.push([(i / n - 0.5) * W, sh[i] * 1.15 * (1 + w.level * 1.4)]);
  out.push(
    P(p, 1.0),
    P(
      [
        [-W / 2, -1.75],
        [-W / 2, 1.75],
      ],
      0.22,
    ),
    P(
      [
        [W / 2, -1.75],
        [W / 2, 1.75],
      ],
      0.22,
    ),
  );
  return out;
}

/* your turn: two notes, one across and one up. Or your own line */
export function play(s, w) {
  const out = [];
  if (s.ink?.length) {
    for (const q of s.ink) if (q.length > 1) out.push(P(q, 1.4));
    if (!s.down) {
      s.age = (s.age || 0) + w.dt;
      if (s.age > 9) s.ink = [];
    }
    return out.length
      ? out
      : [
          P(
            [
              [0, 0],
              [0.01, 0],
            ],
            1,
          ),
        ];
  }
  const [a, b] = w.notes,
    g = (x, y) => (y ? g(y, x % y) : x),
    d = g(a, b),
    p = a / d,
    q = b / d,
    n = Math.min(1500, 120 * Math.max(p, q)),
    ph = w.t * 0.35 + s.ph;
  s.ring = Math.max(0.0, (s.ring ?? 1) - w.dt * 0.05);
  const L = [],
    k = 2.55,
    m = 0.14;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * TAU;
    L.push([
      (k * 1.25 * (Math.sin(p * t + ph) + m * Math.sin(3 * p * t + ph))) / (1 + m),
      (k * (Math.sin(q * t) + m * Math.sin(2 * q * t + ph))) / (1 + m),
    ]);
  }
  out.push(P(L, 1.35));
  return out;
}

/* tennis on a scope, seen from the side */
export function tennis(s, w) {
  const out = [],
    b = (s.b ||= { x: -3, y: 1, vx: 4.4, vy: 3.2, side: 1 }),
    G = 8.5,
    W = 4.6;
  s.wait = Math.max(0, (s.wait || 0) - w.dt);
  s.you ??= 0;
  s.me ??= 0;
  s.sw = Math.max(0, (s.sw || 0) - w.dt * 4);
  s.sm = Math.max(0, (s.sm || 0) - w.dt * 4);
  if (!s.wait) {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const dt = w.dt / n,
        px = b.x;
      b.vy -= G * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < 0) {
        b.y = 0;
        b.vy = Math.abs(b.vy) * 0.78;
        b.bounce = (b.bounce || 0) + 1;
        w.blip?.(0);
      }
      if (px * b.x < 0 && b.y < 0.85) {
        b.x = px;
        b.vx *= -0.25;
        w.blip?.(1);
        b.net = 1;
      }
    }
    if (b.vx > 0 && b.x > 2.6 && b.x < 4.2 && b.bounce >= 1 && !b.net) {
      b.vx = -(4.2 + Math.sin(w.t * 3) * 0.5);
      b.vy = 4.6 + Math.sin(w.t * 5) * 0.6;
      b.bounce = 0;
      s.sm = 1;
      w.blip?.(2);
      if ((s.rally = (s.rally || 0) + 1) % 6 === 5) {
        b.vx *= 1.5;
      }
    }
    if (s.auto && b.vx < 0 && b.x < -2.9 && b.bounce >= 1 && !b.net) hit(s, w, 0.5);
    const out1 = b.x < -W - 0.6 || (b.x < 0 && b.bounce > 1) || (b.net && b.x < 0 && Math.abs(b.vy) < 1),
      out2 = b.x > W + 0.6 || (b.x > 0 && b.bounce > 1) || (b.net && b.x > 0 && Math.abs(b.vy) < 1);
    if (out1 || out2) {
      out1 ? s.me++ : s.you++;
      if (s.me > 9 || s.you > 9) s.me = s.you = 0;
      s.wait = 1.1;
      Object.assign(b, { x: out1 ? 3 : -3, y: 1.4, vx: out1 ? -4.2 : 4.4, vy: 3.4, bounce: 0, net: 0 });
      s.rally = 0;
    }
  }
  const Y = -1.7;
  out.push(
    P(
      [
        [-W, Y],
        [W, Y],
      ],
      1,
    ),
    P(
      [
        [0, Y],
        [0, Y + 0.85],
      ],
      1.2,
    ),
  );
  if (!s.wait || Math.sin(w.t * 26) > 0)
    out.push(
      P(ring(b.x, Y + b.y + 0.08, 0.085, 0, TAU, 12), 3),
      P(ring(b.x, Y + b.y + 0.08, 0.04, 0, TAU, 8), 3),
    );
  for (const [x, k, d] of [
    [-3.75, s.sw, 1],
    [3.75, s.sm, -1],
  ]) {
    const a = PI / 2 + d * (0.7 - k * 1.7),
      h = Y + 0.75;
    out.push(
      P(
        [
          [x, h],
          [x + Math.cos(a) * 0.42, h + Math.sin(a) * 0.42],
        ],
        1,
      ),
      P(ring(x + Math.cos(a) * 0.68, h + Math.sin(a) * 0.68, 0.27, a, a + TAU, 18, 0.27), 1.1),
    );
  }
  out.push(...line(String(s.you), -1.1, 1.35, 0.75, [], 1), ...line(String(s.me), 0.7, 1.35, 0.75, [], 1));
  return out;
}
export function hit(s, w, k) {
  const b = s.b;
  if (!b) return;
  s.sw = 1;
  if (b.vx < 0 && b.x < -0.4 && !b.net && !s.wait) {
    b.vx = 4 + k * 1.6;
    b.vy = 3.6 + (1 - k) * 1.8;
    b.bounce = 0;
    w.blip?.(3);
    s.rally = (s.rally || 0) + 1;
  }
}
