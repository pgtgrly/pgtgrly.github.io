/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio in the copper tub: its bubble, the word, the loose letters, and what the bomb does.
import { it } from './state.js';
import { rip, soft, any, suds, still, H0, drops, P, tall, front, $$, foam, say, SPOT, cam } from './stage.js';
import { RIPS, TUB } from './house.js';
import * as T from '../kit/three.min.js';
import { game, tiles as spelt } from '../words.js';
import { apps } from '../apps.js';
import { Crew } from './crew.js';
import { Mark } from './mark.js';
import { A, fwd, right, over, reach, town } from './blow.js';
import { clamp, smooth, mix, TAU } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { finish } from './hands.js';
import { wake } from '../scene.js';

/* ---- the water, and real bubbles on the edge of the foam ---- */
it.ri = 0;
export const ripple = (x, z, a) => {
  rip[(it.ri = (it.ri + 1) % RIPS)].set(x, z, 0, a);
};
export function foamUp() {
  const n = soft ? 26 : 64;
  for (let i = 0; i < n; i++) {
    const g = i % 9,
      cx = [-1250, -820, -1480, 480, -1130, 300, -1420, -300, -620][g],
      cz = [-900, -1330, -1240, -1440, -780, -1500, -1000, -1520, -1380][g],
      R = 16 + any() ** 2 * 52,
      x = cx + (any() - 0.5) * 300,
      z = cz + (any() - 0.5) * 200,
      o = R * (0.1 + any() * 0.5);
    suds.add(x, TUB.water + o, z, R, { pin: { x, y: TUB.water + o, z, k: 7 }, seed: any() * 9 });
  }
}
it.drip = 1;
export function water(dt) {
  for (const w of rip) w.z += dt;
  it.drip -= dt;
  if (it.drip < 0 && !still) {
    it.drip = 1.1 + any() * 1.6;
    const [x, y, z] = H0.lip;
    drops.add(x, y - 14, z, 0, -10, 0, 7, 2);
  }
}
/* ---- the studio's bubble, the word game's bubbles, the links ---- */
it.bom = null;
it.word = null;
it.raft = null;
it.minis = 0;
const pin = (p, k = 9) => ({ x: p[0], y: p[1], z: p[2], k, home: p });
const BOMB = [1440, 1525, -900];
const WORD = [1372, 1218, -690];
const FIZZ = [1165, 911, -548];
export function guests() {
  {
    const R = 196,
      g = new T.Group();
    g.add(P.body);
    P.body.scale.setScalar(R * 0.5);
    P.body.position.set(-R * 0.1, -R * 0.13, 0);
    front.add(g);
    it.bom = { g, R, list: [], t: -1, n: 0, up: 0 };
    bubbleBomb();
  }
  {
    const n = spelt.length,
      g = new T.Group(),
      R = Math.min(78, 560 / (2 + (n - 1) * 1.02));
    P.fizz.visible = n > 0;
    P.tiles.forEach((o) => {
      o.scale.setScalar(R * 0.95);
      g.add(o);
    });
    g.add(P.fizz);
    P.fizz.scale.setScalar(57);
    front.add(g);
    it.word = {
      g,
      R,
      list: [],
      full: false,
      order: spelt.map((l) => l.i),
      wait: 0,
      tiles: P.tiles,
      away: false,
      t: 0,
      loose: 0,
    };
    for (let i = 0; i < n; i++) wordBubble(i);
  }
  it.crew = new Crew();
  it.mark = new Mark(250);
  apps.on(({ app, was }) => fetchApp(app, was));
  {
    const ls = $$('.raft a');
    it.raft = { list: [], els: ls };
    ls.forEach((el, i) => raftBubble(i));
  }
}
function bubbleBomb() {
  const b = foam.add(...BOMB, it.bom.R, { pin: pin(BOMB, 10), keep: true, seed: 2.2, apart: 1 });
  it.bom.list = [b];
  it.bom.b = b;
}
function wordBubble(i) {
  const b = foam.add(...WORD, it.word.R, { pin: pin(WORD, 12), keep: true, seed: 1 + i * 1.3 });
  b.tile = i;
  b.square = it.turned;
  b.done = () => later(1.6, () => catchTile(i));
  it.word.list[i] = b;
  return b;
}
// a bubble blows itself round a loose letter and carries it to its place
function catchTile(i) {
  if (!it.word || it.word.away || foam.list.includes(it.word.list[i])) return;
  const o = P.tiles[i],
    b = wordBubble(i);
  b.fresh = false;
  b.r = 4;
  b.p.copy(o.position);
  b.p.y = Math.max(b.p.y, TUB.water + 40);
  foam.kick(b, 0.3, any() - 0.5, 1);
  say.free(it.word.R);
}
function raftBubble(i) {
  const b = foam.add(...SPOT[5], 100, {
    pin: { x: 0, y: 0, z: 0, k: 95, el: it.raft.els[i] },
    keep: true,
    seed: i * 1.9,
  });
  b.done = () => setTimeout(() => raftBubble(i), 1500);
  it.raft.list[i] = b;
}
// Fetch dives for whatever comes next: the letters of the word game, or a wire bent into the sign of another app
function fetchApp(app, was) {
  const w = it.word,
    words = app === game && spelt.length > 0,
    turn = () => {
      it.mark.bend(words || !app ? null : app);
      if (words === !w.away) return;
      w.away = !words;
      if (words)
        P.tiles.forEach((o, i) => {
          o.position.set(WORD[0] + (i - (spelt.length - 1) / 2) * w.R, TUB.water, WORD[2]);
          o.userData.v = null;
          later(0.25 + i * 0.12, () => catchTile(i));
        });
    };
  if (!words)
    w.list.forEach((b) => {
      if (!foam.list.includes(b)) return;
      b.done = null;
      foam.pop(b, true);
    });
  if (!was || still || Math.abs(it.shown - 2) > 0.8) return turn();
  say.pop(0.4);
  say.splash(0.7);
  // nobody waits long for the words, however slow the machine is
  const soon = new Promise((done) => setTimeout(done, 700));
  return Promise.race([it.crew.duck(), soon]).then(() => apps.app === app && turn());
}
export const RAFT = 2300;
// Let each name bob with its bubble without drifting into the next tap area.
function label(b, e, el) {
  A.copy(b.p).sub(cam.position);
  const px = it.H / 2 / Math.tan((cam.fov * Math.PI) / 360) / Math.max(200, A.dot(fwd)),
    x = clamp(it.W / 2 + A.dot(right) * px - e.x, -e.dx, e.dx),
    y = clamp(it.H / 2 - A.dot(over) * px - e.y, -e.dy, e.dy),
    o = (el.off ??= [0, 0]);
  if (Math.abs(o[0] - x) + Math.abs(o[1] - y) < 0.4) return;
  o[0] = x;
  o[1] = y;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}
export function guest(dt) {
  const px = (2 * RAFT * Math.tan((cam.fov * Math.PI) / 360)) / it.H,
    on2 = it.shown > 1.2 && it.shown < 2.8,
    rise = smooth(1.2, 1.75, it.shown),
    away = smooth(2.75, 2.4, it.shown);
  for (const b of foam.list) {
    if (b.pin?.el) {
      const e = b.pin.el.rect;
      if (!e) continue;
      const p = reach(e.x, e.y, RAFT);
      p.y += Math.sin(it.t * 0.6 + b.seed * 3) * 9;
      if (b.pin.was) b.p.add(A.copy(p).sub(b.pin.was));
      b.pin.was = p.clone();
      Object.assign(b.pin, { x: p.x, y: p.y, z: p.z });
      b.R = e.r * px;
      if (b.fresh !== false) {
        b.fresh = false;
        b.p.copy(p);
      }
      label(b, e, b.pin.el);
    }
    if (b.tile != null) {
      const w = it.word,
        m = spelt.length,
        all = w.full,
        late = spelt[b.tile].late,
        j = spelt.filter((l) => l.late && l.i < b.tile).length,
        k = (all ? w.order[b.tile] : b.tile) - (m - 1) / 2,
        gap = w.R * (b.square ? 1.7 : 1.02);
      let x = WORD[0],
        yy = WORD[1] + Math.sin(it.t * 0.8 + b.tile) * 7;
      b.pin.k = b.square ? 26 : 12;
      if (all) x += k * Math.min(gap, 660 / m);
      else if (!late) x += (k - 0.1) * w.R - (m > 5 ? 24 : 0);
      else {
        x += (k * 1.02 + (m > 5 ? 0.5 + j * 0.08 : 1 + j * 0.3)) * w.R - (m > 5 ? 24 : 0);
        yy += w.R * (j % 2 ? -0.32 : 0.3);
      }
      yy -= (1 - rise * away) * 420;
      b.apart = Math.hypot(b.p.x - x, b.p.y - yy) > w.R * 0.45 ? 10 + b.tile : 2;
      if (b.fresh === false && !all && b.pin.x === x) b.p.y += yy - b.pin.y;
      b.pin.x = x;
      b.pin.y = yy;
      if (b.fresh !== false) {
        b.fresh = false;
        b.p.set(x, yy, WORD[2]);
      }
    }
    if (b === it.bom.b) {
      const was = b.pin.y;
      b.pin.y = BOMB[1] + Math.sin(it.t * 0.5) * 12 - (1 - rise * away) * 1000;
      if (b.fresh !== false) {
        b.fresh = false;
        b.p.y = b.pin.y;
      } else b.p.y += b.pin.y - was;
    }
    b.hide = b.pin?.el ? it.shown < 4.45 : b.tile != null || b === it.bom.b ? !on2 : false;
  }
  it.bom.g.visible = on2 && !it.bom.gone;
  const alive = foam.list.includes(it.bom.b),
    c = V(...BOMB);
  it.bom.g.position.copy(alive ? it.bom.b.p : c);
  if (alive) it.bom.b.R = it.bom.R * (1 + (it.bom.t > 0 ? 0.16 * it.bom.t : 0));
  if (on2) {
    const s = P.body.end;
    s.rotation.z = -it.t * 0.6 - (it.bom.t > 0 ? it.bom.t * 7 : 0);
    s.scale.setScalar(1 + 0.12 * Math.sin(it.t * 5) + (it.bom.t > 0 ? 0.4 * any() : 0));
    P.body.rotation.set(
      0,
      Math.sin(it.t * 0.5) * 0.16,
      it.bom.t > 0 ? Math.sin(it.t * 50) * 0.04 * it.bom.t : Math.sin(it.t * 0.8) * 0.03,
    );
    if (alive && !still && any() < dt * (it.bom.t > 0 ? 40 : 2.4)) {
      s.getWorldPosition(A);
      drops.add(A.x, A.y, A.z + 6, (any() - 0.5) * 300, any() * 340, any() * 160, 1.2 + any() * 2.6, 0.7);
    }
  }
  if (it.bom.t >= 0) {
    it.bom.t += dt;
    it.bom.g.scale.setScalar(1 + Math.max(0, it.bom.t - 1) * 0.1);
    if (it.bom.t > 1.9) bang(c);
  } else if (it.bom.g.scale.x !== 1) it.bom.g.scale.setScalar(mix(it.bom.g.scale.x, 1, Math.min(1, dt * 4)));
  it.word.g.visible = on2;
  if (on2) {
    letterTiles(dt);
    fizz(dt);
  }
  it.crew.tick(dt);
  it.mark.place(it.crew.nose, it.crew.fetch.group.visible);
  if (it.word.t > 0 && !still) {
    it.word.t -= dt;
    if (it.word.t <= 0) it.word.full = false;
  }
  mm.length = 0;
  for (const b of foam.list) if (b.bomb) mm.push(b);
  for (let i = 0; i < mini.length; i++) {
    const o = mini[i],
      b = mm[i];
    o.visible = !!b;
    if (b) {
      o.position.copy(b.p);
      o.scale.setScalar(b.r * 0.36);
      o.rotation.set(it.t, it.t * 1.3 + i, 0);
    }
  }
  if (it.minis > 0) it.minis -= dt;
}
const mm = [];
const mini = Array.from({ length: 24 }, () => {
  const o = new T.Mesh(P.mini.geometry, P.plain);
  o.visible = false;
  front.add(o);
  return o;
});
// small games, strange consequences: a different one each time. The letters come back in the wrong places first, then sort themselves out
it.nth = 0;
const muddle = () => {
  const m = spelt.length;
  if (m < 2) return;
  const by = 1 + (it.nth++ % (m - 1));
  it.word.order = spelt.map((l) => (l.i + by) % m);
  later(7.2 + m * 0.28, () => {
    it.word.order = spelt.map((l) => l.i);
    it.word.hop = 2;
    for (const b of it.word.list) foam.kick(b, 0.18, any() - 0.5, 1);
    say.win();
  });
};
function letterTiles(dt) {
  const fl = TUB.water + it.word.R * 0.3;
  P.tiles.forEach((o, i) => {
    const b = it.word.list[i],
      q = o.userData;
    if (foam.list.includes(b)) {
      o.position.copy(b.p);
      q.v = null;
      q.spin = (q.spin || 0) * Math.exp(-dt * 3);
      o.rotation.set(
        Math.sin(it.t * 0.9 + i) * 0.12 + q.spin,
        Math.sin(it.t * 0.7 + i * 1.4) * 0.3 + q.spin * 0.7,
        Math.sin(it.t * 0.8 + i * 2) * 0.07,
      );
      return;
    }
    // without its bubble a letter is a brick: it flies, falls, and floats on the soap, unless its game has been put away
    if (it.word.away && o.position.y < fl) {
      o.visible = false;
      return;
    }
    o.visible = true;
    const v = (q.v ??= { x: (any() - 0.5) * 100, y: 80, w: any() * 4 }),
      p = o.position;
    v.y -= 2100 * dt * it.down;
    p.x += v.x * dt;
    p.y += v.y * dt;
    if (p.x > 1620 || p.x < 500) {
      p.x = clamp(p.x, 500, 1620);
      v.x *= -0.6;
    }
    if (p.y < fl) {
      if (v.y < -260) {
        ripple(p.x, p.z, clamp(-v.y * 0.0004, 0.1, 0.6));
        say.pop(0.3);
        for (let k = 0; k < 12; k++)
          drops.add(
            p.x + (any() - 0.5) * 70,
            fl + 6,
            p.z,
            (any() - 0.5) * 420,
            260 + any() * 560,
            (any() - 0.5) * 200,
            1.4 + any() * 4,
            1,
          );
      }
      p.y = mix(p.y, fl, 0.3);
      v.y *= -0.28;
      v.x *= 0.8;
      v.w *= 0.7;
    }
    if (p.y > 2300 && it.down < 0) {
      p.y = 2300;
      v.y *= -0.3;
    }
    q.spin = (q.spin || 0) + v.w * dt;
    o.rotation.set(q.spin, q.spin * 0.7, Math.sin(q.spin) * 0.4);
  });
  if (
    !still &&
    Math.abs(it.shown - 2) < 0.3 &&
    spelt.length &&
    !it.word.full &&
    !it.word.away &&
    it.bom.t < 0 &&
    !it.bom.gone &&
    P.tiles.every((o) => !o.userData.v)
  ) {
    it.word.wait += dt;
    if (it.word.wait > 5) finish();
  } else it.word.wait = 0;
}
// the longer word comes if you wait for it
function fizz(dt) {
  const f = P.fizz,
    h = (it.word.hop = Math.max(0, (it.word.hop || 0) - dt)),
    [x, yy, z] = FIZZ,
    b = it.word.ride;
  if (b && foam.list.includes(b)) {
    f.position.set(b.p.x, b.p.y - it.word.R * 0.66, b.p.z);
    f.rotation.set(0, it.t * 1.7, Math.sin(it.t * 2) * 0.5);
    f.visible = true;
    it.word.fall = [b.p.x - x, b.p.y - it.word.R * 0.66 - yy, 0];
    return;
  }
  it.word.ride = null;
  // he goes in after the letters, and jumps out again with them
  const d = (it.word.in = clamp((it.word.in ?? 0) + (it.word.away ? dt : -dt) * 1.7));
  f.visible = spelt.length > 0 && d < 1;
  if (d > 0) {
    f.position.set(
      x + d * 60,
      yy + 150 * Math.sin(Math.min(1, d * 1.25) * Math.PI) - 260 * d * d,
      z - 210 * d,
    );
    f.rotation.set(-d * 2.4, 0.5, 0);
    return;
  }
  const q = it.word.fall;
  if (q) {
    q[2] -= 2200 * dt;
    q[1] += q[2] * dt;
    q[0] *= Math.exp(-dt * 3);
    if (q[1] <= 0) {
      it.word.fall = null;
      it.word.hop = 1;
    }
  }
  f.position.set(
    x + (it.word.fall?.[0] || 0),
    yy + (it.word.fall?.[1] || 0) + Math.abs(Math.sin(it.t * 7)) * 34 * Math.min(1, h),
    z,
  );
  f.rotation.set(
    0,
    0.5 + Math.sin(it.t * 0.8) * 0.2,
    (it.word.fall ? Math.sin(it.t * 22) * 0.4 : 0) + Math.sin(it.t * 9) * 0.1 * Math.min(1, h),
  );
}
export function setOff() {
  if (still) {
    it.word.full = true;
    it.word.t = 1;
    wake();
    return;
  }
  if (it.bom.t >= 0 || !foam.list.includes(it.bom.b)) return;
  it.bom.t = 0;
  it.crew.lit();
  say.fizz();
}
export function bang(c) {
  it.bom.t = -1;
  const n = it.bom.n++ % 4;
  foam.pop(it.bom.b);
  if (n === 1) it.turned = true; // the letters are blown out of their bubbles, and new ones bring them back as another word
  it.word.full = true;
  it.word.t = 24;
  it.crew.bang();
  if (!it.word.away) muddle();
  it.word.list.forEach((b, i) => {
    if (it.word.away) return;
    if (foam.list.includes(b)) {
      b.done = null;
      foam.pop(b, true);
    }
    const o = P.tiles[i],
      d = Math.hypot(o.position.x - c.x, o.position.y - c.y) || 1;
    o.userData.v = {
      x: ((o.position.x - c.x) / d) * 640 + (any() - 0.5) * 420,
      y: 900 + any() * 760,
      w: (any() - 0.5) * 26,
    };
    later(2.7 + i * 0.28, () => catchTile(i));
  });
  if (spelt.length && !it.word.away) {
    const f = P.fizz.position,
      b = (it.word.ride = foam.add(f.x, f.y + it.word.R * 0.66, f.z, it.word.R * 1.2, {
        life: 5.2,
        lift: 90,
        alone: true,
      }));
    b.v.set(40, 480, 0);
    foam.kick(b, 0.3, 0, 1);
  }
  say.boom();
  for (let i = 0; i < 130; i++) {
    const a = any() * TAU,
      s = 500 + any() * 1200;
    drops.add(
      c.x + Math.cos(a) * it.bom.R * 0.7,
      c.y + Math.sin(a) * it.bom.R * 0.7,
      c.z + any() * 140,
      Math.cos(a) * s,
      Math.sin(a) * s,
      (any() - 0.2) * 900,
      2 + any() * any() * 9,
      1.2 + any(),
    );
  }
  const many = tall() ? 14 : 24;
  if (n === 3) it.minis = 14;
  for (let i = 0; i < many; i++) {
    const a = (i / many) * TAU + any() * 0.3,
      s = 240 + any() * 760,
      b = foam.add(
        c.x + Math.cos(a) * 90,
        c.y + Math.sin(a) * 90,
        c.z + any() * 140 - 40,
        26 + any() ** 2 * 84,
        { life: 9 + any() * 14 },
      );
    b.v.set(Math.cos(a) * s, Math.sin(a) * s, (any() - 0.3) * 300);
    foam.kick(b, 0.3, Math.cos(a), Math.sin(a));
    town(b);
    b.alone = true;
    if (n !== 3)
      later(1.4, () => {
        b.alone = false;
      });
  }
  it.bom.gone = 1;
  if (n === 1) {
    for (const b of foam.list) if (!b.pin || b.tile != null) b.square = true;
    later(16, () => {
      it.turned = false;
      for (const b of foam.list)
        if (b.square) {
          b.square = false;
          foam.kick(b, 0.3);
        }
    });
  }
  if (n === 2) {
    it.down = -1;
    later(13, () => {
      it.down = 1;
    });
  }
  if (n === 3) for (const b of foam.list) if (!b.pin && b.r > 30) b.bomb = 1;
  for (let i = 0; i < 9; i++) ripple(300 + any() * 1300, -1600 + any() * 900, 0.3 * any());
  later(3, () => it.crew.wind());
  // the next one is blown out of the ring in his hand
  later(4.7, () => {
    bubbleBomb();
    it.bom.b.fresh = false;
    it.bom.b.p.copy(it.crew.ring);
    it.bom.b.r = 5;
    it.bom.gone = 0;
    it.bom.g.scale.setScalar(0.02);
  });
}
export const todo = [];
export const later = (s, f) => todo.push([s, f]);
foam.onPop = (b, quiet) => {
  const n = Math.min(46, (8 + b.r * 0.2) | 0);
  for (let i = 0; i < n; i++) {
    const a = any() * TAU,
      e = Math.acos(any() * 2 - 1),
      x = Math.sin(e) * Math.cos(a),
      yy = Math.sin(e) * Math.sin(a),
      z = Math.cos(e),
      s = 80 + any() * 260;
    drops.add(
      b.p.x + x * b.r,
      b.p.y + yy * b.r,
      b.p.z + z * b.r,
      x * s,
      yy * s + 60,
      z * s,
      1.1 + any() * any() * (2.4 + b.r * 0.03),
      0.6 + any() * 0.9,
    );
  }
  if (!quiet) say.pop(clamp(b.r / 180, 0.15, 1));
  if (b.bomb && b.r > 24)
    later(0.02, () => {
      for (let i = 0; i < 4; i++) {
        const a = any() * TAU,
          c = foam.add(b.p.x, b.p.y, b.p.z, b.r * 0.48, { life: 3 + any() * 6 });
        c.v.set(Math.cos(a) * 350, Math.sin(a) * 350, 0);
        c.alone = true;
        if (c.r > 24) c.bomb = 1;
        foam.kick(c, 0.3);
      }
    });
};
foam.onJoin = (a, b) => say.join(Math.min(a.r, b.r) / 2);
