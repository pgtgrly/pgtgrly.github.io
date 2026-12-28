/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second act: the studio. Botch drums, Fetch brings a light, and its mark goes off and changes the game's word. For any other app they clear the stage and a shield with its picture comes down.
import { clamp, mix, smooth as ease } from '../kit/shape.js';
import { game, guest, tiles } from '../speller.js';
import { apps } from '../apps.js';
import { Botch, STANDS } from '../cast/botch.js';
import { Fetch } from '../cast/fetch.js';
import { penguin } from '../cast/beasts.js';
import { shoe } from '../cast/demon.js';
import { shield, SHIELD } from '../cast/shield.js';
import { near, settle } from './common.js';
import { Bomb } from './bomb.js';
import { Letters } from './letters.js';
import { Burst } from './burst.js';
import { Errand } from './errand.js';

const HOIST = 3.2; // how far off the cloth something is when it has been drawn up
const featured = () => apps.app === game && Boolean(tiles.length);

// Fizz belongs to the letters: he waits under them, waves at them, and jumps when they go
function stepGuest(w, m, dt) {
  const F = m.fizz,
    gone = m.bomb.does === 'gone',
    q = m.bomb.since(w),
    jump = gone && q < 0.9 ? Math.sin((q / 0.9) * Math.PI) : 0,
    wave = Math.sin(w.t * 9),
    glad = m.letters.cheer;
  settle(F, m.fx, m.fy + jump * 1.1 * F.scale + Math.abs(wave) * 0.05 * glad, dt, jump ? 14 : 5);
  F.turnTo = Math.PI;
  F.a = Math.sin(w.t * 2.1) * 0.05 + wave * 0.05 * glad;
  F.set('wr', wave * 0.4 * glad, 20)
    .set('wl', -wave * 0.4 * glad, 20)
    .set('fr', mix(-0.5, -2.4 + wave * 0.3, Math.max(jump, glad)), 12)
    .set('fl', mix(0.35, 2.4 - wave * 0.3, Math.max(jump, glad)), 12);
}
// the shields come down on their rods and swing a little
function stepShields(w, m, dt) {
  for (const s of m.shields.values()) {
    const here = apps.app === s.app,
      P = s.puppet;
    if (!here) {
      s.on = 0;
      P.show = false;
      continue;
    }
    const motion = s.app.motion,
      fall = motion === 'pour',
      arc = motion === 'orbit',
      pull = motion === 'attract';
    s.on = w.still ? 1 : near(s.on, 1, 10, dt);
    s.v += (-s.swing * 26 - s.v * 4.3) * dt;
    s.swing += s.v * dt;
    P.show = true;
    const a = 1 - s.on;
    P.lift = a * 0.35;
    P.fade = ease(0, 0.5, s.on);
    P.scale = m.shieldAt.k * (1 - a * 0.22);
    P.x = m.shieldAt.x + s.swing * 0.39 + (pull ? s.dir * a * 0.7 : 0);
    P.y = m.shieldAt.y + a * (fall ? 1.4 : 0.6);
    P.a = s.swing * (arc ? 0.62 : 0.27) - s.dir * a * (arc ? 1.28 : 0.35);
  }
}

export const studio = {
  make() {
    const bomb = new Bomb(),
      letters = new Letters(),
      burst = new Burst(),
      botch = new Botch(),
      fetch = new Fetch({ carries: { shoe: shoe() } }),
      fizz = guest === 'fizz' ? penguin() : null;
    return {
      bomb,
      letters,
      burst,
      botch,
      fetch,
      fizz,
      errand: new Errand(fetch),
      shields: new Map(), // one for each app that has been looked at
      on: 1, // the bomb and the letters have the stage
      blown: 0, // how hard Botch has just been blown back
      all: [...letters.all, ...burst.out, bomb.puppet, ...(fizz ? [fizz] : []), botch, fetch, ...burst.puffs],
    };
  },
  lay(w, m, S) {
    // from left to right: Botch, Fetch, the bomb, and the guest if there is one. Everybody stands clear of the others
    const { phone, floor } = w,
      u = S.w / 9.7, // the places below are for a stage of this many units
      size = phone ? Math.min(u, (S.top - floor) / 4.65) : u,
      k = size * (m.fizz ? 0.7 : 0.82),
      x = S.x0 + u * (m.fizz ? 5.98 : 6.5),
      b = m.botch,
      f = m.fetch;
    m.bomb.lay(S, k, floor, x);
    // Leave the fuse a clear lane above the right shoulder, even with
    // the sign filling the upper half of a small phone.
    const rack = phone ? { ...S, cx: S.cx - S.w * 0.12, w: S.w * 0.76 } : S;
    m.letters.lay(
      rack,
      S.k * (phone ? 1 : 1.06),
      phone ? Math.min(S.top - (S.top < -1.5 ? 0.66 : 0.5), m.bomb.y + 4.3 * k) : 2.85,
    );
    m.burst.lay(S.k);
    b.scale = f.scale = size * 0.8;
    m.bx = S.x0 + u * 1.4;
    m.by = floor + (STANDS / 100) * b.scale;
    m.errand.lay(
      {
        home: S.x0 + u * 3.2,
        hides: m.bx - 0.7 * b.scale,
        left: S.x0 - 1.9 * f.scale,
        right: S.x1 + f.scale,
      },
      floor - 0.12,
    );
    if (m.fizz) {
      m.fizz.scale = size * 0.9;
      m.fx = S.x0 + u * 8.8;
      m.fy = floor + 0.32 * m.fizz.scale;
    }
    const high = (phone ? S.top - 0.1 : 3.95) - floor;
    m.shieldAt = {
      x: S.x0 + u * 6.65,
      y: floor + high * 0.5 + (phone && S.top < -1.5 ? -0.23 : 0.1),
      k: Math.min(high / 2 / (SHIELD + 0.12), (u * 2.95) / SHIELD),
    };
    if (m.set) return;
    m.set = true;
    Object.assign(m.bomb.puppet, { x: m.bomb.x, y: m.bomb.y });
    Object.assign(b, { x: m.bx, y: m.by });
    Object.assign(f, { x: m.errand.at.home, seen: m.errand.at.home, y: m.errand.ground });
    if (m.fizz) Object.assign(m.fizz, { x: m.fx, y: m.fy });
    m.letters.all.forEach((p, i) => (p.x = m.letters.home(i)));
  },
  enter(w, m) {
    m.bomb.mend(w);
    this.show(w, m);
  },
  /** Another app has been asked for: its shield is cut and let down. */
  show(w, m, { d = 1 } = {}) {
    const { app } = apps;
    if (app && !featured() && !m.shields.has(app)) {
      // Retain the live cast and a few recently used hides. These textures
      // are ours alone, so a longer catalogue cannot keep growing the atlas.
      if (m.shields.size === 5) {
        const [key, entry] = m.shields.entries().next().value;
        for (const n of entry.puppet.list) w.light.drop(n.piece);
        m.all.splice(m.all.indexOf(entry.puppet), 1);
        m.shields.delete(key);
      }
      const puppet = w.need(shield(app, apps.at));
      m.shields.set(app, { app, puppet, on: 0, swing: 0, v: 0 });
      m.all.splice(m.all.indexOf(m.botch), 0, puppet);
    }
    const s = m.shields.get(app);
    if (s) {
      m.shields.delete(app);
      m.shields.set(app, s);
      Object.assign(s, { dir: d, v: w.still ? 0 : 2.2 * d, swing: 0, on: w.still ? 1 : 0.38 });
    }
    m.on = featured() ? 1 : 0;
    if (!m.on) {
      for (const p of m.burst.out) p.show = false;
      for (const p of m.burst.puffs) p.show = false;
    }
    m.letters.all.forEach((p, i) => {
      p.flight = null;
      p.x = m.letters.home(i);
      p.y = m.letters.y + (w.still ? 0 : 0.32);
      p.show = Boolean(m.on && i < m.letters.many);
    });
    m.botch.roll = 1;
    w.say('hoist', m.shieldAt?.x);
  },
  light(w, m) {
    if (featured()) m.bomb.light(w);
  },
  poke(w, m, P) {
    if (P === m.bomb.puppet) {
      this.light(w, m);
      return true;
    }
    if (P === m.botch) {
      Object.assign(P, { roll: 1, glee: 1 });
      w.say('hello', P.x);
    }
    if (P === m.fetch) {
      P.glee = 1;
      m.errand.called();
      w.say('bark', P.x);
    }
    return false; // and he jumps
  },
  play(w, m, dt) {
    const { bomb, letters, botch } = m,
      here = featured();
    m.on = near(m.on, here ? 1 : 0, here ? 3.2 : 5, dt);
    if (!here && bomb.does !== 'dance') bomb.mend(w);
    if (!here) bomb.at = w.t;
    bomb.step(w, dt, (D) => this.bang(w, m, D));
    const q = bomb.does === 'gone' ? bomb.since(w) : 99;
    letters.step(w, dt, q, !here);
    m.burst.step(w, dt);
    if (m.fizz) stepGuest(w, m, dt);
    stepShields(w, m, dt);
    for (const P of [bomb.puppet, ...(m.fizz ? [m.fizz] : [])]) {
      P.show = here && m.on > 0.01;
      P.lift = (1 - m.on) * HOIST;
      P.fade = ease(0, 0.6, m.on);
    }
    // Botch keeps the beat, and rolls the drum while the fuse burns
    if (bomb.does === 'swell') botch.roll = Math.max(botch.roll, 0.4);
    m.blown = near(m.blown, 0, 2.6, dt);
    settle(botch, m.bx - m.blown * 0.5, m.by + Math.max(...w.hits) * 0.05, dt, 9);
    botch.live(dt, w.t, {
      beats: w.hits,
      look: here ? 0 : -1,
      back: m.blown,
      cheer: clamp(ease(5.2, 5.7, q) - ease(6, 6.3, q)),
    });
    m.errand.step(w, dt, here ? bomb : null, here ? 0 : 1);
  },
  bang(w, m, D) {
    w.flash = 1;
    w.quake = 1;
    w.shake?.(1.5);
    w.say('bang', D.x);
    m.letters.scatter(D);
    m.burst.go(w, D);
    m.blown = 1;
    m.botch.throwMug();
  },
};
