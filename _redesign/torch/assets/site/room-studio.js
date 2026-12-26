/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fifth room: the studio's. One painted panel for each app, however many there are; the torch goes along from one to the next, and what it leaves sinks into the dark.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { PAINT, Wall } from './wall.js';
import { dog, robot } from './crew.js';
import { draw as picture } from './marks.js';
import { opening, panel, solid } from './panel.js';
import { blocks, dado, reeds } from './pattern.js';
import { ground } from './rows.js';
import { bomb, falseWall, lettered, penguin, puff, spark } from './studio-things.js';
import { stone } from './clay.js';
import { apps } from './apps.js';
import { after, before, guest, list, tiles } from './words.js';

const PLAN = {
  wide: {
    high: 3.1,
    span: 3.7,
    crew: [0.52, 1.36],
    mark: [2.68, 1.99, 0.9],
    niche: [0.42, 0.5, 2.62],
    ball: 1.96,
  },
  tall: {
    high: 4.7,
    span: 2.7,
    crew: [0.16, 2.78],
    mark: [2.08, 3.28, 0.58],
    niche: [0.2, 2.24, 2.2],
    ball: 1.62,
  },
};
const CREW = [1.46, 1.02];
const FUSE = 2.4; // seconds from the wick to the bang
const MOVE = 1.7; // and from one panel to the next

// what the two of them are doing at each panel: robot, dog, where the dog stands
const ACTS = [
  { robot: { offer: 5 }, dog: { pose: 'trot', phase: 0.12 } },
  { robot: { offer: -4, eyes: 'happy' }, dog: { pose: 'trot', phase: 0.62, holds: 'ball' } },
  { robot: { offer: 9 }, dog: { pose: 'sit', eyes: 'happy' } },
  { robot: { offer: 2, step: 0.4 }, dog: { pose: 'stand', holds: 'ball' } },
];
const PLEASED = { robot: { offer: 15, eyes: 'happy' }, dog: { pose: 'trot', phase: 0.4, eyes: 'happy' } };
function crew(act, back = false) {
  return (scale) => {
    const w = new Wall(...CREW, scale);
    w.dye.strokeStyle = PAINT.yellow;
    w.dye.lineWidth = 0.022;
    w.dye.strokeRect(0.02, 0.02, CREW[0] - 0.04, CREW[1] - 0.04);
    w.dye.strokeStyle = PAINT.red;
    w.dye.lineWidth = 0.008;
    w.dye.strokeRect(0.042, 0.042, CREW[0] - 0.084, CREW[1] - 0.084);
    ground(w, 0.045, CREW[0] - 0.045, 0.1);
    w.figure(dog({ ...act.dog, back }), 0.34, 0.1, 0.5);
    w.figure(robot({ ...act.robot, back }), 0.9, 0.1, 0.84);
    return w;
  };
}

export function room(look, stock, { small, tall, page, story }) {
  const p = tall ? PLAN.tall : PLAN.wide;
  const group = new T.Group();
  const spell = tiles.length > 0;
  const size = Math.min(0.335, p.niche[2] / Math.max(1, after.length));
  const [nx, ny] = p.niche;
  const nh = size * 1.06 + 0.05;
  const nw = size * after.length + 0.04;
  const shown = list.length ? list : [null];

  /* one panel of the wall. plain: nobody has painted it yet */
  const make = (app, i, plain = false) => {
    const slot = { at: i, pieces: [], things: [] };
    const face = (scale) => {
      const w = new Wall(p.span, p.high, scale);
      dado(w, 0.3);
      blocks(w, 0, p.span, p.high - 0.41, 0.085);
      reeds(w, 0, p.span, p.high - 0.31, 0.31);
      // two painted posts, so that every panel has a frame
      for (const x of [0.02, p.span - 0.08]) {
        w.dye.fillStyle = PAINT.blue;
        w.dye.fillRect(x, 0.44, 0.06, p.high - 0.86);
        w.dye.fillStyle = PAINT.yellow;
        w.dye.fillRect(x + 0.02, 0.44, 0.02, p.high - 0.86);
      }
      if (app) {
        const [mx, my, s] = p.mark;
        w.deep = true;
        for (const c of [w.cut, w.dye]) {
          c.save();
          c.translate(mx, my);
          c.scale(1, -1);
          if (c === w.cut) {
            c.fillStyle = '#f00';
            picture(c, app, 0, 0, s);
          } else {
            c.strokeStyle = PAINT.red;
            c.lineWidth = 0.02;
            c.strokeRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
            c.strokeStyle = PAINT.blue;
            c.lineWidth = 0.035;
            c.strokeRect(-s * 0.645, -s * 0.645, s * 1.29, s * 1.29);
          }
          c.restore();
        }
      }
      return w;
    };
    const wall = sheet(
      look,
      face,
      { seed: 50 + i * 3, kept: 0.8, soot: 0.5, gold: 1, care: [0.3, 1.2, p.span - 0.6, 1.6] },
      { first: 70, full: small ? 260 : 360, room: 4 },
    );
    const first = i === 0 && spell;
    const act = ACTS[i % ACTS.length];
    const holes = plain ? [] : [[p.crew[0], p.crew[1], p.crew[0] + CREW[0], p.crew[1] + CREW[1]]];
    if (first) holes.push([nx, ny, nx + nw, ny + nh]);
    const add = (m, x = 0) => {
      m.traverse?.(
        (q) =>
          q.material?.uniforms?.uO &&
          slot.pieces.push([q.material.uniforms.uO.value, q.material.uniforms.uO.value.x + x]),
      );
      group.add(m);
      return m;
    };
    add(panel(wall, { origin: [0, 0, 0], across: [1, 0, 0], up: [0, 1, 0], small, holes }));
    // as they are, looking behind them, and pleased
    slot.crew = (plain ? [] : [crew(act), crew(act, true), crew(PLEASED)]).map((drawing) =>
      add(
        panel(
          sheet(
            look,
            drawing,
            { seed: 9 + i, kept: 1, soot: 0.2 },
            { first: 110, full: small ? 420 : 560, room: 4 },
          ),
          { origin: [p.crew[0], p.crew[1], 0], across: [1, 0, 0], up: [0, 1, 0], small },
        ),
      ),
    );
    if (first) {
      add(
        opening(stock.edge, {
          at: [nx, ny, 0],
          across: [1, 0, 0],
          w: nw,
          h: nh,
          deep: 0.3,
          back: stock.edge,
          small,
        }),
      );
      add(
        panel(stock.edge, { origin: [nx, ny, 0], across: [1, 0, 0], up: [0, 0, -1], crop: [nw, 0.3], small }),
      );
    }
    return slot;
  };
  const walls = shown.map((app, i) => make(app, i));
  // with only one or two apps the wall still goes on to both sides
  const spare = shown.length < 3 ? [make(null, 90, true), make(null, 91, true)] : [];
  const home = walls[0];
  const thing = (mesh, x, y, z) => {
    mesh.position.set(x, y, z);
    group.add(mesh);
    home.things.push([mesh.position, x]);
    return mesh;
  };

  /* what belongs to the featured app: its letters, and its penguin when it has one */
  const letters = [];
  let shutter = null;
  if (spell) {
    const parts = [
      [before, 0],
      [after.slice(before.length), before.length],
    ].filter(([t]) => t);
    for (const [text, from] of parts) {
      const l = lettered(look, text, size, { small, room: 4 });
      const x = nx + 0.02 + from * size;
      l.put(x, ny, -0.045);
      group.add(l.group);
      l.group.traverse(
        (q) =>
          q.isMesh &&
          home.pieces.push(q.material.uniforms.uO ? [q.material.uniforms.uO.value, x] : [q.position, x]),
      );
      letters.push(l);
    }
    if (parts.length > 1) {
      const x = nx + 0.02 + before.length * size - 0.02;
      shutter = falseWall(nx + nw - x, nh);
      thing(shutter.mesh, x, ny, 0.02);
      shutter.x = x;
    }
  }
  if (guest === 'fizz') {
    const seat = solid(stone(-0.15, 0, -0.13, 0.3, ny - 0.02, 0.26, [0.5, 0.41, 0.28]), { shine: 0.02 });
    thing(seat, nx - 0.02 + (tall ? 0.22 : 0.0), 0, 0.42);
    home.penguin = thing(penguin(), nx - 0.02 + (tall ? 0.22 : 0.0), ny - 0.02, 0.42);
  }

  /* the ball. It stands in front of the loose stones and belongs to the studio, so it is there at every panel */
  const ball = bomb(ny - 0.08);
  ball.group.position.set(p.ball, 0, 0.62);
  const star = spark();
  const smoke = puff(small ? 22 : 36);
  group.add(ball.group, star, smoke);

  // the floor and the sky run on for ever: two lengths of each
  const lengths = [0, 1].flatMap((k) => [
    panel(stock.ground, {
      origin: [k * 10, 0, 3.4],
      across: [1, 0, 0],
      up: [0, 0, -1],
      crop: [10, 3.4],
      small,
    }),
    panel(stock.night, {
      origin: [k * 10, p.high, 0],
      across: [1, 0, 0],
      up: [0, 0, 1],
      crop: [10, 3.4],
      small,
    }),
  ]);
  group.add(...lengths);

  const mid = tall ? 1.32 : 2.28;
  const eye = tall
    ? { p: [mid, 1.84, 3.0], yaw: 0, tilt: 0, fov: 80 }
    : { p: [mid, 1.5, 3.25], yaw: 0, tilt: 0, fov: 50 };
  const go = (dx, dz, yaw = 0) => ({ ...eye, p: [eye.p[0] + dx, eye.p[1], eye.p[2] + dz], yaw });
  const rest = tall ? [1.7, 2.62, 0.8] : [2.16, 1.36, 0.8];
  const out = {
    group,
    away: [0, -0.15, -1],
    over: 2.7,
    who: ['hat', 'him'],
    drift: [1, 0],
    lantern: { at: [mid, 0.5, 40], power: tall ? 130 : 170 },
    path: [
      [-0.5, go(-0.8, 0.5, 0.1)],
      [-0.22, go(0, 0.05)],
      [0.22, go(0, -0.05)],
      [0.5, go(2.2, -0.5, 0.7)],
    ],
    reach: {
      at: [0, 0, 0.8],
      min: tall ? [0.2, 2.1, 0.8] : [0.1, 0.5, 0.8],
      max: tall ? [2.5, 4.0, 0.8] : [4.6, 2.5, 0.8],
    },
    rest: [...rest],
    party: tall
      ? [
          [0.2, 1.6, 1.32],
          [0.72, 1.6, 1.56],
        ]
      : [
          [-0.02, 1.6, 0.95],
          [0.42, 1.6, 1.16],
        ],
    lamps: [[tall ? 2.06 : 3.04, tall ? 2.5 : 0.84, 0.72]],
    lit: 0, // seconds since the wick was lit
    boom: 0,
    pos: 0,
  };

  /* going from one app to the next: the light leaves first */
  let from = 0;
  let to = 0;
  let t = 1;
  apps.on(({ app, d }) => {
    const i = list.indexOf(app);
    from = out.pos;
    const n = list.length;
    // the nearest place this panel can be in the way we are going
    to = Math.round(from) + d;
    while (((to % n) + n) % n !== i) to += d;
    if (Math.abs(to - from) > n / 2 + 1) to = from + d;
    t = story.calm ? 1 : 0;
    page.sound('along');
    return new Promise((done) => setTimeout(done, story.calm ? 0 : MOVE * 420));
  });
  /* the wick. What is behind the loose stones comes with the bang */
  out.light = () => {
    if (out.lit || out.boom) return false;
    out.lit = 0.001;
    page.sound('wick');
    return true;
  };
  out.reset = () => {
    out.lit = out.boom = 0;
  };
  let hop = 0; // seconds for which they are still pleased
  const flame = new T.Vector3(-9, 0, 0);
  const here = new T.Vector3();
  const tip = new T.Vector3();
  out.step = ({ dt, time, torch, hand, cam, story: s, calm }) => {
    // which point of the wall the hand is over
    flame
      .copy(hand.to)
      .setY(hand.to.y + 0.16)
      .sub(cam.position)
      .multiplyScalar(cam.position.z / (cam.position.z - 0.8))
      .add(cam.position);
    if (t < 1) t = Math.min(1, t + dt / MOVE);
    const e = t * t * t * (t * (6 * t - 15) + 10);
    out.pos = from + (to - from) * e;
    if (t >= 1) {
      // keep the numbers small
      const n = shown.length;
      const turns = Math.floor(to / n) * n;
      from = to -= turns;
      out.pos = to;
    }
    // the torch goes ahead, and a little higher, while everything moves
    const ahead = Math.sin(Math.PI * Math.min(1, t * 1.15)) * Math.sign(to - from || 0);
    out.rest[0] = rest[0] + ahead * 0.55;
    out.rest[1] = rest[1] + Math.abs(ahead) * 0.12;
    torch.air *= 1 - 0.45 * Math.sin(Math.PI * t) ** 2 * (t < 1 ? 1 : 0);
    hop = Math.max(0, hop - dt);
    const n = shown.length;
    const turned = calm ? true : s.pulls > 0;
    const place = (w, slot) => {
      w.x = (slot - out.pos) * p.span;
      for (const [v, x0] of w.pieces) v.x = x0 + w.x;
      for (const [v, x0] of w.things) v.x = x0 + w.x;
      return slot;
    };
    const taken = [];
    for (const w of walls) {
      taken.push(place(w, w.at + n * Math.round((out.pos - w.at) / n)));
      const show = hop > 0 && (calm || hop % 0.8 > 0.4) ? 2 : turned ? 1 : 0;
      w.crew.forEach((c, k) => (c.visible = k === show));
    }
    const near = [-1, 0, 1, 2].map((k) => Math.floor(out.pos) + k).filter((k) => !taken.includes(k));
    spare.forEach((w, k) => place(w, near[k]));
    lengths.forEach((m, i) => {
      const run = (((out.pos * p.span) % 10) + 10) % 10;
      m.material.uniforms.uO.value.x = (i >> 1) * 10 - run - 1.5;
    });
    if (home.penguin) {
      const near = Math.max(0, 1 - Math.hypot(torch.at.x - home.penguin.position.x, torch.at.y - ny) / 0.9);
      home.penguin.rotation.y = 0.35 + 0.25 * Math.sin(time * 0.6);
      home.penguin.rotation.z = calm ? 0 : near * 0.09 * Math.sin(time * 5.2); // a little dance when it is warm
      home.penguin.position.y = ny - 0.02 + (calm ? 0 : near * 0.012 * Math.abs(Math.sin(time * 5.2)));
    }
    // the ball, its wick, and what follows
    if (!out.lit && !out.boom && !calm) {
      tip.set(p.ball + 0.07, ball.top, 0.62);
      if (
        tip.distanceTo(here.copy(torch.at).setY(torch.at.y + 0.1)) < 0.21 &&
        s.room === 4 &&
        torch.air > 0.9 &&
        page.moved
      )
        out.light();
    }
    if (out.lit && !out.boom) {
      out.lit += dt;
      const k = Math.min(1, out.lit / FUSE);
      ball.cord.geometry.setDrawRange(0, Math.floor(24 * (1 - k)) * 48);
      ball.wick.getPoint(1 - k, star.material.uniforms.uAt.value).add(ball.group.position);
      star.material.uniforms.uOn.value = Math.min(1, out.lit * 4);
      star.material.uniforms.uT.value = time;
      if (k >= 1) {
        out.boom = 0.001;
        out.lit = 0;
        star.material.uniforms.uOn.value = 0;
        ball.black.visible = ball.cord.visible = false;
        ball.fall();
        smoke.material.uniforms.uAt.value.set(p.ball, ball.middle, 0.6);
        if (shutter && !shutter.down && Math.abs(home.x) < 0.4)
          shutter.fall([p.ball - shutter.x, ball.middle - ny], -ny);
        page.sound('bang');
        page.burst();
        if (home.x > -0.4 && home.x < 0.4)
          tiles
            .filter((q) => q.late)
            .forEach((q, k) => page.sound('letter', { i: k * 2, gap: 0, wait: 1.3 + k * 0.17 }));
      }
    }
    if (out.boom) {
      out.boom += dt;
      shutter?.step(dt);
      ball.step(dt);
      // the flame is pressed down by the push of air, and comes back
      torch.burn *= 1 - 0.5 * Math.max(0, 1 - Math.abs(out.boom - 0.2) / 0.3);
    }
    smoke.visible = out.boom > 0 && out.boom < 7;
    smoke.material.uniforms.uT.value = out.boom;
    smoke.material.uniforms.uLit.value.set(0.62, 0.4, 0.22).multiplyScalar(0.7 * torch.burn);
  };
  /* touch Botch or Fetch with the light and they say something */
  out.touch = () => {
    const [x, y] = [flame.x - p.crew[0], flame.y - p.crew[1]];
    if (x < 0 || y < 0 || x > CREW[0] || y > CREW[1]) return;
    say(x < 0.62 ? 'bark' : 'hello');
  };
  const say = (what) => {
    page.sound(what);
    hop = 2.4;
  };
  out.type = (key) =>
    ({ b: 'hello', f: 'bark' })[key.toLowerCase()] && say(key.toLowerCase() === 'f' ? 'bark' : 'hello');
  out.shutter = shutter;
  return out;
}
