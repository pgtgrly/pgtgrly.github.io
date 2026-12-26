/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch as this hall made him: a small window that got up and walked. His head is a pointed arch round a dark pane, and he has a rose
// window for a stomach. Measures are 1/130 of his height, y up, from the pin each piece hangs by. Pieces are listed back to front.
import { TAU } from '../kit/shape.js';

const arch = (w, foot, spring, top, r = 4) =>
  `M${-w + r} ${foot}H${w - r}Q${w} ${foot} ${w} ${foot + r}V${spring}C${w} ${spring + (top - spring) * 0.55} ${w * 0.45} ${top - (top - spring) * 0.27} 0 ${top}C${-w * 0.45} ${top - (top - spring) * 0.27} ${-w} ${spring + (top - spring) * 0.55} ${-w} ${spring}V${foot + r}Q${-w} ${foot} ${-w + r} ${foot}Z`;
const bar = (x, y, w, h) => `M${x - w / 2} ${y - h / 2}h${w}v${h}h${-w}Z`;
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const chevron = (x, w = 6.5, t = 5) =>
  `M${x - w} -4L${x} 5L${x + w} -4L${x + w - t * 0.7} -7L${x} ${5 - t * 1.25}L${x - w + t * 0.7} -7Z`;

const leg = {
  box: [-10, -16, 10, 5],
  draw(q) {
    q.put(bar(0, -3, 9, 13), 'ruby');
    q.put('M-9 -14.5H9V-10Q9 -5 4 -5H-4Q-9 -5 -9 -10Z', 'orange');
    q.line(-9, -11.5, 9, -11.5);
  },
};
const arm = {
  box: [-6, -19, 6, 6],
  draw(q) {
    q.put('M-4.5 0A4.5 4.5 0 0 1 4.5 0V-13A4.5 4.5 0 0 1 -4.5 -13Z', 'orange');
    q.line(-4.5, -7, 4.5, -6);
  },
};
const fore = {
  box: [-8, -24, 8, 6],
  draw(q) {
    q.put('M-4 0A4 4 0 0 1 4 0V-12H-4Z', 'ruby');
    q.put(disc(0, -15.5, 6.4), 'gold');
    q.line(0, -21, 0, -10);
  },
};
const eyes = (box, draw) => ({ on: 'head', at: [0, 30], box, draw });

export const BOTCH = [
  { name: 'legL', on: 'body', at: [-10, 1], ...leg },
  { name: 'legR', on: 'body', at: [10, 1], ...leg },
  {
    name: 'body',
    at: [0, 14],
    box: [-25, -3, 25, 40],
    draw(q) {
      q.put('M-15 0H15L21 9V28Q21 37 12 37H-12Q-21 37 -21 28V9Z', 'orange');
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * TAU;
        q.line(0, 18, Math.cos(a) * 30, 18 + Math.sin(a) * 30);
      }
    },
  },
  {
    name: 'rose', // turns when he is pleased
    on: 'body',
    at: [0, 18],
    box: [-14, -14, 14, 14],
    draw(q) {
      q.put(disc(0, 0, 11.5), 'straw');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU,
          at = (t, r) => `${(Math.cos(a + t) * r).toFixed(2)} ${(Math.sin(a + t) * r).toFixed(2)}`;
        q.put(
          `M${at(0, 2)}Q${at(0.62, 7)} ${at(0, 11)}Q${at(-0.62, 7)} ${at(0, 2)}Z`,
          i % 2 ? 'ruby' : 'milk',
          0.0035,
        );
      }
      q.put(disc(0, 0, 3.4), 'lime', 0.0035);
    },
  },
  {
    name: 'antenna',
    on: 'head',
    at: [-20, 54],
    box: [-9, -4, 9, 32],
    draw(q) {
      q.put(bar(0, 7, 3, 18), 'ice', 0.0035);
      q.put(bar(0, 21, 13, 13), 'orange');
      q.put(bar(0, 21, 6, 6), 'straw', 0.0035);
    },
  },
  {
    name: 'head',
    on: 'body',
    at: [0, 34],
    box: [-51, -2, 51, 74],
    draw(q) {
      for (const s of [-1, 1]) {
        q.put(disc(s * 40, 25, 9), 'ruby');
        q.put(disc(s * 42, 25, 3.8), 'straw', 0.0035);
      }
      q.put(arch(37, 2, 33, 70), 'orange');
      for (let i = 0; i < 11; i++) {
        const a = -0.35 + (i / 10) * (Math.PI + 0.7);
        q.line(Math.cos(a) * 20, 26 + Math.sin(a) * 20, Math.cos(a) * 62, 26 + Math.sin(a) * 62);
      }
      q.put(arch(29.5, 8, 33, 60), 'gold');
      q.put(arch(25, 11, 33, 53), 'navy');
      q.line(0, 53, 0, 62);
      q.put(bar(0, 16.5, 11, 3.6), 'ice', 0.0035);
    },
  },
  {
    name: 'open',
    ...eyes([-18, -13, 18, 13], (q) => [-10, 10].forEach((x) => q.put(bar(x, 0, 8, 18), 'clear', 0.0035))),
  },
  {
    name: 'happy',
    ...eyes([-20, -10, 20, 9], (q) => [-10, 10].forEach((x) => q.put(chevron(x), 'clear', 0.0035))),
  },
  {
    name: 'shut',
    ...eyes([-20, -8, 20, 4], (q) => [-10, 10].forEach((x) => q.put(bar(x, -2, 13, 4.4), 'clear', 0.0035))),
  },
  { name: 'armL', on: 'body', at: [-21, 29], ...arm },
  { name: 'foreL', on: 'armL', at: [0, -14], ...fore },
  { name: 'armR', on: 'body', at: [21, 29], ...arm },
  {
    name: 'taper', // a lit wick to set off fuses with
    on: 'foreR',
    at: [0, -15],
    box: [-8, -46, 8, 2],
    draw(q) {
      q.put(bar(0, -14, 3.4, 28), 'milk', 0.0035);
      q.put('M0 -44C6 -36 6 -29 0 -27C-6 -29 -6 -36 0 -44Z', 'orange', 0.004);
      q.put('M0 -38C3 -34 3 -31 0 -30C-3 -31 -3 -34 0 -38Z', 'straw', 0.003);
    },
  },
  { name: 'foreR', on: 'armR', at: [0, -14], ...fore },
];

/* how he stands. Angles in radians, anticlockwise; `lift` is how far off the floor */
const stand = (t) => ({
  armL: -0.3,
  armR: 0.3,
  foreL: -0.12,
  foreR: 0.12,
  head: Math.sin(t * 0.9) * 0.025,
  antenna: 0.12 + Math.sin(t * 1.7) * 0.06,
  lift: 0,
});
export const POSES = {
  stand,
  walk: (t) => {
    const s = Math.sin(t * 9);
    return {
      ...stand(t),
      body: s * 0.07,
      head: -s * 0.05,
      legL: s * 0.4,
      legR: s * 0.4,
      armL: -0.35 + s * 0.35,
      armR: 0.35 + s * 0.35,
      antenna: 0.12 + s * 0.16,
      lift: Math.abs(Math.cos(t * 9)) * 3,
    };
  },
  leap: (t) => ({ ...stand(t), armL: -2.3, armR: 2.3, legL: -0.5, legR: 0.5, antenna: -0.3, eyes: 'happy' }),
  wave: (t) => ({
    ...stand(t),
    armR: 2.35,
    foreR: 0.35 + Math.sin(t * 8) * 0.5,
    head: -0.1,
    spin: 2.4,
    eyes: 'happy',
  }),
  cheer: (t) => ({
    ...stand(t),
    armL: -2.6,
    armR: 2.6,
    foreL: Math.sin(t * 9) * 0.3,
    foreR: Math.sin(t * 9) * 0.3,
    antenna: Math.sin(t * 13) * 0.25,
    lift: Math.abs(Math.sin(t * 6.5)) * 14,
    spin: 7,
    eyes: 'happy',
  }),
  // towards the picture of the app beside him
  show: (t) => ({
    ...stand(t),
    armR: 1.95,
    foreR: 0.35 + Math.sin(t * 3) * 0.06,
    head: -0.12,
    spin: 1.2,
    eyes: 'happy',
  }),
  // both hands up for a pane that is on its way back
  catch: (t) => ({
    ...stand(t),
    armL: -2.75,
    armR: 2.75,
    foreL: -0.15,
    foreR: 0.15,
    head: Math.sin(t * 2) * 0.05,
  }),
  // the taper held out to the end of the fuse
  light: (t) => ({ ...stand(t), armR: 1.5, foreR: 0.18, armL: -0.7, head: -0.1, taper: true }),
  brace: (t) => ({
    ...stand(t),
    body: Math.sin(t * 40) * 0.02,
    head: 0.05,
    armL: -2.4,
    armR: 2.4,
    foreL: 1.5,
    foreR: -1.5,
    lift: -2,
    eyes: 'shut',
  }),
  sleep: (t) => ({
    ...stand(t),
    legL: -1.2,
    legR: 1.2,
    head: 0.17 + Math.sin(t * 1.1) * 0.02,
    antenna: 0.6,
    armL: -0.5,
    armR: 0.5,
    lift: -9,
    eyes: 'shut',
  }),
};
