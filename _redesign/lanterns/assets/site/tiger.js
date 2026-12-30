/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tiger: paper, tied together at every joint. He walks when the wheel goes, breathes when it stands, and looks round at
// whoever is there.
import { PI, max, mix, min, sin, cos, wash, bloom } from './paintbox.js';
import { CARD, FILM, card, curl, cut, drop, film, hang, knot, outline, piece, reach, round, sickle, step, teeth, within } from './knife.js'; // prettier-ignore

const GROUND = 96;

const TORSO = outline([
  [122, -40], [96, -62], [58, -58], [8, -44], [-46, -48], [-98, -60], [-132, -38], [-140, -6], [-124, 26], [-78, 27], [-24, 30], [36, 42], [90, 46], [124, 24],
]); // prettier-ignore
function torso(c) {
  film(c, TORSO, wash(c, 0, -58, 0, 42, FILM.amber, FILM.amber, FILM.gold, FILM.cream), 6);
  within(c, TORSO, () => {
    // stripes come down from the back and up from the belly, never two the same
    const back = [[66, 13], [42, 8], [16, 15], [-10, 8], [-34, 15], [-58, 8], [-82, 14], [-108, 6]]; // prettier-ignore
    back.forEach(([x, fat], i) => {
      const long = 62 + 14 * sin(i * 2.4);
      card(c, sickle(x + 8, -66, x - 14 - 6 * sin(i), -66 + long, i % 2 ? -8 : -4, fat * 0.7));
      if (i % 2) card(c, drop(x - 10, -8, 24, 6, 1.9));
      // and each has a slit of light in it
      else cut(c, () => c.fill(sickle(x + 1, -46, x - 8, -66 + long * 0.72, i % 2 ? -4 : -2.4, 1.5)));
    });
    for (let x = 62; x > -116; x -= 24) card(c, sickle(x, 50, x - 11, 12 - 7 * sin(x), 5, 5));
  });
  // the line of light along his back
  cut(c, () => {
    for (let x = 54; x > -112; x -= 26) c.fill(round(x, -40 - 5 * cos((x + 20) * 0.045) * -1, 2.6));
  });
}
function thigh(c) {
  const p = outline([[-26, -34], [6, -40], [34, -20], [38, 8], [24, 34], [16, 62], [-4, 64], [-12, 38], [-30, 14], [-36, -10]]); // prettier-ignore
  film(c, p, wash(c, 0, -40, 0, 60, FILM.amber, FILM.amber, FILM.gold), 6);
  curl(c, 2, -2, 25, 0.95, -0.6, 1, 4);
  within(c, p, () => {
    card(c, sickle(-36, 22, 4, 32, 3, 4));
    card(c, sickle(-22, 44, 10, 48, 3, 4));
    card(c, sickle(36, 10, 16, 30, -4, 3));
  });
  knot(c, 0, 0, 5);
}
function shank(c) {
  // it goes down from the knee, back to the heel and forward to the toes
  const p = outline([[-11, -9], [9, -10], [13, 10], [4, 26], [5, 44], [16, 50], [28, 57], [26, 66, 1], [-8, 66, 1], [-13, 48], [-14, 24], [-17, 6]]); // prettier-ignore
  film(c, p, wash(c, 0, -10, 0, 66, FILM.amber, FILM.gold, FILM.cream), 5);
  within(c, p, () => {
    card(c, sickle(-20, 12, 8, 19, 3, 3.4));
    card(c, sickle(-20, 26, 4, 32, 3, 3.2));
    card(c, sickle(-20, 40, 3, 44, 3, 2.8));
  });
  c.strokeStyle = CARD;
  c.lineWidth = 2.6;
  for (const x of [8, 17]) {
    c.beginPath();
    c.moveTo(x, 57);
    c.lineTo(x + 1, 66);
    c.stroke();
  }
  knot(c, 0, 0, 3.6);
}
function arm(c) {
  const p = outline([[-24, -30], [2, -36], [22, -20], [22, 6], [14, 32], [12, 56], [-10, 57], [-14, 32], [-26, 6]]); // prettier-ignore
  film(c, p, wash(c, 0, -36, 0, 56, FILM.amber, FILM.amber, FILM.gold), 6);
  curl(c, -1, -4, 19, 0.95, 2.4, -1, 3.8);
  within(c, p, () => {
    card(c, sickle(-26, 18, 6, 25, 3, 3.6));
    card(c, sickle(24, 14, 4, 34, -3, 3));
    card(c, sickle(-20, 40, 8, 44, 3, 3.4));
  });
  knot(c, 0, 0, 4.6);
}
function paw(c) {
  const p = outline([[-11, -8], [9, -9], [12, 14], [9, 36], [17, 43], [29, 50], [28, 60, 1], [-9, 60, 1], [-12, 44], [-11, 18]]); // prettier-ignore
  film(c, p, wash(c, 0, -10, 0, 60, FILM.amber, FILM.gold, FILM.cream), 5);
  within(c, p, () => {
    card(c, sickle(-16, 11, 9, 17, 3, 3));
    card(c, sickle(-16, 25, 8, 31, 3, 3));
    card(c, sickle(16, 16, 2, 22, -2, 2));
  });
  c.strokeStyle = CARD;
  c.lineWidth = 2.6;
  for (const x of [8, 18]) {
    c.beginPath();
    c.moveTo(x, 50);
    c.lineTo(x + 1, 60);
    c.stroke();
  }
  knot(c, 0, 0, 3.4);
}
const FACE = outline([
  [0, -58], [30, -54], [50, -38], [58, -14], [70, 0, 1], [58, 6], [66, 20, 1], [52, 22], [56, 38, 1], [40, 36], [26, 50], [0, 58],
  [-26, 50], [-40, 36], [-56, 38, 1], [-52, 22], [-66, 20, 1], [-58, 6], [-70, 0, 1], [-58, -14], [-50, -38], [-30, -54],
]); // prettier-ignore
function head(c) {
  for (const s of [-1, 1]) {
    film(c, round(s * 44, -52, 19, 21, s * 0.5), FILM.amber, 6);
    film(c, round(s * 44, -50, 9, 11, s * 0.5), FILM.crimson, 0);
  }
  film(c, FACE, bloom(c, 0, 6, 72, FILM.gold, FILM.amber, '#e0560c'), 6);
  within(c, FACE, () => {
    // cheeks and brows of plain paper
    for (const s of [-1, 1]) {
      film(c, round(s * 21, 24, 23, 17, s * -0.25), FILM.cream, 0);
      film(c, drop(s * 13, -14, 27, 9, s > 0 ? -0.55 : PI + 0.55), FILM.cream, 0);
      card(c, sickle(s * 66, -26, s * 40, -16, s * 3, 4));
      card(c, sickle(s * 72, -6, s * 44, 0, s * 3, 4.4));
      card(c, sickle(s * 70, 14, s * 46, 14, s * -2, 4));
      card(c, sickle(s * 30, -62, s * 25, -36, s * 3, 4));
    }
    film(c, round(0, 47, 14, 12), FILM.cream, 0);
  });
  // the sign for a king that every tiger wears
  c.strokeStyle = CARD;
  c.lineWidth = 5;
  c.beginPath();
  for (const [y, w] of [[-47, 11], [-37, 9], [-27, 12]]) c.moveTo(-w, y), c.quadraticCurveTo(0, y - 3, w, y); // prettier-ignore
  c.moveTo(0, -48);
  c.lineTo(0, -27);
  c.stroke();
  for (const s of [-1, 1]) {
    // eyes that are holes: they are the brightest thing on him
    card(c, outline([[s * 9, 4, 1], [s * 16, -10], [s * 31, -13], [s * 43, -4, 1], [s * 34, 7], [s * 20, 9]])); // prettier-ignore
    film(c, round(s * 26, -2, 9.8, 9), '#fffce8', 0);
  }
  film(
    c,
    outline([
      [-13, 12],
      [0, 9],
      [13, 12],
      [6, 22],
      [0, 25],
      [-6, 22],
    ]),
    FILM.crimson,
    4,
  );
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(0, 25);
  c.lineTo(0, 32);
  c.moveTo(-25, 31);
  c.quadraticCurveTo(-13, 44, 0, 32);
  c.quadraticCurveTo(13, 44, 25, 31);
  c.stroke();
  for (const s of [-1, 1]) {
    film(
      c,
      outline([
        [s * 9, 38, 1],
        [s * 17, 37, 1],
        [s * 12.5, 48, 1],
      ]),
      FILM.cream,
      1.6,
    );
    for (const [y, d] of [[22, -3], [28, 1]]) for (const x of [24, 31, 38]) card(c, round(s * x, y + d * ((x - 24) / 10), 1.7)); // prettier-ignore
  }
}
function whiskers(c) {
  for (const s of [-1, 1])
    for (const [y, Y] of [[20, 10], [26, 24], [31, 38]]) card(c, sickle(s * 28, y, s * 92, Y, s * 4, 1.5)); // prettier-ignore
}
const pupil = (c) => {
  card(c, round(0, 0, 4.4, 6.4));
};
const lid = (c) => {
  film(c, round(0, 0, 11, 10), FILM.amber, 0);
  c.strokeStyle = CARD;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-11, 1);
  c.quadraticCurveTo(0, 8, 11, 1);
  c.stroke();
};
const ring = (dark) => (c) => {
  const p = outline([
    [-9, -8],
    [9, -8],
    [13, 0],
    [9, 8],
    [-9, 8],
    [-12, 0],
  ]);
  film(c, p, dark ? CARD : FILM.gold, 4.6);
};
const tuft = (c) => {
  const p = outline([
    [-10, -9],
    [14, -12],
    [38, -2, 1],
    [14, 11],
    [-10, 9],
  ]);
  film(c, p, CARD, 4);
  cut(c, () => c.fill(sickle(2, 0, 26, -1, 0, 2)));
};
const mane = (c) => {
  card(
    c,
    teeth((t) => [62 * cos(PI * (1.15 - 1.3 * t)), 58 * -sin(PI * (1.15 - 1.3 * t))], 13, 17, 0.2),
  );
};

export function tiger(S) {
  const P = {
    torso: piece(S, [-146, -70, 130, 54], torso),
    thigh: piece(S, [-42, -46, 44, 70], thigh),
    shank: piece(S, [-22, -16, 34, 70], shank),
    arm: piece(S, [-32, -42, 28, 62], arm),
    paw: piece(S, [-18, -15, 34, 64], paw),
    head: piece(S, [-76, -78, 76, 64], head),
    mane: piece(S, [-84, -80, 84, 40], mane),
    whiskers: piece(S, [-96, 4, 96, 44], whiskers),
    pupil: piece(S, [-6, -8, 6, 8], pupil),
    lid: piece(S, [-14, -12, 14, 13], lid),
    ring: piece(S, [-16, -12, 17, 12], ring(false)),
    dark: piece(S, [-16, -12, 17, 12], ring(true)),
    tuft: piece(S, [-14, -16, 42, 15], tuft),
  };
  const FAR = { tint: [0.62, 0.42, 0.42], wide: 1.12 },
    NEAR = { wide: 1.16 };
  function leg(front, x, y, t, how, look, long, high) {
    const [dx, dy, toe] = step(t, long, high, how.stands),
      one = front ? 50 : 58,
      two = front ? 58 : 64,
      X = x + dx + (front ? 6 : -6),
      Y = min(GROUND, GROUND + dy) - (front ? 2 : 4);
    const k = reach(x, y, X, Y, one, two, front ? 1 : -1);
    hang(S, front ? P.paw : P.shank, k.x, k.y, k.second - PI / 2 + toe * 0.7 * (front ? 1 : 0.6), look);
    hang(S, front ? P.arm : P.thigh, x, y, k.first - PI / 2, look);
  }
  return {
    // `t` counts steps, `gait` is 0 for walking and 1 for a gallop, `leap` from 0 to 1 a jump, `look` where he looks
    draw({ t, time, gait = 0, leap = 0, look = [0, 0], blink = 0 }) {
      const breath = sin(time * 1.7),
        run = sin(t * 2 * PI),
        stands = mix(0.62, 0.36, gait),
        long = mix(74, 128, gait),
        high = mix(17, 34, gait),
        air = sin(PI * leap);
      const lift =
        -air * 34 - gait * (6 + 9 * max(0, sin(t * 2 * PI + 0.6))) + (1 - gait) * 2.2 * sin(t * 4 * PI);
      const pitch = gait * 0.075 * run + (leap ? -0.34 * cos(PI * leap) : 0),
        bend = gait * 0.22 * sin(t * 2 * PI + 1.9) + air * -0.16;
      const turned = (x, y) => [x * cos(pitch) - y * sin(pitch), x * sin(pitch) + y * cos(pitch) + lift];
      const how = { stands };
      // walking: one after the other. A gallop: both behind, then both in front
      const at = (walk, fast) => t + mix(walk, fast, gait);
      const [hx, hy] = turned(-94, -10),
        [sx, sy] = turned(80, 2);
      const reachy = (k) => (leap ? mix(k, 0.62 + 0.2 * leap, min(1, air * 1.6)) : k);
      leg(false, hx + 14, hy + 2, reachy(at(0.5, 0.1)), how, FAR, long, high);
      leg(true, sx + 14, sy + 2, reachy(at(0.75, 0.6)), how, FAR, long, high);
      // the tail: every ring follows the one before it
      let [x, y] = turned(-130, -34),
        a = PI + 0.5 + pitch;
      for (let i = 0; i < 13; i++) {
        const k = i / 12;
        a += 0.055 + 0.2 * k + 0.1 * sin(time * 1.5 - i * 0.42) * (0.4 + k) - gait * 0.045 - air * 0.03;
        hang(S, i === 12 ? P.tuft : i % 3 === 2 ? P.dark : P.ring, x, y, a, { size: 1.22 - 0.4 * k });
        x += cos(a) * 14.5 * (1.22 - 0.4 * k);
        y += sin(a) * 14.5 * (1.22 - 0.4 * k);
      }
      hang(S, P.torso, 0, lift, pitch, { tall: 1 + 0.014 * breath, bend });
      leg(false, hx, hy, reachy(at(0, 0)), how, NEAR, long, high);
      leg(true, sx, sy, reachy(at(0.25, 0.5)), how, NEAR, long, high);
      // the head keeps still while the shoulders work, as a cat's does
      const [nx, ny] = turned(126, -46),
        hy2 = mix(ny, lift - 46, 0.6) + 1.6 * breath,
        tip = 0.05 * sin(time * 0.6) + look[0] * 0.09 + pitch * 0.4;
      hang(S, P.mane, nx, hy2, tip * 0.7);
      hang(S, P.head, nx, hy2, tip);
      const place = (px, py) => [nx + px * cos(tip) - py * sin(tip), hy2 + px * sin(tip) + py * cos(tip)];
      for (const s of [-1, 1]) {
        const [ex, ey] = place(s * 26 + look[0] * 3.4, -2 + look[1] * 2.6);
        hang(S, P.pupil, ex, ey, tip);
        if (blink > 0.02) {
          const [lx, ly] = place(s * 26, -2 - 9 * (1 - blink));
          hang(S, P.lid, lx, ly, tip, { tall: max(0.05, blink) });
        }
      }
      hang(S, P.whiskers, nx, hy2, tip);
    },
  };
}
