/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The phoenix: every feather is a piece of its own. Her five long ones trail behind her on strings of small ones, and each
// ends in an eye of four colours.
import { PI, cos, max, mix, sin, wash, bloom } from './paintbox.js';
import {
  CARD,
  FILM,
  card,
  curl,
  cut,
  drop,
  film,
  hang,
  knot,
  outline,
  piece,
  round,
  sickle,
  within,
} from './knife.js';

const LINKS = 13; // in each long feather

const BODY = outline([[66, -40], [82, -18], [72, 8], [42, 25], [2, 27], [-38, 18], [-68, 4], [-88, -12], [-58, -22], [-20, -32], [28, -44]]); // prettier-ignore
function body(c) {
  film(c, BODY, wash(c, 80, -20, -80, 20, FILM.gold, FILM.amber, FILM.crimson, FILM.rose), 6);
  within(c, BODY, () => {
    c.strokeStyle = CARD;
    c.lineWidth = 3.2;
    // small feathers, in rows like tiles
    for (let row = 0; row < 8; row++)
      for (let k = -3; k < 4; k++) {
        const x = 66 - row * 18,
          y = k * 17 + (row % 2) * 8.5 - 4 + row * 1.2;
        c.beginPath();
        c.arc(x, y, 10, PI / 2, PI * 1.5);
        c.stroke();
        cut(c, () => c.fill(sickle(x - 4, y - 4, x - 4, y + 4, 2, 1.3)));
      }
  });
}
function neck(c) {
  const p = outline([[-24, 24], [-22, -10], [-2, -40], [14, -66], [10, -96], [-2, -118], [18, -126], [34, -102], [38, -70], [28, -36], [28, -4], [34, 22]]); // prettier-ignore
  film(c, p, wash(c, 0, -124, 0, 22, FILM.blue, FILM.sea, FILM.jade, FILM.leaf, FILM.gold), 5.4);
  within(c, p, () => {
    for (let i = 0; i < 9; i++) card(c, sickle(-26 + i * 4, 10 - i * 14, 40, 2 - i * 14, 6, 2));
  });
}
function head(c) {
  // three curls for a crown
  for (const [a, l, f] of [
    [-2.35, 54, FILM.rose],
    [-1.95, 64, FILM.gold],
    [-1.55, 50, FILM.rose],
  ]) {
    film(c, drop(2, -12, l, 7, a), f, 3.8);
    film(c, round(2 + cos(a) * (l + 5), -12 + sin(a) * (l + 5), 7), FILM.blue, 3.4);
  }
  const p = outline([
    [-20, 4],
    [-18, -14],
    [0, -24],
    [18, -18],
    [24, -6],
    [16, 10],
    [0, 18],
    [-14, 16],
  ]);
  film(
    c,
    outline([
      [14, -14],
      [34, -10],
      [54, 4, 1],
      [34, 4],
      [16, 8],
    ]),
    FILM.gold,
    4.4,
  );
  c.strokeStyle = CARD;
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(22, -2);
  c.lineTo(44, 1);
  c.stroke();
  film(c, p, bloom(c, 4, -4, 24, FILM.gold, FILM.amber), 5);
  film(c, drop(12, 8, 26, 7, 1.75), FILM.crimson, 3.6);
  // a long eye, as they are painted
  card(
    c,
    outline([
      [-14, -2, 1],
      [0, -11],
      [14, -6, 1],
      [4, 2],
    ]),
  );
  film(c, round(3, -5, 4.6, 4.4), '#fffce8', 0);
  card(c, round(4, -5, 2));
}
const plume = (one, two, long, wide) => (c) => {
  // a feather of the wing: a quill, and barbs that are cuts
  const p = outline([[0, -4], [long * 0.35, -wide * 0.8], [long * 0.78, -wide], [long, 0], [long * 0.8, wide * 0.72], [long * 0.35, wide * 0.6], [0, 5]]); // prettier-ignore
  film(c, p, wash(c, 0, 0, long, 0, one, one, two), 4.6);
  c.strokeStyle = CARD;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-4, 0);
  c.quadraticCurveTo(long * 0.5, -3, long * 0.92, 0);
  c.stroke();
  cut(c, () => {
    for (let x = long * 0.36; x < long * 0.86; x += 11) {
      c.fill(sickle(x, -4, x + 9, -wide * 0.72, 1, 1.4));
      c.fill(sickle(x, 3, x + 9, wide * 0.5, -1, 1.3));
    }
  });
};
function shoulder(c) {
  const p = outline([
    [-14, 6],
    [-8, -18],
    [14, -24],
    [44, -20],
    [66, -8],
    [60, 10],
    [30, 18],
    [4, 22],
  ]);
  film(c, p, wash(c, -10, 0, 66, 0, FILM.gold, FILM.amber), 5);
  curl(c, 8, -1, 15, 1.2, 1, 1, 3.4);
  for (const x of [32, 45]) card(c, sickle(x, -18, x + 2, 12, -4, 2.2));
  knot(c, 8, -1, 4);
}
// one small piece of a long feather: a string with barbs on both sides
const link = (colour) => (c) => {
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) film(c, drop(-4 + i * 14, 0, 34, 8.4, s * (0.66 + 0.06 * i)), colour, 2.8);
  c.strokeStyle = CARD;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-6, 0);
  c.lineTo(32, 0);
  c.stroke();
};
function eye(c) {
  for (let i = -4; i <= 4; i++) film(c, drop(12, 0, 50 - abs2(i) * 1.6, 7.6, i * 0.36), i % 2 ? FILM.leaf : FILM.jade, 3.4); // prettier-ignore
  film(
    c,
    outline([
      [-14, 0, 1],
      [8, -24],
      [36, -18],
      [46, 0],
      [36, 18],
      [8, 24],
    ]),
    FILM.crimson,
    4.6,
  );
  film(c, round(18, 0, 19, 16), FILM.gold, 3);
  film(c, round(18, 0, 12.5, 11), FILM.blue, 3);
  film(c, round(18, 0, 6, 5.4), '#fffce8', 0);
}
const abs2 = (i) => i * i;
function foot(c) {
  c.strokeStyle = CARD;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-18, 26);
  c.stroke();
  for (const a of [2.6, 2.1, 1.6]) film(c, drop(-18, 26, 20, 3.4, a), FILM.gold, 2.6);
}

export function phoenix(S) {
  const P = {
    body: piece(S, [-90, -52, 90, 44], body),
    neck: piece(S, [-30, -132, 44, 30], neck),
    head: piece(S, [-52, -92, 60, 42], head),
    long: piece(S, [-8, -22, 136, 22], plume(FILM.amber, FILM.crimson, 130, 17)),
    middle: piece(S, [-8, -20, 104, 20], plume(FILM.gold, FILM.jade, 98, 15)),
    short: piece(S, [-8, -18, 72, 18], plume(FILM.cream, FILM.sea, 66, 13)),
    shoulder: piece(S, [-20, -30, 72, 28], shoulder),
    red: piece(S, [-10, -32, 48, 32], link(FILM.crimson)),
    green: piece(S, [-10, -32, 48, 32], link(FILM.jade)),
    gold: piece(S, [-10, -32, 48, 32], link(FILM.amber)),
    rose: piece(S, [-10, -32, 48, 32], link(FILM.rose)),
    eye: piece(S, [-20, -56, 68, 56], eye),
    foot: piece(S, [-42, -6, 8, 52], foot),
  };
  const FAR = { tint: [0.62, 0.44, 0.5] },
    NEAR = {};
  // `up` from -1 to 1 is where the wing is, `open` how far its feathers are spread
  function wing(x, y, up, open, look) {
    const a = -PI / 2 - 0.55 - up * 0.85 + 0.35,
      row = (q, n, from, wide, size, back) => {
        for (let i = n - 1; i >= 0; i--) {
          const k = i / (n - 1),
            r = from * (0.25 + 0.75 * (1 - k));
          hang(S, P[q], x + cos(a) * r, y + sin(a) * r, a - back - k * wide * open, { ...look, size: size * (1 - 0.2 * k), bend: -0.28 * up }); // prettier-ignore
        }
      };
    row('long', 10, 88, 1.8, 1.42, 0.12);
    row('middle', 8, 72, 1.75, 1.34, 0.02);
    row('short', 7, 58, 1.65, 1.3, -0.08);
    hang(S, P.shoulder, x, y, a, { ...look, size: 1.3 });
  }
  return {
    // Her tail streams behind her, or its five eyes are held at `ends`: `hold` from 0 to 1
    draw({ time, flap = 0.5, ends, hold = 0, open = 1, lean = 0, alpha = 1, eyes = 0.66 }) {
      const beat = time * mix(1.5, 5, flap),
        up = sin(beat),
        y = -6 * cos(beat - 0.5) * (0.4 + flap);
      const c = cos(lean),
        d = sin(lean),
        on = (px, py) => [px * c - py * d, y + px * d + py * c];
      wing(...on(26, -26), up * 0.8 + 0.18, open, FAR);
      const [rx, ry] = on(-70, 0),
        links = LINKS + Math.round(11 * hold),
        eyesAt = [];
      for (let i = 0; i < 5; i++) {
        const k = i - 2;
        const end = [
            -430 + 34 * k * k - 40 * sin(i * 2.2),
            k * 62 * open + 26 * sin(beat * 0.5 - 1.4 - i * 0.7) + 26,
          ],
          to = ends?.[i],
          held = to ? hold : 0;
        // one long curve from her to the eye
        const x1 = rx - 90,
          y1 = ry + k * 18 * open + 18 * sin(beat * 0.6 - i),
          far = [end[0] + 130, end[1] + 26 * sin(time * 1.1 + i * 1.3) - 20 * k];
        const curve = (t, [a0, b0], [a1, b1], [a2, b2], [a3, b3]) => {
          const u = 1 - t,
            A = u * u * u,
            B = 3 * u * u * t,
            C = 3 * u * t * t,
            D = t * t * t;
          return [A * a0 + B * a1 + C * a2 + D * a3, A * b0 + B * b1 + C * b2 + D * b3];
        };
        const at = (t) => {
          const p = curve(t, [rx, ry], [x1, y1], far, end);
          if (!held) return p;
          // Held, it goes over to its own lane first, and then straight down to its place
          const { x, lane, from, y } = to,
            side = Math.hypot(rx - lane, from - ry) * 1.15,
            down = max(1, y - from),
            go = t * (side + down);
          const q =
            go < side
              ? curve(go / side, [rx, ry], [rx - 110, ry - 10 + 12 * k], [lane, from - 130], [lane, from])
              : [mix(lane, x, max(0, (go - side) / down - 0.72) / 0.28) + 5 * sin(time * 1.1 + i * 1.3 + go * 0.012), from + go - side]; // prettier-ignore
          return [mix(p[0], q[0], held), mix(p[1], q[1], held)];
        };
        let was = at(1);
        const [bx, by] = at(0.97);
        for (let n = links - 1; n >= 0; n--) {
          const now = at(n / links),
            long = Math.hypot(was[0] - now[0], was[1] - now[1]),
            a = Math.atan2(was[1] - now[1], was[0] - now[0]);
          hang(S, i % 2 ? P.green : k ? P.red : P.gold, now[0], now[1], a, { wide: max(0.6, long / 28) / ((0.6 + 0.5 * (n / links)) * mix(1, eyes * 0.8, held)), size: (0.6 + 0.5 * (n / links)) * mix(1, eyes * 0.8, held), alpha }); // prettier-ignore
          was = now;
        }
        const [ex, ey] = at(1);
        eyesAt.push([
          ex,
          ey,
          Math.atan2(ey - by, ex - bx) + 0.2 * sin(time * 1.4 + i),
          mix(0.92, eyes, held),
        ]);
      }
      for (const [ex, ey, a, size] of eyesAt) hang(S, P.eye, ex, ey, a, { size, alpha });
      hang(S, P.foot, ...on(-16, 32), lean + 0.5 + 0.12 * up);
      hang(S, P.foot, ...on(4, 34), lean + 0.35 + 0.12 * up);
      hang(S, P.neck, ...on(56, -18), lean + 0.42 + 0.05 * sin(time));
      const [nx, ny] = on(120, -113);
      hang(S, P.head, nx, ny, lean * 0.4 + 0.06 * sin(time * 0.8));
      hang(S, P.body, ...on(0, 0), lean);
      wing(...on(14, -20), up, open, NEAR);
    },
  };
}
