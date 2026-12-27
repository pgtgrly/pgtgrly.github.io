/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your turn: a small, forgiving platform game.
import { clamp } from './kit/shape.js';
import { L, Z, N, hero, G } from './stage.js';
import { A, keys } from './runner.js';
import { heroAuto } from './auto.js';
import { help } from './lines.js';
import { lose } from './gone.js';
import { bridge } from './errands.js';
import { hear } from './noise.js';
const { sin, cos, abs, max, min, hypot } = Math;

// your turn: a small, forgiving platform game
const RUN = 8.6,
  G1 = 46,
  G2 = 66,
  JUMP = 17.6;
// up and down a ladder, a cable, a chain of clips
const onLadder = (dt, want, now) => {
  const lad = L.ladders.find((l) => abs(l.x - hero.x) < 0.42 && hero.y > l.y0 - 0.3 && hero.y < l.y1 + 0.1);
  if (A.ladder) {
    const l = A.ladder;
    if (!lad || now - A.jumpAt < 0.05 || (want && !keys.up && !keys.down)) {
      A.ladder = null;
      A.vy = now - A.jumpAt < 0.05 ? JUMP * 0.7 : 0;
      A.jumpAt = -9;
    } else {
      hero.x += (l.x - hero.x) * min(1, dt * 16);
      hero.y += (keys.up - keys.down) * 5.2 * dt;
      hero.pose = 'climb';
      hero.v = (keys.up - keys.down) * 3;
      if (hero.y >= l.y1) {
        hero.y = l.y1;
        A.ladder = null;
        A.vy = 0;
      }
      if (hero.y <= l.y0) {
        hero.y = l.y0;
        A.ladder = null;
      }
      return true;
    }
  } else if (
    lad &&
    ((keys.up && hero.y < lad.y1 - 0.2) || (keys.down && hero.y > lad.y0 + 0.3)) &&
    !want &&
    now - A.last < 9
  ) {
    if (keys.down || !A.on || lad.rope || abs(lad.x - hero.x) < 0.3) {
      A.ladder = lad;
      A.on = null;
      A.vx = A.vy = 0;
      return true;
    }
  }
  return false;
};
// and along on a rope
const onRope = (dt, want, now) => {
  const rope = L.ropes.find(
    (r) =>
      r.zone === Z[A.i] &&
      !A.on &&
      A.ropeOff < now &&
      hypot(r.x + sin(r.a) * r.L - hero.x, r.y - cos(r.a) * r.L - hero.y - r.hold) < 0.6,
  );
  if (A.rope) {
    const r = A.rope;
    r.w += (((-G1 * 0.75) / r.L) * sin(r.a) + (want * 5.5) / r.L) * dt;
    r.w *= 1 - dt * 0.25;
    r.a = clamp(r.a + r.w * dt, -1.25, 1.25);
    const h = r.hand(r.a);
    hero.x = h[0];
    hero.y = h[1];
    hero.pose = 'swing';
    hero.swingA = r.a;
    if (now - A.jumpAt < 0.1) {
      A.rope = null;
      A.ropeOff = now + 0.5;
      A.vx = cos(r.a) * r.w * r.L * 1.15;
      A.vy = sin(r.a) * r.w * r.L + JUMP * 0.55;
      A.jumpAt = -9;
    }
    return true;
  }
  if (rope && A.vy < 6) {
    A.rope = rope;
    rope.a = clamp((hero.x - rope.x) / rope.L, -0.9, 0.9);
    rope.w = A.vx / rope.L;
    return true;
  }
  return false;
};
// what is under his feet, or comes to be
const holds = (dt, now, oy) => {
  const all = (G.ledges ||= []);
  if (A.on) {
    const l = A.on;
    if (keys.down && !l.ground && now - A.downAt < 0.12) {
      A.on = null;
      A.drop = now + 0.22;
      A.dropped = l;
      A.vy = -3;
    } else if (l.has(hero.x)) {
      hero.y = l.at(hero.x);
    } else {
      const n = all
        .filter((o) => o !== l && o.has(hero.x) && abs(o.at(hero.x) - oy) < 0.5)
        .sort((a, b) => abs(a.at(hero.x) - oy) - abs(b.at(hero.x) - oy))[0];
      if (n) {
        A.on = n;
        hero.y = n.at(hero.x);
      } else {
        A.on = null;
        A.vy = 0;
      }
    }
  }
  if (!A.on) {
    hero.y += A.vy * dt;
    if (A.vy <= 0) {
      let best = null,
        by = -1e9;
      for (const l of all) {
        if (!l.has(hero.x) || (l === A.dropped && now < A.drop)) continue;
        const y = l.at(hero.x);
        if (oy >= y - 0.22 && hero.y <= y && y > by) {
          best = l;
          by = y;
        }
      }
      if (best) {
        hero.y = by;
        hero.sq = clamp(-A.vy / 18, 0.2, 1);
        A.on = best;
        A.vy = 0;
        best.land?.(hero.x, G);
      }
    }
  }
  if (A.on) {
    A.groundAt = now;
    A.on.press?.(hero.x);
    {
      const l = A.on;
      if (l.has(hero.x, -0.25)) A.safe = [hero.x, hero.y];
    }
    hero.z = A.on.z;
  }
};
export const heroPlay = (dt) => {
  const want = keys.right - keys.left;
  hero.shown = min(1, hero.shown + dt * 4);
  if (A.hop) return heroAuto(dt);
  A.vx += clamp(want * RUN - A.vx, -dt * (want ? 74 : 60), dt * (want ? 74 : 60));
  if (want) hero.face = want;
  const now = G.time;
  if (onLadder(dt, want, now) || onRope(dt, want, now)) return;
  if (now - A.jumpAt < 0.14 && now - A.groundAt < 0.11) {
    A.vy = JUMP;
    A.on = null;
    A.groundAt = A.jumpAt = -9;
    hero.sq = -0.5;
    G.puff?.(hero.x, hero.y);
  }
  if (!A.on) {
    A.vy -= (A.vy > 0 && A.held ? G1 : G2 * (A.vy > 0 ? 1.7 : 1)) * dt;
    A.vy = max(A.vy, -26);
  }
  const oy = hero.y;
  hero.x = clamp(hero.x + A.vx * dt, Z[0].cx - Z[0].bw * 0.47, Z[N - 1].cx + Z[N - 1].bw * 0.46);
  holds(dt, now, oy);
  hero.v = A.vx;
  hero.pose = A.on
    ? abs(A.vx) > 0.7
      ? 'run'
      : keys.up
        ? 'look'
        : keys.down
          ? 'land'
          : 'idle'
    : A.vy > 1
      ? 'up'
      : 'down';
  // off the bottom of the page: he is drawn again where he last stood, and after two falls there is a way across
  if (hero.y < Z[A.i].floor) {
    const line = help();
    hear('fall', hero.x);
    return lose(...A.safe, line && (() => bridge(line)));
  }
  let best = A.i;
  for (const o of Z) if (abs(hero.x - o.cx) < abs(hero.x - Z[best].cx) - 1) best = o.i;
  if (best !== A.i) {
    A.i = best;
    Z[best].enter?.(G);
    A.t = 0;
  }
};
