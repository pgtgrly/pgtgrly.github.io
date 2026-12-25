// How it decides where to go. A front spreads from what is already alive; every tube then grows or withers by how much flows through it.
// This is the tube model of Tero, Kobayashi and Nakagaki: thickness follows flow, so the short ways win and a cut one is replaced.
import { rng, clamp } from './kit/shape.js';
const NEAR = [
    [1, 0],
    [0, 1],
    [1, 1],
    [-1, 1],
  ],
  NEVER = 1e9;

export function mould(W, H, g, seed = 7) {
  const cols = Math.ceil(W / g) + 1,
    rows = Math.ceil(H / g) + 1,
    N = cols * rows,
    R = rng(seed),
    F = () => new Float32Array(N),
    E = () => new Float32Array(N * 4);
  const hx = F(),
    hy = F(),
    x = F(),
    y = F(),
    wet = F().fill(NEVER),
    shut = new Uint8Array(N),
    kin = new Uint8Array(N),
    quick = F(),
    D = E(),
    Q = E(),
    L = E(),
    sore = E(),
    p = F(),
    r = F(),
    d = F(),
    Ad = F(),
    b = F(),
    diag = F(),
    want = [F(), F()];
  for (let j = 0, n = 0; j < rows; j++)
    for (let i = 0; i < cols; i++, n++) {
      hx[n] = x[n] = (i + (R() - 0.5) * 0.72) * g;
      hy[n] = y[n] = (j + (R() - 0.5) * 0.72) * g;
      quick[n] = 0.55 + R() * 0.9;
    }
  const other = (n, k) => {
      const i = (n % cols) + NEAR[k][0],
        j = ((n / cols) | 0) + NEAR[k][1];
      return i < 0 || i >= cols || j >= rows ? -1 : j * cols + i;
    },
    ends = new Int32Array(N * 4);
  for (let n = 0; n < N; n++)
    for (let k = 0; k < 4; k++) {
      const m = (ends[n * 4 + k] = other(n, k));
      if (m >= 0) L[n * 4 + k] = Math.hypot(hx[m] - hx[n], hy[m] - hy[n]) / g;
    }
  const round = (n) => {
    const out = [],
      i = n % cols,
      j = (n / cols) | 0;
    for (let b = -1; b < 2; b++)
      for (let a = -1; a < 2; a++)
        if ((a || b) && i + a >= 0 && i + a < cols && j + b >= 0 && j + b < rows) out.push(n + a + b * cols);
    return out;
  };
  const at = (X, Y) => clamp(Math.round(X / g), 0, cols - 1) + cols * clamp(Math.round(Y / g), 0, rows - 1),
    free = (X, Y) => {
      let best = -1,
        bd = 1e9;
      const i0 = Math.round(X / g),
        j0 = Math.round(Y / g);
      for (let j = j0 - 3; j <= j0 + 3; j++)
        for (let i = i0 - 3; i <= i0 + 3; i++) {
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const n = j * cols + i,
            q = (hx[n] - X) ** 2 + (hy[n] - Y) ** 2;
          if (!shut[n] && q < bd) {
            bd = q;
            best = n;
          }
        }
      return best;
    };
  let food = [],
    front = [],
    t = 0,
    turn = 0;
  const bare = new Uint8Array(N);
  const me = {
    cols,
    rows,
    g,
    x,
    y,
    wet,
    D,
    Q,
    ends,
    kin,
    shut,
    sore,
    get food() {
      return food;
    },
    get t() {
      return t;
    },
  };
  const smell = () => {
    want[0].fill(0);
    want[1].fill(0);
    for (const f of food) {
      const mine = want[f.kin || 0];
      const reach = f.far || 330,
        i0 = Math.max(0, ((f.x - reach) / g) | 0),
        i1 = Math.min(cols - 1, ((f.x + reach) / g) | 0),
        j0 = Math.max(0, ((f.y - reach) / g) | 0),
        j1 = Math.min(rows - 1, ((f.y + reach) / g) | 0);
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const n = j * cols + i,
            q = Math.hypot(hx[n] - f.x, hy[n] - f.y);
          if (q < reach && (f.loud || !bare[n])) mine[n] = Math.max(mine[n], 1 - q / reach);
        }
    }
  };
  // ground it can cross but has no wish to: the holes in the letters
  me.spare = (test) => {
    for (let n = 0; n < N; n++) bare[n] = test(hx[n], hy[n]) ? 1 : 0;
    smell();
  };
  me.smell = smell;
  me.feed = (f, quiet) => {
    f.n = free(f.x, f.y);
    f.kin ||= 0;
    f.eaten = NEVER;
    if (f.n < 0) return null;
    if (Math.hypot(hx[f.n] - f.x, hy[f.n] - f.y) < g * 0.95) {
      x[f.n] = hx[f.n] = f.x;
      y[f.n] = hy[f.n] = f.y;
    } else {
      f.x = hx[f.n];
      f.y = hy[f.n];
    }
    food.push(f);
    if (quiet) return f;
    smell();
    const rr = Math.ceil((f.far || 330) / g),
      i0 = f.n % cols,
      j0 = (f.n / cols) | 0;
    for (let j = Math.max(0, j0 - rr); j <= Math.min(rows - 1, j0 + rr); j++)
      for (let i = Math.max(0, i0 - rr); i <= Math.min(cols - 1, i0 + rr); i++)
        if (wet[j * cols + i] < NEVER) front.push(j * cols + i);
    return f;
  };
  // one vein that is always wanted. at(row): where it crosses that row; it must not slope by more than one cell a row
  const pin = new Uint8Array(N),
    strong = E();
  me.spine = (at, y0, y1, d = 2.2) => {
    const a = Math.max(0, Math.ceil(y0 / g)),
      z = Math.min(rows - 1, Math.floor(y1 / g));
    let last = -1;
    for (let j = a; j <= z; j++) {
      const X = at(j * g);
      let i = clamp(Math.round(X / g), 1, cols - 2);
      if (last >= 0) i = clamp(i, last - 1, last + 1);
      const n = j * cols + i;
      hx[n] = x[n] = X;
      hy[n] = y[n] = j * g;
      pin[n] = 1;
      if (last >= 0) {
        const m = n - cols - i + last,
          e = m * 4 + (i === last ? 1 : i > last ? 2 : 3);
        strong[e] = d;
        L[e] = Math.hypot(x[n] - x[m], y[n] - y[m]) / g;
      }
      last = i;
    }
  };
  // a colony that is there already. kind(x, y): 0, 1, or -1 for nobody
  me.wash = (y0, y1, kind) => {
    const lo = clamp(Math.floor(y0 / g), 0, rows - 1) * cols,
      hi = clamp(Math.ceil(y1 / g), 0, rows - 1) * cols;
    for (let n = lo; n < hi; n++) {
      if (wet[n] < NEVER || shut[n]) continue;
      const k = kind(hx[n], hy[n]);
      if (k < 0) continue;
      wet[n] = t;
      kin[n] = k;
      for (let q = 0; q < 4; q++) if (ends[n * 4 + q] >= 0) D[n * 4 + q] = 0.32 * quick[n];
    }
  };
  me.fresh = () => {
    wet.fill(NEVER);
    D.fill(0);
    Q.fill(0);
    sore.fill(0);
    front = [];
    for (const f of food) f.eaten = NEVER;
  };
  me.starve = (f) => {
    food = food.filter((o) => o !== f);
    smell();
  };
  me.sow = (X, Y, kind = 0) => {
    const n = free(X, Y);
    if (n >= 0 && wet[n] >= NEVER) {
      wet[n] = t;
      kin[n] = kind;
      front.push(n);
    }
    return n;
  };
  // ground it will not cross: words and salt. [x0, y0, x1, y1] or [x, y, radius]
  me.block = (boxes, discs) => {
    for (let n = 0; n < N; n++) {
      const X = hx[n],
        Y = hy[n];
      let s = 0;
      for (const o of boxes)
        if (X > o[0] && X < o[2] && Y > o[1] && Y < o[3]) {
          s = 1;
          break;
        }
      if (!s)
        for (const o of discs)
          if ((X - o[0]) ** 2 + (Y - o[1]) ** 2 < o[2] ** 2) {
            s = 1;
            break;
          }
      if (s && !shut[n]) {
        wet[n] = NEVER;
        for (let k = 0; k < 4; k++) D[n * 4 + k] = 0;
        for (const m of round(n)) for (let k = 0; k < 4; k++) if (ends[m * 4 + k] === n) D[m * 4 + k] = 0;
      }
      if (!s && shut[n]) for (const m of round(n)) if (wet[m] < NEVER) front.push(m);
      shut[n] = s;
    }
    for (const f of food)
      if (shut[f.n]) {
        const n = free(f.x, f.y);
        if (n >= 0) f.n = n;
      }
  };
  me.cut = (ax, ay, bx, by, hold = 1.6) => {
    const hit = [];
    const lo = Math.max(0, ((Math.min(ay, by) / g) | 0) - 2),
      hi = Math.min(rows - 1, ((Math.max(ay, by) / g) | 0) + 2),
      side = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    for (let n = lo * cols; n < (hi + 1) * cols; n++)
      for (let k = 0; k < 4; k++) {
        const e = n * 4 + k,
          m = ends[e];
        if (m < 0 || D[e] < 0.004) continue;
        const a = side(ax, ay, bx, by, x[n], y[n]),
          b = side(ax, ay, bx, by, x[m], y[m]),
          c = side(x[n], y[n], x[m], y[m], ax, ay),
          d = side(x[n], y[n], x[m], y[m], bx, by);
        if (a * b < 0 && c * d < 0) {
          if (D[e] > 0.08) hit.push([(x[n] + x[m]) / 2, (y[n] + y[m]) / 2]);
          D[e] = 0;
          sore[e] = t + hold;
        }
      }
    return hit;
  };

  // ground that a colony has crossed and given up is open to the other one
  const dead = (n) => {
    if (t - wet[n] < 2.5) return false;
    for (let k = 0; k < 4; k++) if (D[n * 4 + k] > 0.012) return false;
    for (let k = 0; k < 4; k++) {
      const i = (n % cols) - NEAR[k][0],
        j = ((n / cols) | 0) - NEAR[k][1];
      if (i >= 0 && i < cols && j >= 0 && j < rows && D[(j * cols + i) * 4 + k] > 0.012) return false;
    }
    return true;
  };
  // one beat. y0 and y1: the part of the dish that is being looked at. speed: how many cells the front crosses in a second
  me.beat = (dt, y0, y1, speed = 13) => {
    t += dt;
    const j0 = clamp(Math.floor(y0 / g), 0, rows - 1),
      j1 = clamp(Math.ceil(y1 / g), 0, rows - 1),
      lo = j0 * cols,
      hi = (j1 + 1) * cols,
      keep = [],
      add = [];
    for (const n of front) {
      if (wet[n] >= NEVER) continue;
      if (n < lo || n >= hi) {
        keep.push(n);
        continue;
      }
      let open = false;
      const me2 = kin[n],
        mine = want[me2];
      for (const m of round(n)) {
        if (shut[m] || mine[m] <= 0 || (wet[m] < NEVER && (kin[m] === me2 || !dead(m)))) continue;
        let enemy = false;
        for (const o of round(m)) if (wet[o] < NEVER && kin[o] !== me2 && !dead(o)) enemy = true;
        if (enemy) {
          open = true;
          continue;
        }
        const due =
          Math.max(wet[n], t - dt * 3) +
          Math.hypot(hx[m] - hx[n], hy[m] - hy[n]) / g / (speed * quick[m] * (0.35 + 1.5 * mine[m]));
        if (due <= t) {
          if (wet[m] < NEVER) for (let k = 0; k < 4; k++) D[m * 4 + k] = 0;
          wet[m] = due;
          kin[m] = me2;
          add.push(m);
        } else open = true;
      }
      if (open) keep.push(n);
    }
    front = keep.concat(add);
    for (const n of add)
      for (let k = 0; k < 4; k++) {
        const e = n * 4 + k;
        if (ends[e] >= 0 && D[e] === 0) D[e] = 0.32 * quick[n];
      }
    for (const f of food)
      if (f.eaten >= NEVER && wet[f.n] < NEVER && kin[f.n] === f.kin) {
        f.eaten = t;
        f.on?.(f);
      }
    // press on one crumb after another and let the rest drink
    for (const side of [0, 1]) {
      const here = food.filter((f) => f.eaten < NEVER && f.kin === side && f.n >= lo && f.n < hi);
      if (here.length < 2) {
        if (here.length || side === 0) wither(lo, hi, side, dt);
        continue;
      }
      const loved = here.filter((f) => f.loved),
        s = loved.length && turn % 2 ? loved[turn % loved.length] : here[(turn * 7 + side) % here.length];
      b.fill(0, lo, hi);
      const I = 1.9;
      for (const f of here) b[f.n] -= (I / here.length) * (f.weight || 1);
      let sum = 0;
      for (const f of here) sum += b[f.n];
      b[s.n] -= sum;
      solve(lo, hi, side);
      if (turn % 6 === side) bind(lo, hi, side, here);
      const c = Math.min(1, dt * 4.6);
      for (let n = lo; n < hi; n++)
        if (wet[n] < NEVER && kin[n] === side)
          for (let k = 0; k < 4; k++) {
            const e = n * 4 + k,
              m = ends[e];
            if (m < 0 || m >= hi || m < lo || wet[m] >= NEVER || shut[m] || kin[m] !== side) continue;
            const q = (D[e] / L[e]) * (p[n] - p[m]);
            Q[e] += (q - Q[e]) * 0.3;
            const a = Math.pow(Math.abs(q), 1.55),
              aim = sore[e] > t ? 0 : (1.35 * a) / (0.42 + a);
            D[e] += (aim - D[e]) * c * (aim > D[e] ? 1.5 : 0.8);
            if (tie[e] && D[e] < 0.15 && sore[e] <= t) D[e] += (0.15 - D[e]) * Math.min(1, dt * 6);
            if (D[e] < 0.0025) D[e] = sore[e] > t ? 0 : 0.0025;
          }
    }
    turn++;
    for (let e = lo * 4; e < hi * 4; e++)
      if (strong[e] && sore[e] <= t) {
        const n = e >> 2,
          m = ends[e];
        if (wet[n] < NEVER && wet[m] < NEVER && kin[n] === kin[m]) {
          D[e] += (strong[e] - D[e]) * Math.min(1, dt * 1.6);
          Q[e] = 1;
        }
      }
    held.set(pin);
    for (const f of food) if (f.n >= 0) held[f.n] = 1;
    // slack is taken up, so the ways straighten
    for (let n = Math.max(lo, cols); n < Math.min(hi, N - cols); n++) {
      if (wet[n] >= NEVER) continue;
      let sx = 0,
        sy = 0,
        sw = 0;
      for (let k = 0; k < 4; k++) {
        const e = n * 4 + k,
          m = ends[e];
        if (m >= 0 && D[e] > 0.03) {
          sx += x[m] * D[e];
          sy += y[m] * D[e];
          sw += D[e];
        }
        const i = (n % cols) - NEAR[k][0],
          j = ((n / cols) | 0) - NEAR[k][1];
        if (i >= 0 && i < cols && j >= 0) {
          const o = j * cols + i,
            f = o * 4 + k;
          if (D[f] > 0.03) {
            sx += x[o] * D[f];
            sy += y[o] * D[f];
            sw += D[f];
          }
        }
      }
      if (sw < 0.05 || held[n]) continue;
      const c = Math.min(0.5, dt * 3),
        X = x[n] + (sx / sw - x[n]) * c,
        Y = y[n] + (sy / sw - y[n]) * c,
        ox = X - hx[n],
        oy = Y - hy[n],
        o = Math.hypot(ox, oy),
        most = g * 1.15,
        q = o > most ? most / o : 1,
        NX = hx[n] + ox * q,
        NY = hy[n] + oy * q;
      if (!shut[at(NX, NY)]) {
        x[n] = NX;
        y[n] = NY;
      }
    }
  };
  const held = new Uint8Array(N),
    wither = (lo, hi, side, dt) => {
      for (let e = lo * 4; e < hi * 4; e++)
        if (D[e] > 0.003 && kin[e >> 2] === side) D[e] += (0.003 - D[e]) * dt * 0.8;
    };
  const solve = (lo, hi, side) => {
    // conjugate gradients, from where the last beat left off
    const ok = (n) => wet[n] < NEVER && !shut[n] && kin[n] === side;
    diag.fill(1e-5, lo, hi);
    for (let n = lo; n < hi; n++)
      if (ok(n))
        for (let k = 0; k < 4; k++) {
          const e = n * 4 + k,
            m = ends[e];
          if (m < lo || m >= hi || !ok(m)) continue;
          const c = D[e] / L[e];
          diag[n] += c;
          diag[m] += c;
        }
    const mul = (v, out) => {
      for (let n = lo; n < hi; n++) out[n] = diag[n] * v[n];
      for (let n = lo; n < hi; n++)
        if (ok(n))
          for (let k = 0; k < 4; k++) {
            const e = n * 4 + k,
              m = ends[e];
            if (m < lo || m >= hi || !ok(m)) continue;
            const c = D[e] / L[e];
            out[n] -= c * v[m];
            out[m] -= c * v[n];
          }
    };
    mul(p, Ad);
    let rz = 0;
    for (let n = lo; n < hi; n++) {
      r[n] = ok(n) ? b[n] - Ad[n] : 0;
      d[n] = r[n] / diag[n];
      rz += r[n] * d[n];
    }
    for (let i = 0; i < 26 && rz > 1e-7; i++) {
      mul(d, Ad);
      let da = 0;
      for (let n = lo; n < hi; n++) da += d[n] * Ad[n];
      const a = rz / (da || 1e-9);
      let z = 0;
      for (let n = lo; n < hi; n++) {
        p[n] += a * d[n];
        r[n] -= a * Ad[n];
        z += (r[n] * r[n]) / diag[n];
      }
      const be = z / rz;
      rz = z;
      for (let n = lo; n < hi; n++) d[n] = r[n] / diag[n] + be * d[n];
    }
  };
  // it is one body: whatever the flow says, the cheapest living way from each crumb to the next is never let go
  const tie = new Uint8Array(N * 4),
    far = F(),
    own = new Int32Array(N),
    via = new Int32Array(N),
    from = new Int32Array(N);
  const bind = (lo, hi, side, here) => {
    for (let n = lo; n < hi; n++) {
      far[n] = NEVER;
      own[n] = -1;
      via[n] = -1;
      if (kin[n] === side) for (let k = 0; k < 4; k++) tie[n * 4 + k] = 0;
    }
    const heap = [],
      put = (c, n) => {
        let i = heap.length;
        heap.push([c, n]);
        while (i) {
          const u = (i - 1) >> 1;
          if (heap[u][0] <= c) break;
          heap[i] = heap[u];
          i = u;
        }
        heap[i] = [c, n];
      },
      take = () => {
        const top = heap[0],
          end = heap.pop();
        if (heap.length) {
          let i = 0;
          for (;;) {
            let c = i * 2 + 1;
            if (c >= heap.length) break;
            if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
            if (heap[c][0] >= end[0]) break;
            heap[i] = heap[c];
            i = c;
          }
          heap[i] = end;
        }
        return top;
      };
    const ok = (n) => n >= lo && n < hi && wet[n] < NEVER && !shut[n] && kin[n] === side,
      each = (n, f) => {
        for (let k = 0; k < 4; k++) {
          const e = n * 4 + k,
            m = ends[e];
          if (m >= 0 && ok(m) && sore[e] <= t) f(e, m);
          const i = (n % cols) - NEAR[k][0],
            j = ((n / cols) | 0) - NEAR[k][1];
          if (i >= 0 && i < cols && j >= 0 && j < rows) {
            const o = j * cols + i,
              q = o * 4 + k;
            if (ends[q] === n && ok(o) && sore[q] <= t) f(q, o);
          }
        }
      };
    here.forEach((f, i) => {
      if (!ok(f.n)) return;
      far[f.n] = 0;
      own[f.n] = i;
      put(0, f.n);
    });
    const meet = [];
    while (heap.length) {
      const [c, n] = take();
      if (c > far[n]) continue;
      each(n, (e, m) => {
        const q = c + L[e] / (0.05 + D[e]);
        if (own[m] >= 0 && own[m] !== own[n]) meet.push([c + far[m] + L[e] / (0.05 + D[e]), e, n, m]);
        if (q < far[m]) {
          far[m] = q;
          own[m] = own[n];
          via[m] = e;
          from[m] = n;
          put(q, m);
        }
      });
    }
    const set = here.map((_, i) => i),
      root = (i) => {
        while (set[i] !== i) i = set[i];
        return i;
      },
      walk = (n) => {
        while (via[n] >= 0 && !tie[via[n]]) {
          tie[via[n]] = 1;
          n = from[n];
        }
      };
    meet.sort((a, b) => a[0] - b[0]);
    for (const [, e, n, m] of meet) {
      const a = root(own[n]),
        c = root(own[m]);
      if (a === c) continue;
      set[a] = c;
      tie[e] = 1;
      walk(n);
      walk(m);
    }
  };
  // let it get on with things for a while, unwatched
  me.settle = (y0, y1, beats = 90) => {
    for (let i = 0; i < beats; i++) me.beat(0.09, y0, y1, 40);
  };
  return me;
}
