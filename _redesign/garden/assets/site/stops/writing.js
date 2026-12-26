/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Deep snow. Botch sweeps the notes clean one after another. Fetch digs along under the snow, with nothing but his tail out.
import { Path } from '../kit/geo.js';
import { leap, shake } from '../crew/moves.js';
import { until, wait } from '../crew/walker.js';

const SNOW = [0.9, 0.95, 1],
  DEEP = -1.02; // how far under he goes, for his size

// under the snow along these places. All you see is a ridge, and a tail
function* burrow(crew, places) {
  const { fetch, w } = crew,
    path = new Path([[fetch.x, 0, fetch.z], ...places.map(([x, z]) => [x, 0, z])]),
    way = fetch.follow(path, { pace: 4.6 });
  let { x, z } = fetch;
  way.next();
  for (;;) {
    const dt = yield;
    fetch.up = DEEP * fetch.size;
    const over = way.next(dt).done,
      far = Math.hypot(fetch.x - x, fetch.z - z);
    if (far > 0.3) {
      w.sand.mark(
        (x + fetch.x) / 2,
        (z + fetch.z) / 2,
        fetch.towards(x, z),
        far + 0.2,
        0.5 * fetch.size,
        6,
        1,
        w.random(),
      );
      w.sound.play('snow', { pan: fetch.x / w.span });
      ({ x, z } = fetch);
    }
    if (over) return;
  }
}

// one note, in short strokes
function* sweep(crew, note, back) {
  const { botch, tool, w } = crew,
    { from, along, face } = lane(note, botch.size, w.tall, back),
    { x, foot, powder } = note;
  yield* botch.go(...from, { pace: 2.6, room: null });
  for (let t = 0, stroke = -1; t < 1.9;) {
    const dt = yield,
      k = Math.min(1, (t += dt) / 1.8),
      swing = Math.sin(t * 7),
      e = Math.min(1, dt * 4);
    botch.x += (from[0] + along[0] * k - botch.x) * e;
    botch.z += (from[1] + along[1] * k - botch.z) * e;
    botch.turn(face + swing * 0.2, dt, 9);
    botch.pose('sweep').look(null);
    const at = w.tall
      ? [x + note.w / 2 - 0.5 + Math.abs(swing) * 0.1, botch.z + swing * 0.3]
      : [botch.x + swing * 0.35, foot - 0.1 + Math.abs(swing) * 0.1];
    tool.down(...at);
    powder.value = Math.max(0, powder.value - dt * 0.7);
    if (Math.floor(t * 2.2) === stroke) continue;
    stroke = Math.floor(t * 2.2);
    crew.dug?.(...at, swing * 1.4, 1.2);
    w.sound.play('snow', { pan: at[0] / w.span });
  }
  powder.value = 0;
  botch.pose('stand');
}
/* where he stands while he sweeps a note, and how far he moves: along its foot, or on a phone down its
   right side. Never on it, and never on the next one */
const lane = (note, size, tall, back) =>
  tall
    ? {
        from: [note.x + note.w / 2 + 0.42 * size, note.top + 0.35],
        along: [0, note.d * 0.7],
        face: -Math.PI / 2,
      }
    : {
        from: [note.x - note.w * (back ? -0.36 : 0.36), note.foot + 1.24 * size],
        along: [note.w * (back ? -0.72 : 0.72), 0],
        face: Math.PI,
      };
// one row to the right and the next one back, so that he never has to walk over a note: [note, whether he goes to the left]
const round = (notes, back) => {
  const rows = [];
  for (const n of notes) {
    const row = rows.find((r) => Math.abs(r[0].z - n.z) < n.d / 2);
    if (row) row.push(n);
    else rows.push([n]);
  }
  return rows.flatMap((row, i) => {
    const left = back !== (i % 2 === 1);
    return (left ? row.toReversed() : row).map((n) => [n, left]);
  });
};
// and where he waits: the first of these places with nothing on it
const free = (w, plan) => {
  const notes = plan.papers,
    title = plan.spots['title' + Math.round(w.u)],
    { all } = plan.spots,
    low = Math.max(...notes.map((n) => n.foot));
  return (
    (w.tall
      ? [
          [w.span * 0.325, all.z + 0.1],
          [w.span * 0.25, low + 0.4],
        ]
      : [
          [w.span * 0.26, low + 0.2],
          [w.span * 0.26, low + 1.3],
          [title.x + title.w / 2 + 1.3, title.z + 0.9],
        ]
    ).find(([x, z]) => !w.inside(x, z, 0.5) && w.near(z, w.deep * 0.42)) ?? [w.span * 0.3, low + 1]
  );
};

export const writing = {
  *botch() {
    const { botch, tool, plan, w } = this,
      notes = plan.papers,
      home = free(w, plan);
    tool.sweeps = true;
    for (const n of notes) n.powder.value = 1;
    tool.up();
    if (!botch.within(0.4))
      botch.place((w.tall ? 1 : -1) * (w.span * 0.41 + 1), notes[0].foot + 1, w.tall ? -1.5 : 1.5);
    for (let back = false; ; back = !w.tall && !back) {
      for (const [note, left] of round(notes, back)) {
        tool.up();
        yield* sweep(this, note, left);
      }
      tool.up();
      // all of them can be read again. More snow is on its way
      yield* botch.go(...home, { pace: 2.2, room: null });
      tool.plant();
      botch.feel('happy');
      yield* botch.turnTo(w.tall ? -0.3 : 0.2, 0.8);
      yield* wait(9);
      botch.feel(null);
      yield* wait(9);
      for (const n of notes) n.powder.value = 1;
    }
  },
  *fetch() {
    const { fetch, plan, w } = this,
      notes = plan.papers,
      side = w.span * 0.33,
      { all } = plan.spots,
      low = w.tall ? all.x + all.w / 2 + 0.9 : side,
      gap = w.tall ? side : w.span * 0.155, // between the title and the way to all posts
      top = Math.max(Math.min(...notes.map((n) => n.top)) - 0.64, w.zc - w.deep * 0.4),
      foot = Math.min(Math.max(...notes.map((n) => n.foot)) + 0.9, w.zc + w.deep * 0.4),
      fling = (x, y, z, vx, vy, vz) =>
        this.dust.add(x, y, z, vx, vy, vz, 0.6, 0.07 + w.random() * 0.08, ...SNOW),
      out = w.span * 0.5 + 1.4,
      // along the top, round outside the picture, and back along the foot
      ways = [
        [[gap, top]],
        [
          [out, top],
          [out, foot],
          [low, foot],
        ],
        [
          [-out, foot],
          [-out, top],
          [-side * 0.4, top],
        ],
      ];
    fetch.up = DEEP * fetch.size;
    fetch.place(-out, top, 1.5);
    for (let i = 0; ; i++) {
      yield* burrow(this, ways[i % ways.length]);
      // up he comes, and shakes it off
      this.dug?.(fetch.x, fetch.z, 0, 0);
      yield* leap(fetch, fetch.x, fetch.z, 0.02, 0.9);
      fetch.up = null;
      yield* fetch.turnTo(0, 0.3);
      yield* shake(fetch, w, fling);
      fetch.pose('sit').feel('happy').look(null);
      this.called = false;
      yield* until(() => this.called, 5);
      this.called = false;
      fetch.feel(null).pose('bow');
      yield* wait(0.5);
      w.sound.play('bark', { pan: fetch.x / w.span, gain: 0.6 });
      yield* leap(fetch, fetch.x + (i % 3 ? -0.7 : 0.7), fetch.z, DEEP * fetch.size, 1);
      this.dug?.(fetch.x, fetch.z, 0, 0);
    }
  },
};
