/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Everyone in the level and everything that flies: where they are, what they are up to, and how they come apart. Nobody is hurt.
   A daemon that has had enough falls to bits of itself, bolts, punched cards and characters, and is back at work when you are gone. */
import { KIND } from './cast.js';
import { GLYPH } from './tex.js';
import { R, LT } from './pal.js';
import { spark } from './bar.js';
const { hypot, atan2, cos, sin, PI, min, max, abs, floor, random, round } = Math,
  near = (a) => a - round(a / PI / 2) * PI * 2;
const far2 = (o, c) => (o.x - c.x) ** 2 + (o.y - c.y) ** 2;
const bit = (w, h, f) => {
  const d = new Uint8Array(w * h);
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) d[x * h + y] = f(x, y);
  return { w, h, ox: w / 2, oy: h / 2, d };
};
export class Crew {
  constructor(level, cast, tell) {
    this.map = level.map;
    this.doors = level.doors;
    this.cast = cast;
    this.tell = tell;
    this.t = 0;
    this.parts = [];
    this.shots = [];
    this.sent = 0;
    this.all = level.things
      .filter((o) => !KIND[o.kind].prop)
      .map((o, i) => {
        const K = KIND[o.kind];
        return {
          ...o,
          K,
          i,
          hx: o.x,
          hy: o.y,
          z: this.map.at(o.x, o.y)?.f ?? 0,
          a: random() * 6.3,
          phase: random(),
          hp: K.hp,
          st: 'post',
          t: random() * 3,
          s: null,
          on: true,
          lives: o.kind === 'zombie' ? 1 : 0,
        };
      });
    this.props = level.things
      .filter((o) => KIND[o.kind].prop)
      .map((o) => ({ ...o, z: o.z ?? this.map.at(o.x, o.y).f, x0: o.x, y0: o.y }));
    this.sparks = [0, 1, 2, 3].map((i) => spark(11, (i * PI) / 10, 1));
    this.small = [0, 1, 2].map((i) => spark(4, i * 0.4));
    const glyph = (c) => bit(5, 7, (x, y) => ((GLYPH[c]?.[y] >> (4 - x)) & 1 ? LT.lime : 0));
    this.glyphs = [...'*0123456789'].filter((c) => GLYPH[c]).map(glyph);
    this.cards = [
      bit(12, 6, (x, y) => ((x * 7 + y * 3) % 5 === 0 && y > 1 ? R.wood + 3 : R.bone + 12)),
      bit(6, 11, (x, y) => ((x * 3 + y * 7) % 6 === 0 ? R.wood + 3 : R.bone + 10)),
    ];
    this.bolts = [
      bit(5, 5, (x, y) => (hypot(x - 2, y - 2) < 2.6 ? R.steel + 13 - x - y : 0)),
      bit(3, 8, (x, y) => R.gold + 13 - x * 3 - (y & 1) * 3),
    ];
  }
  /* keep a round body out of the walls. up: how high it can step */
  slide(o, r, up = 26) {
    let s = this.map.at(o.x, o.y, o.s);
    if (!s) return;
    for (let pass = 0; pass < 2; pass++) {
      const done = new Set([s]),
        q = [s];
      while (q.length) {
        const room = q.pop();
        for (const w of room.walls) {
          const n = w.next,
            u = (o.x - w.x1) * w.ux + (o.y - w.y1) * w.uy,
            d = (w.x1 - o.x) * w.nx + (w.y1 - o.y) * w.ny;
          if (d > r || d < -r || u < -r || u > w.len + r) continue;
          if (
            n &&
            !n.solid &&
            !n.pit &&
            n.f - o.z <= up &&
            n.c - max(n.f, o.z) > 60 &&
            !(n.slime && !o.wade)
          ) {
            if (!done.has(n)) {
              done.add(n);
              q.push(n);
            }
            continue;
          }
          const c = max(0, min(w.len, u)),
            px = o.x - w.x1 - w.ux * c,
            py = o.y - w.y1 - w.uy * c,
            l = hypot(px, py) || 1;
          if (u >= 0 && u <= w.len) {
            if (d >= 0 && d < r) {
              o.x -= w.nx * (r - d);
              o.y -= w.ny * (r - d);
            }
          } else if (l < r) {
            o.x += (px / l) * (r - l);
            o.y += (py / l) * (r - l);
          }
        }
      }
    }
  }
  sees(a, b, far) {
    const X = b.x - a.x,
      Y = b.y - a.y,
      d = hypot(X, Y);
    return d < far && (d < 30 || this.map.reach(a.x, a.y, X / d, Y / d, d, a.z + 34) > d - 20);
  }
  step(dt, me, { calm = false, play = false, clear = 120 } = {}) {
    this.t += dt;
    const T = this.t;
    for (const d of this.doors) {
      const by = (o, r) => hypot(o.x - d.x, o.y - d.y) < r,
        go = d.secret ? d.found : d.lock ? d.want : by(me, 230) || (this.dog && by(this.dog, 90));
      const was = d.open;
      d.open = max(0, min(1, d.open + (go ? 1.9 : -1.4) * dt));
      d.room.c = d.room.f + (d.room.top - d.room.f) * d.open;
      if (go && was === 0 && d.open > 0) this.tell('door', d);
    }
    for (const o of this.all) {
      const K = o.K,
        X = me.x - o.x,
        Y = me.y - o.y,
        D = hypot(X, Y);
      o.D = D;
      if (!o.on) {
        if (D > 1500 && !o.gone) {
          Object.assign(o, {
            on: true,
            hp: K.hp,
            st: 'post',
            x: o.hx,
            y: o.hy,
            z: this.map.at(o.hx, o.hy).f,
            lives: o.kind === 'zombie' ? 1 : 0,
          });
        }
        if (o.rise && T > o.rise) {
          o.rise = 0;
          o.on = true;
          o.hp = 1;
          o.st = 'post';
          o.t = 1;
          this.tell('rise', o);
        }
        continue;
      }
      if (D > 1300 || o.drop) continue;
      o.t -= dt;
      let vx = 0,
        vy = 0,
        v = K.v;
      const seen =
        D < 620 &&
        (o.see =
          (o.look = (o.look || 0) - dt) < 0
            ? ((o.look = 0.3 + random() * 0.2), this.sees(o, me, 620))
            : o.see);
      if (o.st === 'hurt') {
        if (o.t < 0) o.st = 'post';
      } else if (o.st === 'act') {
        if (o.t < 0) {
          o.st = 'post';
          o.t = 1 + random() * 2;
        }
      } else if (o.kind === 'racer0' || o.kind === 'racer1') {
        const q = T * (o.kind === 'racer0' ? 1.12 : 1.1) + (o.kind === 'racer0' ? 0 : 0.5),
          tx = o.hx + cos(q) * 70,
          ty = o.hy + sin(q) * 60;
        vx = tx - o.x;
        vy = ty - o.y;
        const l = hypot(vx, vy) || 1;
        vx /= l;
        vy /= l;
        v = min(K.v, l * 5);
        if (random() < dt * 0.12) {
          o.st = 'act';
          o.t = 0.8;
          this.tell('trip', o);
        }
      } else if (o.kind === 'boss') {
        const q = sin(T * 0.5);
        vx = o.home ? o.home.x + q * o.sway - o.x : 0;
        vy = 0;
        const l = hypot(vx, vy) || 1;
        vx /= l;
        vy /= l;
        v = min(K.v, l);
        if (o.t < 0) {
          o.t = 3 + random() * 3;
          o.st = 'act';
          o.t = 0.5;
          this.tell('clap', o);
        }
      } else if (o.kind === 'orphan') {
        if (seen && D < 260 && D > 84) {
          vx = X / D;
          vy = Y / D;
        } else if (o.t < 0) {
          o.t = 1 + random() * 3;
          o.st = random() < 0.3 ? 'act' : 'post';
        }
      } else if (seen && !calm) {
        const stop = play ? 58 : 150;
        if (D > stop) {
          vx = X / D;
          vy = Y / D;
          const w = sin(T * 1.7 + o.i * 2) * 0.5;
          [vx, vy] = [vx - vy * w, vy + vx * w];
        } else if (o.t < 0) {
          o.st = 'act';
          o.t = 0.55;
          if (play) this.tell('bump', o);
        }
      } else {
        if (o.t < 0) {
          o.t = 1.4 + random() * 2.6;
          const b = random() * 6.3;
          o.wx = o.hx + cos(b) * 60;
          o.wy = o.hy + sin(b) * 60;
        }
        if (o.wx) {
          vx = o.wx - o.x;
          vy = o.wy - o.y;
          const l = hypot(vx, vy);
          if (l < 8) vx = vy = 0;
          else {
            vx /= l;
            vy /= l;
          }
          v *= 0.4;
        }
      }
      // nobody stands in your face while you are only passing
      if (!play && D < clear && K.hp < 1e8 && (D < 120 || abs(near(atan2(-Y, -X) - me.a)) < 0.8)) {
        const s = X * -sin(me.a) + Y * cos(me.a) > 0 ? 1 : -1;
        o.x += sin(me.a) * s * dt * 150;
        o.y -= cos(me.a) * s * dt * 150;
      }
      const m = hypot(vx, vy);
      if (m > 0.01 && o.kind === 'boss') {
        o.x += vx * v * dt;
        o.y += vy * v * dt;
        o.a += near(atan2(Y, X) - o.a) * min(1, dt * 3);
        o.phase += (dt * v) / 90;
      } else if (m > 0.01) {
        o.x += vx * v * dt;
        o.y += vy * v * dt;
        o.a += near(atan2(vy, vx) - o.a) * min(1, dt * 7);
        o.phase += (dt * v) / (K.tall * 1.05);
      } else if (seen) o.a += near(atan2(Y, X) - o.a) * min(1, dt * 5);
      if (m > 0.01 || D < 130) this.slide(o, K.r, 20);
      o.s = this.map.at(o.x, o.y, o.s);
      o.z += ((o.s?.f ?? o.z) + (o.lift || 0) - o.z) * min(1, dt * 9);
    }
    for (const o of this.props) {
      if (o.kind === 'glass') {
        const q = sin(T * 0.32) * 130;
        o.x = o.x0 + o.ux * q;
        o.y = o.y0 + o.uy * q;
      }
      if (o.kind === 'resting' || o.kind === 'init')
        o.pose =
          T % 4.4 < 0.16
            ? o.kind === 'init'
              ? 'act'
              : 'hurt'
            : o.kind === 'resting' && far2(o, me) < 6e4
              ? 'act'
              : '';
    }
    for (const s of this.shots) {
      s.life -= dt;
      const n = 3;
      for (let i = 0; i < n && s.life > 0; i++) {
        s.x += (s.vx * dt) / n;
        s.y += (s.vy * dt) / n;
        s.z += (s.vz * dt) / n;
        const hit = this.all.find(
          (o) =>
            o.on && hypot(o.x - s.x, o.y - s.y) < o.K.r + 9 && s.z > o.z - 4 && s.z < o.z + o.K.tall + 10,
        );
        if (hit) {
          s.life = 0;
          this.hit(hit, s);
          break;
        }
        const r = this.map.at(s.x, s.y, s.s);
        if (!r || !this.map.inside(r, s.x, s.y) || s.z < r.f || ((r.cs !== null || s.z < r.c) && s.z > r.c)) {
          s.life = 0;
          const pit = s.s?.pit;
          if (!pit) {
            this.pop(s.x - s.vx * dt, s.y - s.vy * dt, s.z, 6);
            this.tell('miss', s);
          }
          if (s.mine) {
            if (pit) this.find('null', s);
            for (const d of this.doors)
              if (d.secret && !d.found && hypot(d.x - s.x, d.y - s.y) < 130) {
                d.found = true;
                this.find(d.secret, d);
              }
          }
        } else s.s = r;
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
    for (const p of this.parts) {
      p.life -= dt;
      p.vz -= 420 * dt * p.g;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.z < p.floor + 3 && p.vz < 0) {
        p.z = p.floor + 3;
        p.vz *= -0.42;
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
    }
    this.parts = this.parts.filter((p) => p.life > 0);
  }
  /* a hidden thing, found: once each */
  find(what, at) {
    this.found ||= new Set();
    if (this.found.has(what)) return;
    this.found.add(what);
    this.tell('secret', { x: at.x, y: at.y, what });
  }
  /* push: how fast the thrower is already moving that way, or a brisk scroll would overtake its own labels */
  throw(from, aim, up = 0, mine = false, push = 0) {
    const v = 620 + max(0, min(1400, push));
    this.shots.push({
      x: from.x + cos(aim) * 14,
      y: from.y + sin(aim) * 14,
      z: from.z - 13,
      vx: cos(aim) * v,
      vy: sin(aim) * v,
      vz: up * v,
      life: 2.6,
      turn: random() * 4,
      s: null,
      mine,
    });
  }
  part(x, y, z, img, o = {}) {
    if (this.parts.length > 260) this.parts.shift();
    const a = random() * 6.3,
      v = 30 + random() * 110;
    this.parts.push({
      x,
      y,
      z,
      vx: cos(a) * v,
      vy: sin(a) * v,
      vz: 60 + random() * 170,
      g: 1,
      life: 0.7 + random() * 0.9,
      floor: this.map.at(x, y)?.f ?? 0,
      img,
      size: 1,
      lit: false,
      ...o,
    });
  }
  pop(x, y, z, n = 8) {
    for (let i = 0; i < n; i++)
      this.part(x, y, z, this.small[i % 3], { lit: true, g: 0.5, life: 0.25 + random() * 0.35, size: 0.7 });
  }
  hit(o, s) {
    this.pop(s.x, s.y, s.z, 7);
    if (o.K.gentle) {
      o.st = 'act';
      o.t = 1;
      return;
    }
    o.hp -= s.mine || o.kind === 'fork' ? 1 : 2;
    o.st = 'hurt';
    o.t = 0.28;
    o.x += s.vx * 0.015;
    o.y += s.vy * 0.015;
    this.tell(o.hp > 0 ? 'hit' : 'gone', o);
    if (o.hp > 0) {
      if (o.kind === 'fork' && !o.copy) this.split(o);
      return;
    }
    this.burst(o);
    o.on = false;
    if (o.copy) o.gone = true;
    if (o.lives > 0) {
      o.lives--;
      o.rise = this.t + 2.6;
    } else {
      this.sent++;
    }
  }
  // a fork, when struck, forks
  split(o) {
    const c = {
      ...o,
      copy: true,
      hp: 1,
      i: o.i + 100,
      st: 'hurt',
      t: 0.3,
      a: o.a,
      x: o.x + sin(o.a) * 30,
      y: o.y - cos(o.a) * 30,
      phase: random(),
      s: null,
    };
    o.x -= sin(o.a) * 30;
    o.y += cos(o.a) * 30;
    o.copy = true;
    c.gone = false;
    this.all.push(c);
    this.tell('split', o);
  }
  /* cut the picture of them into squares and let go */
  burst(o, big = 1) {
    const p = this.cast.pick(o.kind, 0, 0, 'hurt') || this.cast.pick(o.kind, 0, 0);
    const k = o.K.size * (o.scale || 1),
      n = 9;
    if (p) {
      const im = p.img;
      for (let y = 0; y < im.h - 4; y += n)
        for (let x = 0; x < im.w - 4; x += n) {
          if (random() < 0.35) continue;
          const w = min(n, im.w - x),
            h = min(n, im.h - y);
          let some = 0;
          const d = new Uint8Array(w * h);
          for (let u = 0; u < w; u++)
            for (let v = 0; v < h; v++) {
              const c = im.d[(x + u) * im.h + y + v];
              d[u * h + v] = c;
              if (c) some++;
            }
          if (some < w * h * 0.5) continue;
          const side = (x + w / 2 - im.ox) * k;
          this.part(
            o.x - sin(o.a) * side,
            o.y + cos(o.a) * side,
            o.z + (im.oy - y) * k,
            { w, h, ox: w / 2, oy: h / 2, d },
            { size: k, life: 0.8 + random() },
          );
        }
    }
    for (let i = 0; i < 16 * big; i++) {
      const z = o.z + random() * o.K.tall;
      this.part(
        o.x,
        o.y,
        z,
        i % 4 === 0
          ? this.cards[i % 2]
          : i % 4 === 1
            ? this.bolts[i % 2]
            : i % 4 === 2 && this.glyphs.length
              ? this.glyphs[(random() * this.glyphs.length) | 0]
              : this.small[i % 3],
        { lit: i % 4 === 2 || i % 4 === 3, life: 0.8 + random() * 1.1, vz: 90 + random() * 220 * big },
      );
    }
  }
  /* what there is to draw from where we stand */
  show(cam, out = []) {
    for (const o of this.all)
      if (o.on && o.D < 1500) {
        const to = atan2(cam.y - o.y, cam.x - o.x),
          p = this.cast.pick(
            o.kind,
            o.phase,
            near(o.a - to),
            o.st === 'hurt' ? 'hurt' : o.st === 'act' ? 'act' : '',
          );
        if (p)
          out.push({
            x: o.x,
            y: o.y,
            z: o.z,
            img: p.img,
            flip: p.flip,
            size: o.K.size * (o.scale || 1),
            s: o.s,
            kind: o.kind,
          });
      }
    for (const o of this.props) {
      if (far2(o, cam) > 2.4e6) continue;
      const p = this.cast.pick(o.kind, 0, 0, o.pose || '');
      if (p) out.push({ x: o.x, y: o.y, z: o.z, img: p.img, size: KIND[o.kind].size, kind: o.kind });
    }
    const d = this.dog;
    if (d) {
      const to = atan2(cam.y - d.y, cam.x - d.x),
        p = this.cast.pick(
          'fetch',
          d.phase,
          near(d.a - to),
          d.sit > 0.5 ? (d.happy > 0 ? 'act' : 'hurt') : '',
        );
      if (p)
        out.push({
          x: d.x,
          y: d.y,
          z: d.z,
          img: p.img,
          flip: p.flip,
          size: KIND.fetch.size * (d.scale || 1),
          s: d.s,
          kind: 'fetch',
        });
    }
    const far = (o) => hypot(o.x - cam.x, o.y - cam.y);
    for (const s of this.shots)
      if (far(s) > 52)
        out.push({
          x: s.x,
          y: s.y,
          z: s.z,
          img: this.sparks[floor(this.t * 24 + s.turn) % 4],
          lit: true,
          size: 0.9,
        });
    for (const p of this.parts) if (far(p) > (this.clear || 44)) out.push(p);
    return out;
  }
  // a punched card in a door's own colour, handed over
  card(d, colour) {
    const im = bit(12, 6, (x, y) => ((x * 7 + y * 3) % 5 === 0 && y > 1 ? LT.black : colour));
    for (let i = 0; i < 3; i++)
      this.part(this.dog.x, this.dog.y, this.dog.z + 24, im, { lit: true, life: 1, vz: 150 + i * 40 });
    this.dog.happy = 2;
  }
  /* Fetch goes ahead, looks back, and sits down when you stop. A place with a height is a seat: he is simply on it */
  lead(dt, to, me, stopped) {
    this.dog ||= {
      x: to.x,
      y: to.y,
      z: this.map.at(to.x, to.y)?.f ?? 0,
      a: 0,
      phase: 0,
      sit: 0,
      v: 0,
      happy: 0,
      s: null,
    };
    if (to.seat) {
      Object.assign(this.dog, {
        ...to,
        sit: 1,
        v: 0,
        a: atan2(me.y - to.y, me.x - to.x),
        happy: max(0, this.dog.happy - dt),
      });
      return;
    }
    this.dog.scale = 1;
    const d = this.dog,
      X = to.x - d.x,
      Y = to.y - d.y,
      l = hypot(X, Y);
    if (l > 900) {
      d.x = to.x;
      d.y = to.y;
    }
    const want = l < 10 ? 0 : min(460, l * 3.2);
    d.v += (want - d.v) * min(1, dt * 7);
    d.happy = max(0, d.happy - dt);
    if (d.v > 12 && l > 1) {
      d.x += (X / l) * min(l, d.v * dt);
      d.y += (Y / l) * min(l, d.v * dt);
      d.a += near(atan2(Y, X) - d.a) * min(1, dt * 9);
      d.phase += (dt * d.v) / 74;
      d.sit = 0;
    } else {
      d.a += near(atan2(me.y - d.y, me.x - d.x) - d.a) * min(1, dt * 5);
      if (stopped) d.sit = min(1, d.sit + dt * 2.4);
    }
    d.s = this.map.at(d.x, d.y, d.s);
    d.z += ((d.s?.f ?? d.z) - d.z) * min(1, dt * 12);
  }
}
