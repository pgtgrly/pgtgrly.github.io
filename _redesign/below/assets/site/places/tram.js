/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third place: a tram stop with no street. A board for each talk, hung down the shaft one after another, and the tram that brought them,
// which goes up again to where it likes to hang. The stair that leads on is made of keyboards.
import { lamppost } from '../things/iron.js';
import { FOCUS } from '../place.js';
import { column } from './column.js';
import { onTheWay, walls } from './shaft.js';

const WARM = [1, 0.74, 0.42];
const GROUND = { wide: -2.95, tall: -3.62 };
const ROW = 6.2; // how far down the next two boards hang, on a wide screen: under the platforms
const ROOM = { tram: 1.6, between: 0.24 }; // on a tall one: between the first board and the second, and between the others
const PLACES = (w) => [
  { x: -w * 0.335, y: -0.98, z: 0.35 },
  { x: w * 0.325, y: 0.36, z: 0.9 },
  { x: w * 0.33, y: 2.72, z: 1.4 },
];
const on = (z) => (FOCUS + z) / FOCUS;

// where the boards hang, any number of them, and how far the eye has to sink to see them all
const boards = (sizes, v) => {
  if (!v.tall) {
    const rows = Math.ceil(Math.max(0, sizes.length - 3) / 2);
    const spots = sizes.map((_, i) => {
      if (i < 3) return { ...PLACES(v.w)[i], sunk: 0 };
      const [row, right] = [Math.floor((i - 3) / 2) + 1, i % 2 === 0];
      return { x: (right ? 0.31 : -0.31) * v.w, y: right ? 0.1 : 0.9, z: -0.25, sunk: row * ROW };
    });
    return { spots, fall: rows * ROW };
  }
  return column(sizes, v, {
    ground: GROUND.tall,
    top: 0.26,
    edge: 0.2,
    gap: (i) => (i ? ROOM.between : ROOM.tram),
  });
};

const layout = (v) => {
  const long = v.tall ? 4.1 : 7.4;
  const mid = v.tall ? -0.55 : -v.w / 2 + long / 2 - 0.35;
  return {
    long,
    mid,
    ground: v.tall ? GROUND.tall : GROUND.wide,
    post: mid + long / 2 - (v.tall ? 3.5 : 1.75),
  };
};

export const tram = {
  plan: ({ v, size }) => {
    const { spots, fall } = boards(size.talks, v);
    const { ground, post } = layout(v);
    const home = [v.tall ? post + 1.2 : fall ? post + 2.4 : post + 0.72, ground, 0];
    return { fall, spots, home };
  },
  // where the tram stops, seen from the middle of this place
  halt: ({ v, spots }) => {
    const { ground, post } = layout(v);
    const { tall } = v;
    const gap = tall
      ? spots.length > 1
        ? (spots[0].y - spots[0].sunk + spots[1].y - spots[1].sunk) / 2 - 0.45
        : 0.6
      : 1.92;
    return {
      door: [post + (tall ? 1.4 : 0.9), ground - 0.12, 1.5],
      rest: [(tall ? 0.25 : 1.15) * on(7.4), gap * on(7.4), 7.4],
      step: [post + (tall ? 0.6 : 0.25), ground + 0.03, 0],
    };
  },

  build(place, { v, size }) {
    const { tall, w } = v;
    const X = w / 2;
    const { spots } = place.way;
    const { fall } = place;
    const { long, mid, ground, post } = layout(v);
    const s = (z, title) => place.sheet(z, title);
    const thin = ['roots', 23, { wide: 4.4, long: 3.2, many: 8, w: 0.13 }];
    const arm = lamppost.lantern;
    let q;

    /* ---- between us and it: black, soft, sliding past ---- */
    q = s(-8.4, 'a root against the glass');
    q.put(
      ['roots', 11, { wide: 2.4, long: 4.6, many: 4, w: 0.3 }],
      tall ? X * 1.05 : -X * 1.04,
      tall ? 5.9 : 5.7,
      { s: tall ? 0.34 : 0.62, sway: 0.4 },
    );
    q = s(-7.2, 'ferns, very near');
    q.put(['fern', 3], X * 0.98, -5.5, { s: tall ? 0.8 : 1.5, sway: 0.5, turn: -0.2, sunk: fall });
    q.put(['fern', 8, { many: 9 }], -X * 1.02, -5.7, {
      s: tall ? 0.7 : 1.1,
      sway: 0.5,
      turn: 0.2,
      sunk: fall,
    });
    q = s(-6, 'more roots');
    q.put(thin, tall ? -X * 0.9 : X * 0.3, 5.7, { s: tall ? 0.34 : 0.5, sway: 0.4 });
    q = s(-4.6, 'the edge of the street above');
    q.put(['overhang', tall ? 44 : 34], 0, tall ? 5.05 : 5.15, { s: tall ? 0.16 : 0.56, head: [0.8, 1.1] });
    q = s(-3.4, 'grass at the lip');
    q.put(['grass', 5, { wide: 5, many: 60, high: 1.1 }], -X * 0.5, -5.4, {
      s: tall ? 0.6 : 0.95,
      dark: 0.96,
      sway: 1,
      sunk: fall,
    });
    q.put(['fern', 17, { many: 6 }], X * 0.24, -5.35, { s: 0.62, dark: 0.96, sway: 0.8, sunk: fall });
    q = s(-2.2, 'a railing');
    if (!tall) q.put(['railing'], -X * 0.86, -4.75, { s: 1.15, dark: 0.86, sunk: fall });
    q.put(['fern', 3], X * 0.62, -5.15, { s: 0.85, dark: 0.86, sway: 0.8, sunk: fall });
    q = s(-1.1, 'roots and wires');
    q.put(thin, tall ? X : -X * 0.42, 5.3, { s: tall ? 0.5 : 0.75, dark: 0.7, sway: 0.4 });
    if (!tall) q.put(['wire', 11, 0.7], 2.6, 4.95, { s: 1.3, dark: 0.8 });

    /* ---- where one stands: up here, and again at the foot when the boards go on for longer ---- */
    const platform = (sunk) => {
      q = s(0, 'the platform');
      q.put(['deck', long, { at: 0.6, deep: 3.4 }], mid, ground, { foot: [0.7, 3.4], sunk });
      if (!tall && !sunk) q.put(['canopy', 4.7, 3.15], -X * 0.67, ground);
      const k = tall ? 0.46 : 0.98;
      q.put(['lamppost'], post, ground, { s: k, sunk });
      q.lamp(post + arm[0] * k, ground + arm[1] * k - sunk, tall ? 4 : 5.6);
      q.put(['moss', 2], mid + long / 2 - 0.62, ground - 0.06, { s: 0.74, hue: 1, moss: true, sunk });
      q = s(0.95, 'the back of the platform');
      q.put(['railing'], mid + 0.3, ground + 0.1, { s: 0.98, sunk });
      q.put(['grass', 9, { wide: 3, many: 40, high: 0.6 }], mid + 1.4, ground + 0.02, { sway: 1, sunk });
    };
    if (fall === 0 || !tall) platform(0);
    if (fall) {
      platform(fall);
      const { home } = place.way;
      const o = place.o;
      place.lift = { from: [o[0] + home[0], o[1] + ground, o[2]], fall };
    }
    spots.forEach(({ x, y, z, sunk }, i) => {
      const p = s(z, `the board of a talk, ${i + 1}`);
      const [bw, bh] = size.talks[i];
      if (!tall && i && i < 3) {
        const low = y - (i > 1 ? 1.42 : 2.35);
        p.put(
          ['deck', 5.4, { at: i > 1 ? -0.8 : 0.7, deep: 4.2, leg: 0.7 }],
          x + (i > 1 ? 0.35 : 0.25),
          low,
          { foot: [0.8, 3] },
        );
        if (i === 1) {
          p.put(['lamppost'], x + 2.35, low, { flip: true, s: 0.92 });
          p.lamp((x + 2.35) * p.on - arm[0] * 0.92, low * p.on + arm[1] * 0.92, 4);
          p.put(['grass', 6, { wide: 4, many: 80 }], x - 1.1, low + 0.02, { s: 0.55, sway: 1 });
        }
      }
      if (!tall && !i) p.put(['luggage'], -X * 0.86, ground, { s: 0.85 });
      p.put(['board', +(bw * p.on).toFixed(2), +(bh * p.on).toFixed(2), tall ? 0.45 : 1.1], x, y, {
        sunk,
        page: 1,
      });
      p.lamp(x * p.on, (y + 0.2) * p.on - sunk, 3.4, 0.2);
      place.sign('talk', i, x, y, z, sunk);
    });
    if (!tall) {
      q = s(5.2, 'wires');
      q.put(['wire', 14, 1.1], PLACES(w)[1].x - 1, 2.52, { s: 1.1, turn: -0.05 });
      q.put(['wire', 14, 1.1], PLACES(w)[2].x - 1, 4.95, { s: 1.1, turn: 0.1 });
      q = s(3.4, 'a bell');
      q.put(['bell'], -X * 0.3, 2.35, { s: 1.1, bell: 2 });
    } else s(2.2, 'a bell').put(['bell'], X * 0.6, ground + 1.5, { s: 0.95, bell: 2, sunk: fall });

    /* ---- and in ---- */
    q = s(5.6, 'light from a hole in the street');
    q.shaft(-X * 0.28, 7.6, 2.6, 19 + fall, 0.38, WARM, 0.5).mist(0, -4.6, w * 2.2, 4, 0.55);
    q = s(6.6, 'the near sides of the shaft');
    q.put(['cliff', 5], -X * (tall ? 1.02 : 0.93), -5.6, { s: 1.25, foot: [-2, 2.4] });
    q.put(['cliff', 14], X * (tall ? 1.06 : 0.99), -5.8, { s: 1.2, flip: true, foot: [-2, 2.4] });
    if (fall)
      for (let y = 9; y < fall + 12; y += 9) {
        q.put(['cliff', 14], -X * (tall ? 1.1 : 0.98), -5.6, {
          s: 1.25,
          foot: [-2, 2.4],
          head: [10, 3],
          sunk: y,
        });
        q.put(['cliff', 5], X * (tall ? 1.1 : 0.98), -5.8, {
          s: 1.2,
          flip: true,
          foot: [-2, 2.4],
          head: [10, 3],
          sunk: y,
        });
      }
    q = s(7.6, 'the wire the tram hangs on');
    q.put(['wire', 14, 1.1], tall ? 0 : 0.6, tall ? 2.3 : 4.15, { s: 1.35, turn: 0.045 });
    q = s(9.2, 'pipes and cellars');
    q.put(['pipes', 3], -X * 0.34, 1.6, { s: 1.25, foot: [-1, 2.5] });
    q.put(['cellars', 9], X * 0.55, 4.9, { s: 1.15 });
    q = s(11, 'the arches');
    q.put(['arches', 4], tall ? 1.4 : X * 0.52, tall ? -2.55 : -1.75, {
      s: 1.25,
      foot: [1.2, 3.4],
      sunk: fall,
    });
    q.put(['lamppost'], tall ? 1.95 : X * 0.44, tall ? -2.52 : -1.72, {
      s: tall ? 0.8 : 1,
      foot: [2, 1],
      sunk: fall,
    });
    if (!tall) q.lamp(X * 0.44 * on(11) + arm[0], -1.72 * on(11) + arm[1] - fall, 3.6, 0.9);
    q = s(12.6, 'light');
    q.shaft(X * 0.66, 8.8, 3.6, 26 + fall, 0.42, WARM, 0.42).mist(1, -7 - fall, w * 2.6, 6, 0.6);
    q = s(14, 'the sides, further in');
    q.put(['cliff', 29, { lights: 0.75 }], -X * (tall ? 1.2 : 0.79), -5.9, { s: 1.75, foot: [-7, 7] });
    q.put(['house', 34], -X * (tall ? 1 : 0.36), -4.3, { s: 1.35, foot: [-2.6, 3] });
    q.put(['cellars', 15], -X * 0.45, 4.95, { s: 1.6 });
    q = s(17, 'houses, right');
    q.put(['cliff', 5], X * (tall ? 1.35 : 0.93), -5.6, { s: 1.8, flip: true, foot: [-6, 6] });
    q.put(['house', 47], X * (tall ? 1.1 : 0.68), -4.2, { s: 1.5, foot: [-3, 3] });
    q = s(20, 'lamps on a string');
    q.put(['garland', 5], -X * 0.3, 2.6, { s: 1.5, turn: -0.06 });
    q.put(['house', 21], -X * (tall ? 1.1 : 0.56), -3.4, { s: 1.5, foot: [-2.6, 3] });
    q = s(23, 'light and mist');
    q.shaft(-X * 0.02, 12, 5, 36 + fall, 0.32, [1, 0.88, 0.7], 0.34).mist(0, -9 - fall, w * 3.4, 9, 0.7);
    q = s(25, 'the broken bridge');
    if (!tall) q.put(['span', 7], -X * 0.4, 1.15, { s: 1.6, turn: 0.03 });
    q.put(['cliff', 14], -X * (tall ? 1.25 : 0.72), -5.2, { s: 2.2, foot: [-8, 8] });
    place.motes(-6, 30, tall ? 60 : 120, w, 10);
  },

  // down a stair of keyboards: every step has a note
  leave(place, next, { v }) {
    const { tall } = v;
    const X = v.w / 2;
    const { fall, o } = place;
    const { ground, mid, long } = layout(v);
    const wide = [
      [0.55, -0.98],
      [1.25, -0.72],
      [1.86, -0.44],
      [2.3, -0.17],
      [2.52, 0.09],
      [2.54, 0.34],
      [2.42, 0.57],
    ];
    const low = [
      [0.7, -0.95],
      [0.92, -0.7],
      [0.98, -0.48],
      [0.92, -0.27],
      [0.8, -0.08],
      [0.66, 0.1],
      [0.5, 0.27],
    ];
    const k = tall ? 0.8 : 1;
    const gap = tall ? 0.2 : 0.42;
    const steps = (tall ? low : wide).map(([x, y], i) => {
      const z = 1.6 + i * 1.55;
      return [(gap + x) * on(z), (ground + y) * on(z) - fall, z];
    });
    // from under the arch on, it turns and goes down to the garden
    const [hx, hy] = [next.way.home[0] - o[0], next.way.home[1] - o[1]];
    const from = steps.at(-1);
    const many = 7;
    for (let i = 1; i <= many; i++) {
      const t = i / (many + 1);
      const bow = Math.sin(t * Math.PI) * (tall ? 0.2 : 2.2);
      steps.push([
        from[0] + (hx - 1.2 - from[0]) * t + bow,
        from[1] + (hy - from[1]) * t ** 1.25,
        from[2] + (23.2 - from[2]) * t,
      ]);
    }
    steps.forEach(([x, y, z], i) =>
      place
        .sheet(z, `step ${i + 1} of the stair`)
        .add(['keys'], x, y, { s: k, foot: [0.7, 1.2], step: i, way: true }),
    );

    walls(place, next, v, [15.4, 19.4, 22.4], { seeds: [29, 5], lights: 0.7 });
    const put = onTheWay(place, next);
    let q = place.sheet(16.4, 'roots come in');
    put(q, ['roots', 11, { wide: 2.4, long: 4.6, many: 4, w: 0.3 }], -X * 0.62, 5.2, { s: 1, sway: 0.2 });
    put(q, ['creeper', 3, 4], X * 0.5, 5, { s: 1.1, sway: -0.2 });
    q = place.sheet(18.4, 'the first planter');
    put(q, ['planter', 5], X * 0.55, 2.2, { s: 1.1, sway: -0.05 });
    put(q, ['hoop', 6], -X * 0.5, 0.4, { s: 1.05, sway: -0.06 });
    q = place.sheet(21, 'the ring of roots');
    put(q, ['rootRing', 3, tall ? 3 : 7, 5], 0, 0.2, { s: 1.1 });
    const world = ([x, y, z]) => [o[0] + x, o[1] + y, o[2] + z];
    return [
      ['walk', world([mid + long / 2 - 0.3, ground - fall, 0])],
      ...steps.map((p, i) => ['hop', world([p[0], p[1] + 0.05, p[2] - 0.02]), { note: i }]),
      ['hop', [next.way.home[0] - 0.7, next.way.home[1], next.way.home[2] + 0.1]],
      ['walk', next.way.home],
    ];
  },
};
