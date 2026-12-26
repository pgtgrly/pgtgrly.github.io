/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth place: a garden that hangs. A note for each thing he has written, tied to the roots, and flowers that light up when a lamp goes by.
import { FOCUS } from '../place.js';
import { slope } from '../things/garden.js';
import { column } from './column.js';
import { onTheWay, walls } from './shaft.js';

const LILAC = [0.9, 0.78, 0.98];
const GROUND = { wide: -2.85, tall: -3.6 };
const TAG = { edge: 0.12, up: 0.42 }; // on a phone the way to all of them hangs beside the swing and goes down with it: how far from the side, how high over the boards
const ROW = 2.35; // from one row of notes to the next, on a wide screen
const FITS = 3; // so many rows without sinking
const CORNER = 1.7; // on the right the rows after those keep clear of the button in the corner: so wide
const LIFT = 2.5; // the room the lift takes between two columns
const THREE = 14.8; // units across: from here on there are three columns
const on = (z) => (FOCUS + z) / FOCUS;

// where the notes hang: the last one is the way to all of them
const notes = (sizes, v) => {
  if (v.tall) {
    const hang = (list) => column(list, v, { ground: GROUND.tall, top: 0.5, edge: 0.22, gap: () => 0.32 });
    const all = hang(sizes);
    if (!all.fall) return all;
    const { spots, fall } = hang(sizes.slice(0, -1));
    const tag = {
      x: v.w / 2 - TAG.edge - sizes.at(-1)[0] / 2,
      y: GROUND.tall + TAG.up,
      z: -0.06,
      sunk: 0,
      rides: true,
    };
    return { spots: [...spots, tag], fall };
  }
  // the heading takes the first place of the first row. Between the first column and the second there is room for the lift
  const [w] = sizes[0];
  const columns =
    v.w >= THREE
      ? [-v.w / 2 + w / 2 + 0.95, -v.w / 2 + 0.95 + 1.5 * w + LIFT, v.w / 2 - w / 2 - 0.95]
      : [-w / 2 - LIFT / 2, w / 2 + LIFT / 2];
  const spots = [];
  let [row, col] = [0, 1];
  sizes.forEach((_, i) => {
    spots.push({ row, col, i });
    if (++col === columns.length) [row, col] = [row + 1, 0];
  });
  const last = spots.at(-1);
  if (last.col === 0) last.col = 1; // not alone under the first column, where the lift is
  const rows = last.row + 1;
  const fall = Math.max(0, rows - FITS) * ROW;
  return {
    fall,
    home: columns[0] + w / 2 + LIFT / 2 - 0.51,
    spots: spots.map(({ row: r, col: c, i }) => {
      const y = 3.0 - r * ROW - [0.1, 0, 0.42][c];
      const sunk = Math.min(fall, Math.max(0, 0.6 - y));
      const most = c === 2 && r >= FITS ? v.w / 2 - CORNER - w / 2 : Infinity;
      return {
        x: Math.min(most, columns[c] + 0.1 * Math.sin(i * 2.3)),
        y: y + sunk,
        z: 0.25 + ((i * 3) % 4) * 0.35,
        sunk,
      };
    }),
  };
};

export const garden = {
  plan: ({ v, size }) => {
    const { spots, fall, home } = notes(size.posts, v);
    return { fall, spots, home: [home ?? -1.3, v.tall ? GROUND.tall : GROUND.wide, 0] };
  },

  build(place, { v, size }) {
    const { tall, w } = v;
    const X = w / 2;
    const { fall } = place;
    const { spots, home } = place.way;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const s = (z, title) => place.sheet(z, title);
    let q;
    q = s(-8, 'leaves against the glass');
    q.put(['creeper', 3, 4], X * 1.0, 5.9, { s: tall ? 0.5 : 0.95, sway: -0.3 });
    q.put(['fern', 17, { many: 6 }], -X * 1.04, -5.7, {
      s: tall ? 0.8 : 1.5,
      sway: 0.5,
      turn: 0.2,
      sunk: fall,
    });
    q = s(-6.2, 'more leaves');
    q.put(['creeper', 8, 3], -X * 0.96, 5.9, { s: tall ? 0.42 : 0.85, sway: -0.3 });
    q.put(['bellflower', 6], X * 1.0, -5.9, {
      s: tall ? 0.6 : 1.05,
      sway: 0.3,
      turn: -0.15,
      sunk: fall,
      shine: 0.3,
    });
    q = s(-4, 'roots overhead');
    q.put(['roots', 23, { wide: 4.4, long: 3.2, many: 8, w: 0.13 }], X * (tall ? 0.35 : 0.62), 6.4, {
      s: tall ? 0.36 : 0.66,
      sway: 0.4,
    });
    q = s(-2, 'grass');
    q.put(['grass', 5, { wide: 5, many: 60, high: 1.1 }], X * 0.3, -5.2, {
      s: tall ? 0.7 : 1.2,
      sway: 1,
      sunk: fall,
    });

    const long = tall ? 4.4 : 8.4;
    const mid = tall ? -X + long / 2 - 0.6 : -X + long / 2 - 0.7;
    const bough = (sunk) => {
      q = s(0, 'the bough');
      q.put(['bough', long], mid, ground, { sunk, foot: [0.9, 2] });
      q.put(['moss', 5, { wide: 2.6 }], mid + long * 0.32, ground - 0.02, {
        s: 0.8,
        hue: 1,
        moss: true,
        sunk,
      });
      q.put(['bellflower', 4], tall ? X * (sunk ? -0.94 : 0.72) : mid + long * 0.4, ground + 0.05, {
        s: tall ? 0.5 : 0.75,
        sway: 0.25,
        moss: true,
        sunk,
      });
      if (!tall) q.put(['bellflower', 9, 2], -X + 0.95, ground, { s: 0.92, sway: 0.25, moss: true, sunk });
      q = s(0.8, 'what grows behind it');
      q.put(['fern', 8, { many: 9 }], mid - long * 0.12, ground + 0.05, { s: 0.75, sway: 0.4, sunk });
      q.put(['grass', 9, { wide: 3, many: 40, high: 0.6 }], mid + long * 0.18, ground, { sway: 1, sunk });
    };
    if (!fall) bough(0);
    else {
      bough(fall);
      place.lift = { from: [place.o[0] + home[0], place.o[1] + ground, place.o[2]], fall };
    }
    spots.forEach(({ x, y, z, sunk, rides }, i) => {
      const [bw, bh] = size.posts[i];
      if (rides && fall) {
        place.lift.load = {
          recipe: ['note', +bw.toFixed(2), +bh.toFixed(2), i + 1],
          at: place.spot(x, y, z),
        };
        place.sign('post', i, x, y, z, 0, place.lift);
        return;
      }
      q = s(z, `a note, ${i + 1}`);
      q.put(['note', +(bw * on(z)).toFixed(2), +(bh * on(z)).toFixed(2), i + 1], x, y, { sunk, page: 1 });
      q.lamp(x * on(z), y * on(z) - sunk, 2.6, 0.1);
      place.sign('post', i, x, y, z, sunk);
    });

    /* ---- and in ---- */
    q = s(3.2, 'roots that let things down');
    q.put(['roots', 11, { wide: 2.4, long: 4.6, many: 4, w: 0.3 }], -X * 0.3, 5.4, {
      s: tall ? 0.6 : 0.95,
      sway: 0.1,
    });
    // on a phone it hangs over the way to all posts, and is a small one when the last note comes down on that side
    const under = tall && fall && spots.at(-2).x > 0;
    q.put(['bell'], tall ? X * 0.62 : X * 0.9, tall ? ground + (under ? 0.95 : 1.5) : -1.15, {
      s: under ? 0.62 : 1.05,
      bell: 3,
      sunk: tall ? fall : 0,
    });
    const hung = [
      [4.2, 0.86, 1.1, 'planter', 2, 1.1],
      [5.4, -0.92, 0.2, 'hoop', 6, 1.15],
      [6.6, 0.36, 3.3, 'hoop', 9, 1.0],
      [8, -0.4, 2.6, 'planter', 5, 1.2],
      [9.4, 0.66, -0.9, 'hoop', 6, 1.3],
      [11, -0.66, -1.1, 'planter', 2, 1.35],
      [12.8, 0.72, 3.4, 'planter', 5, 1.4],
      [14.6, 0.92, 1.9, 'hoop', 9, 1.6],
      [16.4, -0.9, 1.4, 'hoop', 6, 1.7],
      [18.4, 0.5, 2.4, 'planter', 2, 1.8],
      [21, -0.34, 2.9, 'hoop', 9, 1.9],
    ];
    const layers = fall ? [0, 7.5, 15, 22.5, 30].filter((d) => d < fall + 6) : [0];
    for (const sunk of layers)
      for (const [z, x, y, what, seed, k] of hung)
        if (!tall || z > 4.5)
          s(z, 'hanging gardens').put([what, seed], (sunk % 15 ? -x : x) * X * (tall ? 1.1 : 1), y, {
            s: k * (tall ? 0.8 : 1),
            sway: -0.05,
            sunk,
          });
    q = s(5, 'the ring of roots');
    q.put(['rootRing', 3, tall ? 3 : 7, 5], 0, -0.2, { s: 1.12, sunk: fall });
    q = s(7.2, 'light');
    q.shaft(X * 0.3, 9.4, 3, 22 + fall, -0.3, LILAC, 0.42).mist(0, -5 - fall, w * 2.4, 4, 0.55);
    q = s(10.2, 'the sides');
    for (const sunk of layers) {
      q.put(['cliff', 29], -X * (tall ? 1.2 : 1), -5.6, {
        s: 1.5,
        foot: [-3, 3],
        head: sunk ? [9.6, 3] : null,
        sunk,
      });
      q.put(['cliff', 5], X * (tall ? 1.2 : 1.02), -5.4, {
        s: 1.5,
        flip: true,
        foot: [-3, 3],
        head: sunk ? [9.6, 3] : null,
        sunk,
      });
    }
    q = s(15.4, 'light and mist');
    q.shaft(-X * 0.3, 12, 4.4, 32 + fall, 0.3, LILAC, 0.34).mist(0, -8 - fall, w * 3, 7, 0.6);
    place.motes(-5, 22, tall ? 60 : 120, w, 10, LILAC);
  },

  // over a bridge with no hurry in it, and down a root to the workshop's back door
  leave(place, next, { v }) {
    const { tall } = v;
    const X = v.w / 2;
    const { fall, o } = place;
    const ground = (tall ? GROUND.tall : GROUND.wide) - fall;
    const end = tall ? 1.3 : -X + 7.2;
    const [hx, hy, hz] = next.way.home.map((c, i) => c - o[i]);
    const size = tall ? [2.4, 3.1] : [5, 4];
    const root = slope(...size);
    const top = [hx - size[0] + (tall ? -0.35 : -0.9), hy + size[1], 18.6];
    const nodes = [['walk', [end - 0.3, ground, 0]]];
    const many = 8;
    for (let i = 1; i <= many; i++) {
      const t = i / (many + 1);
      const z = 1.6 + (top[2] - 2.6) * t;
      const p = [
        end + 0.4 + (top[0] - end - 0.4) * t + Math.sin(t * Math.PI) * (tall ? 0.5 : 1.9),
        ground + (top[1] - ground) * t - 1.1 * Math.sin(t * Math.PI),
        z,
      ];
      place
        .sheet(z, `a board of the bridge, ${i}`)
        .add(['plank', i % 3], p[0], p[1], { s: tall ? 0.72 : 0.95, sway: -0.03, way: true });
      nodes.push([i === 1 ? 'hop' : 'walk', [p[0], p[1] + 0.06, z - 0.02]]);
    }
    place.sheet(top[2], 'the root down').add(['slope', ...size], ...top, { way: true });
    for (let i = 0; i <= 8; i++) {
      const [x, y] = root.way(i / 8);
      nodes.push(['climb', [top[0] + x, top[1] + y, top[2] - 0.05]]);
    }
    walls(place, next, v, [13, 17, 20.6, 22.8], { seeds: [5, 29], lights: 0.7 });
    const put = onTheWay(place, next);
    let q = place.sheet(14, 'pipes');
    put(q, ['pipes', 3], X * 0.5, 2, { s: 1.2, foot: [-1.5, 2], head: [5, 2] });
    put(q, ['creeper', 3, 4], -X * 0.45, 5.4, { s: 1.2, sway: -0.2 });
    q = place.sheet(17.4, 'houses with a light on');
    put(q, ['house', 47], X * 0.66, -4.4, { s: 1.3, foot: [-1, 1.6] });
    q = place.sheet(20, 'lamps');
    put(q, ['garland', 5], X * 0.1, 2.6, { s: 1.4, turn: -0.05 });
    return [
      ...nodes.map(([how, p, m]) => [how, [o[0] + p[0], o[1] + p[1], o[2] + p[2]], m]),
      ['hop', [o[0] + hx - 0.45, o[1] + hy, o[2] + hz + 0.1]],
      ['walk', next.way.home],
    ];
  },
};
