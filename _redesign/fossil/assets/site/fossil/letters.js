/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the featured game. The first ones lie there to be taken; the late ones are still in the ground, until Fetch
// digs them out or the bomb does. When the visitor looks at another app, sand runs over them and that app's mark comes up.
import * as T from '../kit/three.min.js';
import { at } from '../kit/geo.js';
import { TAU, clamp, mix, smooth } from '../kit/shape.js';
import { apps } from '../apps.js';
import { game, guest, mixed, tiles as word } from '../words.js';
import * as made from './tools.js';
import { puff, spray, strike } from './hands.js';
import { later } from './moves.js';
import { put, spotOf } from './plan.js';
import { say } from './sound.js';
import { PI, any, loose, lying, onGround, over, still } from './stage.js';
import { dig } from './state.js';
import { markOf, tile } from './tiles.js';

const WAITS = 3.2; // seconds until Fetch goes for the late letters without being asked
const STAYS = 15; // and how long the whole word lies there
const CLAY = 2; // the layer they lie in
const first = word.filter((t) => !t.late).length;
const spells = (app) => app === game && word.length > 0;
const cut = new Map(); // tiles are made once
let shown = spells(apps.app);

/* ---- where they lie ---- */
const pose = (m, p) => {
  m.position.set(p[0], -p[1], p[2]);
  m.rotation.set(p[3], p[3] * 0.6, p[4]);
  m.scale.setScalar(1);
};
export function layLetters() {
  const s = spotOf('word');
  if (!s) return;
  const old = dig.word;
  const n = Math.max(word.length, 3);
  const a = Math.min((s.w * 0.97) / (n * 1.1), s.h * 0.29, 108);
  const up = s.y - s.h * 0.29;
  const slots = word.map((_, i) => [
    s.x + (i - (n - 1) / 2) * a * 1.1,
    up,
    a * 0.2,
    0,
    (i - (n - 1) / 2) * 0.012,
  ]);
  const late = word.length - first;
  // the late ones are near, and deep: only a corner looks out
  const holes = word
    .slice(first)
    .map((_, j) => [
      s.x + s.w * (late > 1 ? mix(0.12, 0.42, j / (late - 1)) : 0.27),
      s.y + s.h * (0.2 + (j % 2) * 0.05),
      -a * 0.235 + 2,
      0.03,
      0.35 - j * 0.75,
    ]);
  const w = (dig.word = {
    s,
    a,
    up,
    slots,
    holes,
    out: old?.out ?? 0, // how many of the late ones have been dug up
    order: old?.order ?? word.map((t) => t.i),
    whole: old?.whole ?? 0,
    sort: 0,
    dwell: 0,
    bangs: old?.bangs ?? 0,
    joy: 0,
  });
  w.tiles = word.map(({ letter, late: l }, i) => {
    const key = `${letter}${l}`;
    if (!cut.has(key)) cut.set(key, tile(letter, !l));
    const m = put(at(cut.get(key).clone(), 0, 0, 0, 0, 0, 0, a), 0, 0);
    Object.assign(m, { i, late: l, letter: true });
    return m;
  });
  w.mark = null;
  settle();
  layFizz(s);
}
// where tile m belongs right now
const homeOf = (m) => {
  const w = dig.word;
  if (m.i >= first + w.out) return w.holes[m.i - first];
  return w.slots[w.order.indexOf(m.i)];
};
function settle() {
  const w = dig.word;
  for (const m of w.tiles) {
    m.fly = null;
    const p = homeOf(m);
    pose(m, p);
    m.visible = shown;
    rest(m);
  }
  const app = apps.app;
  if (w.mark) {
    w.mark.parent.remove(w.mark);
    w.mark.geometry.dispose();
    w.mark = null;
  }
  if (!shown && app) {
    const high = Math.min(w.s.h * 0.66, w.s.w * 0.7);
    w.mark = put(
      at(markOf(app), 0, 0, 0, 0.04, -0.03, -0.07, high),
      w.s.x - w.s.w * 0.06,
      w.s.y - w.s.h * 0.1,
      0,
    );
  }
  dig.lost = true;
}
export const rest = (m) => {
  m.material = onGround;
  lying.add(m);
  dig.lost = true;
};
export const lift = (m) => {
  if (m.material === over) return;
  m.material = over;
  loose.add(m);
  dig.lost = true;
};

/* ---- through the air ---- */
export function fly(m, to, dur, high, { turns = 0, via = null, wait = 0 } = {}) {
  if (still) {
    pose(m, to);
    return rest(m);
  }
  m.fly = {
    t: -wait,
    dur,
    high,
    turns,
    to,
    from: [m.position.x, -m.position.y, m.position.z, m.rotation.x, m.rotation.z],
    via,
  };
  lift(m);
}
function flying(m, dt) {
  const w = dig.word;
  const f = m.fly;
  f.t += dt;
  const k = clamp(f.t / f.dur);
  const e = f.via ? k : smooth(0, 1, k);
  const { from: a, to: b, via: v } = f;
  const z = 4 * f.high * k * (1 - k);
  const q = (i) =>
    v ? (1 - e) * (1 - e) * a[i] + 2 * e * (1 - e) * v[i] + e * e * b[i] : mix(a[i], b[i], e);
  m.position.set(q(0), -q(1), mix(a[2], b[2], k) + z);
  m.rotation.set(
    mix(a[3], b[3], k) + Math.sin(k * PI) * f.turns * 0.9,
    mix(a[3] * 0.6, b[3] * 0.6, k) + Math.sin(k * PI) * f.turns * 0.5,
    mix(a[4], b[4], k) + (1 - k) * f.turns * TAU,
  );
  m.scale.setScalar(1 + z / 640);
  if (k < 1) return;
  m.fly = null;
  pose(m, b);
  rest(m);
  const [x, py] = [m.position.x, -m.position.y];
  const hard = f.high > 200;
  if (b[2] > 0) for (let i = 0; i < 6; i++) strike(4, x, py, 0, 1, w.a * 0.95, 1, 12);
  puff(x, py, hard ? 9 : 3, hard ? 170 : 70);
  say.step(hard ? 0.9 : 0.4);
  if (hard) dig.shake = Math.max(dig.shake, 0.14);
}

/* ---- the word ---- */
export const absent = () => (shown ? dig.word.tiles[first + dig.word.out] : null);
export const slotOf = (m) => dig.word.slots[m.i];
export const holeOf = (m) => dig.word.holes[m.i - first];
export const lateOnes = () => word.length - first;
export const placed = () => {
  const w = dig.word;
  w.out++;
  if (absent()) return;
  party();
};
export const taken = () => dig.word.out--;
function party() {
  const w = dig.word;
  w.whole = STAYS;
  w.joy = 2.4;
  say.win();
  dig.crew?.cheer();
}
// everything at once, for a page that holds still
export function whole() {
  const w = dig.word;
  w.out = lateOnes();
  w.order = word.map((t) => t.i);
  w.whole = STAYS;
  settle();
}
// the blast throws all of them. They come down as some other word, and then see to that
export function scatter(c, slow) {
  const w = dig.word;
  if (!shown || !w.tiles.length) return;
  dig.crew?.drop();
  w.out = lateOnes();
  if (still) return whole();
  w.order = mixed(++w.bangs);
  w.tiles.forEach((m, i) => {
    const [dx, dy] = [m.position.x - c.x, -m.position.y - c.y];
    const l = Math.hypot(dx, dy) || 1;
    const far = dig.small ? 150 : 330;
    const via = [
      clamp(m.position.x + (dx / l) * far + (any() - 0.5) * far, 40, dig.W - 40),
      clamp(-m.position.y + (dy / l) * far * 0.5, w.s.y - dig.H * 0.45, w.s.y + dig.H * 0.35),
    ];
    fly(m, homeOf(m), slow ? 5.2 + i * 0.15 : 2.1 + i * 0.22, slow ? 150 : 330 + any() * 160, {
      turns: slow ? 1 : 2 + (i % 3),
      via,
    });
  });
  w.whole = STAYS + 6;
  w.sort = slow ? 7 : 4;
  w.toss = 0;
}
// two letters change places, until the word is right
function sorted() {
  const w = dig.word;
  const i = w.order.findIndex((o, k) => o !== k);
  if (i < 0) return party();
  const j = w.order.indexOf(i);
  [w.order[i], w.order[j]] = [w.order[j], w.order[i]];
  for (const k of [i, j]) fly(w.tiles[w.order[k]], w.slots[k], 0.5, k === i ? 90 : 40);
  dig.crew?.scold();
  w.sort = 0.75;
}

// the places that have to be clean: the first letters, or all over another app's mark
function spots() {
  const w = dig.word;
  if (!w.mark) return w.slots.slice(0, first).map((p) => [p[0], p[1], w.a * 0.95]);
  const [x, y] = [w.mark.position.x, -w.mark.position.y];
  const L = Math.min(w.s.h * 0.66, w.s.w * 0.7) / 2;
  return [-0.75, -0.25, 0.25, 0.75].flatMap((i) =>
    [-0.7, 0, 0.7].map((j) => [x + i * L, y + j * L, L * 0.62]),
  );
}

/* ---- another app: sand over everything, and what the wind leaves is its mark ---- */
let turn = 0;
apps.on(({ app }) => {
  shown = spells(app);
  const w = dig.word;
  if (!w) return null;
  Object.assign(w, { whole: 0, sort: 0, dwell: -2.5, out: 0, order: word.map((t) => t.i) });
  dig.crew?.drop();
  const mine = ++turn;
  if (still) {
    settle();
    dig.crew?.drop();
    dig.show?.();
    return null;
  }
  const { s } = w;
  const n = dig.small ? 9 : 16;
  const cells = Array.from({ length: n }, (_, i) => [
    s.x + s.w * (((i * 0.618) % 1) - 0.5) * 1.02,
    s.y + s.h * ((i + 0.5) / n - 0.5) * 0.98,
  ]);
  say.dig();
  for (const [x, y] of cells)
    later(any() * 0.3, () => {
      dig.G.touch(5, x, y, 0, 1, s.w * 0.2, 1, 15);
      spray(x, y, any() - 0.5, any() - 0.5, 7, 150);
      puff(x, y, 1, 90);
    });
  later(0.42, () => {
    if (mine !== turn) return;
    settle();
    dig.crew?.drop();
    // then a gust, from left to right
    for (let i = 0; i < 14; i++)
      later(0.12 + i * 0.05, () => {
        const x = s.x + s.w * (i / 13 - 0.5) * 1.1;
        for (let j = 0; j < 3; j++) {
          const y = s.y + s.h * ((j + any()) / 3 - 0.5);
          dig.G.touch(6, x, y, 0, 1, s.h * 0.3, 0.6);
          spray(x, y, 1, any() - 0.5, 6, 420);
        }
        puff(x, s.y + (any() - 0.5) * s.h, 1, 120);
      });
    // and whatever belongs here now is blown quite clean
    for (const [i, [x, y, R]] of spots().entries())
      later(0.6 + i * 0.05, () => {
        for (let k = 0; k < 4; k++) later(k * 0.12, () => dig.G.touch(6, x, y, 0, 1, R * 1.25, 0.75));
        spray(x, y, 1, any() - 0.5, 5, 300);
        if (i % 3 === 0) puff(x, y, 1, 90);
      });
    later(1.5, () => shown && bury(1));
    say.rattle();
  });
  dig.wake();
  return new Promise((done) => setTimeout(done, 460));
});
// sand on the letters that nobody has found yet
export const bury = (deep = 1) => {
  const w = dig.word;
  if (!shown) return;
  w.holes.slice(w.out).forEach(([x, y], j) => {
    const q = j % 2 ? 1 : -1;
    dig.G.touch(5, x + q * w.a * 0.2, y + w.a * 0.22, 0, 1, w.a * 0.5, 1, 11 * deep);
  });
};

/* ---- Fizz makes an angel in the dust ---- */
function layFizz(s) {
  const w = dig.word;
  if (dig.fizz) loose.remove(dig.fizz);
  dig.fizz = null;
  if (guest !== 'fizz' || !word.length) return;
  const F = made.fizz();
  const f = Math.min(w.a * 0.62, 56);
  const g = new T.Group();
  const part = (q, x, y) => {
    const m = new T.Mesh(q, over);
    m.position.set(x, y, 0);
    g.add(m);
    return m;
  };
  w.f = f;
  w.at = [s.x - s.w * 0.4, s.y + s.h * 0.4];
  part(at(F.body, 0, -0.9, 0, 0, 0, 0, f), 0, 0);
  w.wings = [-1, 1].map((q) => {
    const m = part(at(F.wing.clone(), 0, 0, 0, 0, 0, 0, f), q * f * 0.42, f * 0.42);
    m.position.z = -3;
    m.side = q;
    return m;
  });
  g.position.set(w.at[0], -w.at[1], f * 0.5);
  dig.fizz = g;
  loose.add(g);
}
function fizzing(dt) {
  const w = dig.word;
  const g = dig.fizz;
  w.hop = Math.max(0, (w.hop || 0) - dt);
  if (w.toss != null) {
    w.toss += dt / 2.2;
    if (w.toss > 1) {
      w.toss = null;
      puff(w.at[0], w.at[1], 8, 130);
      say.knock(4);
    }
  }
  w.gone = still ? +!shown : mix(w.gone ?? +!shown, +!shown, 1 - Math.exp(-dt * 7));
  g.visible = Math.abs(w.s.y - dig.y - dig.H / 2) < dig.H && w.gone < 0.98;
  if (!g.visible) return;
  const [T0, t] = [w.toss, dig.t];
  const j = T0 != null;
  const h = Math.max(w.hop, w.joy);
  g.position.set(
    w.at[0] + (j ? Math.sin(T0 * PI) * dig.W * (dig.small ? 0.12 : 0.1) : 0),
    -w.at[1] + (j ? Math.sin(T0 * PI) * 60 : 0),
    w.f * 0.5 + Math.abs(Math.sin(t * 8)) * 40 * Math.min(1, h) + (j ? 1200 * T0 * (1 - T0) : 0),
  );
  g.scale.setScalar((1 + (j ? 1.7 * T0 * (1 - T0) : 0)) * (1 - w.gone));
  g.rotation.z = Math.sin(t * 0.8) * 0.05 + (j ? smooth(0, 1, T0) * TAU * 2 : 0);
  const a = 0.75 + 0.62 * Math.sin(t * (h || j ? 11 : 2.6));
  for (const m of w.wings) {
    m.rotation.z = m.side * a;
    if (still || h || j || any() > dt * 9) continue;
    const L = w.f * 0.8;
    dig.G.touch(
      2,
      g.position.x + m.position.x + Math.sin(m.rotation.z) * L,
      -(g.position.y + m.position.y - Math.cos(m.rotation.z) * L),
      0,
      1,
      w.f * 0.34,
      0.22,
    );
  }
}

/* ---- every frame ---- */
export function spelling(dt) {
  const w = dig.word;
  if (!w) return;
  for (const m of w.tiles) if (m.fly) flying(m, dt);
  w.joy = Math.max(0, w.joy - dt);
  if (dig.fizz) fizzing(dt);
  if (still) return;
  // the wind has just cleared this layer: cover the late ones again
  if (!w.hid && dig.opens[CLAY] > w.s.x + w.s.w * 0.5 + 640) {
    w.hid = true;
    bury();
  }
  const seen = Math.abs(w.s.y - dig.y - dig.H * 0.55) < dig.H * 0.5;
  const busy = w.tiles.some((m) => m.fly);
  if (!shown || busy) return;
  if (w.sort > 0) {
    w.sort -= dt;
    if (w.sort <= 0) sorted();
  } else if (w.whole > 0) {
    w.whole -= dt;
    if (w.whole <= 0) dig.crew?.buryAll();
  } else if (seen && dig.bom.t < 0 && !dig.bom.gone && !dig.crew?.at.work) {
    w.dwell += dt;
    if (w.dwell > WAITS) {
      w.dwell = -4;
      dig.crew?.fetchAll();
    }
  }
}
export function tapLetter(x, py) {
  const w = dig.word;
  if (!w) return false;
  const m = shown && w.tiles.find((o) => Math.hypot(o.position.x - x, o.position.y + py) < w.a * 0.6);
  if (m) {
    if (absent()) still ? whole() : dig.crew?.fetchAll();
    else if (!m.fly) fly(m, homeOf(m), 0.8, 90, { turns: 1 });
    return true;
  }
  const g = dig.fizz;
  if (g?.visible && Math.hypot(g.position.x - x, g.position.y + py) < w.f * 1.2) {
    w.hop = 1.4;
    say.knock(4);
    return true;
  }
  return false;
}
