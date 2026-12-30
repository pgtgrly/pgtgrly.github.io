/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, played by whoever lives on the far bank. The toys bring the rules (toys/toy.js), the plain brings the
// pieces: letters of red earth that egrets drop on a log, a stampede between number gates, a dung ball in a ring of thorns,
// and an elephant who would like a dust bath. Botch and Fetch watch from the jeep.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { FIELD, FLIES, BURNS, AIRY } from './cards.js';
import { sin, cos, max, min, atan2, PI, ease, random } from './paintbox.js';
import { soft } from './yard.js';

const SANDS = [[196, 78, 38], [255, 206, 118], [132, 62, 58], [240, 136, 58]]; // prettier-ignore
const SAND = [226, 128, 62];
const FROM = 1.93, // where on the way it is played
  TILL = 2.32,
  HERD = 1.62; // metres: how high one of the crowd is

export function studio({ st, yard, land, air, shape, noise, full, tall }) {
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
    close = 1, // how much larger than its room a game is played
    mood = 0, // of the lioness: 0 hidden, 1 has heard something, 2 is up
    since = 0,
    time = 0,
    foot = 0.6, // this height of the room stays where it is when the game is larger
    mouth = 0, // how far down in the room the end of the trunk is
    look = null;
  const lady = yard.add('lioness', { x: 0, z: 0, up: -9, more: {} }),
    bather = yard.add('elephant', { x: 0, z: 0, size: 1.02, tint: [1.5, 1.35, 1.35], more: {} }),
    birds = [0, 1].map((i) =>
      yard.add('egret', { up: 5, more: { fly: 1 }, seed: i * 0.4 + 0.1, shades: false }),
    );

  const mesh = (name) => {
    if (meshes[name] === undefined) {
      meshes[name] = null;
      shape(name, 2).then((m) => (meshes[name] = m));
    }
    return meshes[name];
  };
  const char = (c) => c && mesh('letter ' + c);
  // all that the four games need, before anybody comes by
  for (const name of ['log', 'runner', 'dung', 'beetle', 'ring', 'horns', 'tower']) mesh(name);
  for (const c of '0123456789+x−') char(c);
  const row = () => (pool[used] ??= yard.row()) && pool[used++];
  const wider = (v, mid) => mid + (v - mid) * close;
  // a place of the room, `far` metres away. y goes down, as in the toys
  const spot = (x, y, far = deep) => {
    const r = eye.ray(box.x + wider(x, 0.5) * box.w, box.y + wider(y, foot) * box.h);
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

  function letters(b, i) {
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
      put(char(c), p, h / 5, { roll: -b[i + 2], off: 2.5, tint: [8 + glow, 7.4 + glow * 0.6, 5.4 + glow * 0.3], alpha: 1 }); // prettier-ignore
      look = p;
    }
  }
  function crowd(b, i, who) {
    const is = Math.round(b[i + 4]),
      h = b[i + 3] * box.h * close;
    if (h <= 0) return;
    if (is === RUNNER) {
      const far = max(2.5, HERD / (h * k) / 1.5),
        p = spot(b[i], b[i + 1], far),
        kind = yard.kinds.gnu;
      const m = mesh('runner');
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
      const s = h * k * far * 1.45;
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
        wide = g.wide * box.w * close * k * far,
        tint = g.good ? [5 + b[i + 5], 4.6 + b[i + 5] * 0.5, 3.2] : [1.5, 3.6, 5];
      // two posts with a rail, and the number on it
      const text = [...String(g.text).replace('×', 'x')],
        each = min(size * 1.05, (wide * 0.92) / text.length);
      text.forEach((c, j) =>
        put(char(c), shift(p, (j - (text.length - 1) / 2) * each), (each * 1.15) / 5, {
          off: 2.5,
          tint,
          shades: false,
        }),
      );
      for (const s of [-1, 1]) put(mesh('log'), shift(p, (s * wide) / 2, -size * 0.1), [size * 0.3, size * 0.32, size * 0.3], { roll: PI / 2, tint, shades: false }); // prettier-ignore
    }
  }
  const shift = (p, x, y = 0) => [p[0] + eye.right[0] * x, p[1] + y, p[2] + eye.right[2] * x];

  function rim(b, i, who) {
    const is = Math.round(b[i + 4]),
      s = b[i + 3] * box.h * k * deep,
      p = spot(b[i], b[i + 1]);
    if (is === BALL) {
      put(mesh('dung'), p, s * 2.1, { roll: -time * 6, lean: time * 3, tint: [1.7, 1.5, 1.3] });
      const a = b[i + 2];
      put(mesh('beetle'), shift(p, -cos(a) * s * 1.35, sin(a) * s * 1.35), s * 1.7, { roll: 0, yaw: cos(a) > 0 ? PI / 2 : -PI / 2, tint: [1.6, 1.6, 1.6] }); // prettier-ignore
      look = p;
    } else if (is === TRAIL) cards.put(FIELD.dust, AIRY, p[0], p[1], p[2], s * 3, s * 3, [0.75, 0.42, 0.22, 0.4 * b[i + 5]], { turn: who }); // prettier-ignore
    else if (is === CRYSTAL)
      put(mesh('tower'), p, s * (b[i + 5] < 0.75 ? 1.75 : 2), { roll: b[i + 5] < 0.75 ? 0.22 * sin(time * 30) * 0.3 : 0, yaw: who, tint: b[i + 5] < 0.75 ? [2.2, 1.5, 1] : [1.5, 1.6, 1.5] }); // prettier-ignore
    else if (is !== PADDLE) put(mesh('tower'), p, s * 1.1, { roll: b[i + 2] * 3, lean: b[i + 2], tint: [1.4, 1.1, 0.9], alpha: 1 }); // prettier-ignore
  }

  /* ---- a heap: painted small, one dot for each cell, and made soft by its enlargement ---- */
  let heap = null;
  function pile() {
    const { field, cols, rows } = toy;
    if (!heap) {
      const [sheet, low, dust] = [0, 1, 2].map(() => document.createElement('canvas'));
      Object.assign(sheet, { width: 256, height: 256 });
      Object.assign(dust, { width: 256, height: 256 });
      const d = dust.getContext('2d'),
        r = random(14);
      for (let i = 0; i < 5200; i++) {
        d.fillStyle = r() < 0.5 ? 'rgba(20,0,10,0.3)' : 'rgba(255,235,190,0.22)';
        d.fillRect(r() * 256, r() * 256, 1 + r() * 1.6, 1 + r());
      }
      heap = { sheet, low, dust, c: sheet.getContext('2d'), l: low.getContext('2d'), last: -1 };
    }
    if (heap.last >= 0 && time - heap.last < 0.06 && time >= heap.last && heap.toy === toy) return;
    heap.last = time;
    heap.toy = toy;
    if (heap.low.width !== cols || heap.low.height !== rows || !heap.dots) {
      Object.assign(heap.low, { width: cols, height: rows });
      heap.dots = heap.l.createImageData(cols, rows);
    }
    const { data } = heap.dots;
    const solid = (x, y) => field[y * cols + x] && field[y * cols + x] < 200,
      skin = Array.from({ length: cols }, (_, x) => {
        let y = rows;
        while (y > 0 && solid(x, y - 1)) y--;
        return y;
      });
    // the steps between two columns become a slope
    const slope = skin.map((_, x) => {
      let sum = 0;
      for (let i = -3; i < 4; i++) sum += skin[max(0, min(cols - 1, x + i))];
      return sum / 7;
    });
    for (let x = 0; x < cols; x++) {
      // the low sun stands on the right: that slope has the light, the other one only the sky's
      const a = skin[max(0, x - 4)],
        b = skin[min(cols - 1, x + 4)],
        side = 0.86 + 0.3 * max(-1, min(1, (b - a) / 7));
      for (let y = 0; y < rows; y++) {
        const k = (y * cols + x) * 4,
          deep = y - slope[x];
        data[k + 3] = 255 * max(0, min(1, deep + 1));
        if (deep < -1) continue;
        const lit = side * (0.7 + 0.5 * Math.exp(-max(0, deep) / 5)),
          grain = field[min(rows - 1, max(y, skin[x])) * cols + x],
          ink = SANDS[(max(1, grain) - 1) % 4];
        for (let j = 0; j < 3; j++) data[k + j] = min(255, (0.55 * ink[j] + 0.45 * SAND[j]) * lit);
      }
    }
    heap.l.putImageData(heap.dots, 0, 0);
    const { c } = heap;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, 256, 256);
    c.imageSmoothingEnabled = true;
    // four times, each a little to the side: the steps between two cells become a slope
    const [w, h] = [128 / cols, 128 / rows];
    for (let i = 0; i < 8; i++) c.drawImage(heap.low, i & 1 ? w : -w, i & 2 ? h : -h, 256, 256);
    c.globalCompositeOperation = 'source-atop';
    c.drawImage(heap.dust, 0, 0);
    cards.renew(FIELD.sand, heap.sheet);
  }
  function sands() {
    pile();
    const mid = spot(0.5, 0.5);
    // `blur`: only the large picture is renewed, and the smaller ones of this field are earth to all four edges
    cards.put(FIELD.sand, FLIES, mid[0], mid[1], mid[2], box.w * k * deep, box.h * k * deep, [2.45, 1.6, 0.95, 1], { own: 0.05, blur: 0.001 }); // prettier-ignore
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += NUMBERS) {
      const p = spot(b[i], b[i + 1], deep * 0.995),
        s = b[i + 3] * box.h * k * deep,
        ink = SANDS[(Math.round(b[i + 4]) - 1) % 4];
      // it comes out of his trunk, not out of the sky
      if (b[i + 1] < mouth) continue;
      cards.put(FIELD.dust, FLIES, p[0], p[1], p[2], s * 4, s * 5, [1.6 * (ink[0] / 255) ** 1.6, 1.4 * (ink[1] / 255) ** 1.6, 1.2 * (ink[2] / 255) ** 1.6, 1], { own: 0.12 }); // prettier-ignore
    }
  }

  // the stampede comes at you, and on a wide screen above the heads of those in the jeep
  function where() {
    const name = toy?.name;
    close = name === 'crowd' ? 1.6 : 1;
    foot = tall ? 0.6 : 0.92;
    deep = tall ? 5.1 : 4.2;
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
      where();
      toy?.fit([box.w, box.h]);
    },
    change(app) {
      toy = app
        ? toyFor(app, { room: [box.w, box.h], level: full ? 'full' : 'light', seed: 11, after: toy })
        : null;
      where();
      for (const c of toy?.letters ?? []) char(c);
      mood = 0;
      look = null;
    },
    settle() {
      toy?.settle(toy.name === 'crowd' && !full ? 306 : undefined);
    },
    inside: (x, y) => x > box.x && x < box.x + box.w && y > box.y - 20 && y < box.y + box.h + 30,
    tap(x, y) {
      const back = (v, mid) => mid + (v - mid) / close;
      toy?.tap(back((x - box.x) / box.w, 0.5), back((y - box.y) / box.h, foot));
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
        const p = spot(0.5, 0.2, deep * (tall ? 1.85 : 2.1));
        bather.yaw = facing() - PI / 2 + 0.12;
        bather.more.reach = soft(bather.more.reach ?? 1.1, 1.1 + 0.05 * sin(time * 1.1), dt, 3);
        bather.more.ears = 0.4 + 0.4 * sin(time * 0.8);
        bather.look = [p[0], p[1] + 2, p[2]];
        if (!bather.x) Object.assign(bather, { x: p[0], z: p[2] + 4.4 });
        if (bather.at?.row === bather.row) {
          const tip = bones.point(bather.row, 5, [0, 0.3, 3.05]);
          bather.x += (p[0] - tip[0]) * min(1, dt * 9);
          bather.z += (p[2] - tip[2]) * min(1, dt * 9);
          mouth = (eye.dot(tip)[1] - box.y) / box.h;
          bather.at.row = -1; // until it has been drawn again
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
        put(mesh('log'), p, [max(0.62, wide), 0.62, 0.62], { tint: [1.35, 1.25, 1.2] });
        // sand would run off at both ends
        const high = box.h * 0.46 * k * deep;
        if (name === 'grains')
          for (const s of [0, 1]) put(mesh('log'), spot(s, 0.77, deep * 0.99), [high / 5.2, 0.5, 0.5], { roll: PI / 2, tint: [1.35, 1.25, 1.2] }); // prettier-ignore
      }
      if (name === 'rim') {
        const { x, y, r } = toy.ring,
          p = spot(x ?? 0.5, y ?? 0.5),
          size = 2 * r * box.h * k * deep;
        put(mesh('ring'), p, size * 1.03, { tint: [1.5 + toy.flash, 1.35 + toy.flash * 0.4, 1.2] });
        // the horns go round with the scroll
        put(mesh('horns'), p, size * 1.03, { roll: -toy.paddle.angle, tint: [1.5, 1.4, 1.2] });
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
        if (name === 'fall') letters(d, i);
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
