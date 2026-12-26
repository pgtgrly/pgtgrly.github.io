/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, built like the clerestory of a small hall: an arcade of panes for a body, on four glass legs. Seen from the side, facing right.
// Same measures as Botch. Pieces are listed back to front.
const bar = (x, y, w, h) => `M${x - w / 2} ${y - h / 2}h${w}v${h}h${-w}Z`;
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const block = (x, y, w, h, r) =>
  `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;
const light = (x, y, w, h) =>
  `M${x} ${y}h${w}v${h - w * 0.62}q0 ${w * 0.4} ${-w / 2} ${w * 0.62}q${-w / 2} ${-w * 0.22} ${-w / 2} ${-w * 0.62}Z`;

const leg = (shin, paw) => ({
  box: [-9, -26, 12, 6],
  draw(q) {
    q.put(bar(0, -8, 8, 22), shin);
    q.line(-4, -5, 4, -7);
    q.put(block(-5, -23, 15, 8, 3), paw);
  },
});
const eyes = (box, draw) => ({ on: 'head', at: [19, 25], box, draw });
const pair = (f) => [-4.5, 5].forEach(f);

export const FETCH = [
  {
    name: 'tail',
    on: 'body',
    at: [-9, 9],
    box: [-24, -5, 6, 38],
    draw(q) {
      q.put('M-4 -2C-16 4 -19 14 -17 25L-10 25C-11 16 -8 9 3 4Z', 'teal');
      q.line(-17, 13, -8, 16);
      q.put(disc(-13.5, 29, 5.6), 'lime');
    },
  },
  { name: 'legC', on: 'body', at: [5, -5], ...leg('cobalt', 'sky') },
  { name: 'legD', on: 'body', at: [43, -5], ...leg('cobalt', 'sky') },
  {
    name: 'body',
    at: [0, 26],
    box: [-14, -14, 54, 18],
    draw(q) {
      q.put(block(-11, -11, 62, 26, 11), 'milk');
      for (let i = 0; i < 4; i++) {
        q.line(-3 + i * 15.3, 8, -3 + i * 15.3, 16);
        q.put(light(-8 + i * 14.4, -8, 12.4, 17), i % 2 ? 'sky' : 'teal', 0.0045);
      }
    },
  },
  { name: 'legA', on: 'body', at: [-2, -5], ...leg('milk', 'ivory') },
  { name: 'legB', on: 'body', at: [37, -5], ...leg('milk', 'ivory') },
  {
    name: 'antenna',
    on: 'head',
    at: [8, 40],
    box: [-8, -3, 8, 20],
    draw(q) {
      q.put(bar(0, 4, 2.8, 10), 'ice', 0.0035);
      q.put(bar(0, 12, 10, 10), 'orange');
    },
  },
  {
    name: 'head',
    on: 'body',
    at: [45, 9],
    box: [-14, -12, 52, 44],
    draw(q) {
      q.put('M-10 -8L8 -9L12 12L-6 14Z', 'teal');
      q.put('M-9 0L11 -1.5L12 5.5L-8 7.5Z', 'orange', 0.0045);
      q.put(block(-7, 8, 37, 33, 9), 'milk');
      q.line(-7, 33, 30, 33);
      q.line(-1, 8, -1, 33);
      q.put(block(24, 5, 24, 14, 5), 'ivory');
      q.line(24, 10, 48, 10);
      q.put(disc(47, 16, 4.2), 'teal');
      q.put(block(6, 16, 26, 17, 4), 'navy');
    },
  },
  {
    name: 'open',
    ...eyes([-10, -8, 11, 8], (q) => pair((x) => q.put(bar(x, 0, 4.8, 10.5), 'clear', 0.003))),
  },
  {
    name: 'happy',
    ...eyes([-12, -8, 12, 7], (q) =>
      pair((x) =>
        q.put(`M${x - 4.4} -2.5L${x} 4L${x + 4.4} -2.5L${x + 2} -5L${x} -1.5L${x - 2} -5Z`, 'clear', 0.003),
      ),
    ),
  },
  {
    name: 'shut',
    ...eyes([-12, -6, 12, 4], (q) => pair((x) => q.put(bar(x, -1.5, 8, 3.6), 'clear', 0.003))),
  },
  {
    name: 'ear',
    on: 'head',
    at: [-2, 37],
    box: [-10, -31, 10, 6],
    draw(q) {
      q.put('M-6 2Q0 5 6 2L7 -20Q0 -30 -7 -20Z', 'teal');
      q.line(-7, -11, 7, -9);
      q.put(disc(0, -3, 3), 'orange', 0.0035);
    },
  },
];

const legs = (a, b, c = a, d = b) => ({ legA: a, legB: b, legC: c, legD: d });
const stand = (t) => ({
  tail: Math.sin(t * 5) * 0.2,
  ear: Math.sin(t * 1.3) * 0.04,
  head: Math.sin(t * 0.8) * 0.03,
  ...legs(0, 0),
});
export const POSES = {
  stand,
  walk: (t) => {
    const s = Math.sin(t * 13);
    return {
      ...stand(t),
      ...legs(s * 0.7, -s * 0.7, -s * 0.7, s * 0.7),
      body: Math.cos(t * 13) * 0.04,
      head: 0.05 + Math.cos(t * 13) * 0.05,
      ear: s * 0.3,
      lift: Math.abs(Math.cos(t * 13)) * 4,
    };
  },
  leap: (t) => ({
    ...stand(t),
    ...legs(-0.9, 0.9),
    body: 0.12,
    head: 0.12,
    ear: -1,
    tail: 0.6,
    eyes: 'happy',
  }),
  sit: (t) => ({
    ...stand(t),
    body: 0.5,
    head: -0.42,
    ...legs(0.75, -0.5),
    lift: -7,
    tail: -0.5 + Math.sin(t * 6) * 0.3,
  }),
  // at a hole in the window: nose up, looking through it
  look: (t) => ({
    ...stand(t),
    body: 0.42,
    head: 0.12 + Math.sin(t * 1.1) * 0.06,
    ...legs(-0.42, -0.42),
    lift: -2,
    tail: Math.sin(t * 12) * 0.5,
  }),
  bow: (t) => ({
    ...stand(t),
    body: -0.34,
    head: 0.45,
    ...legs(0.34, 1.35),
    tail: 0.3 + Math.sin(t * 15) * 0.6,
    lift: -1,
    eyes: 'happy',
  }),
  brace: (t) => ({
    ...stand(t),
    body: Math.sin(t * 38) * 0.02,
    head: -0.4,
    ear: 0.2,
    ...legs(-0.2, 0.2),
    tail: -1.1,
    eyes: 'shut',
  }),
  sleep: (t) => ({
    ...stand(t),
    ...legs(1.5, 1.5, 1.45, 1.45),
    head: -0.32 + Math.sin(t * 1.2) * 0.015,
    tail: -1.2,
    ear: 0.15,
    lift: -17,
    eyes: 'shut',
  }),
};
