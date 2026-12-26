/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who works behind the first page. One line each: what they look like, then what they do all day.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { COAT as C } from './crew.js';
import { G, crate, beam, wood } from './parts.js';
import { join } from './wood.js';
import { sit, swing, lift, haul, idle, drink, shove, climb, wave, pulse, loop } from './moves.js';
import { Hero } from './hero.js';
const BK = Math.PI,
  HAIR = ['#3a1f10', '#7a4a20', '#1d120c', '#c08a45', '#8d3a18', '#6b6158'],
  Z0 = -0.64;
export const LOOKS = [
  { size: 1.08, girth: 1.3, bare: true, wear: { beanie: C.red, beard: HAIR[0] } },
  { size: 1.05, girth: 0.92, wear: { cap: C.black, specs: C.black } },
  { size: 0.96, girth: 1.05, top: C.blue, bare: true, wear: { hair: HAIR[3] } },
  { size: 1, girth: 1, wear: { hair: HAIR[2], tache: HAIR[2] } },
  { size: 0.92, girth: 0.95, wear: { bun: HAIR[4] }, bare: true },
  { size: 1.02, girth: 1.12, wear: { hair: HAIR[5], specs: C.black } },
  { size: 0.94, girth: 0.9, wear: { beanie: C.gold } },
  { size: 1.06, girth: 1.25, bare: true, wear: { cap: C.blue, tache: HAIR[1] } },
  { size: 0.98, girth: 0.95, top: C.grey, wear: { bun: HAIR[2] } },
  { size: 1, girth: 1.08, wear: { hair: HAIR[0], beard: HAIR[0] }, bare: true },
  { size: 0.95, girth: 0.9, wear: { cap: C.red } },
  { size: 1.04, girth: 1, wear: { hair: HAIR[1], headset: C.black } },
  { size: 0.9, girth: 1, top: C.green, wear: { beanie: C.black } },
  { size: 1.02, girth: 0.95, wear: { bun: HAIR[1], specs: C.black } },
];
Hero.prototype.one = function (o) {
  const i = this.n++,
    h = this.crew[i] || (this.crew[i] = this.ctx.crew.add({ home: this.g, seed: (i * 0.618034 + 0.13) % 1 }));
  h.gone = false;
  h.wear = {};
  h.top = C.black;
  h.bare = false;
  h.tip = h.roll = 0;
  Object.assign(h, LOOKS[(i * 5 + 3) % LOOKS.length], o);
  return h;
};
// a thing that somebody holds
Hero.prototype.prop = function (kind, f, place) {
  const m = new T.Mesh(((this.things ||= {})[kind] ||= G[kind]()), this.mats.stock);
  m.castShadow = true;
  this.body.add(m);
  this.props.push({ m, f, place });
  return m;
};

Hero.prototype.people = function () {
  const { letters: L, slats, decks, cat } = this,
    { W, H } = this.m,
    hw = W / 2,
    lines = [...new Set(L.map((l) => l.line))],
    me = this;
  this.n = 0;
  this.props = [];
  const deck = (l) => decks[lines.indexOf(l.line)],
    grip = (l, dx, y = l.hb, z = -0.6) => l.at(l.cx + dx, y, z),
    down = (l) => Math.max(0, -l.y);
  const jobs = {
    strong: (l) =>
      this.one({
        ...LOOKS[0],
        x: l.cx - 0.1,
        y: deck(l),
        z: -1.02,
        yaw: 0,
        job: (f, t) => {
          f.x = l.cx - 0.1 + l.x;
          lift(f, grip(l, -0.38), grip(l, 0.22), t, { down: down(l) });
        },
      }),
    reader: (l) => {
      const s = this.one({
        x: l.cx + 0.28,
        y: deck(l),
        z: -1.2,
        yaw: BK,
        ...LOOKS[1],
        job: (f, t) => {
          sit(f, 0.27, { out: 0.33, feet: 0, lean: 0.05 });
          const q = loop(t, 9),
            turn = pulse(q, 7, 7.3, 7.6, 8);
          f.set({
            lx: 0.17,
            ly: 0.5,
            lz: 0.3,
            rx: -0.17 + turn * 0.14,
            ry: 0.5 + turn * 0.1,
            rz: 0.3 - turn * 0.02,
            np: -0.32 + 0.06 * wave(t, 0.1),
            ny: 0.12 * wave(t, 0.16),
          });
          f.lid = 0.15;
        },
      });
      this.box(s.x, s.y, s.z + 0.04, 0.4, 0.25, 0.34);
      this.prop('paper', s, (m, f) => {
        m.position.copy(f.spot(0, 0.53, 0.36, m.position));
        m.rotation.set(0.35, BK, 0);
      });
      this.pole(l, l.cx - 0.28);
      return s;
    },
    atlas: (l) =>
      this.one({
        ...LOOKS[2],
        x: l.cx,
        y: deck(l),
        z: -0.86,
        yaw: BK,
        job: (f, t) => {
          f.set({
            hy: -0.09 - down(l),
            hz: 0.06,
            lf: 0.34 + down(l) * 0.3,
            np: 0.35,
            brow: -0.8,
            mouth: -0.8,
            open: 0.25 + 0.25 * wave(t, 0.4),
            wide: down(l),
          });
          f.gl = grip(l, -0.3, l.hb, -0.62);
          f.gr = grip(l, 0.3, l.hb, -0.62);
          f.elbow = [-0.2, -0.2];
          f.fl[0] = 0.13;
          f.fr[0] = -0.13;
          f.fl[2] = 0.12;
        },
      }),
    pair: (l) =>
      [-1, 1].map((s) =>
        this.one({
          ...LOOKS[s < 0 ? 3 : 4],
          x: l.cx + s * 0.52,
          y: deck(l),
          z: -1.06,
          yaw: -s * 0.95,
          job: (f, t) => {
            const talk = loop(t + (s > 0 ? 3 : 0), 6) < 3;
            f.gl = grip(l, s * 0.52 + (s < 0 ? 0.16 : 0.2));
            f.gr = grip(l, s * 0.52 - (s < 0 ? 0.2 : 0.16));
            f.set({
              hy: -0.03 - down(l),
              open: talk ? 0.35 + 0.35 * wave(t, 3.1) : 0,
              mouth: 0.6,
              brow: 0.2,
            });
            f.look = [l.cx - s * 0.5, f.y + 1.05 + 0.03 * wave(t, talk ? 0.1 : 0.8), f.z];
            f.set({ nr: talk ? 0.1 * wave(t, 0.7) : 0.12 });
          },
        }),
      ),
    knitter: (l) =>
      this.one({
        ...LOOKS[13],
        x: l.cx,
        y: deck(l),
        z: -0.8,
        yaw: BK,
        job: (f, t) => {
          f.set({
            hy: -0.07 - down(l),
            hz: 0.1,
            lf: -0.2,
            lx: 0.07 + 0.02 * wave(t, 1.6),
            ly: 0.56,
            lz: 0.24,
            rx: -0.07 + 0.02 * wave(t, 1.6),
            ry: 0.56 + 0.02 * wave(t, 3.2),
            rz: 0.24,
            np: -0.45,
            mouth: 0.6,
          });
          f.fl[2] = 0.3;
          f.fr[2] = 0.22;
          f.elbow = [-0.25, -0.25];
        },
      }),
    wobbler: (l) =>
      this.one({
        ...LOOKS[6],
        x: l.cx,
        y: deck(l),
        z: -1.0,
        yaw: 0,
        job: (f, t) => {
          const s = wave(t, 0.31) + 0.5 * wave(t, 0.53, 1);
          f.x = l.cx + l.x * 0.6 + 0.07 * s;
          f.gl = l.at(l.cx + 0.3, l.base + 0.72, -0.6);
          f.gr = l.at(l.cx - 0.3, l.base + 0.72, -0.6);
          f.set({
            hx: 0.08 * s,
            hy: -0.13 - down(l),
            ls: -0.14 * s,
            lf: 0.16,
            brow: 0.7,
            open: 0.25,
            np: 0.3,
            wide: 0.3,
          });
          f.fl[0] = 0.16;
          f.fr[0] = -0.16;
          f.fl[1] = Math.max(0, -s) * 0.05;
          f.fr[1] = Math.max(0, s) * 0.05;
        },
      }),
    hauler: (l) =>
      this.one({
        ...LOOKS[7],
        x: l.cx + 0.2,
        y: deck(l),
        z: -1.5,
        yaw: 0,
        job: (f, t) => {
          const p = 0.5 + 0.5 * wave(t, 0.35),
            top = me.gee ? [l.cx + 0.15, cat - 0.4, Z0 - 0.34] : null;
          haul(f, [f.x - 0.02, f.y + 0.98, f.z + 0.3], [f.x + 0.02, f.y + 0.76, f.z + 0.22], t, {
            pull: p * 0.25 + down(l),
          });
          f.set({ np: 0.45 });
          f.line = top;
        },
      }),
    lunch: (l) => {
      const y = l.base + (l.shelf ?? 1.45),
        f = this.one({
          ...LOOKS[10],
          size: 0.92,
          x: l.cx + 0.25,
          y: y - 0.4,
          z: -0.4,
          yaw: BK,
          job: (f, t) => {
            sit(f, 0.4, { out: 0.26, feet: 0.1 });
            swing(f, t, 0.07);
            const q = loop(t, 5.2),
              b = pulse(q, 0.4, 0.9, 1.3, 1.7),
              chew = q > 1.4 && q < 4.6;
            f.set({
              rx: -0.05,
              ry: mix(0.55, 0.73, b),
              rz: mix(0.25, 0.19, b),
              lx: 0.05,
              ly: mix(0.54, 0.72, b),
              lz: mix(0.25, 0.19, b),
              open: b * 0.9 + (chew ? 0.22 + 0.2 * wave(t, 2.2) : 0),
              mouth: 0.7,
              np: -0.1 + 0.1 * b,
              brow: 0.3,
            });
            f.look = q > 2.4 && q < 4 ? [f.x + 2, f.y + 0.8, -4] : null;
          },
        });
      this.prop('bread', f, (m, f) => {
        m.position.copy(f.R).add(f.L).multiplyScalar(0.5);
        f.home.worldToLocal(m.position);
        m.rotation.set(-0.3, BK, 0);
      });
      this.eater = f;
      return f;
    },
    sleeper: (l) => {
      const f = this.one({
        ...LOOKS[9],
        x: l.cx + 0.1,
        y: deck(l),
        z: -0.78,
        yaw: BK,
        job: (f, t) => {
          f.set({
            hy: -0.38,
            lf: -0.2,
            np: -0.55 + 0.05 * wave(t, 0.24),
            nr: 0.3,
            lx: 0.1,
            ly: 0.3,
            lz: 0.2,
            rx: -0.1,
            ry: 0.3,
            rz: 0.2,
            mouth: 0.3,
            open: 0.12 + 0.12 * wave(t, 0.24),
          });
          f.lid = 1;
          f.fl[2] = 0.42;
          f.fr[2] = 0.4;
          f.fl[3] = f.fr[3] = -1.1;
          f.fl[1] = f.fr[1] = 0.04;
        },
      });
      this.pole(l, l.cx - 0.42, 'broom');
      this.dozer = f;
      return f;
    },
    coffee: (l) => {
      const f = this.one({
        ...LOOKS[11],
        x: l.cx,
        y: deck(l),
        z: -0.98,
        yaw: BK,
        job: (f, t) => {
          idle(f, t);
          const q = drink(f, t, 8, 4);
          f.gl = grip(l, -0.16, l.hb, -0.6);
          f.set({ hy: -0.02 - down(l), ls: 0.1 });
          f.look = q > 0.3 ? null : [f.x + wave(t, 0.07) * 4, f.y + 1, -5];
        },
      });
      this.prop('mug', f, (m, f) => {
        m.position.copy(f.R);
        f.home.worldToLocal(m.position);
        m.rotation.set(0, BK, 0);
      });
      return f;
    },
    circus: (l) =>
      this.one({
        ...LOOKS[12],
        x: l.cx,
        y: deck(l) + 0.14,
        z: -1.35,
        yaw: 0,
        tip: -BK / 2,
        job: (f, t) => {
          const s = 0.02 * wave(t, 0.4) - down(l);
          f.tip = -BK / 2 + 0.1;
          f.set({
            hy: -0.36,
            lf: 0.1,
            lx: 0.3,
            ly: 0.42,
            lz: -0.05,
            rx: -0.3,
            ry: 0.42,
            rz: -0.05,
            np: -0.3,
            brow: -0.2,
            mouth: 0.5,
          });
          const y = l.hb - f.y + s - 0.06;
          for (const [q, x] of [
            [f.fl, 0.11],
            [f.fr, -0.11],
          ]) {
            q[0] = x;
            q[1] = -0.42 + 0.02;
            q[2] = clamp(y, 0.1, 0.56);
            q[3] = BK * -0.02;
          }
        },
      }),
  };
  const A = L.filter((l) => l.line === lines[0]),
    Z = lines.length > 1 ? L.filter((l) => l.line === lines.at(-1)) : [],
    first = ['strong', 'reader', 'atlas', 'pair', 'knitter', 'wobbler', 'coffee', 'pair', 'strong'],
    second = ['hauler', 'sleeper', 'coffee', 'atlas', 'pair', 'circus', 'strong'];
  A.forEach((l, i) => (l.who = jobs[first[i % first.length]](l)));
  Z.forEach((l, i) => (l.who = jobs[second[i % second.length]](l)));
  if (Z[0]) {
    Z[0].shelf = Z[0].em * 0.335;
    this.lunchOn = Z[0];
    jobs.lunch(Z[0]);
  }
  // the one at the peephole
  if (this.peep) {
    const p = this.peep,
      y = p.hatch.cy - 1.4,
      x = p.hatch.cx - (0.16 * this.m.W) / 14;
    this.spy = this.one({
      ...LOOKS[8],
      size: 1.38,
      x,
      y,
      z: -1.02,
      yaw: 0,
      job: (f, t) => {
        const o = me.peeking || 0;
        f.z = -1.06 + 0.24 * o;
        f.set({
          lf: 0.1 + 0.18 * o,
          hz: 0.02 + 0.05 * o,
          lx: 0.24,
          ly: 0.62,
          lz: 0.2,
          rx: -0.24,
          ry: 0.62,
          rz: 0.2,
          brow: 0.5,
          lift: 0.4 * o,
        });
        f.look = o > 0.1 ? me.seek : [x + wave(t, 0.13), p.hatch.cy + 0.1, 3];
        f.fl[1] = f.fr[1] = 0;
      },
    });
    this.steps(x, deck(p), y, -1.12);
  }
  // three who mind the links, and two who hold the lines of type up from the far end
  slats
    .filter((s) => s.link)
    .forEach((s, i) => {
      const f = this.one({
        ...LOOKS[[4, 6, 13, 2][i % 4]],
        size: 0.95,
        x: s.cx,
        y: cat,
        z: -1.05,
        yaw: BK,
        job: (f, t) => {
          const h = s.hot || 0;
          if (h > 0.02) {
            f.yaw = 0;
            f.z = -0.95;
            const y = s.p[1];
            shove(f, [s.cx - 0.13, y, -0.3 + s.z], [s.cx + 0.13, y, -0.3 + s.z], t, { k: h });
            f.set({ hy: Math.min(0, y - cat - 1.2) * 0.3 });
          } else {
            f.yaw = BK;
            f.z = -1.3;
            f.y = cat;
            sit(f, 0.03, { out: 0.33, feet: -0.12 });
            f.fl[1] = f.fr[1] = -0.18;
            swing(f, t, 0.05);
            f.set({ lx: 0.2, ly: 0.2, lz: -0.1, rx: -0.2, ry: 0.2, rz: -0.1, nr: 0.1 * wave(t, 0.2, i) });
            if (i % 2) f.look = [slats[i - 1].cx, cat + 0.8, -1.4];
          }
        },
      });
      s.who = f;
    });
  this.reeve.forEach((r, i) => {
    const s = r.s;
    s.who = this.one({
      ...LOOKS[[7, 5, 0][i % 3]],
      x: r.x1 + 0.28 - i * 0.1,
      y: 0.4,
      z: -2.35 - i * 0.62,
      yaw: 0.1,
      job: (f, t) => {
        const p = s.pull || 0;
        haul(f, [r.x1, f.y + 1.02 + p * 0.5, f.z + 0.3], [r.x1 + 0.02, f.y + 0.8 + p * 0.5, f.z + 0.26], t, {
          pull: 0.3 * (0.5 + 0.5 * wave(t, 0.3, i)),
        });
        if (p > 0.05) {
          f.set({ hy: p * 0.3, brow: 1, open: 0.8, wide: 0.6 });
          f.fl[1] = p * 0.25 + 0.05 * wave(t, 3);
          f.fr[1] = p * 0.3 - 0.05 * wave(t, 3);
          f.fl[2] = 0.1;
        }
        f.line = [r.x1, r.y + 0.1, Z0 - 0.5];
      },
    });
  });
  // on the ladder, on the floor, on the cards
  const D = this.lad;
  this.one({
    ...LOOKS[3],
    x: D.x,
    z: D.z - 0.16,
    yaw: 0,
    job: (f, t) => {
      const q = loop(t * 0.055, 2),
        h = (q < 1 ? smooth(0.05, 0.95, q) : 1 - smooth(1.05, 1.95, q)) * Math.max(0.3, D.y1 - D.y0 - 1.1);
      f.y = D.y0 + h;
      climb(f, h);
    },
  });
  const fl = 0,
    boss = (this.boss = this.one({
      ...LOOKS[11],
      size: 1.1,
      wear: { cap: C.black, headset: '#26262a', beard: HAIR[5] },
      x: -0.6,
      y: fl,
      z: -4.1,
      yaw: 0.1,
      job: (f, t) => {
        idle(f, t);
        f.set({ lx: 0.13, ly: 0.6, lz: 0.22 });
        const k = loop(t, 6.5),
          p = pulse(k, 0.5, 0.8, 2.2, 2.6);
        f.set({
          rx: mix(-0.2, -0.3, p),
          ry: mix(0.45, 1.02 + 0.06 * wave(t, 2), p),
          rz: mix(0.05, 0.3, p),
          open: p * (0.4 + 0.4 * wave(t, 2.7)),
          brow: -0.6 * p,
        });
        f.look = [Math.sin(Math.floor(t / 6.5) * 2.4) * hw * 0.7, 3.4, 0];
      },
    }));
  this.prop('board', boss, (m, f) => {
    m.position.copy(f.L);
    f.home.worldToLocal(m.position);
    m.rotation.set(-0.7, f.yaw + BK, 0);
  });
  const swp = this.one({
    ...LOOKS[12],
    x: 2,
    y: fl,
    z: -3.3,
    yaw: 1.2,
    job: (f, t) => {
      const q = wave(t, 0.45);
      f.x = 2.6 + 1.1 * wave(t, 0.03);
      f.yaw = 1.4 * Math.sign(Math.cos(t * 0.03 * TAU)) + 0.1;
      f.set({
        lx: 0.06,
        ly: 0.62 + 0.02 * q,
        lz: 0.2 + 0.05 * q,
        rx: -0.02,
        ry: 0.4,
        rz: 0.24 + 0.1 * q,
        lf: 0.16 + 0.04 * q,
        tw: 0.1 * q,
        np: -0.3,
        mouth: 0.1,
      });
      f.broomed = q;
    },
  });
  this.prop('broom', swp, (m, f) => {
    const a = f.home.worldToLocal(f.L.clone()),
      b = f.home.worldToLocal(f.R.clone()),
      d = a.clone().sub(b).normalize();
    m.position.copy(b).addScaledVector(d, -0.3);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
  });
  const cx = -hw * 0.44;
  [-1, 1].forEach((s) =>
    this.one({
      ...LOOKS[s < 0 ? 9 : 1],
      x: cx + s * 0.52,
      y: fl,
      z: -3.5,
      yaw: (-s * BK) / 2,
      job: (f, t) => {
        sit(f, 0.3, { feet: 0, out: 0.26, lean: 0.16 });
        const k = loop(t + (s > 0 ? 2.6 : 0), 5.2),
          p = pulse(k, 0.3, 0.6, 0.9, 1.3);
        f.set({
          lx: 0.06,
          ly: 0.56,
          lz: 0.2,
          rx: mix(-0.06, 0.0, p),
          ry: mix(0.56, 0.44, p),
          rz: mix(0.24, 0.42, p),
          np: -0.3,
          mouth: s > 0 ? 0.8 : -0.7,
          brow: s > 0 ? 0.3 : -0.5,
        });
      },
    }),
  );
  this.box(cx, fl, -3.5, 0.42, 0.36, 0.42);
  this.box(cx - 0.55, fl, -3.5, 0.34, 0.24, 0.34);
  this.box(cx + 0.55, fl, -3.5, 0.34, 0.24, 0.34);
  // feet: those who push the wagon round, and those who pull
  this.push = [];
  for (let i = 0; i < 4; i++) {
    const x = -hw + 0.5 + i * 0.62;
    this.push.push(
      this.one({
        ...LOOKS[[0, 7, 5, 9][i]],
        x,
        y: fl,
        z: -2.62 - (i % 2) * 0.1,
        yaw: 0,
        job: (f, t, S) => {
          const v = clamp(Math.abs(S.spin) * Math.abs(x) * 0.55, 0, 2),
            k = smooth(0.03, 0.35, v);
          f.walk(S.way * x * -1 + i * 0.4, v);
          shove(f, [x + 0.14, fl + 0.9, -2.2], [x - 0.14, fl + 0.9, -2.2], t, { k: 0.35 + k * 0.65 });
          if (k < 0.02 && S.rest > 1.2) {
            f.yaw = i % 2 ? BK : BK * 0.86;
            f.gl = f.gr = null;
            idle(f, t, i % 2 ? 2 : 0);
            if (i === 1) f.set({ rx: -0.07, ry: 0.98, rz: 0.16, np: -0.1 });
          } else f.yaw = 0;
        },
      }),
    );
  }
  this.pull = [];
  for (let i = 0; i < 2; i++)
    this.pull.push(
      this.one({
        ...LOOKS[[2, 10][i]],
        x: hw + 1.2,
        y: fl,
        z: -1,
        yaw: BK,
        job: (f, t, S) => {
          const o = S.ajar * (1 - smooth(0.3, 1.2, S.th)),
            v = clamp(Math.abs(S.spin) * hw * 0.55, 0, 2),
            k = smooth(0.03, 0.35, v),
            tug = 0.5 + 0.5 * wave(t, 0.42, i);
          f.x = hw + mix(0.45 + i * 0.34, 1.35 + i * 0.62, o);
          f.z = mix(-1.5 - i * 0.66, -0.55 - i * 0.55, o);
          f.yaw = BK - 0.75 * o;
          f.walk(S.way * hw + i * 0.5, v);
          f.gl = null;
          const a = f.spot(0.1, 0.84, 0.1),
            b = f.spot(-0.1, 0.8, -0.12);
          f.gl = [a.x, a.y, a.z];
          f.gr = [b.x, b.y, b.z];
          f.set({
            lf: 0.24 + 0.3 * k + 0.16 * o + 0.08 * tug * o,
            hy: -0.05 - 0.05 * k - 0.05 * o * tug,
            hz: 0.08,
            brow: -0.5,
            mouth: -0.5,
            open: 0.3 * k + 0.2 * o * tug,
          });
          if (k < 0.1) {
            f.fl[2] = 0.16 + 0.05 * o;
            f.fr[2] = -0.2 - 0.08 * o;
          }
          if (o > 0.5 && loop(t + i * 2.2, 7) > 5) f.look = S.eye;
        },
      }),
    );
  this.edge = this.one({
    ...LOOKS[4],
    size: 1,
    x: hw + 0.1,
    y: fl,
    z: -0.42,
    yaw: 0.35,
    job: (f, t, S) => {
      const o = S.ajar * (1 - smooth(0.25, 0.8, S.th)),
        in_ = pulse(loop(t, 8), 0.6, 1, 6.2, 6.6),
        k = o * in_;
      f.x = hw - 0.5 + 0.84 * k;
      f.y = 0.42;
      f.z = mix(-1.2, -0.42, smooth(0, 0.4, k));
      f.gr = null;
      f.gl = null;
      f.set({
        ls: -0.34 * k,
        hx: 0.06 * k,
        lx: 0.1,
        ly: 0.72,
        lz: 0.3,
        rx: -0.24,
        ry: 0.66 + 0.1 * k,
        rz: 0.34,
        brow: 0.6,
        lift: 0.5,
        mouth: 0.7,
        nr: -0.18 * k,
      });
      f.look = loop(t, 8) > 3.4 ? S.eye : [hw + 3, 1.6, 6];
    },
  });
  // and the one who thought you had gone, and is having lunch on the letter while the page hangs upside down
  if (this.gee) {
    const l = this.gee,
      x = -l.cx,
      y = H - l.b[1];
    this.diner = this.one({
      ...LOOKS[10],
      size: 1.15,
      x,
      y,
      z: 0.22,
      yaw: 0,
      job: (f, t, S) => {
        const a = S.flipT == null ? 0 : t - S.flipT,
          j = a - 1.5;
        f.x = x;
        f.tip = 0;
        if (j < 0) {
          f.y = y - 0.03;
          sit(f, 0.02, { out: 0.33, feet: -0.14 });
          f.fl[1] = f.fr[1] = -0.16;
          swing(f, t, 0.08);
          const b = pulse(loop(t, 1.9), 0.2, 0.5, 0.8, 1.1),
            seen = a > 0.8;
          f.set({
            rx: -0.05,
            ry: seen ? 0.62 : mix(0.55, 0.73, b),
            rz: 0.22,
            lx: 0.05,
            ly: seen ? 0.62 : mix(0.54, 0.72, b),
            lz: 0.22,
            open: seen ? 0.5 : b * 0.9,
            mouth: 0.6,
            brow: seen ? 1 : 0.2,
            lift: seen ? 1 : 0,
            wide: seen ? 1 : 0,
          });
          f.look = seen ? S.eye : [x - 3, y + 1, 5];
        } else {
          f.y = y + 3.4 * j - 6.2 * j * j;
          f.x = x - 0.9 * j;
          f.tip = -1.2 * j;
          f.set({
            lx: 0.36,
            ly: 0.9 + 0.1 * wave(t, 3),
            rx: -0.36,
            ry: 0.9 - 0.1 * wave(t, 3),
            lz: 0,
            rz: 0,
            open: 1,
            wide: 1,
            lift: 1,
            brow: 1,
          });
          f.fl[1] = 0.14 + 0.1 * wave(t, 2.6);
          f.fr[1] = 0.14 - 0.1 * wave(t, 2.6);
          f.look = S.eye;
        }
      },
    });
    this.prop('bread', this.diner, (m, f) => {
      m.visible = !f.gone;
      m.position.copy(f.R).add(f.L).multiplyScalar(0.5);
      f.home.worldToLocal(m.position);
      m.rotation.set(0.3, 0, 0);
    });
    this.diner.gone = true;
  }
  for (let i = this.n; i < this.crew.length; i++) this.crew[i].gone = true;
};
// furniture
const S0 = (me, list) => {
  const m = new T.Mesh(join(list), me.mats.stock);
  m.castShadow = m.receiveShadow = true;
  me.body.add(m);
  return m;
};
Hero.prototype.box = function (x, y, z, w, h, d) {
  return S0(this, crate(x, y, z, w, h, d, Math.sin(x * 7) * 0.12));
};
Hero.prototype.pole = function (l, x, kind) {
  const y = this.decks[[...new Set(this.letters.map((q) => q.line))].indexOf(l.line)],
    top = l.hb - 0.06,
    bot = y;
  if (kind === 'broom') {
    const m = new T.Mesh(G.broom(), this.mats.stock),
      dy = top - bot - 0.17;
    m.position.set(x, bot + 0.17, -1.02);
    m.rotation.x = Math.atan2(0.4, dy);
    m.scale.y = Math.hypot(0.4, dy) / 1.03;
    m.castShadow = true;
    this.body.add(m);
  } else
    S0(this, [
      beam([x, bot, -1.12], [x, top, -0.62], 0.07, 0.07),
      wood(0.24, 0.05, 0.16).translate(x, bot + 0.025, -1.13),
    ]);
};
Hero.prototype.steps = function (x, y0, y1, z) {
  const h = y1 - y0,
    g = [];
  for (const s of [-1, 1])
    g.push(
      beam([x + s * 0.24, y0, z - 0.3], [x + s * 0.2, y1 - 0.02, z + 0.02], 0.05, 0.07),
      beam([x + s * 0.24, y0, z + 0.22], [x + s * 0.2, y1 - 0.04, z + 0.06], 0.04, 0.05),
    );
  for (let k = 1; k <= Math.floor(h / 0.24); k++) {
    const t = (k * 0.24) / h;
    g.push(wood(0.42, 0.03, 0.12).translate(x, y0 + k * 0.24, z - 0.3 + 0.32 * t));
  }
  g.push(wood(0.5, 0.035, 0.3).translate(x, y1 - 0.018, z + 0.05));
  S0(this, g);
};

// ---- you have come round the back. Everyone stops, looks at you, and remembers they have work to do
export function caught(f, t, S) {
  const a = t - S.caught - f.seed * 0.24,
    len = 1.35 + f.seed * 0.35;
  if (a < 0 || a > len + 0.5) {
    f.ice = null;
    return;
  }
  const x = f.t;
  f.ice ||= Float32Array.from(f.p);
  const k = smooth(0, 0.12, a) * (1 - smooth(len, len + 0.5, a));
  for (let i = 0; i < 15; i++) if (i < 6 || i > 8) x[i] = mix(x[i], f.ice[i], k);
  f.lid *= 1 - k;
  f.look = S.eye;
  const e = f.home.visible ? S.eye : null,
    yw = Math.atan2(e[0] - f.x, e[2] - f.z) - f.yaw,
    w = Math.atan2(Math.sin(yw), Math.cos(yw));
  x[5] = clamp(w * 0.55, -0.85, 0.85) * k;
  x[7] = 0;
  x[15] = 0.9 * k;
  x[16] = 0.8 * k;
  x[19] = k;
  x[17] = 0;
  x[18] = (f.seed > 0.55 ? 0.5 : 0) * k;
  if (f === S.boss && a > 0.8) {
    x[12] = -0.25;
    x[13] = 1 + 0.1 * wave(t, 2.6);
    x[14] = 0.2;
    f.gr = null;
  }
}
// a poke: a jump, a look, and one of a few answers
export function poked(f, t) {
  const a = t - f.poke;
  if (a > 2.4) {
    f.poke = 0;
    return;
  }
  const x = f.t,
    j = Math.max(0, Math.sin(clamp(a / 0.34) * Math.PI)),
    k = smooth(0.05, 0.3, a) * (1 - smooth(1.9, 2.4, a));
  f.hop = 0.22 * j;
  x[19] = 1 - smooth(0.3, 0.8, a);
  x[18] = Math.max(x[18], 0.7 * (1 - smooth(0.3, 0.7, a)));
  x[16] = 0.8 * k;
  f.lid = 0;
  const n = Math.floor(f.seed * 97) % 3;
  if (!f.gl && !f.gr) {
    if (n === 0) {
      x[12] = -0.3;
      x[13] = mix(0.45, 1.05, k);
      x[14] = 0.12;
      x[12] += 0.08 * wave(t, 2.2) * k;
      x[17] = 1;
    } else if (n === 1) {
      x[9] = mix(0.2, 0.3, k);
      x[10] = mix(0.44, 0.7, k);
      x[11] = 0.22 * k;
      x[12] = -x[9];
      x[13] = x[10];
      x[14] = x[11];
      x[15] = 0.6;
      x[8] = 0.2 * k;
    } else {
      x[13] = mix(0.45, 0.95 + 0.06 * wave(t, 3.2), k);
      x[14] = 0.26 * k;
      x[12] = -0.2;
      x[15] = -1 * k;
      x[17] = -0.8;
    }
  }
}

// you left the page in another tab, and came back: they were on a break
export function lounging(f, t, S) {
  const a = t - S.idle,
    k = 1 - smooth(1.1 + f.seed * 0.7, 1.6 + f.seed * 0.7, a);
  if (k <= 0) {
    f.lounge = 0;
    return;
  }
  const x = f.t;
  x[1] = mix(x[1], -0.34, k);
  x[3] = mix(x[3], -0.12, k);
  f.fl[2] = mix(f.fl[2], 0.4, k);
  f.fr[2] = mix(f.fr[2], 0.36, k);
  f.fl[1] = mix(f.fl[1], 0.03, k);
  f.fr[1] = mix(f.fr[1], 0.03, k);
  if (k > 0.9) {
    f.gl = f.gr = null;
    x[9] = 0.2;
    x[10] = 0.16;
    x[11] = -0.12;
    x[12] = -0.07;
    x[13] = 0.62;
    x[14] = 0.2;
  }
  if (a > 0.7) {
    f.look = S.eye;
    x[19] = k;
    x[16] = 0.8 * k;
    x[18] = 0.4 * k;
  }
}
