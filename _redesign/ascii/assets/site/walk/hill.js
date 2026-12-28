/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands at the foot of the bomb: letter blocks that drop in, are blown off the hill and spell the longer word when they
// come back; or an app's mark, typed out from the top. And the bang itself.
import { clamp, mix, rng } from '../kit/shape.js';
import { apps } from '../apps.js';
import { calm } from '../page.js';
import { speller, spelling } from '../words.js';
import { INK } from '../inks.js';
import { ROW, ground } from '../place/ground.js';
import { BLOCK, MARK, block, mark } from '../place/hill.js';
import { HILLTOP } from './stops.js';

const GAP = 3.62; // from one block to the next
const ROOM = { wide: 15.2, tall: 12.4 }; // how long a word may get
const HEAD = { beside: 0.7, before: 3.6 }; // where a dog sits: next to the first one and out towards you
const SKY = 70; // where blocks wait until they are wanted
const AWAY = 45;
const FUSE = 1.9;
const LONGER = 16; // how long the longer word stays
const TYPES = 0.42; // the compositor types a new face from the top

// A little paper boat for the pair to print on an empty hill.
const boat = {
  motion: 'pour',
  mark: 'M4 54L50 70 96 54 77 87H23Z' + 'M15 53L46 10V63Z' + 'M52 16L86 53 52 63Z',
};

export function hill(w) {
  const { place, type } = w;
  const r = rng(8);
  const marks = new Map();
  let blocks = [];
  let app = apps.app ?? boat;
  let shown = 1; // how much of the mark is there
  let turn = 1;
  let size = 1;
  let burning = -1;
  let since = 99;
  let long = false;
  let back = 0;

  const first = speller,
    letters = spelling(first),
    empty = spelling(null);
  const word = () => (app === first ? letters : empty);
  const wanted = () => (word().after ? (long ? word().after : word().before).length : 0);
  function spell() {
    const { before, after } = word();
    blocks = [...after].map((letter, k) => {
      const g = block(place.stuff, letter, k >= before.length, k, w.tall);
      const there = k < before.length;
      const home = (k - (before.length - 1) / 2) * GAP;
      g.userData = { k, y: there ? 0 : SKY, vy: 0, home, off: 0, vx: 0, rot: 0, spin: 0, gone: 0 };
      place.scene.add(g);
      return g;
    });
  }
  const markOf = (one) => {
    if (!one || (one === first && letters.after)) return null;
    if (!marks.has(one)) {
      if (marks.size === 5) {
        const first = marks.keys().next().value;
        const old = marks.get(first);
        old.removeFromParent();
        old.traverse((o) => o.geometry?.dispose());
        marks.delete(first);
      }
      const g = mark(place.stuff, place.pages, one);
      place.scene.add(g);
      marks.set(one, g);
    }
    return marks.get(one);
  };
  if (word().after) spell();
  place.bang.g.visible = !!word().after;

  // a spot in the row: along it, and out towards you
  const spot = (along, out = 0) => {
    const [c, n] = [Math.cos(ROW.a), Math.sin(ROW.a)];
    const d = along + (w.tall ? 0.1 : 1.5);
    return [ROW.x + c * d + n * out, ROW.z - n * d + c * out];
  };
  const put = (g, along, up, out) => {
    const [x, z] = spot(along, out);
    g.position.set(x, ground(x, z) + up, z);
  };

  function fall(g, dt) {
    const u = g.userData;
    const n = wanted();
    const on = u.k < n;
    if (u.gone > 0) {
      // blown off: over the hill and out of sight, then dropped in again
      u.gone -= dt;
      u.vy -= 24 * dt;
      u.y += u.vy * dt;
      u.off += u.vx * dt;
      u.rot += u.spin * dt;
      if (u.gone > 0) return;
      Object.assign(u, { y: on ? 26 + u.k * 7 : SKY, vy: 0, off: 0, rot: 0 });
      u.home = (u.k - (n - 1) / 2) * GAP;
      return;
    }
    const home = (u.k - (Math.max(n, 1) - 1) / 2) * GAP;
    u.home = u.y > AWAY ? home : on ? mix(u.home, home, 1 - Math.exp(-dt * 5)) : u.home;
    if (!on) {
      u.vy = Math.min(60, u.vy + 40 * dt);
      u.y = Math.min(SKY, u.y + u.vy * dt);
      return;
    }
    u.vy -= 46 * dt;
    u.y = Math.min(AWAY, u.y + u.vy * dt);
    if (u.y > 0) return;
    u.y = 0;
    if (u.vy < -9 && w.at[0] === HILLTOP) {
      w.says.ringAt(g.position, 0.8);
      w.noise('block');
      if (long && u.k === n - 1) w.says.say(g, `${word().after}!`, INK.gold, 6);
    }
    u.vy = u.vy < -4 ? -u.vy * 0.27 : 0;
  }

  function settle() {
    const n = wanted();
    for (const g of blocks) {
      const u = g.userData;
      const here = u.k < n;
      g.visible = here;
      Object.assign(u, {
        home: (u.k - (n - 1) / 2) * GAP,
        y: here ? 0 : SKY,
        vy: 0,
        vx: 0,
        spin: 0,
        rot: 0,
        gone: 0,
        off: 0,
      });
    }
    size = Math.min(1, (w.tall ? ROOM.tall : ROOM.wide) / (Math.max(n, 1) * GAP));
  }

  return {
    get grown() {
      return long;
    },
    get burning() {
      return burning;
    },
    get since() {
      return since;
    },
    // where someone stands who belongs to it: on the last block, or on the grass next to a mark
    beside(g) {
      const n = wanted();
      if (!n) return put(g, MARK * (w.tall ? 0.62 : 0.694), 0, 0.6);
      const { y } = blocks[n - 1].userData;
      put(g, ((n - 1) / 2) * GAP * size, BLOCK * size - 0.25 + (y < AWAY ? Math.max(0, y) : 0), 0.1);
    },
    show(next) {
      if (next === app) return;
      const last = marks.get(app);
      if (last) last.visible = false;
      app = next;
      long = false;
      burning = -1;
      since = 99;
      const printed = !!word().after;
      if (printed && !blocks.length) spell();
      place.bang.g.visible = printed;
      settle();
      markOf(app);
      this.press();
    },
    press() {
      turn *= -1;
      shown = calm ? 1 : 0.22;
    },
    // and in front of the first one
    head: () => spot(-(wanted() ? (wanted() / 2) * GAP * size : MARK * 0.6) - HEAD.beside, HEAD.before),
    light() {
      if (!word().after || burning >= 0 || since < 6) return false;
      burning = 0;
      if (!calm) w.says.say(place.bang.g, '* * * * *', INK.orange, 20);
      return true;
    },
    boom() {
      burning = -1;
      w.noise('burst');
      if (calm) {
        long = !long;
        settle();
        w.crew.place();
        return;
      }
      since = 0;
      long = true;
      back = w.t + LONGER;
      for (const { userData: u } of blocks)
        if (u.y < 40)
          Object.assign(u, {
            gone: 2.1 + u.k * 0.3,
            vy: 15 + r() * 11,
            vx: u.home * 0.8 + (r() - 0.5) * 5,
            spin: (r() - 0.5) * 14,
          });
      const q = w.eyes.seen(place.bang.g.position);
      const from = type.U.uBangP.value;
      if (!q) from.set(type.X / 2, type.Y * 0.4);
      else
        from.set(
          clamp(q[0], 0, type.cols) * type.cw,
          (type.rows - clamp(q[1], 0, type.rows)) * type.ch + type.U.uH.value,
        );
    },
    tick(dt) {
      since += dt;
      if (burning >= 0 && (burning += dt) > FUSE) this.boom();
      if (long && !calm && w.t > back) long = false;
      const n = Math.max(1, wanted());
      size = mix(size, Math.min(1, (w.tall ? ROOM.tall : ROOM.wide) / (n * GAP)), 1 - Math.exp(-dt * 5));
      for (const g of blocks) fall(g, dt);
      shown = Math.min(1, shown + dt / TYPES);
    },
    draw() {
      const hops = long && !calm && since > 5;
      blocks.forEach((g) => {
        const u = g.userData;
        const hop = hops && !u.gone && u.y < 0.5 ? Math.max(0, Math.sin(w.t * 4 - u.k * 0.8)) * 0.5 : 0;
        g.visible = u.y < AWAY;
        g.scale.setScalar(size);
        put(g, (u.home + u.off) * size, (BLOCK / 2) * size - 0.25 + u.y + hop);
        g.rotation.set(
          -0.14,
          ROW.a + Math.sin(w.t * 0.7 + u.k) * 0.05,
          u.rot + Math.sin(w.t * 0.9 + u.k * 2) * 0.025,
        );
      });
      const now = markOf(app);
      if (!now) return;
      now.visible = true;
      const loom = w.tall ? 1.88 : 1.94;
      now.scale.setScalar(loom);
      const op = { attract: 1, orbit: 2, pour: 3 }[app.motion] ?? 0;
      const k = Math.sin(shown * Math.PI);
      const tick = Math.sin(w.t * 1.8);
      const tilt = calm ? turn * 0.115 : op === 2 ? 0.12 * tick + k * 0.44 : Math.sin(w.t * 0.8) * 0.045;
      const spin = op === 1 ? k * 0.47 * turn : 0;
      const up = op === 3 ? (1 - shown) * 3.5 : 0;
      put(now, 0, (loom * MARK) / 2 - 1.1 + up, -4.5);
      now.rotation.set(-0.08, ROW.a + Math.sin(w.t * 0.7) * 0.065 + spin, tilt);
      place.U.uShown.value.set(-MARK / 2 - 0.1, MARK / 2 + 0.1, shown, 0.58);
      place.U.uStamp.value = op;
      place.U.uOverprint.value = calm && turn === 1 ? 1 : 0;
    },
  };
}
