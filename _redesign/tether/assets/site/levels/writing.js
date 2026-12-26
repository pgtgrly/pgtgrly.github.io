/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing, in the middle of the night. A lift with two floors, a cliff that only Fetch can reach the top of, and a rope bridge with a page for every post.
// Some of its pages are missing, and Fetch has to bring them back.
import { rest, go, mend, walk, tap } from './goals.js';
import { THICK } from './talks.js';

const HOP = 1.7; // from the theatre: both can jump it
const CLIFF = 3.6; // too high for either of them
const LIFT = { wide: 1.5, low: 0.8, high: 3.35 };
const MOST = 12; // pages; more posts than that do not make it longer
const HOLE = 3.8; // too wide for Botch, and just right for Fetch
const SPAN = 10; // a bridge this long sags and falls as much as it should; a short one does less of both
const box = (x0, y0, x1, y1) => ({
  points: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
});

/** How many pages there are for so many posts, how long each is, and which are missing: [from, to]. */
const share = (posts) => {
  const n = Math.max(1, Math.min(MOST, posts));
  const gone = n === 1 ? 1 : Math.max(2, Math.ceil(n / 3));
  const m0 = Math.floor((n - gone) / 2);
  return { n, long: HOLE / gone, m0, m1: m0 + gone };
};

export const buildWriting = (posts, [px, y], slim) => {
  const { n, long, m0, m1 } = share(posts);
  const much = Math.max(0.3, Math.min(1, (n * long) / SPAN));
  const x = px + HOP;
  const a = [x + 1.7, y];
  const b = [x + 4.4, y];
  const c = b[0] + LIFT.wide + 0.12;
  const top = y + CLIFF;
  const post = [c + 0.95, top + 1.12];
  const lip = c + 3.3;
  const end = lip + n * long;
  const down = 1.3 * much; // the far end of the bridge is this much lower
  const at = (i) => {
    const t = i / n;
    return [lip + i * long, top - down * t - Math.sin(t * Math.PI) * 0.55 * much];
  };
  const page = (i) => ({ from: at(i), to: at(i + 1) });
  const all = Array.from({ length: n }, (_, i) => i);
  const missing = (i) => i >= m0 && i < m1;
  const [left, right] = [at(m0)[0], at(m1)[0]]; // the two sides of the hole
  const high = at(m1)[1]; // of what is on the far side
  const goals = [
    go('dog', x + 0.9),
    go('robot', x + 0.7, { arrive: true }),
    go('dog', b[0] + LIFT.wide * 0.55),
    go('robot', a[0] + LIFT.wide * 0.5, {
      until: (w) => w.lifts[0].k > 0.99,
      want: (w) => {
        const r = w.pair.robot;
        const to = a[0] + LIFT.wide * 0.5;
        if (Math.abs(r.x - to) > 0.3) return walk(w, 'robot', to);
        return { jump: r.y < y + 0.6 && w.lifts[0].k < 0.02 }; // up through the floor of the lift
      },
    }),
    rest(0.4),
    go('dog', c + 0.45, {
      second: () => ({}),
      until: (w) => w.pair.dog.y > top - 0.1 && !!w.pair.dog.ground,
    }),
    go('robot', b[0] + 0.5, { second: () => ({}) }),
    {
      say: 'and goes round the post',
      lead: 'dog',
      want: (w, t) => {
        const d = w.pair.dog;
        if (round(w, post)) return { move: d.x < post[0] + 0.55 ? 1 : 0 };
        if (d.ground)
          return Math.abs(d.x - post[0] + 0.5) > 0.14
            ? { move: Math.sign(post[0] - 0.5 - d.x) * 0.4 }
            : { jump: tap(d, t) };
        return { move: d.y > post[1] - 0.2 ? 0.8 : 0, jump: true };
      },
      second: () => ({}), // Botch stays where he is
      until: (w) => w.pair.dog.x > post[0] + 0.45 && !!w.pair.dog.ground && round(w, post),
    },
    {
      say: 'Botch climbs up to him',
      lead: 'robot',
      want: (w) => ({
        move: w.pair.robot.x < c - 0.5 ? 1 : 0.6,
        pull: w.pair.robot.x > b[0] - 0.2 || !w.pair.robot.ground,
      }),
      until: (w) => !!w.pair.robot.ground && w.pair.robot.y > top - 0.1,
    },
    go('dog', left - 0.95),
    go('robot', left - 1.25),
    {
      say: 'Fetch jumps the hole',
      lead: 'dog',
      want: (w) => {
        const d = w.pair.dog;
        if (d.ground && d.x > left - 1.9 && !w.over) return { move: -0.8 };
        w.over = 1;
        if (d.x > right - 0.4) return walk(w, 'dog', right + 0.7);
        return { move: 1, jump: d.x > left - 0.55 };
      },
      until: (w) => w.pieces.find((p) => p.id === 'page').held && !!w.pair.dog.ground,
    },
    rest(0.3),
    {
      say: 'and brings the page back',
      lead: 'dog',
      want: (w) => {
        const d = w.pair.dog;
        if (d.x < left - 0.4) return {};
        if (d.ground && d.x < right + 0.9 && !w.home) return { move: 1 };
        w.home = 1;
        return { move: -1, jump: d.x < right + 0.45 };
      },
      until: (w) => w.pair.dog.x < left && !!w.pair.dog.ground,
    },
    ...mend(left - 0.55, 'bridge'),
    rest(0.9),
  ];
  return {
    name: 'writing',
    x0: x,
    x1: end,
    floor: y,
    solids: [box(x, y - THICK, c, y), box(c, y - THICK, lip, top)],
    planks: all.filter((i) => !missing(i)).map(page),
    pegs: [{ at: post, grip: 0.5 }],
    lifts: [{ a, b, ...LIFT }],
    pieces: [
      { id: 'page', at: [right + 0.75, (m1 < n ? at(m1 + 0.75 / long)[1] : high) + 0.34], page: true },
    ],
    broken: [
      {
        id: 'bridge',
        at: [left - 0.4, at(m0)[1]],
        needs: 'page',
        gives: { planks: all.filter(missing).map(page) },
      },
    ],
    parts: [{ goals }],
    post,
    cliff: [c, lip, top],
    pages: all.map((i) => ({ ...page(i), missing: missing(i) })),
    next: [end, top - down],
    home: slim
      ? { x: [x - 0.2, end], tall: 14.5, y: [y - 7.5, y + 7], foot: y }
      : {
          x: [Math.min(x - 0.6, (x + end) / 2 - 9.7), Math.max(end + 0.9, (x + end) / 2 + 9.7)],
          y: [y - 5.7, y + 6.5],
        },
  };
};
const round = (w, at) => w.pair.lead.points().some((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) < 0.3);
