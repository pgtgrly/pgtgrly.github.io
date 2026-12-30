/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The horse, which such lamps are named after. She has never done anything but run.
import { PI, cos, max, mix, sin, wash } from './paintbox.js';
import { CARD, FILM, card, curl, drop, film, hang, knot, outline, piece, reach, round, sickle, step, within } from './knife.js'; // prettier-ignore

const GROUND = 112;
const COAT = '#c01410',
  WARM = '#e8480e';

const TORSO = outline([[96, -56], [70, -46], [34, -36], [-10, -36], [-54, -46], [-88, -42], [-108, -20], [-104, 8], [-70, 22], [-20, 26], [30, 32], [72, 30], [100, 8], [110, -26]]); // prettier-ignore
function torso(c) {
  film(c, TORSO, wash(c, 0, -56, 0, 32, COAT, COAT, WARM), 6);
  within(c, TORSO, () => {
    // the cloth under a saddle that nobody sits on
    const cloth = outline([
      [-34, -52, 1],
      [30, -46, 1],
      [38, 14],
      [2, 22],
      [-38, 12],
    ]);
    film(c, cloth, wash(c, 0, -46, 0, 20, FILM.jade, FILM.sea), 5);
    const edge = outline([
      [-26, -52, 1],
      [22, -46, 1],
      [28, 5],
      [0, 12],
      [-28, 4],
    ]);
    film(c, edge, FILM.gold, 3.6);
    curl(c, 0, -14, 15, 1.3, 0.5, 1, 3.6);
    for (const x of [-20, 20]) film(c, round(x * 0.9, -30, 4), FILM.crimson, 2.4);
    curl(c, -78, -16, 17, 1, -0.4, 1, 4);
  });
  film(
    c,
    outline([
      [-26, -46],
      [-32, -58],
      [-14, -52],
      [14, -50],
      [30, -58],
      [28, -42],
      [0, -36],
    ]),
    FILM.crimson,
    4.6,
  );
}
const NECK = outline([
  [-34, 24],
  [-26, -20],
  [4, -58],
  [22, -84],
  [44, -78],
  [46, -50],
  [34, -20],
  [30, 20],
  [6, 36],
]);
function neck(c) {
  film(c, NECK, wash(c, 0, -84, 0, 30, COAT, COAT, WARM), 6);
  within(c, NECK, () => {
    film(
      c,
      outline([
        [-40, 12],
        [0, -2],
        [44, 14],
        [40, 24],
        [0, 10],
        [-40, 24],
      ]),
      FILM.gold,
      3.6,
    );
    for (const [x, y] of [
      [-14, 14],
      [4, 9],
      [22, 14],
    ])
      film(c, drop(x, y, 17, 5, PI / 2), FILM.crimson, 2.6);
  });
}
function head(c) {
  for (const x of [-4, 9])
    film(
      c,
      outline([
        [x - 7, -12],
        [x - 2, -36, 1],
        [x + 9, -14],
      ]),
      WARM,
      4.4,
    );
  const p = outline([[-20, -4], [-8, -20], [16, -20], [36, -2], [58, 18], [66, 32], [58, 43], [42, 40], [22, 26], [0, 26], [-18, 16]]); // prettier-ignore
  film(c, p, wash(c, -20, -20, 60, 40, COAT, WARM), 5.4);
  card(
    c,
    outline([
      [4, -6, 1],
      [14, -13],
      [24, -4, 1],
      [14, 1],
    ]),
  );
  film(c, round(14, -6, 4.6), '#fffce8', 0);
  card(c, round(15.4, -6, 2.1));
  card(c, sickle(52, 24, 60, 26, -3, 1.8));
  c.strokeStyle = CARD;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(44, 36);
  c.lineTo(58, 36);
  c.stroke();
  // her bridle
  c.strokeStyle = FILM.gold;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(30, -8);
  c.lineTo(20, 26);
  c.moveTo(38, 2);
  c.quadraticCurveTo(38, 20, 32, 32);
  c.stroke();
}
const lock = (c) => {
  const p = outline([
    [-4, -11],
    [24, -16],
    [52, -8],
    [82, -14, 1],
    [58, 6],
    [26, 12],
    [-4, 10],
  ]);
  film(c, p, wash(c, 0, 0, 82, 0, FILM.amber, FILM.gold), 4.4);
  card(c, sickle(4, 0, 54, -3, -2, 1.9));
};
function thigh(c) {
  const p = outline([
    [-24, -28],
    [10, -32],
    [32, -12],
    [28, 14],
    [14, 40],
    [12, 60],
    [-7, 60],
    [-10, 38],
    [-26, 12],
  ]);
  film(c, p, wash(c, 0, -30, 0, 60, COAT, WARM), 5.6);
  curl(c, 0, -2, 19, 0.95, -0.4, 1, 3.8);
  knot(c, 0, 0, 4.6);
}
function shank(c) {
  const p = outline([
    [-9, -9],
    [9, -9],
    [9, 14],
    [4, 34],
    [6, 50],
    [-6, 51],
    [-8, 32],
    [-12, 10],
  ]);
  film(c, p, wash(c, 0, -9, 0, 50, WARM, FILM.gold), 5);
  film(
    c,
    outline([
      [-8, 46, 1],
      [6, 45, 1],
      [18, 64, 1],
      [-6, 66, 1],
    ]),
    CARD,
    3,
  );
  for (const a of [2.2, 1.9, 1.6]) film(c, drop(-4, 42, 19, 4, a), FILM.gold, 2.4);
  knot(c, 0, 0, 3.4);
}

export function horse(S) {
  const P = {
    torso: piece(S, [-114, -66, 116, 38], torso),
    neck: piece(S, [-42, -92, 54, 42], neck),
    head: piece(S, [-28, -42, 74, 50], head),
    lock: piece(S, [-10, -22, 88, 18], lock),
    thigh: piece(S, [-34, -38, 38, 66], thigh),
    shank: piece(S, [-20, -15, 24, 72], shank),
  };
  const FAR = { tint: [0.55, 0.4, 0.42] },
    NEAR = {};
  function leg(front, x, y, t, stands, look, long, high) {
    const [dx, dy, toe] = step(t, long, high, stands),
      k = reach(x, y, x + dx + (front ? 10 : -4), GROUND + dy, 54, 62, front ? -1 : -1);
    hang(S, P.shank, k.x, k.y, k.second - PI / 2 + toe * 0.9, look);
    hang(S, P.thigh, x, y, k.first - PI / 2, { ...look, size: front ? 0.88 : 1 });
  }
  return {
    draw({ t, time, gait = 1 }) {
      const w = t * 2 * PI,
        stands = mix(0.6, 0.32, gait),
        long = mix(70, 150, gait),
        high = mix(18, 46, gait),
        lift = -gait * (8 + 12 * max(0, sin(w + 0.4))),
        pitch = gait * 0.1 * sin(w),
        c = cos(pitch),
        d = sin(pitch),
        on = (px, py) => [px * c - py * d, px * d + py * c + lift];
      const at = (walk, fast) => t + mix(walk, fast, gait);
      const [hx, hy] = on(-76, -6),
        [sx, sy] = on(68, 0);
      leg(false, hx + 12, hy, at(0.5, 0.12), stands, FAR, long, high);
      leg(true, sx + 12, sy, at(0.75, 0.62), stands, FAR, long, high);
      for (const [i, a] of [[0, 2.75], [1, 3.05], [2, 3.3]]) hang(S, P.lock, ...on(-100, -28), a + pitch + 0.16 * sin(w - i), { size: 1.35, bend: 0.5 * sin(w - 1 - i * 0.8) }); // prettier-ignore
      hang(S, P.torso, ...on(0, 0), pitch, { bend: 0.12 * gait * sin(w + 1.9) });
      leg(false, hx, hy, at(0, 0), stands, NEAR, long, high);
      leg(true, sx, sy, at(0.25, 0.5), stands, NEAR, long, high);
      const nod = pitch * 0.4 + 0.28 + 0.07 * gait * sin(w + 0.7) + 0.02 * sin(time);
      const [nx, ny] = on(84, -30),
        way = (px, py) => [nx + px * cos(nod) - py * sin(nod), ny + px * sin(nod) + py * cos(nod)];
      hang(S, P.neck, nx, ny, nod);
      for (let i = 4; i >= 0; i--) hang(S, P.lock, ...way(14 - i * 9, -72 + i * 17), nod + 2.75 - i * 0.04 + (0.1 + 0.12 * gait) * sin(w - i * 0.6), { size: 0.86, bend: 0.5 * sin(w - 1.2 - i * 0.5) }); // prettier-ignore
      hang(S, P.head, ...way(36, -72), nod + 0.06 * sin(w));
    },
  };
}
