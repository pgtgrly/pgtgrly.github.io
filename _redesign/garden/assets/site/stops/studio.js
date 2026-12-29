/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An afternoon in autumn, at the studio. Fetch runs round the leaves when they have to become something else, and digs for the letters that are missing.
import { TAU } from '../kit/shape.js';
import { Path } from '../kit/geo.js';
import { until, wait } from '../crew/walker.js';

// once round the picture, fast enough to take the leaves along
function* round(crew, studio) {
  const { fetch, w } = crew,
    { leaves } = studio,
    R = leaves.size * 0.62,
    from = Math.atan2(fetch.z - leaves.z, fetch.x - leaves.x),
    way = Array.from({ length: 9 }, (_, i) => {
      const a = from + (i / 8) * TAU * 0.96;
      return [leaves.x + Math.cos(a) * R, 0, leaves.z + Math.sin(a) * R * 0.92];
    });
  crew.trail = crew.mess.begin(0.6);
  w.sound.play('bark', { pan: fetch.x / w.span, gain: 0.6 });
  yield* fetch.follow(new Path([[fetch.x, 0, fetch.z], ...way]), { pace: 11 });
  crew.trail = null;
}
// nose down, sand flying, and out comes a letter
function* dig(crew, studio, l) {
  const { fetch, w } = crew,
    { letters } = studio,
    x = letters.at(l.i),
    z = letters.z - letters.size * 0.5;
  yield* fetch.go(x, z - 0.75 * fetch.size, { pace: 4.2, pose: 'trot', room: null });
  yield* fetch.turnTo(0, 0.25);
  for (let t = 0, next = 0; t < 0.95;) {
    t += yield;
    fetch.pose('dig');
    if (t < next) continue;
    next += 0.12;
    crew.dug?.(x, z, w.random() - 0.5, -1.6);
    w.sand.mark(x, z + 0.3, 0, 0.6, 0.6, 3, 0.7, w.random());
    w.sound.play('paws', { pan: x / w.span });
  }
  letters.find(l);
  w.sound.play('chime', { pan: x / w.span, pitch: 1 + l.i * 0.12 });
  fetch.pose('stand').feel('happy');
  yield* wait(0.4);
  fetch.feel(null);
}

// where the two stand: between the stone and the picture, or on a phone beside the studio's name and by the stone
const places = ({ w, plan, fetch }) => {
  const { stone, leaves } = w.studio,
    edge = leaves.x - leaves.size * 0.6,
    title = plan.spots['title' + Math.round(w.u)];
  // a very small phone has no room for the picture, so they stand close together at the right
  if (w.tall && leaves.size < 0.5)
    return [
      [w.span * 0.2, title.z + 0.82],
      [w.span * 0.34, title.z + 0.8],
    ];
  return w.tall
    ? [
        [Math.min(Math.max(title.x + title.w / 2 + 1.16, w.span * 0.2), w.span * 0.255), title.z + 1.02],
        w.clear(stone.x + stone.k * 0.66, leaves.z + leaves.size * 0.49, 0.28 * fetch.size),
      ]
    : [
        w.clear(edge - 2.1, leaves.z + leaves.size * (w.H < 365 ? 0.34 : 0.24), 0.5),
        w.clear(edge - 0.35, leaves.z + leaves.size * 0.5, 0.5),
      ];
};

// all the ground the ring has gone over, up and down in rows, for the rake
function ruined(crew, studio) {
  const { mess, w } = crew,
    { stone, size } = studio,
    trail = mess.begin(0.4),
    R = size * 1.25,
    foot = Math.min(stone.z + R, w.zc + w.deep * 0.4);
  let way = 1;
  for (let z = stone.z - R * 0.5; z < foot; z += 0.92, way = -way)
    for (let i = 0; i <= 20; i++) mess.add(trail, stone.x + way * (i / 10 - 1) * R, z);
}

export const studio = {
  *botch() {
    const { botch, tool, mess, w } = this,
      { studio: at } = w,
      { stone, leaves } = at,
      [home] = places(this);
    let { went } = at;
    if (!botch.within(0.4)) botch.place(w.span * 0.41 + 1, home[1], -1.5);
    tool.up();
    yield* botch.go(...home, { pace: 2.6 });
    tool.plant();
    for (;;) {
      const dt = yield;
      if (this.greeted > 0) continue;
      const loud = stone.busy && stone.t < 1.7;
      botch.turn(botch.towards(stone.x, stone.z) * 0.25, dt, 4);
      botch.feel(loud ? 'shut' : null).look(stone.busy ? null : leaves.moving > 0 ? leaves : null);
      if (stone.busy || leaves.moving > 0) continue;
      if (w.still) continue;
      if (went !== at.went) {
        went = at.went;
        ruined(this, at);
      }
      if (!mess.next()) continue;
      yield* this.repair();
      tool.up();
      yield* botch.go(...home, { pace: 2.2 });
      tool.plant();
    }
  },
  *fetch() {
    const { fetch, w } = this,
      { studio: at } = w,
      { letters, fizz, stone } = at,
      [, seat] = places(this);
    let { turned, went } = at,
      dug = false;
    if (w.still) {
      // A still shows Fetch's answer on this side of the beds. Never
      // leave him frozen behind a letter or half outside the picture.
      let facing = 1;
      for (;;) {
        if (this.called) {
          this.called = false;
          facing *= -1;
        }
        const turn = (at.turned + at.went) % 2;
        fetch.place(...seat, facing * (turn ? 0.61 : 0.16));
        fetch
          .pose(turn ? 'stand' : 'sit', true)
          .feel(turn ? 'happy' : null)
          .look(null);
        yield;
      }
    }
    if (!fetch.within(0.4)) fetch.place(w.span * 0.41 + 1, seat[1], -1.5);
    yield* fetch.go(...seat, { pace: 4, pose: 'trot' });
    for (;;) {
      yield* fetch.turnTo(0.2, 0.3);
      fetch.pose('sit').look(null);
      yield* until(
        () => turned !== at.turned || went !== at.went || this.called || stone.busy,
        dug ? 60 : 3.4,
      );
      if (stone.busy) {
        // flat on the ground until it is over
        fetch.pose('duck').feel('shut');
        yield* until(() => !stone.busy || stone.t > 2.6);
        fetch.pose('stand').feel(null);
      }
      if (this.called || turned !== at.turned) {
        this.called = false;
        turned = at.turned;
        yield* round(this, at);
      }
      went = at.went;
      if (!letters.away && letters.hidden.length) {
        for (const l of letters.hidden) {
          if (letters.away) break;
          yield* dig(this, at, l);
        }
        if (fizz && !letters.away) fizz.want = 1;
      }
      dug = true;
      yield* fetch.go(...seat, { pace: 3.4, pose: 'trot' });
    }
  },
};
