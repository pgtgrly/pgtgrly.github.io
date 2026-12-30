/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dragon: forty bands of scales on one string. The head goes where it likes and all the rest comes after it, along the
// same way. In front of it rolls a pearl that it never gets.
import { PI, TAU, cos, max, min, mix, sin, wash, bloom, clip } from './paintbox.js';
import { CARD, FILM, card, curl, cut, drop, film, hang, outline, piece, round, sickle, teeth, within } from './knife.js'; // prettier-ignore

const BANDS = 38,
  APART = 15.5;

// one band: scales, a line of light, the belly's plates, and a tooth of its comb
function band(film1, film2, comb) {
  return (c) => {
    const p = outline([[-14, -27, 1], [0, -30], [15, -26, 1], [20, 0], [15, 26, 1], [0, 30], [-14, 27, 1], [-8, 0]]); // prettier-ignore
    film(
      c,
      teeth((t) => [mix(-15, 13, t), -26], 1, 30, -0.5),
      comb,
      4.6,
    );
    film(c, p, wash(c, 0, -30, 0, 30, film1, film1, film2, FILM.gold), 5);
    within(c, p, () => {
      c.strokeStyle = CARD;
      c.lineWidth = 3.4;
      for (const [y, r] of [
        [-19, 10],
        [-5, 11],
        [9, 9],
      ]) {
        c.beginPath();
        c.arc(-3, y, r, -1.25, 1.25);
        c.stroke();
      }
      c.lineWidth = 3.6;
      c.beginPath();
      c.moveTo(-20, 17);
      c.lineTo(24, 17);
      c.moveTo(3, 17);
      c.lineTo(5, 34);
      c.stroke();
    });
    cut(c, () => {
      for (const y of [-19, -5, 9]) c.fill(sickle(-2, y - 5, -2, y + 5, -2.4, 1.6));
    });
  };
}
const SKULL = outline([
  [-34, -26], [-12, -40], [16, -42], [30, -30], [44, -28], [66, -34], [84, -46], [102, -40], [108, -22], [98, -8], [74, -4], [50, 4], [26, 12], [0, 26], [-26, 26], [-42, 4],
]); // prettier-ignore
function skull(c) {
  // antlers
  const horn = outline([[-6, -34], [-22, -56], [-50, -70], [-86, -72, 1], [-60, -62], [-42, -50], [-58, -46], [-72, -40, 1], [-44, -40], [-26, -28]]); // prettier-ignore
  film(c, horn, FILM.gold, 4.6);
  film(c, SKULL, wash(c, 0, -44, 0, 26, FILM.jade, FILM.jade, FILM.leaf, FILM.gold), 6);
  within(c, SKULL, () => {
    // the upper lip, and wrinkles over the nose
    c.strokeStyle = CARD;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-6, 22);
    c.quadraticCurveTo(24, -2, 60, -8);
    c.quadraticCurveTo(88, -12, 104, -18);
    c.stroke();
    for (const x of [40, 52, 64]) card(c, sickle(x, -36, x + 5, -16, -3, 2));
    curl(c, -22, 4, 17, 1.2, 0.4, 1, 4);
  });
  curl(c, 92, -31, 10, 1.1, 2.4, 1, 3.6);
  // brow and eye
  film(
    c,
    outline([
      [-16, -34],
      [4, -52],
      [34, -44],
      [44, -30, 1],
      [22, -32],
      [2, -30],
    ]),
    FILM.crimson,
    4.6,
  );
  card(
    c,
    outline([
      [-6, -18, 1],
      [8, -31],
      [26, -28],
      [36, -16, 1],
      [20, -8],
      [4, -8],
    ]),
  );
  film(c, round(14, -19, 9.6, 9), '#fffce8', 0);
  // teeth
  for (const [x, y, l] of [[30, 5, 13], [44, 0, 11], [58, -3, 10], [72, -5, 11], [90, -8, 19]]) film(c, outline([[x - 5, y - 2, 1], [x + 6, y - 4, 1], [x + 2, y + l, 1]]), FILM.cream, 2.2); // prettier-ignore
  // ear
  film(
    c,
    outline([
      [-34, -22],
      [-52, -38],
      [-78, -38, 1],
      [-62, -20],
      [-42, -8],
    ]),
    FILM.leaf,
    4.6,
  );
}
function jaw(c) {
  const p = outline([[-12, -10], [14, -6], [40, 4], [62, 4], [80, -8, 1], [82, 8], [64, 22], [36, 24], [8, 18], [-14, 8]]); // prettier-ignore
  film(c, p, wash(c, 0, -10, 0, 24, FILM.leaf, FILM.gold), 5);
  film(
    c,
    outline([
      [4, -4],
      [30, 0],
      [54, -4],
      [74, -18, 1],
      [62, 6],
      [34, 10],
      [8, 6],
    ]),
    FILM.crimson,
    3.4,
  );
  for (const [x, y, l] of [[32, 6, -13], [47, 6, -12], [72, -2, -17]]) film(c, outline([[x - 5, y, 1], [x + 5, y, 1], [x + 1, y + l, 1]]), FILM.cream, 2); // prettier-ignore
  // his beard
  for (const [x, l, a] of [[10, 30, 2.2], [24, 38, 2], [40, 34, 1.85]]) film(c, drop(x, 17, l, 6, a), FILM.crimson, 3); // prettier-ignore
}
const lock = (colour) => (c) => {
  const p = outline([
    [-6, -13],
    [22, -17],
    [54, -9],
    [86, -20, 1],
    [62, 6],
    [28, 14],
    [-6, 13],
  ]);
  film(c, p, wash(c, 0, 0, 86, 0, colour, colour, FILM.gold), 4.6);
  card(c, sickle(4, 0, 58, -4, -2, 2));
};
const whisker = (c) => card(c, sickle(0, 0, 110, 0, -10, 3));
function leg(c) {
  const p = outline([
    [-14, -16],
    [8, -18],
    [18, 0],
    [10, 26],
    [14, 44],
    [-2, 48],
    [-8, 26],
    [-18, 6],
  ]);
  film(c, p, wash(c, 0, -18, 0, 48, FILM.jade, FILM.leaf), 5);
  curl(c, 0, -2, 11, 1, 0, 1, 3);
  film(c, drop(-10, 12, 34, 7, 2.6), FILM.crimson, 3.4);
}
function claw(c) {
  for (const a of [-0.35, 0.2, 0.75, 2.3]) film(c, outline([[0, -6], [16 * cos(a), 16 * sin(a) - 7], [34 * cos(a + 0.12), 34 * sin(a + 0.12), 1], [14 * cos(a) - 2, 14 * sin(a) + 6]]), FILM.gold, 4); // prettier-ignore
  film(c, round(0, 0, 11), FILM.leaf, 4.6);
}
function fan(c) {
  for (const [a, l, f] of [[0.62, 62, FILM.crimson], [-0.62, 62, FILM.crimson], [0.3, 82, FILM.gold], [-0.3, 82, FILM.gold], [0, 98, FILM.crimson]]) film(c, drop(-4, 0, l, 13, a), f, 4.4); // prettier-ignore
}
function pearl(c) {
  for (let i = 0; i < 7; i++) film(c, drop(10 * cos((i / 7) * TAU), 10 * sin((i / 7) * TAU), 38, 9, (i / 7) * TAU + 0.7), i % 2 ? FILM.crimson : FILM.amber, 3.6); // prettier-ignore
  film(c, round(0, 0, 19), bloom(c, -4, -4, 22, '#fffdf0', '#fffdf0', FILM.gold), 5);
  curl(c, 2, 2, 11, 1.2, 0, 1, 2.6);
}
const pupil = (c) => card(c, round(0, 0, 4.2, 7));

export function dragon(S) {
  const P = {
    green: piece(S, [-20, -60, 24, 34], band(FILM.jade, FILM.leaf, FILM.crimson)),
    sea: piece(S, [-20, -60, 24, 34], band(FILM.sea, FILM.jade, FILM.gold)),
    skull: piece(S, [-92, -78, 114, 34], skull),
    jaw: piece(S, [-20, -26, 90, 60], jaw),
    red: piece(S, [-12, -26, 92, 20], lock(FILM.crimson)),
    gold: piece(S, [-12, -26, 92, 20], lock(FILM.amber)),
    whisker: piece(S, [-2, -30, 112, 6], whisker),
    leg: piece(S, [-46, -24, 24, 54], leg),
    claw: piece(S, [-32, -26, 42, 34], claw),
    fan: piece(S, [-14, -52, 102, 52], fan),
    pearl: piece(S, [-54, -54, 54, 54], pearl),
    pupil: piece(S, [-6, -9, 6, 9], pupil),
  };
  const FAR = { tint: [0.6, 0.55, 0.5] };
  const line = []; // where each band is, and how it is turned
  return {
    // `time` in seconds, `wild` how fast it goes from 0 to 1, `mouth` how far open, `look` where the head turns to
    draw({ time, wild = 0, mouth = 0.4, look = [0, 0], blink = 0 }) {
      const beat = time * (1.7 + 2.6 * wild),
        way = (s) => {
          const tall = mix(34, 48, wild) * (0.4 + 0.75 * clip(s / 300));
          return [-s, tall * sin(s * 0.0215 - beat) + 10 * sin(s * 0.009 - beat * 0.4)];
        };
      let s = 0,
        [x, y] = way(0);
      line.length = 0;
      for (let i = 0; i < BANDS; i++) {
        const [X, Y] = way((s += APART * 0.93)),
          d = Math.hypot(X - x, Y - y) || 1,
          a = Math.atan2(y - Y, x - X);
        x -= ((x - X) / d) * APART;
        y -= ((y - Y) / d) * APART;
        s = -x;
        const k = i / (BANDS - 1);
        line.push([
          x,
          y,
          a,
          0.74 + 0.42 * sin(PI * min(1, 0.22 + k * 0.62)) - 0.78 * max(0, k - 0.45) ** 1.2,
        ]);
      }
      const foot = (i, side, look1) => {
        const [bx, by, a, size] = line[i],
          swing = 0.75 * sin(beat * 1.25 + i * 0.7 + side * 1.9),
          t = a + 0.55 + swing * 0.55;
        const px = bx - sin(a) * 12 * size,
          py = by + cos(a) * 12 * size,
          kx = px - sin(t) * 42,
          ky = py + cos(t) * 42;
        hang(S, P.claw, kx, ky, t + 0.5 + 0.5 * swing, look1);
        hang(S, P.leg, px, py, t, look1);
      };
      foot(9, 1, FAR);
      foot(24, 1, FAR);
      const end = line[BANDS - 1];
      hang(S, P.fan, end[0], end[1], end[2] + PI + 0.35 * sin(beat - 3), { size: 0.8 });
      for (let i = BANDS - 1; i >= 0; i--) {
        const [bx, by, a, size] = line[i];
        hang(S, i % 4 === 1 ? P.sea : P.green, bx, by, a, { size });
      }
      foot(8, 0);
      foot(23, 0);
      const [hx, hy] = way(0),
        turn = Math.atan2(hy - line[2][1], hx - line[2][0]) * 0.5 + look[0] * 0.1 + 0.05 * sin(time),
        c = cos(turn),
        d = sin(turn),
        on = (px, py) => [hx + 26 + px * c - py * d, hy - 10 + px * d + py * c];
      for (const [i, px, py, a, q] of [[0, -28, 14, 2.62, 'red'], [1, -34, 2, 2.95, 'gold'], [2, -34, -12, 3.3, 'red'], [3, -26, 20, 2.3, 'gold']]) {
        const [mx, my] = on(px, py);
        hang(S, P[q], mx, my, a + turn + (0.16 + 0.1 * wild) * sin(beat * 1.5 - i * 0.9), { bend: 0.5 * sin(beat * 1.5 - i * 0.9 - 1) });
      } // prettier-ignore
      const open = 0.1 + 0.42 * mouth;
      hang(S, P.jaw, ...on(4, 14), turn + open);
      hang(S, P.skull, ...on(0, 0), turn - open * 0.32);
      const eye = on(14 + look[0] * 3, -19 + look[1] * 3 - 6 * open * 0.32);
      if (blink < 0.5) hang(S, P.pupil, ...eye, turn);
      hang(S, P.whisker, ...on(96, -14), turn + 0.5 + 0.22 * sin(beat * 1.2), {
        bend: 0.9 + 0.5 * sin(beat * 1.2 - 1),
      });
      hang(S, P.whisker, ...on(94, -20), turn + PI - 0.25 + 0.2 * sin(beat * 1.2 + 1), { bend: -0.9 + 0.5 * sin(beat * 1.2), tall: -1 }); // prettier-ignore
      hang(S, P.pearl, hx + 196 + 7 * sin(time * 1.3), hy - 18 + 12 * sin(time * 0.9 + 1), time * 1.4);
    },
  };
}
