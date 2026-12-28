/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The chart folds into four. Tap to swing the compass needle to another buoy.
import { TAU, sin, cos, abs, random, place, brush, oval, wash, line, ease, mix } from './paintbox.js';
import {
  print,
  ink,
  blue,
  sail,
  wake,
  vermillion,
  scarlet,
  lemon,
  sun,
  gold,
  gleam,
  knot,
  dash,
  patch,
} from './ink.js';

const folds = [-452, -221, -3, 214, 440];
const stock = new Path2D(
  'M-452 -240L-221 -265L-3 -241L214 -266L440 -241V270L214 244L-3 272L-221 241L-452 265Z',
);
const islands = [
  [-208, -121, 0.68],
  [-71, -162, 0.42],
  [79, -110, 0.78],
  [214, -165, 0.44],
  [307, -41, 0.5],
  [361, 135, 0.53],
  [199, 99, 0.66],
  [12, 125, 0.43],
];
function rock(c, r) {
  const edge = new Path2D();
  for (let i = 0; i < 51; i++) {
    const a = (TAU * i) / 51;
    const d = 83 + 14 * r() + 18 * cos(a * 4.6) + 17 * sin(3 * a);
    edge.lineTo(d * cos(a), d * sin(a) * 0.82);
  }
  edge.closePath();
  line(c, edge, sail, 43);
  line(c, edge, wake, 39);
  brush(c, edge, '#ffdb7a', ink, 2.7);
  for (let i = 0; i < 2; i++) {
    c.scale(0.73, 0.71);
    line(c, edge, i ? ink : gold, 3);
  }
  brush(c, 'M-33 21L-8 -26L0 -9L20 -44L46 22Z', gold, ink, 4);
  brush(c, 'M-33 21L-8 -26L-4 20ZM-8 22L20 -44V22Z', ink);
}
function anchors(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    oval(c, 0, -15, 5, 5, null, 0, ink, 3);
    line(c, 'M0 -12V18M-8 -4H8M-15 4Q0 31 15 4', ink, 3.3);
  });
}
function paper(c, r) {
  c.save();
  c.translate(-5, 20);
  brush(c, stock, '#07436972');
  c.restore();
  brush(c, stock, sail, ink, 4);
  c.save();
  c.clip(stock);
  patch(c, -433, -221, 850, 441, 2, '#a9e4d5', ink, 3.7);
  for (let j = -4; j < 5; j++) dash(c, -418, j * 54, 407, j * 54, '#1592a77a', 1.5);
  for (let j = -8; j <= 7; j++) dash(c, j * 55, -215, j * 55, 214, '#1592a77a', 1.5);
  for (let i = -15; i < 15; i++) {
    const x = i * 26;
    dash(c, x, -220, x, -233, ink, 2.9);
    dash(c, x, 220, x, 238, ink, 2.9);
  }
  for (let j = 0; j < 123; j++) {
    const x = r() * 804 - 418,
      y = r() * 430 - 217;
    dash(c, x - 6, y, x + 6, y, '#207c926b', 2);
  }
  line(c, 'M-383 -185L49 36L321 13L361 -136M-353 -19L94 -207M-211 -38L393 186', blue, 1.9);
  for (const [x, y, k] of islands) place(c, x, y, k * 0.43, k, () => rock(c, r));
  for (const [x, y, a] of [
    [-321, -96, 0.1],
    [115, 39, -0.22],
    [302, 166, 0.41],
    [2, -176, -0.16],
  ])
    anchors(c, x, y, a);
  for (let i = 0; i < 4; i++) {
    const from = folds[i],
      to = folds[i + 1];
    const b = i % 2 === 1;
    c.fillStyle = wash(c, from, 0, to, 0, b ? '#7a3a1141' : '#ffe2af25', b ? '#fff4ca42' : '#492b301a');
    c.fillRect(from, -290, to - from, 590);
    dash(c, from, -282, from, 276, '#9e624785', 2.6);
    dash(c, from + 4, -282, from + 4, 276, '#fff8d974', 1.62);
  }
  c.restore();
}
function rose(c) {
  // A brass rim with 72 divisions and sixteen rhumb lines.
  oval(c, 7, 18, 149, 149, '#1c295375');
  oval(c, 0, 0, 150, 150, ink, 0, ink, 7);
  oval(c, 0, -5, 146, 146, wash(c, -108, -88, 84, 62, gold, lemon, sun, gold), 0, ink, 4.7);
  oval(c, 0, -5, 127, 127, sail, 0, ink, 4.7);
  c.translate(0, -5);
  for (let i = 0; i < 72; i++) {
    c.rotate(TAU / 72);
    dash(c, 0, -118, 0, i % 3 ? -111 : -101, i % 9 ? ink : vermillion, i % 3 ? 1.9 : 4);
  }
  for (let i = 0; i < 16; i++) {
    c.rotate(TAU / 16);
    place(c, 0, 0, 0, i % 2 ? 0.96 : 0.64, () => {
      brush(c, 'M0 -95L19 -16L0 -1L-19 -16Z', i % 4 === 3 ? blue : gold, ink, 2);
      brush(c, 'M0 -94L18 -16L0 -1Z', ink);
    });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    knot(c, 136 * cos(a), 136 * sin(a), 6.8);
  }
  oval(c, 0, 0, 44, 44, lemon, 0, ink, 3);
}
function pencil(c) {
  patch(c, -193, -21, 348, 42, 7, sun, ink, 4);
  patch(c, -188, -5, 346, 21, 1, gold);
  patch(c, -187, -18, 341, 7, 2, lemon);
  brush(c, 'M146 -21L221 0L146 20L136 12L146 4L137 -6Z', '#ffdca1', ink, 3.5);
  brush(c, 'M190 -9L221 0L191 8Z', ink);
  patch(c, -228, -19, 68, 39, 14, scarlet, ink, 4);
  patch(c, -191, -22, 46, 44, 3, blue, ink, 4);
  for (let x = -184; x < -149; x += 10) dash(c, x, -18, x, 19, wake, 3.7);
}
const destinations = [
  [-61, -165],
  [210, -146],
  [304, -41],
  [312, 136],
  [175, 128],
];
const pivot = [-252, 98];
function needle(c, a) {
  place(c, ...pivot, a, 1, () => {
    brush(c, 'M-110 8L0 -14L127 7L-5 31Z', '#07456841');
    brush(c, 'M-117 0L0 -20L122 0L0 20Z', sail, ink, 3.8);
    brush(c, 'M0 -19L121 0L0 18Z', vermillion);
    brush(c, 'M0 19L119 0L0 3Z', scarlet);
    brush(c, 'M0 19L-119 0L0 3Z', blue);
    knot(c, 0, 0, 15, sun);
  });
}
export function chart() {
  const entries = [...document.querySelectorAll('.log .course li')];
  const marks = entries.length ? destinations.slice(0, entries.length) : destinations;
  const book = print(972, 728, (c) => {
    paper(c, random(228));
    place(c, ...pivot, 0, 1, () => rose(c));
  });
  const lead = print(468, 54, pencil, 1.12);
  const numbers = marks.map((_, i) =>
    print(
      66,
      66,
      (c) => {
        oval(c, 1, 3, 25, 25, '#10284456');
        oval(c, 0, 0, 25, 25, sail, 0, ink, 4.2);
        c.fillStyle = scarlet;
        c.font = '900 34px Anybody, sans-serif';
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.fillText(String(i + 1), 0, 3, 33);
      },
      1.37,
    ),
  );
  let last = -30;
  let index = marks.length > 2 ? 2 : 0;
  let [fromX, fromY] = marks[index];
  entries[index]?.setAttribute('data-pin', '');
  const tide = (t) => 4 * cos(1.29 * t);
  const roll = (t) => -0.086 + 0.021 * sin(0.88 * t);
  function set(s) {
    const pitch = s.calm ? 1 : ease((s.t - last) / 0.82);
    return [mix(fromX, marks[index][0], pitch), mix(fromY, marks[index][1], pitch)];
  }
  function nearest(s, x, y, view) {
    // Work in chart coordinates so a pin remains under the finger as
    // the map rolls and the paper recedes towards the next scene.
    const t = s.calm ? 0 : s.t;
    const dx = (x - view.x) / view.k,
      dy = (y - view.y) / view.k;
    const a = view.tilt;
    const X = dx * cos(a) + dy * sin(a),
      Y = -dx * sin(a) + dy * cos(a) - tide(t);
    const u = X * cos(roll(t)) + Y * sin(roll(t));
    const v = -X * sin(roll(t)) + Y * cos(roll(t));
    let near = -1;
    let closest = Math.max(43, 20.5 / view.k) ** 2;
    for (let i = 0; i < marks.length; i++) {
      const [x, y] = marks[i];
      const d = (x - u) ** 2 + (y - v) ** 2;
      if (d < closest) {
        closest = d;
        near = i;
      }
    }
    return near;
  }
  function plot(c, x, y, age) {
    const up = ease(age / 0.32) * (1 - ease((age - 1.18) / 0.48));
    const a = TAU * ease((age - 0.74) / 0.48) - 1;
    const nx = mix(400, x + 46 * cos(a), up);
    const ny = mix(230, y + 46 * sin(a), up);
    // The eraser stays over the chart as the tip rounds a southern mark.
    const slope = -0.15 - up * (0.26 + 0.09 * cos(8 * age) - ny * 0.00097);
    place(c, nx, ny, slope, 1.12, () => {
      const d = 9 + up * 14;
      dash(c, -425, d, -55, d, '#06284255', 34);
      c.translate(-221, 0);
      lead(c);
    });
  }
  return {
    steer(s, x, y, view) {
      [fromX, fromY] = set(s);
      last = s.t;
      const choose = nearest(s, x, y, view);
      entries[index]?.removeAttribute('data-pin');
      index = choose >= 0 ? choose : (index + 1) % marks.length;
      entries[index]?.setAttribute('data-pin', '');
    },
    draw(s) {
      const { c, calm } = s;
      const t = calm ? 0 : s.t;
      const age = calm ? 10 : s.t - last;
      const rush = calm ? 0 : Math.exp(-age * 2.8) * sin(age * 9);
      const [x, y] = set(s);
      const a = Math.atan2(y - pivot[1], x - pivot[0]);
      place(c, 0, tide(t), roll(t), 1, () => {
        book(c);
        const route = new Path2D();
        route.moveTo(pivot[0] + 151 * cos(a), pivot[1] + 151 * sin(a));
        route.quadraticCurveTo(x - 165, y + 70, x, y);
        line(c, route, sail, 10);
        c.setLineDash([14, 13]);
        c.lineDashOffset = -43 * t;
        line(c, route, vermillion, 6.7);
        c.setLineDash([]);
        for (let j = 0; j < marks.length; j++) {
          place(c, ...marks[j], 0, 1, () => numbers[j](c));
        }
        const ring = 43 + 5 * sin(t * 2.8) + 23 * abs(rush);
        oval(c, x, y, ring, ring, null, 0, scarlet, 5.3);
        place(c, x, y, -0.37 + rush * 0.53, 1, () => {
          dash(c, 0, -22, 0, -58, ink, 6);
          oval(c, 0, -63, 19, 19, vermillion, 0, ink, 4);
          gleam(c, -6, -68, 8, sail);
        });
        needle(c, a + rush * 0.93 + 0.023 * sin(t * 1.57));
        gleam(c, pivot[0] - 111, pivot[1] - 90, 11 + 6 * cos(t * 1.9), lemon);
        plot(c, x, y, age);
      });
    },
  };
}
