/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch live in the cap. They float in the oil among the stones, one of each, and the mirrors make a crowd of them.
// At the studio's stop Fetch dives for a stone and brings it back, and Botch wears it: his light goes through it, and colours the whole tube.
import { clamp, mix, rng, smooth, TAU } from '../tools.js';
import { still } from '../page.js';
import { rot } from '../cap/chamber.js';
import { extent } from '../tube/mirrors.js';
import { BOTCH, FETCH, HAND, MOUTH, POSES } from './joints.js';

const r = rng(77),
  JOINTS = { robot: BOTCH, dog: FETCH },
  PX = { robot: 0.62, dog: 0.62 }; // units to the charm's own size

function charm(thing) {
  const c = {
    who: thing.who,
    thing,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    a: 0,
    w: 0, // turning, when something has set it off
    side: thing.who === 'robot' ? 1 : -1, // which way it faces, going from one to the other like a coin
    face: thing.who === 'robot' ? 1 : -1,
    speed: 0,
    angles: {},
    frames: {},
    eyes: 'open',
    pose: 'float',
    until: 0,
    stone: { gem: 0, col: [0.93, 0.02, 0.07], m: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
  };
  Object.assign(thing, { grab: { x: 0, y: 0 }, home: null });
  return c;
}

/* where every part is, from the pins outward */
function hang(c) {
  const u = c.thing.s * PX[c.who],
    f = c.side,
    s = Math.sign(f) || 1;
  c.unit = u;
  c.frames = { null: { x: 0, y: 0, a: c.a * s } };
  for (const [name, on, at, off] of JOINTS[c.who]) {
    const p = c.frames[on],
      a = p.a + (c.angles[name] ?? 0),
      [cp, sp, ca, sa] = [Math.cos(p.a), Math.sin(p.a), Math.cos(a), Math.sin(a)],
      x = p.x + cp * at[0] - sp * at[1],
      y = p.y + sp * at[0] + cp * at[1];
    c.frames[name] = { x, y, a, mx: x + ca * off[0] - sa * off[1], my: y + sa * off[0] + ca * off[1] };
  }
}
const spot = (c, [name, [x, y]]) => {
  const p = c.frames[name],
    [cs, sn] = [Math.cos(p.a), Math.sin(p.a)];
  return { x: c.x + (p.x + cs * x - sn * y) * c.unit * c.side, y: c.y + (p.y + sn * x + cs * y) * c.unit };
};
// the parts as things that draw.js can draw
export function parts(c) {
  const s = Math.sign(c.side) || 1;
  return JOINTS[c.who].map(([name, , , , pic, size]) => {
    const p = c.frames[name],
      base = {
        x: c.x + p.mx * c.unit * c.side,
        y: c.y + p.my * c.unit,
        s: size * c.unit,
        home: true,
        layer: 1,
        seed: 0,
      };
    if (name === 'stone') return { ...base, kind: 'gem', ...c.stone, lit: 1.25 };
    const lit = name === 'eyes' ? 1.7 : 1.12;
    return {
      ...base,
      kind: 'baked',
      pic: pic === 'eyes' ? `e-${c.eyes}` : pic,
      a: s * p.a,
      flip: c.side,
      lit,
    };
  });
}

export function crew(w) {
  const [botch, fetch] = ['robot', 'dog'].map((who) => charm(w.T.find((t) => t.who === who))),
    both = [botch, fetch];
  let job = 'rest',
    since = 0,
    prize = null, // the stone Fetch is after, or has
    glow = [1, 1, 1];

  const go = (next) => {
    job = next;
    since = 0;
  };
  const strike = (c, pose, secs) => {
    c.pose = pose;
    c.until = w.t + secs;
  };
  const letGo = () => {
    if (prize) prize.grab = null;
    prize = null;
  };

  /* where they float when there is nothing to do: at the studio beside the mark, elsewhere wherever the words leave room */
  const clear = (x, y, R) =>
    w.M0.walls.every(([nx, ny, d]) => x * nx + y * ny < d - R) &&
    w.boxes.every(([a, b, c, d]) => x < a - R || x > c + R || y < b - R || y > d + R);
  let nests = {};
  const nest = (c) => {
    const at = w.homes[c.who];
    if (at) return at;
    if (nests[c.who]) return nests[c.who];
    const [A, B] = extent(w.M0.walls),
      R = c.thing.size * 0.9;
    let best = null;
    for (let y = -B; y < B; y += 14)
      for (let x = -A; x < A; x += 14) {
        if (!clear(x, y, R)) continue;
        const far = Math.abs(x - (c === botch ? -1 : 1) * A * 0.55) + Math.abs(y + B * 0.45) * 0.8;
        if (!best || far < best.far) best = { x, y, far };
      }
    return (nests[c.who] = best ?? { x: 0, y: -B * 0.6, none: true });
  };

  /* Fetch's errand */
  const inTheWay = (x0, y0, x1, y1) => {
    for (let k = 0.1; k < 1; k += 0.1) {
      const [x, y] = [mix(x0, x1, k), mix(y0, y1, k)];
      if (w.boxes.some(([a, b, c, d]) => x > a - 14 && x < c + 14 && y > b - 14 && y < d + 14)) return true;
    }
    return false;
  };
  const choose = () => {
    const [A, B] = [fetch.x, fetch.y],
      far = (t) => Math.hypot(t.x - A, t.y - B);
    return w.T.filter(
      (t) =>
        t.set === 'gem' &&
        t.gem !== 6 &&
        !t.home &&
        !t.grab &&
        t.k > 0.9 &&
        t.size < 34 * w.U &&
        Math.hypot(t.x - botch.x, t.y - botch.y) > 60 * w.U &&
        !inTheWay(A, B, t.x, t.y),
    ).sort((a, b) => far(a) - far(b) + (r() - 0.5) * 90)[0];
  };
  const swap = () => {
    const s = botch.stone;
    [s.gem, prize.gem] = [prize.gem, s.gem];
    [s.col, prize.col] = [prize.col, s.col];
    prize.vx = -130 * w.U;
    prize.vy = -190 * w.U;
    prize.loose = 0.8;
    letGo();
    w.noise('set', { pan: botch.x / w.W });
  };
  const JOBS = {
    rest() {
      if (still || since < 2.4 || w.cur !== 2 || w.fuse > 0) return;
      prize = choose();
      go(prize ? 'chase' : 'rest');
    },
    chase() {
      const m = spot(fetch, MOUTH);
      if (Math.hypot(m.x - prize.x, m.y - prize.y) < 14 * w.U) {
        prize.grab = m;
        w.noise('take', { pan: fetch.x / w.W });
        go('back');
      } else if (since > 7 || prize.home) {
        letGo();
        go('rest');
      }
    },
    back() {
      prize.grab = spot(fetch, MOUTH);
      if (since > 0.4 && Math.hypot(fetch.x - meet().x, fetch.y - meet().y) < 16 * w.U) go('give');
      else if (since > 8) go('rest');
    },
    give() {
      strike(botch, 'reach', 0.1);
      prize.grab = since < 0.5 ? spot(fetch, MOUTH) : spot(botch, HAND);
      if (since > 1) go('look');
    },
    look() {
      strike(botch, 'look', 0.1);
      strike(fetch, 'proud', 0.1);
      prize.grab = spot(botch, HAND);
      if (since > 1.5) go('set');
    },
    set() {
      strike(botch, 'set', 0.1);
      strike(fetch, 'proud', 0.1);
      const from = spot(botch, HAND),
        to = spot(botch, ['stone', [0, 0]]),
        k = smooth(0.35, 0.75, since);
      prize.grab = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k) };
      if (since < 0.8) return;
      swap();
      strike(botch, 'cheer', 1.3);
      strike(fetch, 'proud', 1.3);
      go('rest');
    },
  };
  // where Fetch hands it over: his nose at Botch's right hand
  const meet = () => ({ x: botch.x + botch.unit * 2.75, y: botch.y - botch.unit * 0.1 });
  const wanted = () => {
    if (job === 'chase')
      return { x: prize.x - fetch.face * fetch.unit * 1.5, y: prize.y + fetch.unit * 0.25 };
    if (job === 'back' || job === 'give' || job === 'look' || job === 'set') return meet();
    return nest(fetch);
  };

  /* how they move: with a will of their own, but in thick oil */
  const swim = (c, to, dt, pull) => {
    const top = (c === fetch ? 150 : 90) * w.U,
      dx = to.x - c.x,
      dy = to.y - c.y,
      d = Math.hypot(dx, dy),
      v = Math.min(top, d * pull),
      e = 1 - Math.exp(-dt * (w.t < c.tossed ? 0.7 : 3.4));
    c.vx += ((dx / (d || 1)) * v - c.vx) * e;
    c.vy += ((dy / (d || 1)) * v - c.vy) * e;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.speed = Math.hypot(c.vx, c.vy);
    // the mirrors are the walls
    if (w.M0.round) {
      const out = Math.hypot(c.x, c.y) / (w.M0.round - c.unit);
      if (out > 1) [c.x, c.y] = [c.x / out, c.y / out];
    } else
      for (const [nx, ny, wall] of w.walls ?? []) {
        const over = c.x * nx + c.y * ny - wall + c.unit;
        if (over > 0) [c.x, c.y] = [c.x - nx * over, c.y - ny * over];
      }
  };
  const turnAbout = (c, dt) => {
    if (c === fetch) {
      if (job !== 'rest' && job !== 'chase' && job !== 'back') c.face = -1;
      else if (Math.abs(c.vx) > 22 * w.U) c.face = Math.sign(c.vx);
      else if (job === 'rest') c.face = -1;
    }
    c.side += clamp(c.face - c.side, -dt * 7, dt * 7);
    if (Math.abs(c.side) < 0.12) c.side = 0.12 * c.face;
    // nose up going up, nose down going down, and carried round a little when the tube turns
    const lean =
      c === fetch ? clamp(c.vy / (110 * w.U), -0.6, 0.6) * c.face * (c.speed > 20 ? 1 : 0) : c.vx * 0.003;
    c.w += (0 - c.w) * Math.min(1, dt * 1.6);
    c.a += (c.w - w.om * 0.35) * dt;
    if (Math.abs(c.w) < 2.5) {
      c.a -= Math.round(c.a / TAU) * TAU;
      c.a += (lean - c.a) * Math.min(1, dt * 3);
    }
  };
  const limbs = (c, dt) => {
    if (w.t > c.until) c.pose = c === fetch && c.speed > 26 * w.U ? 'swim' : 'float';
    const { eyes, ...to } = POSES[c.who][c.pose]?.(w.t, c) ?? POSES[c.who].swim(w.t * 1.6, c);
    const blink = (w.t + (c === fetch ? 1.7 : 0)) % 4.3 < 0.13;
    c.eyes = eyes || (blink && !w.stillLife ? 'shut' : 'open');
    for (const [name] of JOINTS[c.who]) {
      const now = c.angles[name] ?? 0;
      c.angles[name] = now + ((to[name] ?? 0) - now) * Math.min(1, dt * 9);
    }
    hang(c);
  };

  return {
    who: both,
    find: (t) => both.find((c) => c.thing === t),
    parts: (t) => parts(both.find((c) => c.thing === t)),
    glow: () => glow,
    step(dt) {
      since += dt;
      const home = w.cur === 0 || w.cur === w.secs.length - 1 || w.aim; // the name needs the room to itself
      for (const c of both) {
        const t = c.thing,
          at = home ? null : nest(c);
        t.away = home || at.none || t.shut;
        t.in = !t.away;
        t.size =
          c.thing.base * w.U * (w.homes[c.who] ? Math.min(1.5, w.homes[c.who].h / 2 / t.base / w.U) : 1);
        if (!c.unit) hang(c);
      }
      if (prize && (prize.home || !prize.in)) {
        letGo();
        go('rest');
      }
      JOBS[job]();
      const bob = (c, k) => ({
        x: Math.sin(w.t * 0.9 + k) * 5 * w.U,
        y: Math.sin(w.t * 1.3 + k * 2) * 6 * w.U,
      });
      for (const c of both) {
        const to = home ? c : c === fetch ? wanted() : nest(botch),
          float = c === fetch && job !== 'rest' ? { x: 0, y: 0 } : bob(c, c === fetch ? 2 : 0);
        swim(c, { x: to.x + float.x, y: to.y + float.y }, dt, 2.2);
        turnAbout(c, dt);
        limbs(c, dt);
      }
      rot(botch.stone.m, 0.2 * dt, 0.7 * dt, 0);
      const s = botch.stone.col,
        most = Math.max(...s),
        tint = botch.thing.away ? [1, 1, 1] : s.map((v) => mix(1, v / most, 0.42) * 1.12);
      glow = glow.map((v, i) => v + (tint[i] - v) * Math.min(1, dt * 0.9));
    },
    // the chamber has moved things about; these two move themselves
    settle() {
      for (const c of both) {
        Object.assign(c.thing, { x: c.x, y: c.y, grab: { x: c.x, y: c.y } });
      }
      if (prize?.grab) Object.assign(prize, prize.grab);
    },
    welcome() {
      // Fetch may be carrying a gem across the glass. Make room for a
      // new centrepiece and let them both admire it before the next run.
      letGo();
      go('rest');
      strike(botch, 'cheer', 1.3);
      strike(fetch, 'proud', 1.3);
      if (still) this.arrive();
    },
    arrive() {
      nests = {};
      letGo();
      go('rest');
      // Travel between rooms while the words are out, never across a line of type.
      if (w.M0)
        for (const c of both) {
          const { x, y } = nest(c);
          Object.assign(c, { x, y, vx: 0, vy: 0, speed: 0, w: 0, a: 0 });
          Object.assign(c.thing, { x, y, grab: { x, y } });
        }
    },
    touch(t) {
      const c = both.find((k) => k.thing === t);
      if (c === botch) {
        strike(c, 'wave', 2.1);
        w.noise('hello', { pan: c.x / w.W });
      } else {
        strike(c, 'proud', 1.4);
        c.w = -c.face * 9;
        w.noise('bark', { pan: c.x / w.W });
      }
    },
    brace() {
      letGo();
      go('rest');
      strike(botch, 'brace', w.fuse + 0.1);
      strike(fetch, 'cower', w.fuse + 0.1);
    },
    toss(from) {
      for (const c of both) {
        const [dx, dy] = [c.x - from.x, c.y - from.y],
          d = Math.hypot(dx, dy) + 40;
        c.vx += (dx / d) * 420 * w.U;
        c.vy += (dy / d) * 420 * w.U;
        c.w = (dx > 0 ? 1 : -1) * 8;
        c.tossed = w.t + 0.7;
        strike(c, c === botch ? 'cheer' : 'proud', 2.6);
      }
    },
  };
}
