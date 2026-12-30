/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, played by whoever lives on the far bank. The toys bring the rules (toys/toy.js), the plain brings the
// pieces: letters of red earth that egrets drop on a log, a stampede between number gates, a dung ball in a ring of thorns,
// and an elephant who would like a dust bath. Botch and Fetch watch from the jeep.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { mound } from './mounds.js';
import { log, dung, beetle, ring, horns, tower } from './wild/props.js';
import { model as gnu } from './wild/gnu.js';
import { FIELD, FLIES, BURNS, AIRY } from './cards.js';
import { sin, cos, max, min, atan2, PI, ease } from './paintbox.js';
import { soft } from './yard.js';

const SANDS = [[0.72, 0.29, 0.13], [0.93, 0.68, 0.34], [0.46, 0.4, 0.42], [0.86, 0.45, 0.2]]; // prettier-ignore
const FROM = 1.93, // where on the way it is played
  TILL = 2.32,
  HERD = 1.62; // metres: how high one of the crowd is

export function studio({ st, yard, land, air, next, noise, full, tall }) {
  const { bones, solids, cards } = st,
    meshes = {},
    pool = [],
    turns = new Float32Array(48),
    still = [[-1, 0, 0, 0]],
    none = new Float32Array(3);
  let used = 0,
    toy = null,
    box = { x: 0, y: 0, w: 1, h: 1 },
    eye = null,
    k = 1, // metres that a dot of the window is, a metre away
    deep = 5,
    mood = 0, // of the lioness: 0 hidden, 1 has heard something, 2 is up
    since = 0,
    time = 0,
    look = null;
  const lady = yard.add('lioness', { x: 0, z: 0, up: -9, more: {} }),
    bather = yard.add('elephant', { x: 0, z: 0, size: 0.86, more: {} }),
    birds = [0, 1].map((i) =>
      yard.add('egret', { up: 5, more: { fly: 1 }, seed: i * 0.4 + 0.1, shades: false }),
    );

  const mesh = (name, make) => {
    if (meshes[name] === undefined) {
      meshes[name] = null;
      next.add(make, { at: 2 }).then((m) => (meshes[name] = solids.model(m)));
    }
    return meshes[name];
  };
  const char = (c) => c && mesh('letter ' + c, () => mound(c, 0.42));
  const row = () => (pool[used] ??= yard.row()) && pool[used++];
  // a place of the room, `far` metres away. y goes down, as in the toys
  const spot = (x, y, far = deep) => {
    const r = eye.ray(box.x + x * box.w, box.y + y * box.h);
    return eye.at.map((v, i) => v + r[i] * far);
  };
  // the way things face when they face you
  const facing = () => atan2(-eye.front[0], -eye.front[2]);
  function put(m, p, size, { yaw = 0, roll = 0, lean = 0, off = 0, ...how } = {}) {
    if (!m) return;
    const r = row();
    if (r >= bones.most) return;
    const up = off * (size.length ? size[1] : size);
    bones.set(r, still, none, { x: p[0] + sin(roll) * up, y: p[1] - cos(roll) * up, z: p[2], yaw: facing() + yaw, roll, lean, size }); // prettier-ignore
    solids.put(m, r, how);
  }

  function letters(b, i, was) {
    const is = Math.round(b[i + 4]),
      h = b[i + 3] * box.h * k * deep,
      p = spot(b[i], b[i + 1]);
    if (is === HAND) {
      const s = 0.55 + 0.12 * sin(time * 5);
      cards.put(FIELD.glow, BURNS, p[0], p[1], p[2], s * 2, s * 2, [1, 0.7, 0.3, 0.5 * b[i + 5]]);
    } else if (is === GUEST) {
      const kind = yard.kinds.fizz;
      if (!kind?.mesh) return;
      const r = row();
      kind.pose(turns, { time, flap: 1 });
      bones.set(r, kind.bones, turns, { x: p[0], y: p[1] - h * 0.6, z: p[2], yaw: facing(), size: h * 1.5, roll: 0.1 * sin(time * 3) }); // prettier-ignore
      solids.put(kind.mesh, r, {});
    } else {
      const c = toy.letters[is],
        glow = b[i + 5];
      put(char(c), p, h / 5, { roll: -b[i + 2], off: 2.5, tint: glow > 0.05 ? [1 + glow * 1.2, 1 + glow * 0.75, 1 + glow * 0.3] : [1.35, 1.25, 1.15], alpha: 1 }); // prettier-ignore
      if (was) return;
      look = p;
    }
  }
  function crowd(b, i, who) {
    const is = Math.round(b[i + 4]),
      h = b[i + 3] * box.h;
    if (h <= 0) return;
    if (is === RUNNER) {
      const far = max(2.5, HERD / (h * k) / 1.5),
        p = spot(b[i], b[i + 1], far),
        kind = yard.kinds.gnu;
      const m = mesh('runner', () => gnu(0.16));
      if (!m) return;
      const r = row();
      if (r >= bones.most) return;
      const fly = Math.abs(b[i + 2]) > 0.5;
      kind.pose(turns, {
        t: time * 2.1 + who * 0.37,
        go: 1,
        run: 1,
        time: time + who,
        seed: (who * 0.37) % 1,
      });
      const s = (h * k * far * 1.5) / 1.5;
      bones.set(r, kind.bones, turns, { x: p[0], y: p[1] - s * 0.55, z: p[2], yaw: facing() + 0.25 * sin(who * 7), size: s / 1.45, roll: fly ? -b[i + 2] : -b[i + 2] * 0.4 }); // prettier-ignore
      solids.put(m, r, { tint: who % 5 ? [1.35, 1.2, 1.1] : [1.7, 1.3, 1] });
      if (who === 0) look = p;
    } else if (is === COIN) {
      const p = spot(b[i], b[i + 1], deep * 0.95),
        s = h * k * deep;
      cards.put(FIELD.glow, BURNS, p[0], p[1], p[2], s * 2.4, s * 2.4, [1, 0.62, 0.2, 0.7 * b[i + 5]]);
    } else {
      const g = toy.gates.find((q) => q.who === who);
      if (!g) return;
      const far = min(26, deep * (0.17 / b[i + 3])),
        size = h * k * far,
        p = spot(b[i], b[i + 1], far),
        wide = g.wide * box.w * k * far,
        tint = g.good ? [1.5 + b[i + 5], 1.3 + b[i + 5] * 0.5, 0.95] : [0.75, 0.8, 1.1];
      // two posts with a rail, and the number on it
      const text = [...String(g.text).replace('×', 'x')],
        each = min(size * 0.75, (wide * 0.8) / text.length);
      text.forEach((c, j) =>
        put(char(c), shift(p, (j - (text.length - 1) / 2) * each), (each * 1.15) / 5, {
          off: 2.5,
          tint,
          shades: false,
        }),
      );
      for (const s of [-1, 1]) put(mesh('log', log), shift(p, (s * wide) / 2, -size * 0.1), [size * 0.3, size * 0.32, size * 0.3], { roll: PI / 2, tint, shades: false }); // prettier-ignore
    }
  }
  const shift = (p, x, y = 0) => [p[0] + eye.right[0] * x, p[1] + y, p[2] + eye.right[2] * x];

  function rim(b, i, who) {
    const is = Math.round(b[i + 4]),
      s = b[i + 3] * box.h * k * deep,
      p = spot(b[i], b[i + 1]);
    if (is === BALL) {
      put(mesh('dung', dung), p, s * 2.1, { roll: -time * 6, lean: time * 3, tint: [1.7, 1.5, 1.3] });
      const a = b[i + 2];
      put(mesh('beetle', beetle), shift(p, -cos(a) * s * 1.35, sin(a) * s * 1.35), s * 1.7, { roll: 0, yaw: cos(a) > 0 ? PI / 2 : -PI / 2, tint: [1.6, 1.6, 1.6] }); // prettier-ignore
      look = p;
    } else if (is === TRAIL) cards.put(FIELD.dust, AIRY, p[0], p[1], p[2], s * 3, s * 3, [0.75, 0.42, 0.22, 0.4 * b[i + 5]], { turn: who }); // prettier-ignore
    else if (is === CRYSTAL)
      put(mesh('tower', tower), p, s * (b[i + 5] < 0.75 ? 1.75 : 2), { roll: b[i + 5] < 0.75 ? 0.22 * sin(time * 30) * 0.3 : 0, yaw: who, tint: b[i + 5] < 0.75 ? [2, 1.1, 0.8] : [1.25, 1.15, 1.1] }); // prettier-ignore
    else if (is !== PADDLE) put(mesh('tower', tower), p, s * 1.1, { roll: b[i + 2] * 3, lean: b[i + 2], tint: [1.4, 1.1, 0.9], alpha: 1 }); // prettier-ignore
  }

  function sands() {
    // every column is a few pieces of one colour, one on top of the other
    const { field, cols, rows } = toy,
      w = (box.w / cols) * k * deep,
      h = (box.h / rows) * k * deep;
    for (let x = 0; x < cols; x++) {
      let from = -1,
        ink = 0;
      for (let y = 0; y <= rows; y++) {
        const is = y < rows ? field[x + y * cols] : 0;
        if (is === ink) continue;
        if (ink > 0 && ink < 200) {
          const n = y - from,
            p = spot((x + 0.5) / cols, (from + n / 2) / rows);
          cards.put(
            FIELD.sand,
            FLIES,
            p[0],
            p[1],
            p[2],
            w * 1.25,
            h * (n + 0.35),
            [...SANDS[(ink - 1) % 4], 1],
            { own: 0.05 },
          );
        }
        from = y;
        ink = is;
      }
    }
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += NUMBERS) {
      const p = spot(b[i], b[i + 1]),
        s = b[i + 3] * box.h * k * deep;
      cards.put(FIELD.dust, FLIES, p[0], p[1], p[2], s * 3.4, s * 3.8, [...SANDS[(Math.round(b[i + 4]) - 1) % 4], 1], { own: 0.12 }); // prettier-ignore
    }
  }

  return {
    get look() {
      return look;
    },
    get kind() {
      return toy?.name ?? '';
    },
    // `to`: the room in dots of the window, `from`: the camera at the stop
    fit(to, from, across, W) {
      box = to;
      eye = from;
      k = (2 * across) / W;
      deep = tall ? 5.1 : 6.2;
      toy?.fit([box.w, box.h]);
    },
    change(app) {
      toy = app
        ? toyFor(app, { room: [box.w, box.h], level: full ? 'full' : 'light', seed: 11, after: toy })
        : null;
      mood = 0;
      look = null;
    },
    settle() {
      toy?.settle(toy.name === 'crowd' && !full ? 306 : undefined);
    },
    inside: (x, y) => x > box.x && x < box.x + box.w && y > box.y - 20 && y < box.y + box.h + 30,
    tap(x, y) {
      toy?.tap((x - box.x) / box.w, (y - box.y) / box.h);
    },
    step(dt, u, progress, speed) {
      const on = u > FROM && u < TILL && !!eye;
      time += dt;
      since += dt;
      const name = toy?.name;
      lady.on = on && name === 'fall';
      bather.on = on && name === 'grains';
      for (const b of birds) b.on = on && name === 'fall';
      if (!on || !toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) {
        const p = spot(e.x, e.y);
        if (e.what === 'land') {
          air.puff(p[0], p[1] - 0.2, p[2], { n: 3, wide: 0.3, size: 0.25, alpha: 0.4, life: 1 });
          noise('drop');
        }
        if (e.what === 'pop') {
          air.puff(p[0], p[1], p[2], {
            n: e.power > 1 ? 14 : 7,
            wide: 1.4,
            size: 0.5,
            alpha: 0.5,
            up: 1.4,
            life: 1.5,
          });
          mood = e.power > 1 ? 2 : 1;
          since = 0;
          noise(e.power > 1 ? 'roar' : 'herd');
          if (e.power > 1)
            air.flock(p[0], p[1] + 0.3, p[2], {
              n: 14,
              far: 1.2,
              size: 0.6,
              to: [0.2, 0.7, -0.6],
              late: 0.3,
            });
        }
        if (e.what === 'gate') noise('herd');
        if (e.what === 'pull') noise('splash');
        if (e.what === 'fling' || e.what === 'shatter')
          air.puff(p[0], p[1], p[2], { n: 5, wide: 0.7, size: 0.35, alpha: 0.4, life: 1.2 });
        if (e.what === 'bounce') noise('drop');
      }
      // she is behind the log: ears for LION, all of her for LIONESS
      const place = shift(spot(0.72, 1, deep * 1.24), 0);
      lady.x = place[0];
      lady.z = place[2];
      lady.yaw = facing() + 0.25;
      const ground = land.height(lady.x, lady.z),
        up = mood === 2 ? 0.55 * (1 - ease((since - 2.6) / 0.8)) : mood === 1 ? -0.15 * ease(since / 0.2) - 0.62 * ease((since - 1.6) / 0.6) : -0.62 - 0.05 * sin(time); // prettier-ignore
      lady.up = soft(lady.up < ground - 3 ? ground - 0.6 : lady.up, ground + up, dt, 9);
      lady.more.open = mood === 2 ? 0.7 * ease((since - 0.15) / 0.25) * (1 - ease((since - 1.7) / 0.4)) : 0;
      lady.look = eye.at;
      birds.forEach((b, i) => {
        const p = spot(
          0.5 + 0.38 * sin(time * 0.55 + i * PI),
          -0.02 + 0.05 * sin(time * 1.3 + i),
          deep * 1.05,
        );
        const q = spot(0.5 + 0.38 * sin(time * 0.55 + 0.1 + i * PI), 0, deep * 1.05);
        Object.assign(b, { x: p[0], up: p[1], z: p[2], yaw: atan2(q[0] - p[0], q[2] - p[2]), size: 0.62 });
        b.want = 0;
        b.to = null;
      });
      if (name === 'grains') {
        // the end of his trunk is where it comes from
        const p = spot(0.5, 0, deep),
          side = shift(spot(0.5, 1, deep * 1.02), 2.75 * bather.size);
        bather.x = side[0];
        bather.z = side[2];
        bather.yaw = facing() - PI / 2 + 0.12;
        bather.more.reach = soft(bather.more.reach ?? 0.6, 0.62 + 0.06 * sin(time * 1.1), dt, 3);
        bather.more.ears = 0.4 + 0.4 * sin(time * 0.8);
        if (bather.at) {
          const tip = bones.point(bather.row, 5, [0, 0.3, 3.05]);
          bather.up = soft(bather.up ?? 0, (bather.up ?? 0) + (p[1] - tip[1]) * 0.6, dt, 8);
          bather.slide = 0;
        }
        look = p;
      }
    },
    draw(u) {
      used = 0;
      if (!eye || !toy || u < FROM || u > TILL) return;
      const name = toy.name;
      if (name === 'fall' || name === 'grains') {
        const p = spot(0.5, 1);
        const wide = (box.w * k * deep * 1.12) / 5.2;
        put(mesh('log', log), p, [max(0.62, wide), 0.62, 0.62], { tint: [1.35, 1.25, 1.2] });
      }
      if (name === 'rim') {
        const { x, y, r } = toy.ring,
          p = spot(x ?? 0.5, y ?? 0.5),
          size = 2 * r * box.h * k * deep;
        put(mesh('ring', ring), p, size * 1.03, { tint: [1.5 + toy.flash, 1.35 + toy.flash * 0.4, 1.2] });
        // the horns go round with the scroll
        put(
          mesh('horns', () => horns(0, 0.36 * 2.2)),
          p,
          size * 1.03,
          { roll: -toy.paddle.angle, tint: [1.5, 1.4, 1.2] },
        );
      }
      if (name === 'grains') sands();
      const b = toy.left;
      if (toy.leftKind === name || toy.leftKind !== 'grains')
        for (let i = 0; i < b.length; i += NUMBERS) {
          const p = spot(b[i], b[i + 1]),
            s = b[i + 3] * box.h * k * deep;
          cards.put(FIELD.dust, AIRY, p[0], p[1], p[2], s * 2, s * 2, [0.7, 0.4, 0.22, 0.5 * b[i + 5]]);
        }
      if (name === 'grains') return;
      const d = toy.bodies;
      for (let i = 0; i < d.length; i += NUMBERS) {
        if (name === 'fall') letters(d, i, false);
        else if (name === 'crowd') crowd(d, i, toy.who[i / NUMBERS]);
        else rim(d, i, toy.who[i / NUMBERS]);
      }
      const f = toy.force;
      if (f?.what === 'magnet') {
        // the magnet is a small storm: everything turns round it
        const p = spot(f.x, f.y);
        for (let i = 0; i < 9; i++) {
          const a = time * 3 + i * 0.7;
          cards.put(FIELD.dust, AIRY, p[0] + eye.right[0] * cos(a) * 0.35, p[1] + sin(a) * 0.3, p[2] + eye.right[2] * cos(a) * 0.35, 1.1, 0.9, [0.6, 0.42, 0.36, 0.45 * f.power], { turn: a }); // prettier-ignore
        }
      }
    },
  };
}
