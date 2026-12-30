/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth sheet. The dog has stood in the red ink on the way here, and walks over the wet page. He keeps off the words.
import { blink, clamp, mix } from './ease.js';
import { botch, fetch } from './cast.js';
import { INKS } from './colours.js';

const PACE = 150, // px a second
  STRIDE = 27; // px from one paw print to the next

// a round line through some places, as many small pieces of the same length
function line(places) {
  const out = [];
  let owed = 0,
    was = places[0];
  for (let i = 0; i < places.length - 1; i++) {
    const [a, b, c, d] = [
      places[i - 1] ?? places[i],
      places[i],
      places[i + 1],
      places[i + 2] ?? places[i + 1],
    ];
    for (let k = 1; k <= 60; k++) {
      const t = k / 60,
        to = [0, 1].map(
          (n) =>
            0.5 *
            (2 * b[n] +
              (c[n] - a[n]) * t +
              (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
              (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3),
        );
      owed += Math.hypot(to[0] - was[0], to[1] - was[1]);
      if (owed >= 4) {
        owed = 0;
        out.push([...to, Math.atan2(to[1] - was[1], to[0] - was[0])]);
      }
      was = to;
    }
  }
  return out;
}

export function tracks({ s, pages, touch, noise }) {
  let walk = null, // { line, from: seconds, gone: px, prints }
    page = null,
    rest = null; // where he is when he has got there
  // not on a word, and not where the sheet ends
  const free = (x, y, r, on = page) =>
    x > r * 1.4 &&
    x < s.W - r * 1.4 &&
    y > r * 1.4 &&
    y < on.stop.high - r * 1.4 &&
    !on.forme.lines.some((l) => x + r > l.x && x - r < l.x + l.wide && y + r > l.y && y - r < l.y + l.high);
  function go(places, wait = 0) {
    walk = { line: line(places), gone: -wait * PACE, prints: 0 };
  }
  // the paws that have been set down until now
  function print() {
    const { e } = s,
      upTo = Math.min(walk.gone, walk.line.length * 4);
    while (walk.prints * STRIDE * 0.5 * e < upTo) {
      const n = walk.prints++,
        [x, y, a] = walk.line[Math.min(walk.line.length - 1, Math.floor((n * STRIDE * 0.5 * e) / 4))],
        side = n % 2 ? 1 : -1,
        r = 11 * e,
        px = x - Math.sin(a) * side * 10 * e,
        py = y + Math.cos(a) * side * 10 * e;
      if (free(px, py, r))
        touch(page, px, py, { across: r * 2, turn: a + Math.PI / 2, paw: true, much: 0.96 });
    }
  }
  // he has come over the first sheet and the third on his way. They are all one sheet, as is seen later
  function before() {
    const { W, e } = s,
      over = (on, places) => {
        if (!on.forme) return;
        const way = line(places);
        for (let n = 0; n * 18 * e < way.length * 4; n++) {
          const [x, y, a] = way[Math.min(way.length - 1, Math.floor((n * 18 * e) / 4))],
            side = n % 2 ? 1 : -1,
            [px, py] = [x - Math.sin(a) * side * 12 * e, y + Math.cos(a) * side * 12 * e];
          if (free(px, py, 13 * e, on))
            touch(on, px, py, { across: 27 * e, turn: a + Math.PI / 2, paw: true, much: 0.94 });
        }
      };
    const [one, , three] = pages,
      a = one.forme?.play,
      b = three.forme?.play;
    if (a)
      over(one, [
        [-20, a.y + a.h * 0.7],
        [W * 0.3, a.y + a.h * 0.42],
        [W * 0.62, a.y + a.h * 0.86],
        [W * 0.8, one.stop.high + 60 * e],
      ]);
    if (b)
      over(three, [
        [W * 0.8, -70 * e],
        [W * 0.94, b.y * 0.3],
        [W * 0.95, b.y * 0.7],
        [W * 0.72, b.y + 20 * e],
        [W * 0.24, b.y + b.h * 0.3],
        [W * 0.5, b.y + b.h * 0.72],
        [W + 30, b.y + b.h * 0.5],
      ]);
  }
  function start() {
    const { W, H } = s,
      { play, words, high } = page.forme,
      y = play.y + play.h * 0.46;
    if (W - (words.x + words.w) > 170)
      go(
        [
          [W + 90, -H * 0.2],
          [mix(words.x + words.w, W, 0.55), -H * 0.05],
          [mix(words.x + words.w, W, 0.34), high * 0.3],
          [mix(words.x + words.w, W, 0.66), high * 0.55],
          [play.x + play.w * 0.66, y],
          [play.x + play.w * 0.3, y + 14],
        ],
        0.9,
      );
    else
      go(
        [
          [W + 60, -H * 0.27],
          [W * 0.7, -H * 0.1],
          [W * 0.24, -H * 0.2],
          [-90, -H * 0.05],
          [-140, y * 0.6],
          [-70, y + 10],
          [W * 0.25, y - 6],
          [W * 0.46, y + 4],
        ],
        0.5,
      );
  }
  let life = 0;
  return {
    // he has knocked the pot over, and it runs out
    over(forme) {
      const { play } = forme;
      return life > 5 ? 1e5 : play.x + play.w * mix(0.2, 0.72, 1 - (1 - clamp((life - 0.7) / 3.2)) ** 2.4);
    },
    begin(t, its) {
      life = t;
      page = its;
      if (t < 3 && page.touched.length) return; // it has been printed once more, and he is there already
      start();
      before();
      if (t < 3) return;
      walk.gone = 1e5;
      print();
    },
    tick(dt) {
      life += dt;
      if (!walk || !page?.ready) return;
      walk.gone += dt * PACE * s.e * (walk.quick ?? 1);
      print();
    },
    tap(x, y) {
      if (!walk) return;
      const [fx, fy] = rest ?? walk.line.at(-1);
      noise('feed');
      // he comes as near as he can without standing on a word
      const { play } = page.forme,
        to = free(x, y, 44 * s.e)
          ? [x, y]
          : [clamp(x, play.x + 40, play.x + play.w - 40), clamp(y, play.y + 50, play.y + play.h - 40)],
        d = Math.hypot(to[0] - fx, to[1] - fy);
      if (d < 20) return;
      go([
        [fx, fy],
        [mix(fx, to[0], 0.5) + (to[1] - fy) * 0.16, mix(fy, to[1], 0.5) - (to[0] - fx) * 0.16],
        to,
      ]);
      walk.quick = clamp(d / 170, 1, 3.4);
    },
    put(b, down, its) {
      page = its;
      if (!walk) return;
      const { e, time, W } = s,
        { play } = its.forme;
      const i = clamp(Math.floor(walk.gone / 4), 0, walk.line.length - 1),
        [x, y, a] = walk.line[i],
        there = i === walk.line.length - 1;
      rest = [x, y];
      const size = 84 * e;
      if (walk.gone > 0) {
        // seen from above, and leaning back a little so that his face is seen
        b.save();
        b.move(x, y + down, -2);
        b.turn('x', -0.62);
        b.turn('z', (there ? mix(a, Math.PI / 2, 0.75) : a) - Math.PI / 2);
        b.turn('x', Math.PI / 2);
        fetch(b, {
          x: 0,
          y: 0,
          z: 0,
          size,
          step: there ? null : walk.gone / (STRIDE * 2 * e),
          look: [Math.sin(time * 1.1) * 0.3, there ? 0.5 : 0.1],
          blink: blink(time, 1),
          wag: Math.sin(time * 13) * 0.8,
          paws: INKS[3][2],
        });
        b.restore();
      }
      // the robot has a rag, and sees that it is no use
      const shakes = Math.sin(time * 2.2);
      botch(b, {
        x: play.x + play.w * (W > 700 ? 0.62 : 0.86),
        y: play.y + play.h - 16 * e + down,
        size: clamp(play.h * 0.56, 80 * e, 140 * e),
        face: -0.5,
        look: [clamp((x - play.x - play.w * 0.8) / 200, -0.8, 0.3) + shakes * 0.12, -0.14],
        blink: blink(time),
        arms: [
          [-9, -14 + shakes * 2, -16],
          [11, 20, -10],
        ],
        hold: rag,
      });
    },
  };
}
function rag(b) {
  const cloth = { tint: [0.86, 0.8, 0.68], gloss: 0.05, wear: 0 };
  b.save();
  b.move(37, -30, -13);
  b.block(0, 6, 0, 17, 24, 5, { ...cloth, r: 2.4 });
  b.turn('z', 0.3);
  b.block(6, 5, -3, 12, 20, 4, { ...cloth, r: 1.9 });
  b.block(3, 13, -4.6, 8, 7, 3, { tint: INKS[3][2], gloss: 0.7, wear: 0, r: 1.4 });
  b.restore();
}
