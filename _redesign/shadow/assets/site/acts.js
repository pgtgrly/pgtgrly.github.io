// Five short pieces, each going round on its own until somebody interferes.
import { clamp, mix, smooth as ease, TAU, rng } from './kit/shape.js';
import { Puppet } from './puppet.js';
import * as C from './cast.js';

const near = (a, b, k, dt) => a + (b - a) * Math.min(1, k * dt),
  rnd = rng(91);
// go home gently after a visitor has let go
const settle = (P, x, y, dt, k = 2.4) => {
  if (P.held) return;
  P.x = near(P.x, x, k, dt);
  P.y = near(P.y, y, k, dt);
};
const spark = (w, x, y, n, v, o = {}) => {
  for (let i = 0; i < n && w.sparks.length < 1500; i++) {
    const a = rnd() * TAU,
      s = v * (0.3 + rnd());
    w.sparks.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s + (o.up || 0),
      l: 1,
      life: (o.life || 0.5) * (0.5 + rnd()),
      s: (o.size || 0.1) * (0.6 + rnd()),
      g: o.g ?? 5,
      drag: o.drag ?? 1.5,
      c: o.c || [3, 1.5, 0.45],
    });
  }
};
const drift = (w, m, dt) => {
  for (const q of m.back || []) {
    q.x += q.v * dt;
    const e = w.hx + 3;
    if (q.x > e) q.x -= 2 * e;
    if (q.x < -e) q.x += 2 * e;
  }
};
const scenery = (w, m, fade, lift) => {
  for (const q of m.back || []) {
    if (!q.p.tex) w.put(q.p);
    const s = q.s / 100;
    w.light.draw(
      q.p,
      [s * (q.f || 1), 0, 0, -s, q.x, q.y + (q.bob ? Math.sin(w.t * q.bob + q.x) * 0.08 : 0)],
      [q.d + lift, 0, -(q.t || 0)],
      fade * (q.o ?? 1),
    );
  }
};

/* the name, a maker with a hammer, a peacock */
const name = {
  make(w) {
    const board = new Puppet({ d: 0.16, tilt: 0.0004 }),
      man = C.person({ kind: 'turban', prop: 'hammer' }),
      pea = C.peacock({});
    board.grab = false;
    const birds = [0, 1, 2].map(() => C.bird());
    birds.forEach((b, i) => {
      b.grab = false;
      b.scale = 0.8;
      b.ph = i * 2.1;
    });
    return {
      board,
      man,
      pea,
      birds,
      back: [],
      all: [board, ...birds, pea, man],
      hitAt: 0,
      fan: 0,
      sw: 0,
      sv: 0,
    };
  },
  lay(w, m, S) {
    const wide = w.phone ? S.w * 0.94 : Math.min(S.w * 0.73, 11.8),
      h = w.phone ? wide * 0.74 : Math.min(4.95, wide * 0.44),
      key = Math.round(wide * 20) + 'x' + Math.round(h * 20);
    if (m.key !== key) {
      m.key = key;
      const p = C.nameBoard(['PRANAV', 'GARG'], Math.round(wide * 100), Math.round(h * 100), {
        small: w.phone,
      });
      if (m.board.list.length) {
        w.light.drop(m.board.by.b.piece);
        m.board.by.b.piece = p;
      } else m.board.add('b', p);
      w.need(m.board);
    }
    m.W = wide;
    m.H = h;
    m.by = w.phone ? 2.05 : 1.12;
    const k = w.phone ? 0.5 : 0.86;
    m.man.scale = k;
    m.pea.scale = k * 1.06;
    m.mx = w.phone ? -S.w * 0.28 : -wide / 2 - 0.55;
    m.my = w.phone ? -0.72 : -1.2;
    m.px = w.phone ? S.w * 0.27 : wide / 2 + 0.55;
    m.py = w.phone ? -1.05 : -1.75;
    if (!m.set) {
      m.set = 1;
      m.man.x = m.mx - 5;
      m.man.y = m.my;
      m.pea.x = m.px + 5;
      m.pea.y = m.py;
      m.pea.turn = m.pea.turnTo = Math.PI;
    }
    const T = C.thing('tree');
    m.back = w.phone
      ? []
      : [
          { p: T, x: -w.hx + 0.5, y: -3.9, s: 1.25, d: 1.7, v: 0, t: 0.0006, o: 0.9 },
          { p: T, x: w.hx - 0.4, y: -3.9, s: 1.35, d: 1.9, v: 0, f: -1, t: 0.0006, o: 0.9 },
        ];
  },
  scene: scenery,
  glow: 1.25,
  lamp: (w, m) => m.by - 0.4,
  play(w, m, dt, t, S) {
    m.sv += (-m.sw * 9 - m.sv * 0.55) * dt;
    m.sw += m.sv * dt;
    m.board.x = m.sw * 0.9;
    m.board.y = m.by + m.sw * m.sw * 0.4;
    m.board.a = m.sw * 0.05 + Math.sin(t * 0.6) * 0.004;
    m.board.tilt = 0.0004 + m.sw * 0.0009;
    // the maker swings, and the board rings
    settle(m.man, m.mx + Math.sin(t * 0.4) * 0.06, m.my, dt);
    const k = t % 3.2,
      up = k < 2.3 ? ease(1.2, 2.2, k) : 1 - ease(2.3, 2.42, k),
      e = m.man.held;
    const bx = m.board.x - m.W / 2 + 0.1,
      by = m.man.y + 1.75 * m.man.scale;
    if (!e)
      m.man.reach(
        'upR',
        'foreR',
        80,
        92,
        mix(bx - 0.3, m.man.x - 0.75 * m.man.scale, up),
        mix(by - 0.2, m.man.y + 2.9 * m.man.scale, up),
        1,
        14,
      ).aim;
    m.man.set('prop', mix(1.05, 2.6, up), 16);
    m.man.set('torso', mix(0.1, -0.1, up), 10).set('head', mix(-0.06, 0.1, up));
    m.man.reach('upL', 'foreL', 80, 92, m.man.x + 0.9 * m.man.scale, m.man.y + 0.55 * m.man.scale, -1, 6);
    m.man.set('thighL', -0.24).set('shinL', 0.3).set('thighR', 0.22).set('shinR', 0.06);
    if (k >= 2.42 && m.hitAt !== Math.floor(t / 3.2) && !e) {
      m.hitAt = Math.floor(t / 3.2);
      m.sv += 0.55;
      spark(w, bx, by, 26, 3.2);
      w.hit?.(1);
    }
    settle(m.pea, m.px, m.py, dt, 1.6);
    m.fan = near(m.fan, Math.sin(t * 0.5 - 0.9) > -0.35 ? 1 : 0, 1.6, dt);
    C.fanOut(m.pea, m.fan);
    for (let i = 0; i < m.pea.fan; i++) m.pea.by['f' + i].to += Math.sin(t * 9 + i * 1.3) * 0.014 * m.fan;
    m.pea.set('body', Math.sin(t * 0.9) * 0.05);
    m.birds.forEach((b, i) => fly(w, b, t * 0.5 + b.ph, 2.9 - i * 0.3, S.w * 0.62));
    if (w.phone) m.birds.forEach((b) => (b.show = false));
    drift(w, m, dt);
  },
  poke(w, m, P, n, x) {
    if (P === m.board) {
      m.sv += (x > m.board.x ? -1 : 1) * 1.5;
      w.hit?.(0.6);
      return true;
    }
  },
};
function fly(w, b, u, y, span) {
  const x = Math.sin(u) * span,
    v = Math.cos(u);
  b.turnTo = v > 0 ? 0 : Math.PI;
  if (!b.held) {
    b.x = x;
    b.y = y + Math.sin(u * 3.1) * 0.5;
  }
  b.a = -0.12;
  const f = Math.sin(w.t * 13 + b.ph) * 0.9;
  b.set('w', f + 0.2, 60).set('v', -f * 0.7 + 0.6, 60);
  b.d = 0.7 + 0.5 * Math.sin(u * 1.7);
}

/* the studio: its mark on legs, and the word its bang keeps changing */
const SPAWN = ['parrots', 'umbrellas', 'fish', 'marigolds', 'children'];
const studio = {
  make(w) {
    const D = C.demon({}),
      cat = C.cat(),
      fizz = C.penguin(),
      tiles = [...'CATER'].map((c, i) => {
        const p = C.single('tile', c, { d: 0.2 });
        p.rod('a', [0, 60], 760, (i - 2) * 0.02);
        return p;
      }),
      puffs = Array.from({ length: 7 }, (_, i) => {
        const p = C.single('puff', undefined, { d: 0.5 + i * 0.22 });
        p.show = false;
        p.grab = false;
        return p;
      }),
      out = [];
    for (let i = 0; i < 9; i++) {
      const b = C.bird();
      b.kind = 'parrots';
      out.push(b);
    }
    for (let i = 0; i < 7; i++) out.push(Object.assign(C.single('brolly', i % 3), { kind: 'umbrellas' }));
    for (let i = 0; i < 10; i++) out.push(Object.assign(C.single('fish', i % 3), { kind: 'fish' }));
    for (let i = 0; i < 26; i++) out.push(Object.assign(C.single('bloom', i % 4), { kind: 'marigolds' }));
    for (let i = 0; i < 6; i++) {
      const p = C.single('tiny', undefined, { d: 0.2 });
      p.add('l', C.thing('peg'), 'a', [-10, 24], { k: 22 }).add('r', C.thing('peg'), 'a', [10, 24], {
        k: 22,
      });
      out.push(Object.assign(p, { kind: 'children' }));
    }
    out.forEach((p, i) => {
      p.show = false;
      p.i = i;
      p.grab = p.kind !== 'marigolds';
    });
    return {
      D,
      cat,
      fizz,
      tiles,
      long: false,
      fed: 0,
      puffs,
      out,
      state: 'dance',
      at: 0,
      turnNo: 0,
      fuse: 0,
      all: [...tiles, ...out, D, cat, fizz, ...puffs],
    };
  },
  lay(w, m, S) {
    const k = S.k * (w.phone ? 0.8 : 0.8);
    m.k = k;
    m.D.scale = k;
    m.dx = S.cx + (w.phone ? 0.15 : 0.45) * S.k;
    m.dy = w.floor + 2.32 * k;
    m.cat.scale = S.k * (w.phone ? 0.94 : 0.98);
    m.fizz.scale = S.k * (w.phone ? 0.92 : 1.0);
    m.tiles.forEach((p) => (p.scale = Math.min(S.k * (w.phone ? 1.12 : 1.06), S.w / 8.1)));
    m.gap = m.tiles[0].scale * 1.5;
    m.ty = w.phone ? Math.min(S.top - 0.75, m.dy + 3.55 * k) : 2.85;
    m.cy = w.floor + 1.12 * m.cat.scale;
    m.fy = w.floor + 0.32 * m.fizz.scale;
    m.fx = S.cx + S.w * 0.37;
    m.cx = S.cx - S.w * 0.31;
    if (!m.set) {
      m.set = 1;
      m.D.x = m.dx;
      m.D.y = m.dy;
      m.cat.x = m.cx;
      m.cat.y = m.cy;
      m.fizz.x = m.fx;
      m.fizz.y = m.fy;
      m.tiles.forEach((p, i) => {
        p.x = S.cx + (i - (i < 3 ? 1 : 2)) * m.gap;
        p.y = i < 3 ? m.ty : 8;
      });
    }
    m.out.forEach(
      (p) =>
        (p.scale =
          S.k * { parrots: 0.8, umbrellas: 0.95, fish: 0.95, marigolds: 0.8, children: 1.3 }[p.kind]),
    );
  },
  enter(w, m) {
    m.state = 'dance';
    m.at = w.t;
    m.t0 = w.t;
  },
  light(w, m) {
    if (m.state === 'dance') {
      m.state = 'swell';
      m.at = w.t;
    }
  },
  poke(w, m, P) {
    if (P === m.D) {
      this.light(w, m);
      return true;
    }
  },
  play(w, m, dt, t, S) {
    const D = m.D,
      beat = w.t * 2.1;
    let q = w.t - m.at;
    if (m.state === 'dance' && q > 9) {
      this.light(w, m);
      q = 0;
    }
    const star = D.point('star'),
      alive = m.state !== 'gone';
    if (alive)
      spark(
        w,
        star[0],
        star[1],
        m.state === 'swell' ? 5 : rnd() < 0.75 ? 1 : 0,
        m.state === 'swell' ? 2.6 : 1.1,
        { life: 0.5, size: 0.075, g: 3 },
      );
    if (m.state === 'dance') {
      const h = Math.abs(Math.sin((beat * Math.PI) / 2)),
        lean = Math.sin((beat * Math.PI) / 2);
      settle(D, m.dx + Math.sin(w.t * 0.5) * S.w * 0.06, m.dy + h * 0.32 * m.k, dt, 9);
      D.a = lean * 0.1;
      for (const [s, f] of [
        ['L', -1],
        ['R', 1],
      ]) {
        const up = clamp(lean * f);
        D.set('leg' + s, -f * 0.12 - up * 0.9 * (f < 0 ? -1 : 1), 13).set(
          'shoe' + s,
          up * 0.9 * (f < 0 ? -1 : 1) + f * 0.12,
          13,
        );
      }
      D.set('armL', 1.35 + lean * 0.5, 8)
        .set('handL', 1.2 - lean * 0.7, 8)
        .set('armR', -1.45 + lean * 0.5, 8)
        .set('handR', -1.25 - lean * 0.6, 8)
        .set('mace', 1.9 + lean * 0.3);
      D.by.halo.a = D.by.halo.to = w.t * 0.12;
      for (const n of D.list) n.fx = null;
      D.by.body.squash = 1 + h * 0.02;
    }
    if (m.state === 'swell') {
      const k = ease(0, 1.9, q);
      D.a = Math.sin(w.t * 46) * 0.03 * k;
      settle(D, m.dx, m.dy + 0.1, dt, 6);
      D.scale = m.k * (1 + k * 0.17 + Math.sin(w.t * 38) * 0.012 * k);
      D.set('armL', 2.3, 9).set('handL', 0.5, 9).set('armR', -2.3, 9).set('handR', -0.5, 9);
      if (q > 1.95) {
        this.bang(w, m, S);
        q = 0;
      }
    }
    if (m.state === 'gone') {
      const back = ease(4.6, 6.2, q);
      for (const n of D.list)
        if (n.fx) {
          const f = n.fx;
          if (q < 4.6) {
            f.vy -= 6.5 * dt;
            f.x += f.vx * dt;
            f.y += f.vy * dt;
            f.a += f.va * dt;
            f.d = Math.min(3.4, f.d + dt * 1.6);
          }
          f.k = 1 - back;
        }
      D.scale = m.k;
      D.a = 0;
      D.x = near(D.x, m.dx, 6, dt);
      D.y = near(D.y, m.dy, 6, dt);
      for (const r of D.rods) r.n.nor = back < 0.98;
      if (q > 6.3) {
        m.state = 'dance';
        m.at = w.t;
        for (const n of D.list) n.fx = null;
      }
    }
    // Fizz: sneaks up, lights him, regrets it
    const F = m.fizz,
      scared = m.state !== 'dance',
      near_ = m.dx + 2.15 * m.k,
      tx = scared
        ? m.fx + (q < 4.2 || m.state === 'swell' ? S.w * 0.015 : 0)
        : mix(m.fx, near_, ease(5, 8.4, q)),
      px = F.x;
    settle(F, tx, m.fy + Math.abs(Math.sin(w.t * 9)) * 0.09 * (m.fv || 0), dt, scared ? 5 : 3);
    const mv = (m.fv = clamp((Math.abs(F.x - px) / Math.max(dt, 0.001)) * 0.7)),
      wave = Math.sin(w.t * 9),
      jab = m.state === 'dance' ? ease(8.2, 8.8, q) : 0;
    F.turnTo = scared && F.x - px > 0.006 ? 0 : Math.PI;
    F.a = Math.sin(w.t * 9) * 0.1 * mv;
    F.set('wr', wave * 0.5 * mv, 20)
      .set('wl', -wave * 0.5 * mv, 20)
      .set('fr', scared ? -2.4 + wave * 0.3 : -0.5 - jab * 1.5, 12)
      .set('fl', scared ? 2.4 - wave * 0.3 : 0.35, 12);
    // the letters: thrown off by the bang, back as the other word
    const n = m.long ? 5 : 3;
    m.fed = near(m.fed, m.long && (m.state !== 'gone' || q > 4.4) ? 1 : 0, 3, dt);
    m.tiles.forEach((p, i) => {
      const home = S.cx + (i - (n - 1) / 2) * m.gap,
        wob = Math.sin(w.t * 1.5 + i * 1.1) * 0.05;
      if (p.held) {
        p.f = null;
        return;
      }
      if (p.f) {
        const f = p.f;
        f.vy -= 7 * dt;
        p.x += f.vx * dt;
        p.y += f.vy * dt;
        p.a += f.va * dt;
        p.lift = Math.min(1.2, p.lift + dt);
        if (q > 2.2 + i * 0.28) {
          p.f = null;
          p.lift = 0;
          p.x = home + (i - 2) * 0.5;
          p.y = 7.5;
          p.a = i % 2 ? 0.5 : -0.5;
        }
      } else if (i < n) {
        p.x = near(p.x, home, 4, dt);
        p.y = near(p.y, m.ty + wob + Math.max(0, Math.sin(w.t * 5 - i * 0.7)) * 0.22 * m.fed, 3.4, dt);
        p.a = near(p.a, wob * 0.7 + (home - p.x) * 0.3, 5, dt);
      } else {
        p.x = near(p.x, home, 2, dt);
        p.y = near(p.y, 8, 2, dt);
      }
    });
    // the cat: paces, jumps out of its skin, and finds there is a job in it
    const A = m.cat,
      cx = A.x,
      fright = m.state === 'gone' && q < 0.9 ? Math.sin((q / 0.9) * Math.PI) : 0;
    if (!A.held) {
      A.x = near(A.x, m.cx + (m.fed > 0.5 ? 0.1 : Math.sin(w.t * 0.55)) * S.w * 0.07, 2.5, dt);
      A.y = fright ? m.cy + fright * 1.5 * A.scale : near(A.y, m.cy, 6, dt);
    }
    const v = (A.x - cx) / Math.max(dt, 0.001),
      sp = clamp(Math.abs(v) * 1.1),
      fed = m.fed;
    if (Math.abs(v) > 0.12) A.turnTo = v > 0 ? 0 : Math.PI;
    else if (scared) A.turnTo = 0;
    m.ph = (m.ph || 0) + (Math.abs(v) * dt * 2.3) / A.scale;
    [
      ['A', 0],
      ['B', Math.PI],
      ['C', Math.PI],
      ['D', 0],
    ].forEach(([g, o]) => {
      const a = m.ph * 2 + o;
      A.set('leg' + g, Math.sin(a) * 0.55 * sp + fright * (g < 'C' ? 0.9 : -0.9), 18).set(
        'foot' + g,
        Math.max(0, Math.cos(a)) * 0.8 * sp,
        18,
      );
    });
    for (let i = 0; i < 7; i++)
      A.set(
        'tail' + i,
        i
          ? Math.sin(w.t * 2.3 - i * 0.55) * 0.26 * (1 - fright) + (i > 3 ? -0.12 : 0.1)
          : 2.55 + Math.sin(w.t * 1.7) * 0.1,
      );
    A.by.tray.fade = A.by.hat.fade = fed;
    A.by.tray.at[1] = mix(-20, -74, fed);
    A.by.hat.at[1] = mix(-120, -56, fed);
    A.set('tray', Math.sin(w.t * 5) * 0.03).set('head', fed * -0.1 + Math.sin(w.t * 1.3) * 0.08);
    drift(w, m, dt);
    // smoke
    for (const p of m.puffs)
      if (p.show) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - dt * 1.4;
        p.vy *= 1 - dt * 1.1;
        p.scale = p.s0 * (0.4 + ease(0, 0.9, p.age) * 1.1);
        p.fade = 1 - ease(0.7, 2.2, p.age);
        p.lift = p.age * 0.9;
        p.a += p.va * dt;
        if (p.age > 2.2) p.show = false;
      }
    for (const p of m.out)
      if (p.show && !p.held) {
        p.age += dt;
        const a = p.age;
        if (p.kind === 'parrots') {
          p.vx += Math.cos(p.i * 2.4 + a) * dt * 2;
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(a * 4 + p.i)) * dt;
          p.turnTo = p.vx > 0 ? 0 : Math.PI;
          const f = Math.sin(w.t * 15 + p.i) * 0.9;
          p.set('w', f + 0.2, 60).set('v', -f * 0.7 + 0.6, 60);
        } else if (p.kind === 'umbrellas') {
          p.vy = near(p.vy, -0.62, 2, dt);
          p.vx = near(p.vx, Math.sin(a * 1.3 + p.i) * 0.9, 1.5, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.a = -p.vx * 0.3;
        } else if (p.kind === 'fish') {
          p.vx = near(p.vx, (p.i % 2 ? 1 : -1) * 1.7, 1, dt);
          p.vy = near(p.vy, Math.sin(a * 2 + p.i * 1.7) * 0.7, 2, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.turnTo = p.vx > 0 ? 0 : Math.PI;
          p.a = Math.sin(w.t * 9 + p.i) * 0.12;
        } else if (p.kind === 'marigolds') {
          p.vy -= 3.1 * dt;
          p.vy *= 1 - dt * 0.9;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.a += p.va * dt;
        } else {
          p.x += p.vx * dt;
          p.vy -= 9 * dt;
          p.y += p.vy * dt;
          const f = w.floor + 0.32 * p.scale;
          if (p.y < f) {
            p.y = f;
            p.vy = 0;
            p.vx = near(p.vx, (p.i % 2 ? 1 : -1) * 0.9, 4, dt);
            p.y += Math.abs(Math.sin(a * 11 + p.i)) * 0.07;
            p.set('l', Math.sin(a * 11) * 0.6, 30).set('r', -Math.sin(a * 11) * 0.6, 30);
            p.turnTo = p.vx > 0 ? 0 : Math.PI;
          }
        }
        p.fade = Math.min(1, a * 3) * (1 - ease(5.2, 6.4, a));
        if (a > 6.5) p.show = false;
      }
  },
  bang(w, m, S) {
    const D = m.D;
    m.state = 'gone';
    m.at = w.t;
    m.long = !m.long;
    for (const p of m.tiles)
      if (p.y < 6 && !p.held) {
        const l = Math.hypot(p.x - D.x, p.y - D.y) || 1;
        p.f = { vx: ((p.x - D.x) / l) * (3 + rnd() * 3), vy: 3 + rnd() * 3.5, va: (rnd() - 0.5) * 11 };
      }
    w.flash = 1;
    w.quake = 1;
    w.boom?.();
    spark(w, D.x, D.y, 240, 8, { life: 0.9, size: 0.12, g: 6, drag: 1.2 });
    D.pose();
    for (const n of D.list) {
      const X = n.m[4],
        Y = -n.m[5],
        l = Math.hypot(X, Y) || 1,
        v = 3 + rnd() * 4;
      n.fx = {
        x: 0,
        y: 0,
        a: 0,
        d: 0,
        k: 1,
        vx: n.name === 'body' ? 0.4 : (X / l) * v + (rnd() - 0.5) * 2,
        vy: (Y / l) * v * 0.6 + 4 + rnd() * 2,
        va: (rnd() - 0.5) * 7,
      };
    }
    for (const p of m.puffs)
      Object.assign(p, {
        show: true,
        age: 0,
        x: D.x + (rnd() - 0.5) * 2,
        y: D.y + (rnd() - 0.5) * 2,
        vx: (rnd() - 0.5) * 5,
        vy: (rnd() - 0.3) * 3,
        va: (rnd() - 0.5) * 1.4,
        s0: S.k * (1 + rnd()),
        fade: 1,
      });
    const kind = SPAWN[m.turnNo++ % SPAWN.length];
    for (const p of m.out)
      if (p.kind === kind) {
        const a = rnd() * TAU,
          v = 1.5 + rnd() * 3;
        Object.assign(p, {
          show: true,
          age: 0,
          x: D.x + Math.cos(a) * 0.8,
          y: D.y + Math.sin(a) * 0.8,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * 0.6 + (kind === 'marigolds' ? 4 : 1.6),
          va: (rnd() - 0.5) * 5,
          fade: 0,
          px: undefined,
        });
      }
  },
};

/* sent for one herb */
const herb = {
  make(w) {
    const M = C.monkey(),
      mount = C.single('mount', undefined, { d: 0.24, tilt: 0.001 }),
      man = C.person({ kind: 'bun', lady: true, cloth: C.DY.green, trim: C.DY.red }),
      leaf = C.single('herb', undefined, { d: 0.14 }),
      birds = [0, 1, 2].map(() => C.bird());
    birds.forEach((b, i) => {
      b.ph = i * 2;
      b.grab = false;
    });
    mount.rod('a', [0, 20], 700, 0.02);
    return { M, mount, man, leaf, birds, back: [], all: [...birds, mount, M, man, leaf] };
  },
  lay(w, m, S) {
    const k = w.phone ? Math.min(S.k, (S.top - w.floor) / 6.8) : S.k;
    m.M.scale = k * 0.84;
    m.mount.scale = k * 0.8;
    m.leaf.scale = k * 0.8;
    m.man.scale = k * (w.phone ? 0.95 : 0.62);
    m.birds.forEach((b) => (b.scale = k * 0.7));
    m.x = S.cx - S.w * (w.phone ? 0.16 : 0.1);
    m.y = w.phone ? w.floor + 1.75 * k : -0.95;
    m.mx = S.x1 - (w.phone ? 2.7 : 3.1) * k;
    m.my = w.floor + 2.0 * m.man.scale;
    const W = C.thing('wave'),
      c = (i) => C.thing('cloud', i);
    m.back = [
      [c(1), -0.6, 2.7, 1.9, 1.3, -0.62],
      [c(0), 0.5, 0.9, 2.6, 1.5, -0.38],
      [c(0), 1.3, 3.3, 1.4, 1.1, -0.8],
    ].map(([p, x, y, d, s, v]) => ({ p, x: x * w.hx, y, d, s: s * k, v, bob: 0.8, o: 0.85 }));
    for (let r = 0; r < 2; r++) {
      const s = (r ? 0.72 : 0.95) * Math.max(0.7, k),
        n = Math.ceil((w.hx * 2) / (8.4 * s)) + 1;
      for (let i = 0; i < n; i++)
        m.back.push({
          p: W,
          x: -w.hx + i * 8.4 * s,
          y: w.floor - 0.15 + r * 0.28,
          d: 0.5 + r * 1.1,
          s,
          sea: 8.4 * s,
          n,
          sp: r ? 0.7 : 1.25,
          i,
          o: 0.95,
        });
    }
    if (!m.set) {
      m.set = 1;
      m.M.x = S.x0 - 4;
      m.M.y = 2;
      m.man.x = m.mx;
      m.man.y = m.my;
    }
  },
  scene: scenery,
  play(w, m, dt, t, S) {
    const M = m.M,
      s = M.scale;
    for (const q of m.back)
      if (q.sea) {
        const span = q.n * q.sea;
        q.x = ((((q.i * q.sea - w.t * q.sp) % span) + span) % span) - w.hx - q.sea * 0.5;
        q.y = w.floor - 0.15 + (q.d > 1 ? 0.28 : 0) + Math.sin(w.t * 0.9 + (q.d > 1 ? 1 : 0)) * 0.05;
      }
    settle(M, m.x + Math.sin(t * 0.6) * S.w * 0.05, m.y + Math.sin(t * 1.15) * 0.3, dt, 2.2);
    M.a = 0.8 + Math.sin(t * 1.15 + 0.6) * 0.06;
    M.set('head', -0.62)
      .set('thighR', 0.12 + Math.sin(t * 1.4) * 0.08)
      .set('shinR', 0.32)
      .set('thighL', -1.0 + Math.sin(t * 1.4) * 0.08)
      .set('shinL', 1.55);
    M.set('upR', 0.9 + Math.sin(t * 1.3) * 0.1)
      .set('foreR', 0.5)
      .set('prop', 2.5);
    const P = m.mount,
      hx = M.x + 0.3 * s,
      hy = M.y + 2.6 * s;
    M.reach('upL', 'foreL', 80, 92, hx, hy, -1, 12);
    const hand = M.point('foreL', 0, 96);
    if (P.held) {
      m.loose = 1;
      m.v = 0;
    } else if (m.loose) {
      m.v = (m.v || 0) - 7 * dt;
      P.y += m.v * dt;
      if (P.y < w.floor + 0.3 && m.v < 0) {
        m.v = -m.v * 0.35;
        P.y = w.floor + 0.3;
        w.quake = Math.max(w.quake, 0.95);
        w.hit?.(1);
        if (m.v < 0.8) m.loose = 0;
      }
    } else {
      P.x = near(P.x, hand[0] - 0.35 * s, 9, dt);
      P.y = near(P.y, hand[1] + 0.4 * P.scale, 9, dt);
    }
    P.a = near(P.a, Math.sin(t * 1.15) * 0.05, 4, dt);
    for (let i = 0; i < 11; i++)
      M.set(
        'tail' + i,
        i ? Math.sin(t * 2.2 - i * 0.5) * 0.2 - 0.2 + i * 0.012 : 1.5 + Math.sin(t * 1.2) * 0.1,
      );
    // the one thing that was asked for
    settle(m.man, m.mx, m.my, dt);
    m.man.turnTo = Math.PI;
    const q = m.man.scale;
    m.man
      .reach('upR', 'foreR', 80, 92, m.man.x - 1.0 * q, m.man.y + (1.75 + Math.sin(t * 2.4) * 0.16) * q, 1)
      .set('head', -0.2)
      .set('thighL', -0.1)
      .set('shinL', 0.1);
    m.man.reach('upL', 'foreL', 80, 92, m.man.x + 0.4 * q, m.man.y + 0.3 * q, -1);
    if (!m.leaf.held) {
      const a = P.point('a', -118, -214);
      m.leaf.x = a[0];
      m.leaf.y = a[1];
      m.leaf.a = P.a + Math.sin(t * 2) * 0.06;
      if (rnd() < 0.3)
        spark(w, a[0], a[1] + 0.6 * m.leaf.scale, 1, 0.35, {
          g: -0.4,
          life: 1.1,
          size: 0.06,
          c: [2.4, 2, 0.9],
        });
    }
    m.birds.forEach((b, i) => fly(w, b, t * 0.4 + b.ph, 3.1 - i * 0.4, w.hx * 0.9));
    drift(w, m, dt);
  },
};

/* the clerk with the trunk */
const scribe = {
  make(w) {
    const E = C.elephant(),
      leaf = C.single('leafbook', undefined, { d: 0.2 }),
      pen = C.single('pen', undefined, { d: 0.24 }),
      pea = C.bird();
    leaf.rod('a', [-200, 120], 620, -0.04).rod('a', [200, 120], 620, 0.04);
    pen.grab = false;
    pea.grab = false;
    const words = [];
    for (let l = 0; l < 5; l++)
      for (let c = 0; c < 7; c++) {
        const p = C.thing('word', (l * 3 + c) % 9);
        leaf.add('w' + l + c, p, 'a', [-176 + c * 58.6 + (c > 0 ? 0 : 0), -112 + l * 56 + 1]);
        words.push('w' + l + c);
      }
    return { E, leaf, pen, bird: pea, words, back: [], all: [leaf, E, pen, pea] };
  },
  lay(w, m, S) {
    const k = w.phone ? Math.min(S.k, (S.top - w.floor) / 5.1) : S.k;
    m.E.scale = k * (w.phone ? 0.96 : 1.12);
    m.leaf.scale = k * (w.phone ? 0.62 : 0.78);
    m.pen.scale = k * 0.8;
    m.bird.scale = k * 0.85;
    m.ex = S.cx - S.w * (w.phone ? 0.2 : 0.19);
    m.ey = w.floor + 2.04 * m.E.scale;
    m.lx = w.phone ? S.cx + S.w * 0.26 : S.x1 - 2.15 * k;
    m.ly = w.phone ? w.floor + 3.2 * k : 1.45;
    if (!m.set) {
      m.set = 1;
      m.E.x = m.ex - 9;
      m.E.y = m.ey;
      m.leaf.x = m.lx;
      m.leaf.y = m.ly;
    }
    m.back = w.phone
      ? []
      : [{ p: C.thing('tree'), x: S.x0 + 0.4, y: -3.9, s: 1.3 * k, d: 1.8, v: 0, t: 0.0006, o: 0.9 }];
  },
  scene: scenery,
  play(w, m, dt, t, S) {
    const E = m.E,
      s = E.scale,
      T = 15.5,
      k = t % T,
      prog = clamp((k - 1.4) / 10.6) * m.words.length,
      i = Math.min(m.words.length - 1, Math.floor(prog)),
      off = ease(12.6, 14.4, k),
      arr = 1 - ease(0, 1.1, k);
    m.words.forEach((n, j) => {
      m.leaf.by[n].fade = j < prog ? clamp((prog - j) * 1.4) : 0;
    });
    if (!m.leaf.held) {
      m.leaf.x = near(m.leaf.x, m.lx + off * 6, off > 0 ? 6 : 5, dt);
      m.leaf.y = near(m.leaf.y, m.ly + off * 5 + arr * 6 + Math.sin(t) * 0.04, 6, dt);
    }
    m.leaf.a = off * -0.25 + Math.sin(t * 0.8) * 0.012;
    const X = E.x;
    settle(E, m.ex, m.ey, dt, 1.6);
    const v = (E.x - X) / Math.max(dt, 0.001),
      sp = clamp(Math.abs(v) * 0.8);
    m.ph = (m.ph || 0) + (v * dt * 1.1) / s;
    [
      ['A', 0],
      ['B', Math.PI],
      ['C', Math.PI * 0.5],
      ['D', Math.PI * 1.5],
    ].forEach(([q, o]) => {
      const a = m.ph * 2.2 + o;
      E.set('leg' + q, Math.sin(a) * 0.34 * sp, 10).set('foot' + q, Math.max(0, Math.cos(a)) * 0.4 * sp, 10);
    });
    E.a = Math.sin(t * 0.9) * 0.012;
    E.set('head', -0.08 + Math.sin(t * 0.7) * 0.05).set('ear', Math.sin(t * 1.7) * 0.22 - 0.06);
    // the trunk goes where the word goes
    const N = m.leaf.by[m.words[i]],
      u = prog % 1,
      busy = k > 1.3 && k < 12.1 && !m.leaf.held;
    let g = busy
      ? m.leaf.point(m.words[i], -20 + u * 40, Math.sin(t * 31) * 5)
      : [E.x + (2.9 + Math.sin(t * 1.3) * 0.15) * s, E.y + (0.1 + Math.sin(t) * 0.3) * s];
    m.g = m.g ? [near(m.g[0], g[0], 13, dt), near(m.g[1], g[1], 13, dt)] : g;
    const tip = [m.g[0] - 0.28 * m.pen.scale, m.g[1] + 0.8 * m.pen.scale];
    E.curl('trunk', 9, 30, tip[0], tip[1], dt);
    const e = E.point('trunk8', 0, 30);
    m.pen.x = m.g[0] + (e[0] - tip[0]);
    m.pen.y = m.g[1] + 0.14 * m.pen.scale + (e[1] - tip[1]);
    m.pen.a = -0.34;
    const b = m.bird;
    if (off > 0) {
      b.show = true;
      b.x = m.leaf.x - 0.2;
      b.y = m.leaf.y + 1.5 * m.leaf.scale + 0.3;
      b.turnTo = 0;
    } else {
      b.x = E.x - 0.1 * s;
      b.y = E.y + 3.35 * s;
      b.turnTo = Math.sin(t * 0.4) > 0 ? 0 : Math.PI;
    }
    const f = off > 0 ? Math.sin(w.t * 15) * 0.9 : 0;
    b.set('w', off > 0 ? f + 0.2 : 0.9, 40).set('v', off > 0 ? -f * 0.7 + 0.6 : 1.0, 40);
    b.a = off > 0 ? -0.1 : Math.sin(t * 2) * 0.05;
    drift(w, m, dt);
  },
};

/* everyone */
const bow = {
  make(w) {
    const D = C.demon({}),
      man = C.person({ kind: 'turban', prop: 'hammer' }),
      lady = C.person({ kind: 'bun', lady: true, cloth: C.DY.green, trim: C.DY.red }),
      M = C.monkey(),
      cat = C.cat(),
      F = C.penguin(),
      E = C.elephant(),
      fl = Array.from({ length: 22 }, (_, i) => {
        const p = C.single('bloom', i % 4, { d: 0.3 + (i % 5) * 0.35 });
        p.y = -9;
        p.grab = false;
        return p;
      });
    return { D, man, lady, M, cat, F, E, fl, all: [E, ...fl, D, M, lady, man, cat, F], row: [] };
  },
  lay(w, m, S) {
    const f = w.floor,
      k = w.phone ? 1 : clamp(S.w / 16, 0.6, 1.12);
    m.k = k;
    m.E.show = m.M.show = !w.phone;
    m.lady.show = !w.phone;
    m.row = w.phone
      ? [
          [m.D, 0, 0.5, 2.32, 1.15],
          [m.man, -1.55, 0.5, 2.0, 0],
          [m.cat, -0.05, 0.46, 1.12, 0],
          [m.F, 1.5, 0.56, 0.32, 0],
        ]
      : [
          [m.E, -5.75, 0.88, 2.04, 0],
          [m.M, -2.75, 0.82, 2.0, 0],
          [m.D, -0.05, 0.8, 2.32, 0],
          [m.lady, 2.5, 0.8, 2.0, 0],
          [m.man, 3.75, 0.8, 2.0, 0],
          [m.cat, -4.5, 0.52, 1.12, 5.02],
          [m.F, 5.1, 0.82, 0.32, 0],
        ];
    for (const [P, x, s, h, up] of m.row) {
      P.scale = s * k;
      P.tx = x * k;
      P.ty = f + h * P.scale + up * k;
      if (P.y === 0) {
        P.x = P.tx;
        P.y = P.ty;
      }
    }
    if (!w.phone) {
      m.cat.tx = m.E.tx - 0.1 * k;
      m.cat.ty = m.E.ty + 3.05 * m.E.scale + 0.62 * m.cat.scale;
    }
  },
  play(w, m, dt, t, S) {
    const c = t % 7,
      b = ease(0.6, 1.6, c) * (1 - ease(2.6, 3.6, c));
    m.row.forEach(([P], i) => settle(P, P.tx, P.ty + Math.abs(Math.sin(t * 2.6 + i)) * 0.05 * (1 - b), dt));
    for (const P of [m.man, m.lady, m.M]) {
      P.turnTo = P.tx > S.cx ? Math.PI : 0;
      P.set('torso', b * 0.55, 6)
        .set('head', b * 0.35)
        .set('thighL', -0.05 - b * 0.5)
        .set('thighR', 0.06 - b * 0.5)
        .set('shinL', 0.05)
        .set('shinR', 0.02);
      P.set('upL', -0.5 - b * 0.4)
        .set('foreL', -1.7)
        .set('upR', P === m.M ? 0.8 : 0.45)
        .set('foreR', P === m.M ? 0.7 : -0.7)
        .set('prop', 1.6);
    }
    for (let i = 0; i < 11; i++) m.M.set('tail' + i, i ? Math.sin(t * 2 - i * 0.5) * 0.18 - 0.22 : 2.2);
    m.D.a = b * 0.12 + Math.sin(t * 2.6) * 0.03;
    m.D.set('armL', 1.0 - b * 0.5)
      .set('handL', 0.8)
      .set('armR', -1.0 + b * 0.5)
      .set('handR', -0.8)
      .set('mace', 1.7);
    m.D.by.halo.to = m.D.by.halo.a = w.t * 0.1;
    const st = m.D.point('star');
    if (rnd() < 0.6) spark(w, st[0], st[1], 1, 1, { size: 0.06 });
    m.cat.by.tray.fade = m.cat.by.hat.fade = 1;
    for (let i = 0; i < 7; i++) m.cat.set('tail' + i, i ? Math.sin(t * 2.3 - i * 0.55) * 0.26 : 2.55);
    m.cat.set('head', b * 0.4);
    m.F.a = b * 0.3;
    m.F.turnTo = Math.PI;
    m.F.set('fr', -1.2 - Math.sin(t * 8) * 0.4 * (1 - b)).set('fl', 1.2 + Math.sin(t * 8) * 0.4 * (1 - b));
    m.E.set('head', b * 0.25 - 0.1).set('ear', Math.sin(t * 1.7) * 0.22);
    m.E.curl(
      'trunk',
      9,
      30,
      m.E.x + 3.0 * m.E.scale,
      m.E.y + mix(2.6, -1.4, b) * m.E.scale + Math.sin(t * 2) * 0.2,
      dt,
    );
    for (const [i, p] of m.fl.entries()) {
      p.scale = m.k * 0.8 + 0.2;
      p.y -= dt * (0.9 + (i % 5) * 0.22);
      p.x += Math.sin(t * 1.3 + i) * dt * 0.5;
      p.a += dt * (i % 2 ? 1 : -1);
      if (p.y < -5.4) {
        p.y = 5.6 + ((i * 1.7) % 6);
        p.x = S.x0 + ((((i * 7.31) % 1) + rnd()) % 1) * S.w;
      }
    }
    // blow it out, and light it again
    const P = w.lamp,
      out = P.press > 0.5 && m.t2 > 0.35;
    m.t2 = P.press > 0.5 ? (m.t2 || 0) + dt : 0;
    P.out = near(P.out, out ? 1 : 0, out ? 9 : 3, dt);
    if (P.out > 0.7 && rnd() < 0.45 && w.sparks.length < 110)
      w.sparks.push({
        x: (rnd() - 0.5) * w.hx * 1.9,
        y: rnd() * 6 - 2.6,
        vx: (rnd() - 0.5) * 0.6,
        vy: (rnd() - 0.5) * 0.5,
        l: 1,
        life: 3,
        s: 0.17,
        g: -0.05,
        drag: 0.1,
        c: [0.55, 1.0, 0.18],
      });
  },
  leave(w) {
    w.lamp.out = 0;
  },
};
export const acts = [name, studio, herb, scribe, bow];
