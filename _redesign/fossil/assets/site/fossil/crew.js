/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch do all day. He cleans the studio's bomb, with a hammer. The dog digs out letters, puts them where they
// belong, and later buries them again.
import { TAU, clamp, mix, smooth } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { towards } from '../kit/mascot.js';
import { makeBotch, tapped } from './botch.js';
import { makeFetch } from './dog.js';
import { hand, inTag, puff, spray, strike } from './hands.js';
import { absent, bury, fly, holeOf, lateOnes, lift, placed, slotOf, taken } from './letters.js';
import { say } from './sound.js';
import { any, loose, over, still } from './stage.js';
import { dig } from './state.js';

const TILT = 0.58; // you look down into the trench, and they look up at you
const botch = makeBotch(over);
const dog = makeFetch(over);
for (const p of [botch, dog]) {
  p.group.rotation.order = 'XYZ';
  p.group.userData.keep = true;
  loose.add(p.group);
}
const P = V();
const at = { x: 0, y: 0, face: 0.5, size: 100, work: null }; // the dog, in units of the page
const home = { x: 0, y: 0 };
const aside = { x: 0, y: 0 }; // where the dog sits while another app’s mark lies in the middle
const seat = () => (dig.word?.mark ? aside : home);
const him = { x: 0, y: 0, face: 0, size: 100, wave: 0, joy: 0, burst: -1 };

/* ---- where they stand ---- */
export function layCrew() {
  const b = dig.bom;
  const w = dig.word;
  him.size = b.R * 0.95;
  him.x = b.x + b.R * 2.26; // on the soil beside the badge: an orange robot on orange enamel is hard to find
  him.y = b.y + b.R * 1.36;
  // and never on top of the words next to him
  for (const g of dig.tagged)
    if (g.x > b.x && Math.abs(g.y - him.y + him.size) < g.h / 2 + him.size)
      him.x = Math.min(him.x, g.x - g.w / 2 - him.size * 0.98);
  if (w) {
    at.size = clamp(w.a * 1.5, 62, 118);
    home.x = w.s.x + w.s.w * 0.06;
    home.y = w.s.y + w.s.h * 0.49;
    aside.x = w.s.x + w.s.w * 0.4;
    aside.y = home.y;
  } else {
    at.size = him.size * 0.9;
    home.x = b.x - b.R * 1.1;
    home.y = b.y + b.R * 1.05;
  }
  if (at.work && !still) return;
  at.x = seat().x;
  at.y = seat().y;
  for (const p of [botch, dog]) p.pose(p === botch ? 'tap' : 'sit', { snap: true });
}

/* ---- the dog's work, a step at a time ---- */
function* wait(s) {
  while (s > 0) s -= yield;
}
let trail = 0;
// to a place. With `m`, he pushes it along in front of his nose
function* go(x, y, m = null, speed = 330) {
  dog.pose('trot');
  for (;;) {
    const [dx, dy] = [x - at.x, y - at.y];
    const l = Math.hypot(dx, dy);
    if (l < 3) return;
    const dt = yield;
    const d = Math.min(l, dt * speed * (m ? 0.7 : 1));
    at.x += (dx / l) * d;
    at.y += (dy / l) * d;
    if (l > 12) at.want = Math.atan2(dx, dy);
    trail += d;
    if (m) {
      const [mx, my] = [at.x + Math.sign(dx) * nose(), at.y - at.size * 0.02];
      m.position.x = mx;
      m.position.y = -my;
      m.rotation.z += Math.sin(dig.t * 21) * 0.012;
      strike(0, mx, my, dx, dy, dig.word.a * 0.5, 0.5);
      if (any() < dt * 30) spray(mx, my, dx, dy, 2, 130);
    }
    if (trail > at.size * 0.24) {
      trail = 0;
      const side = any() < 0.5 ? -1 : 1;
      dig.G.touch(3, at.x, at.y + side * at.size * 0.07, dx, dy, at.size * 0.16, 0.6);
    }
  }
}
const nose = () => at.size * 0.78 + dig.word.a * 0.42;
// `back`: which way the sand goes
function* scratch(x, y, back, s) {
  dog.pose('dig');
  at.want = -back * 1.3;
  while (s > 0) {
    const dt = yield;
    s -= dt;
    if (any() < dt * 34) spray(x, y, back, -0.35, 6, 330, undefined, 1.5);
    if (any() < dt * 12) dig.G.touch(1, x + (any() - 0.5) * 20, y, -back, 0.1, dig.word.a * 0.5, 0.6, 5);
    if (any() < dt * 9) {
      puff(x + back * at.size * 0.4, y, 1, 90);
      say.dig();
    }
  }
}
function* digThemOut() {
  const w = dig.word;
  const hurry = lateOnes() > 2 ? 1.5 : 1;
  for (let m = absent(); m; m = absent()) {
    const h = holeOf(m);
    yield* go(h[0] + at.size * 0.62, h[1] + at.size * 0.12, null, 330 * hurry);
    yield* scratch(h[0], h[1], 1, 1.25 / hurry);
    // out it comes, and he pushes it to where it is missing
    const y = h[1] + at.size * 0.1;
    fly(m, [at.x - nose(), y, w.a * 0.24, 0, 0.08], 0.42, 60);
    while (m.fly) yield;
    lift(m);
    const s = slotOf(m);
    yield* go(s[0] + nose(), y, m, 330 * hurry);
    dog.pose('stand');
    yield* wait(0.12);
    fly(m, s, 0.5, 120, { turns: 1 });
    say.bark();
    while (m.fly) yield;
    placed();
  }
  at.joy = 3;
  yield* go(seat().x, seat().y);
  at.want = 0.5;
}
function* buryThemAgain() {
  const w = dig.word;
  for (let k = lateOnes(); k > 0; k--) {
    const m = w.tiles[w.tiles.length - lateOnes() + k - 1];
    const [s, h] = [slotOf(m), holeOf(m)];
    const y = h[1] + at.size * 0.1;
    const right = h[0] > s[0];
    const q = right ? -1 : 1;
    yield* go(s[0] + q * nose(), y);
    at.want = -q * 1.3;
    dog.pose('scold');
    say.bark();
    fly(m, [s[0], y, w.a * 0.24, 0, 0.1], 0.5, 40);
    while (m.fly) yield;
    lift(m);
    yield* go(h[0] + q * nose(), y, m);
    taken();
    fly(m, h, 0.35, 14);
    while (m.fly) yield;
    // hind legs first, nobody saw anything
    yield* go(h[0] - q * at.size * 0.1, y - at.size * 0.05);
    at.want = q * 1.3;
    yield* scratch(at.x + q * at.size * 0.4, y, -q, 0.5);
    dig.G.touch(5, h[0] + w.a * 0.1, h[1] + w.a * 0.1, 0, 1, w.a * 0.6, 1, 13);
    puff(h[0], h[1], 3, 80);
  }
  yield* go(seat().x, seat().y);
  at.want = 0.5;
  bury(0.4);
}
// a brush that moves is a stick, as far as he is concerned
function* chase() {
  while (hand.on && hand.idle < 0.8 && roams(hand.x, hand.y)) {
    const [x, y] = [hand.x + (hand.x > at.x ? -1 : 1) * at.size * 0.9, hand.y + at.size * 0.2];
    if (Math.hypot(x - at.x, y - at.y) > 26) {
      const steps = go(x, y, null, 420);
      for (let i = 0; i < 12; i++) {
        const dt = yield;
        if (steps.next(dt).done) break;
      }
    } else {
      dog.pose('bow');
      at.want = hand.x > at.x ? 1 : -1;
      yield;
    }
  }
  at.joy = Math.max(at.joy, 0.8);
  yield* wait(1.4);
  yield* go(seat().x, seat().y);
  at.want = 0.5;
}
const roams = (x, y) => {
  const s = dig.word?.s;
  return !!s && Math.abs(x - s.x) < s.w * 0.55 && y > s.y - s.h * 0.1 && y < s.y + s.h * 0.55 && !inTag(x, y);
};
at.joy = 0;
at.want = 0.5;
at.fear = 0;
at.scold = 0;

/* ---- for the others ---- */
export const crew = (dig.crew = {
  botch,
  dog,
  at,
  him,
  fetchAll() {
    if (at.fear || !absent()) return;
    at.work = digThemOut();
    at.work.next();
  },
  buryAll() {
    if (at.fear) return;
    at.work = buryThemAgain();
    at.work.next();
  },
  drop() {
    const { x, y } = seat();
    if (at.fear || (!at.work && Math.hypot(at.x - x, at.y - y) < 4)) return;
    if (still) {
      Object.assign(at, { x, y, work: null });
      return;
    }
    at.work = go(x, y);
    at.work.next();
  },
  cheer() {
    at.joy = 3.4;
    him.joy = him.burst < 0 ? 3 : 0;
    say.bark();
  },
  scold() {
    at.scold = 0.6;
    say.bark();
  },
  brace() {
    him.fear = true;
    at.work = null;
    at.fear = 9;
  },
  // the blast. He was never one piece, and now it shows
  burst() {
    him.fear = false;
    if (still) return;
    him.burst = 0;
    at.fear = 1.5;
    fling();
  },
  poke(x, py) {
    const q = him.size;
    if (Math.abs(x - him.x) < q * 0.62 && py < him.y + q * 0.2 && py > him.y - q * 1.75) {
      him.wave = 2.4;
      say.hello();
      return true;
    }
    if (Math.abs(x - at.x) < at.size * 0.6 && py < at.y + at.size * 0.3 && py > at.y - at.size * 1.3) {
      at.joy = 1.6;
      say.bark();
      return true;
    }
    return false;
  },
});

/* ---- Botch in pieces ---- */
const pieces = ['skull', 'trunk', 'armL', 'armR', 'legL', 'legR', 'antenna'];
const lost = {};
function fling() {
  pieces.forEach((name, i) => {
    const a = (i / pieces.length) * TAU + 0.5 + any() * 0.5;
    const l = 1.0 + any() * 0.7;
    lost[name] = {
      x: Math.cos(a) * l * 1.15,
      y: Math.sin(a) * l * 0.8 + 0.1,
      spin: (any() - 0.5) * 9,
      tip: (any() - 0.5) * 2,
    };
  });
  // his head comes down where it can see
  Object.assign(lost.skull, { x: 0.25, y: -0.75, spin: 0.5, tip: 0 });
}
// what sits where when he puts himself together without looking
const WRONG = {
  skull: [0, -0.62, 0.05, Math.PI],
  trunk: [0, 0.72, 0, 0],
  armL: [0.22, -0.42, 0, 0],
  armR: [-0.22, -0.42, 0, 0],
  legL: [-0.24, 0.45, 0, -1.2],
  legR: [0.24, 0.45, 0, 1.2],
  antenna: [0, 0, 0, 0],
};
const OFF = [0, 0.75, 2.5, 3.5, 5.1, 5.75]; // flying, lying, coming back, wrong, and right
function apart(dt) {
  const t = (him.burst += dt);
  const [, down, back, wrong, notice, done] = OFF;
  const out = smooth(0, down, t) * (1 - smooth(back, wrong, t));
  const odd = smooth(back, wrong, t) * (1 - smooth(notice, done, t));
  const arc =
    t < down
      ? Math.sin((t / down) * Math.PI) * 1.4
      : t > back && t < wrong
        ? Math.sin(((t - back) / (wrong - back)) * Math.PI) * 0.7
        : 0;
  for (const name of pieces) {
    const j = botch.joints[name];
    const [l, w] = [lost[name], WRONG[name]];
    const h = j.userData.home;
    j.position.set(
      h.x + l.x * out + w[0] * odd,
      h.y + l.y * out + w[1] * odd + arc * 0.3,
      h.z + arc + (name === 'skull' ? 0.25 * out : 0) + w[2] * odd,
    );
    j.rotation.z = l.spin * out + w[3] * odd;
    if (out > 0) j.rotation.x = l.tip * out;
  }
  if (t > wrong && !him.oops) {
    him.oops = true;
    say.knock(1);
  }
  if (t > done) {
    him.burst = -1;
    him.oops = false;
    him.joy = 2.6;
    for (const name of pieces) botch.joints[name].position.copy(botch.joints[name].userData.home);
    say.hello();
    say.rattle();
  }
}

/* ---- every frame ---- */
const visitor = (p) => {
  if (hand.on && hand.idle < 6 && !still) P.set(hand.x, -hand.y, 220);
  else P.set(p.group.position.x, p.group.position.y - 60, 900);
  return P;
};
let struck = false;
export function crewing(dt) {
  const w = dig.word;
  const near = Math.abs(him.y - dig.y - dig.H / 2) < dig.H * 1.3;
  botch.group.visible = dog.group.visible = near;
  if (!near) return;
  const b = dig.bom;
  for (const k of ['joy', 'wave']) him[k] = Math.max(0, him[k] - dt);
  for (const k of ['joy', 'fear', 'scold']) at[k] = Math.max(0, at[k] - dt);

  /* Botch */
  const busy = !b.gone && b.t < 0;
  const way = him.fear
    ? 'brace'
    : him.joy > 0
      ? 'cheer'
      : him.wave > 0
        ? 'wave'
        : him.burst >= 0
          ? 'stand'
          : busy && (dig.t + 4) % 17 < 12.5
            ? 'tap'
            : 'mug';
  botch.pose(way, { snap: still });
  him.face = mix(him.face, way === 'tap' ? -0.42 : way === 'brace' ? 0.3 : -0.12, 1 - Math.exp(-dt * 7));
  botch.group.position.set(him.x, -him.y, 4);
  botch.group.rotation.set(TILT, him.face, 0);
  botch.group.scale.setScalar(him.size);
  if (way === 'tap') {
    P.set(b.x, -b.y, 0);
    const hit = tapped(botch.t);
    if (hit > 0.92 && !struck && !still) {
      say.tap(0.8 + any() * 0.4);
      for (let i = 0; i < 2; i++) spray(him.x - him.size * 0.7, him.y - him.size * 0.3, -1, -0.4, 1, 160);
    }
    struck = hit > 0.6;
    botch.look(-0.25, -0.1);
  } else towards(botch, visitor(botch));
  botch.feel(him.burst > OFF[3] && him.burst < OFF[4] && (him.burst * 2.4) % 2 < 1 ? 'shut' : null);
  botch.tick(still ? 0.02 : dt);
  botch.joints.tool.visible = way === 'tap';
  if (him.burst >= 0) apart(dt);

  /* Fetch */
  if (at.work && !at.fear && at.work.next(dt).done) at.work = null;
  if (!at.work) {
    if (
      !still &&
      w &&
      !at.fear &&
      hand.on &&
      hand.idle < 0.2 &&
      Math.hypot(hand.vx, hand.vy) > 160 &&
      roams(hand.x, hand.y) &&
      !(w.dwell > 2)
    ) {
      at.work = chase();
      at.work.next();
    }
    dog.pose(at.fear ? 'hide' : at.scold ? 'scold' : at.joy ? 'bow' : 'sit', { snap: still });
    if (!at.fear) at.want = at.scold ? -0.7 : 0.45;
  }
  at.face +=
    Math.atan2(Math.sin(at.want - at.face), Math.cos(at.want - at.face)) *
    (still ? 1 : 1 - Math.exp(-dt * 10));
  dog.group.position.set(at.x, -at.y, 4);
  dog.group.rotation.set(TILT, at.face, 0);
  dog.group.scale.setScalar(at.size);
  if (dog.now === 'dig') dog.look(0, 0);
  else towards(dog, visitor(dog));
  dog.tick(still ? 0.02 : dt);
}
// bones from the sky. He takes one home
export function treat(x, py) {
  if (at.work || at.fear || !dig.word || !roams(x, py)) return;
  at.work = (function* () {
    yield* go(x, py);
    at.joy = 2;
    say.bark();
    yield* go(seat().x, seat().y);
  })();
  at.work.next();
}
