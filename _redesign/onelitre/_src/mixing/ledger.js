/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole of the colour in this world: 1000 drops of red, 1000 of yellow and 1000 of blue, one millilitre each.
// A drop is always in exactly one place: in something, on its way, or on your finger. None is ever made and none is ever lost,
// so there is no line in this file that adds one or throws one away. count() goes round and counts them, every time it is asked.
import { clamp, rng } from './kit/shape.js';
export const EACH = 1000,
  N = EACH * 3,
  HUES = ['red', 'yellow', 'blue'];
const MOVING = 0,
  HELD = -1,
  PATH = 14,
  sum = (a) => a[0] + a[1] + a[2];

export class Ledger {
  constructor() {
    const f = () => new Float32Array(N),
      b = () => new Uint8Array(N);
    this.R = rng(11);
    this.where = new Int16Array(N);
    this.to = new Int16Array(N);
    this.x = f();
    this.y = f();
    this.vx = f();
    this.vy = f();
    this.ox = f();
    this.sp = f();
    this.g = f();
    this.wait = f();
    this.path = new Float32Array(N * PATH * 2);
    this.at = b();
    this.len = b();
    this.fly = b();
    this.up = b();
    this.lump = b();
    this.near = f();
    this.lumps = [];
    for (let i = 0; i < N; i++) {
      this.ox[i] = this.R() * 2 - 1;
      this.sp[i] = 0.88 + this.R() * 0.24;
    }
    this.things = [null];
    this.gutters = [];
    this.moving = [];
    this.held = [];
    this.data = new Float32Array(N * 8);
    this.shown = 0;
    this.t = 0;
  }
  hue(i) {
    return (i / EACH) | 0;
  }
  add(o) {
    const t = {
      id: this.things.length,
      in: [[], [], []],
      n: [0, 0, 0],
      due: [0, 0, 0],
      aim: [0, 0, 0],
      a: [0, 0, 0],
      goes: [0, 0, 0],
      left: [0, 0, 0],
      batch: 0,
      high: 0,
      own: [0, 0, 0],
      want: [0, 0, 0],
      ...o,
    };
    this.things.push(t);
    return t;
  }
  total(t) {
    return sum(t.n);
  }
  room(t) {
    return t.cap - sum(t.n) - sum(t.due);
  }
  put(t, i) {
    const k = this.hue(i);
    this.where[i] = t.id;
    t.in[k].push(i);
    t.n[k]++;
  }
  take(t, k) {
    const i = t.in[k].pop();
    if (i === undefined) return -1;
    t.n[k]--;
    return i;
  }

  // what everything should hold now. The lists in places.js are wishes; here they are made to add up to a litre of each
  aims(get) {
    const T = this.things.slice(1);
    for (let k = 0; k < 3; k++) {
      let s = 0;
      for (const t of T) {
        const w = get(t);
        t.aim[k] = w ? Math.round(w[k]) : 0;
        t.asked = !!w;
        s += t.aim[k];
      }
      // what nobody asked for may stay where it is, in the things that can spare the room
      if (s < EACH)
        for (const t of T.filter((t) => t.asked && t.spare?.[k]).sort((a, b) => b.n[k] - a.n[k])) {
          const d = clamp(EACH - s, 0, Math.max(0, t.cap - sum(t.aim)));
          t.aim[k] += d;
          s += d;
        }
      // the rest is shared out, each by its size. Too little is never made up by what is full already
      if (s && s !== EACH) {
        let L = T.filter((t) => t.aim[k] && !(s < EACH && t.spare?.[k]));
        if (!L.length) L = T.filter((t) => t.aim[k]);
        const mine = L.reduce((a, t) => a + t.aim[k], 0),
          f = (EACH - s + mine) / mine;
        s -= mine;
        for (const t of L) {
          const v = t.aim[k] * f;
          t.aim[k] = Math.floor(v);
          t.rest = v - t.aim[k];
          s += t.aim[k];
        }
        L.sort((a, b) => b.rest - a.rest);
        for (let i = 0; s < EACH; i++, s++) L[i % L.length].aim[k]++;
      }
    }
  }
  // everything where it should be, at once
  rest() {
    const T = this.things.slice(1),
      pool = [[], [], []];
    for (let i = 0; i < N; i++) pool[this.hue(i)].push(i);
    for (const t of T) {
      t.in = [[], [], []];
      t.n = [0, 0, 0];
      t.due = [0, 0, 0];
    }
    this.moving.length = this.held.length = 0;
    for (const t of T)
      for (let k = 0; k < 3; k++)
        for (let q = Math.min(t.aim[k], pool[k].length); q > 0; q--) this.put(t, pool[k].pop());
    for (const L of pool) while (L.length) this.put(T[0], L.pop());
    for (const t of T) {
      t.a = t.n.slice();
      t.high = 0;
    }
  }

  /* the way from here to there: down to the next gutter, along it, down again. Going up it climbs, the way water climbs a cloth */
  above(y, x) {
    let b = null;
    for (const g of this.gutters)
      if (g.y < y - 0.004 && (!b || g.y > b.y) && x > g.x0 - 0.02 && x < g.x1 + 0.02) b = g;
    return b;
  }
  below(y, x) {
    let b = null;
    for (const g of this.gutters)
      if (g.y > y + 0.004 && (!b || g.y < b.y) && x > g.x0 - 0.02 && x < g.x1 + 0.02) b = g;
    return b;
  }
  way(x, y, t) {
    const P = [],
      top = t.y0 + t.top,
      foot = t.y0 + t.bottom,
      put = (a, b) => {
        P.push(a, b);
        X = a;
        Y = b;
      };
    let X = x,
      Y = y;
    const mouth = (g, a, b) => {
      const n = a.outs?.length ? a.outs.reduce((p, q) => (Math.abs(q - b) < Math.abs(p - b) ? q : p)) : b;
      return clamp(n, Math.max(a.x0, g.x0), Math.min(a.x1, g.x1));
    };
    if (top < Y - 0.03 && !(t.after && Y < foot)) {
      for (let i = 0; i < 6; i++) {
        const g = this.above(Y, X);
        if (!g) break;
        if (g.y > foot) {
          const n = this.above(g.y, t.x),
            d = n && n.y > foot ? mouth(g, n, X) : clamp(t.x, g.x0, g.x1);
          put(X, g.y);
          put(d, g.y);
          continue;
        }
        if (g.y < top && Y > top && g.y > top - 0.5) {
          put(X, g.y);
          put(clamp(t.x, g.x0, g.x1), g.y);
          put(t.x, top);
          return [P, 0];
        }
        break;
      }
      if (Math.abs(X - t.x) > 0.02) put(t.x, Math.max(foot + 0.012, Y - Math.abs(X - t.x) * 0.5 - 0.02));
      if (Y > foot) {
        put(t.x, foot);
        return [P, 1];
      }
      put(t.x, top);
      return [P, 0];
    }
    if (t.after) {
      const b = this.things[t.after];
      if (Math.abs(b.x - x) > 0.001 || b.y0 + b.top > y + 0.004) {
        const [q] = this.way(x, y, b);
        q.push(...b.spout.map((v, i) => (i ? v + b.y0 : v)));
        q.push(t.x, top);
        return [q, 0];
      }
    }
    for (let i = 0; i < 5; i++) {
      const g = this.below(Y, X);
      if (!g || g.y > top) break;
      const n = this.below(g.y, t.x),
        d = n && n.y < top ? mouth(g, n, X) : clamp(t.x, g.x0, g.x1);
      put(X, g.y);
      put(d, g.y);
    }
    if (Math.abs(X - t.x) > 0.02) put(t.x, Math.min(top - 0.01, Y + Math.abs(X - t.x) * 0.5 + 0.02));
    put(t.x, top);
    return [P, 0];
  }
  route(i, x, y, t) {
    const [p, up] = this.way(x, y, t),
      n = Math.min(PATH, p.length / 2);
    if (n < p.length / 2) p.splice(n * 2 - 2, p.length, t.x, t.y0 + t.top);
    this.path.set(p, i * PATH * 2);
    this.at[i] = 0;
    this.len[i] = n;
    this.up[i] = up;
    this.fly[i] = 0;
    this.to[i] = t.id;
    t.due[this.hue(i)]++;
  }
  send(i, x, y, t) {
    if (this.where[i] !== MOVING) {
      this.moving.push(i);
      this.g[i] = 0;
    }
    this.where[i] = MOVING;
    this.x[i] = x;
    this.y[i] = y;
    this.route(i, x, y, t);
  }
  // somewhere that still wants colour k, better near than far
  wants(k, x, y, but) {
    let best = null,
      m = -1;
    for (const t of this.things) {
      if (!t || t === but || t.aim[k] <= 0) continue;
      const need = t.aim[k] - t.n[k] - t.due[k];
      if (need <= 0) continue;
      const s =
        (need / (0.25 + Math.hypot(t.x - x, (t.y0 + t.top - y) * (t.y0 + t.top < y ? 2 : 1)))) *
        (0.4 + this.R());
      if (s > m) {
        m = s;
        best = t;
      }
    }
    return best;
  }

  step(dt, o = {}) {
    this.t += dt;
    const { x, y, vx, vy, R, things: T, path } = this,
      [seen0, seen1] = o.seen || [-1e9, 1e9];
    // whatever holds more than it should lets it go, a stream at a time
    for (const t of T) {
      if (!t || this.moving.length > 2400) continue;
      const away = t.y0 + t.bottom < seen0 || t.y0 + t.top > seen1;
      for (let k = 0; k < 3; k++) {
        const over = t.n[k] - t.aim[k];
        if (over <= 0) {
          t.left[k] = 0;
          continue;
        }
        t.left[k] +=
          dt * clamp((t.cap * 0.55 + over * 0.5) * (away ? 8 : o.rush || 1), 45, away ? 4000 : 620);
        while (t.left[k] >= 1 && t.n[k] > t.aim[k]) {
          t.left[k]--;
          let g = T[t.goes[k]];
          if (!g || t.batch-- <= 0 || g.aim[k] - g.n[k] - g.due[k] <= 0) {
            g = this.wants(k, t.x, t.y0 + t.bottom, t);
            t.goes[k] = g ? g.id : 0;
            t.batch = 26;
            if (!g) {
              t.left[k] = 0;
              break;
            }
          }
          const i = this.take(t, k),
            rises = g.y0 + g.top < t.y0 + t.bottom - 0.03 && g.y0 + g.bottom < t.y0 + t.bottom,
            j = this.ox[i];
          if (t.rain && !rises)
            (this.send(
              i,
              clamp(g.x + j * g.w * 0.3, t.x0 + 0.02, t.x1 - 0.02),
              t.y0 + t.bottom - 0.02 - 0.03 * R(),
              g,
            ),
              (path[(i * PATH + this.len[i] - 1) * 2] = x[i]));
          else
            this.send(
              i,
              (rises ? t.x : t.ox) + j * 0.006,
              t.y0 + (rises ? Math.min(t.level(this), t.bottom) : t.bottom),
              g,
            );
          vx[i] = 0;
          vy[i] = rises ? -0.05 : 0.05;
        }
      }
    }
    let c = 0;
    const D = this.data,
      draw = (i) => {
        const b = c++ * 8,
          k = this.hue(i);
        D[b] = x[i];
        D[b + 1] = y[i];
        D[b + 2] = vx[i];
        D[b + 3] = vy[i];
        const l = this.near[i],
          m = l > 0 ? this.lumps[this.lump[i]] : null;
        for (let j = 0; j < 3; j++) D[b + 4 + j] = (j === k ? 1 - l : 0) + (m ? m[j] * l : 0);
        D[b + 7] = this.g[i];
      };
    let live = 0;
    for (let q = 0; q < this.moving.length; q++) {
      const i = this.moving[q],
        k = this.hue(i);
      let t = T[this.to[i]];
      if (t.aim[k] - t.n[k] - t.due[k] < 0) {
        const g = this.wants(k, x[i], y[i], t);
        if (g) {
          t.due[k]--;
          this.route(i, x[i], y[i], g);
          t = g;
        }
      }
      if (this.fly[i]) {
        vy[i] += 2.4 * dt;
        vx[i] *= 1 - dt * 0.6;
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        this.wait[i] -= dt;
        if (this.wait[i] <= 0) {
          t.due[k]--;
          this.route(i, x[i], y[i], t);
        }
      } else {
        const b = i * PATH * 2,
          a = this.at[i],
          last = a >= this.len[i] - 1,
          up = this.up[i],
          gx = path[b + a * 2];
        let gy = path[b + a * 2 + 1],
          home = false;
        const along = a > 0 && Math.abs(gy - path[b + a * 2 - 1]) < 0.02;
        if (last) gy = t.y0 + (up ? t.bottom : Math.min(t.level(this), t.fall));
        const dx = gx - x[i],
          dy = gy - y[i];
        // nobody is looking: no need to take the whole way there
        if (!o.whole && ((y[i] < seen0 && gy < seen0) || (y[i] > seen1 && gy > seen1))) {
          x[i] = gx + this.ox[i] * 0.006;
          y[i] = gy;
          if (last) {
            t.due[k]--;
            this.put(t, i);
            continue;
          }
          this.at[i]++;
          this.moving[live++] = i;
          continue;
        }
        if (y[i] < seen0 - 0.02 && dy > 0.05) y[i] = seen0 - 0.02 - R() * 0.12;
        else if (y[i] > seen1 + 0.02 && dy < -0.05) y[i] = seen1 + 0.02 + R() * 0.12;
        if (along && !last) {
          const s = Math.sign(dx) || 1;
          vx[i] += (s * 1.45 * this.sp[i] - vx[i]) * Math.min(1, dt * 7);
          vy[i] += ((gy + this.ox[i] * 0.005 - y[i]) * 16 - vy[i]) * Math.min(1, dt * 14);
          if (dx * s < 0.008) this.at[i]++;
        } else if (dy < -0.01 && !(last && !up)) {
          vy[i] += (-1.0 * this.sp[i] - vy[i]) * Math.min(1, dt * 5);
          vx[i] +=
            ((gx + this.ox[i] * 0.005 + 0.004 * Math.sin(y[i] * 15 + gx * 70) - x[i]) * 14 - vx[i]) *
            Math.min(1, dt * 12);
          if (dy > -0.014) last ? (home = true) : this.at[i]++;
        } else if (last && up) home = true;
        else {
          vy[i] = Math.min(1.9 * this.sp[i], vy[i] + 3.4 * dt);
          vx[i] +=
            ((gx + this.ox[i] * 0.0052 + 0.004 * Math.sin(y[i] * 15 + gx * 70) * (last ? 0.4 : 1) - x[i]) *
              13 -
              vx[i]) *
            Math.min(1, dt * 12);
          if (dy < 0.006) last ? (home = true) : this.at[i]++;
        }
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        if (home) {
          t.due[k]--;
          t.fed = this.t;
          this.put(t, i);
          continue;
        }
      }
      if (!this.fly[i] && this.near[i]) this.near[i] = Math.max(0, this.near[i] - dt * 1.6);
      this.g[i] = Math.min(1, this.g[i] + dt * 9);
      this.moving[live++] = i;
      draw(i);
    }
    this.moving.length = live;
    for (const [q, i] of this.held.entries()) {
      const r = 0.007 * Math.sqrt(q + 0.5),
        a = q * 2.39996 + this.t * 0.7,
        gx = o.px + Math.cos(a) * r,
        gy = o.py + Math.sin(a) * r * 1.08;
      vx[i] += ((gx - x[i]) * 130 - vx[i] * 15) * dt;
      vy[i] += ((gy - y[i]) * 130 - vy[i] * 15) * dt;
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      this.g[i] = Math.min(1, this.g[i] + dt * 9);
      draw(i);
    }
    this.shown = c;
    for (const t of T)
      if (t) {
        for (let k = 0; k < 3; k++) t.a[k] += (t.n[k] - t.a[k]) * Math.min(1, dt * 11);
        t.high = Math.max(clamp(sum(t.a) / t.cap), t.high - dt * 0.04);
      }
  }

  /* the visitor */
  // a finger in the colour: it comes with you
  lift(t, most, px, py) {
    let c = 0;
    const all = this.total(t);
    for (let k = 0; k < 3 && all; k++)
      for (let q = Math.ceil((most * t.n[k]) / all); q > 0 && t.n[k]; q--) {
        const i = this.take(t, k);
        this.where[i] = HELD;
        this.held.push(i);
        this.x[i] = px + (this.R() - 0.5) * 0.03;
        this.y[i] = py + (this.R() - 0.5) * 0.03;
        this.vx[i] = this.vy[i] = this.g[i] = 0;
        t.aim[k] = Math.max(0, t.aim[k] - 1);
        c++;
      }
    return c;
  }
  // the finger opens. Over something with room, that takes it and keeps it; if not, it falls into whatever stands below
  drop(t, near = () => true) {
    for (const i of this.held) {
      const k = this.hue(i),
        into = t && this.room(t) > 0;
      let g = into ? t : null;
      if (!g) {
        let m = 1e9;
        for (const s of this.things)
          if (s && s.seen && near(s) && this.room(s) > 0) {
            const d =
              Math.abs(s.x - this.x[i]) * 1.5 +
              Math.abs(s.y0 + s.top - this.y[i]) * (s.y0 + s.bottom < this.y[i] ? 3 : 1);
            if (d < m) {
              m = d;
              g = s;
            }
          }
        g ||= this.things[1];
      }
      g.aim[k]++;
      this.where[i] = MOVING;
      this.moving.push(i);
      this.route(i, this.x[i], this.y[i], g);
      if (into) {
        this.path.set([clamp(this.x[i], g.x - g.w * 0.25, g.x + g.w * 0.25), g.y0 + g.top], i * PATH * 2);
        this.len[i] = 1;
        this.up[i] = 0;
      }
    }
    this.held.length = 0;
  }
  // let everything out of this one: first back to where it was at home, then to wherever there is room
  empty(t, near) {
    for (let k = 0; k < 3; k++) {
      let left = t.aim[k];
      if (!left) continue;
      const L = this.things
        .filter((s) => s && s !== t && s.seen && near(s))
        .sort(
          (a, b) =>
            Math.hypot(a.x - t.x, a.y0 + a.top - t.y0 - t.top) -
            Math.hypot(b.x - t.x, b.y0 + b.top - t.y0 - t.top),
        );
      for (const pass of [0, 1, 2])
        for (const s of L) {
          const free = s.cap - sum(s.aim),
            d = Math.min(
              left,
              Math.max(
                0,
                pass === 0
                  ? Math.min(free, s.own[k] - s.aim[k])
                  : pass === 1
                    ? sum(s.aim)
                      ? free
                      : 0
                    : free,
              ),
            );
          s.aim[k] += d;
          left -= d;
          if (!left) break;
        }
      t.aim[k] = left;
    }
  }
  // bring this one its colour, out of the things that have the most of it
  fill(t, near) {
    const w = sum(t.own) ? t.own : sum(t.lit || [0, 0, 0]) ? t.lit : t.want;
    for (let k = 0; k < 3; k++) {
      let need = Math.min(w[k] - t.aim[k], t.cap - sum(t.aim));
      const L = this.things
        .filter((s) => s && s !== t && near(s) && s.aim[k])
        .sort((a, b) => b.aim[k] - a.aim[k])
        .slice(0, 4);
      for (let g = 0; need > 0 && L.length && g < 4000; g++) {
        const s = L[g % L.length];
        if (s.aim[k]) {
          s.aim[k]--;
          t.aim[k]++;
          need--;
        } else if (L.every((s) => !s.aim[k])) break;
      }
    }
  }
  // bang: all of it into the air, in lumps. What was mixed in the lump stays mixed until it lands; then every drop goes its own way
  burst(L, x0, y0, power) {
    this.lumps = [];
    for (const t of L) {
      const C = Math.max(2, Math.round(this.total(t) / 11)),
        first = this.lumps.length,
        all = this.total(t),
        hue = t.n.map((v) => v / Math.max(1, all));
      if (!all || first + C > 250) continue;
      const dir = Array.from({ length: C }, () => {
        const a = this.R() * 6.2832,
          v = power * (0.16 + 1.05 * this.R() ** 0.8);
        this.lumps.push(hue);
        return [Math.cos(a) * v, Math.sin(a) * v - 0.42, a, 0.3 + this.R() * 0.75];
      });
      let n = 0;
      for (let k = 0; k < 3; k++)
        for (let q = t.n[k]; q > 0; q--) {
          const g = this.wants(k, x0 + (this.R() - 0.5) * 2, y0, t);
          if (!g) break;
          const i = this.take(t, k),
            j = n++ % C,
            c = dir[j],
            lag = 1 - 0.3 * this.R() ** 4,
            r = 0.012 * Math.sqrt(this.R()),
            a = this.R() * 6.28;
          this.send(
            i,
            x0 + Math.cos(c[2]) * 0.05 + Math.cos(a) * r,
            y0 + Math.sin(c[2]) * 0.05 + Math.sin(a) * r,
            g,
          );
          this.fly[i] = 1;
          this.near[i] = 1;
          this.lump[i] = first + j;
          this.wait[i] = c[3];
          this.vx[i] = c[0] * lag;
          this.vy[i] = c[1] * lag;
        }
    }
  }

  // count it all again, one drop at a time
  count() {
    const n = () => [0, 0, 0],
      c = { all: n(), still: n(), moving: n(), held: n() },
      see = (L, to) => {
        for (const i of L) {
          const k = this.hue(i);
          c.all[k]++;
          to[k]++;
        }
      };
    for (const t of this.things) if (t) for (const L of t.in) see(L, c.still);
    see(this.moving, c.moving);
    see(this.held, c.held);
    return c;
  }
}
