/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What such a lock guards: a garden at night, and a cat. It is painted for the window it is seen in. The moon stands behind, and
// warm light falls out of the open lock on whoever is near.
import { mat } from './metal.js';
import { botch, fetch } from './folk.js';
import { clip, ease, mix, sin, cos, min, max, abs, exp, random, PI, TAU } from './art.js';
import { pins } from './key.js';

const GROUND = [0.02, 0.05, 0.085];
// the thirteen stars stand as a key: its bow, its shank, two teeth
const SKY = [
  [0, 0],
  [9, -12],
  [24, -15],
  [36, -5],
  [36, 11],
  [23, 20],
  [8, 14],
  [54, 2],
  [72, 1],
  [92, -1],
  [110, -3],
  [94, 15],
  [111, 14],
];

// many small leaves in one stroke of the brush
function dabs(c, dice, n, place, size, ink) {
  c.fillStyle = ink;
  for (let k = 0; k < n; k += 160) {
    c.beginPath();
    for (let i = k; i < min(n, k + 160); i++) {
      const [x, y, s = 1] = place(dice, i),
        r = size * s * (0.6 + dice() * 0.8),
        a = dice() * PI;
      c.moveTo(x + cos(a) * r, y + sin(a) * r);
      c.ellipse(x, y, r, r * 0.55, a, 0, TAU);
    }
    c.fill();
  }
}
const wash = (c, x, y, X, Y, ...inks) => {
  const g = c.createLinearGradient(x, y, X, Y);
  inks.forEach((k, i) =>
    Array.isArray(k) ? g.addColorStop(...k) : g.addColorStop(i / (inks.length - 1), k),
  );
  return g;
};
const bloom = (c, x, y, r, ...inks) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  inks.forEach((k, i) => g.addColorStop(i / (inks.length - 1), k));
  return g;
};

// `w` by `h` with the horizon at `line`, all in units: a window of a phone is 360 by 820
export function* makeGarden(book, fine, { w, h, line, moon, name }) {
  // more of it on all sides than the window shows: from far away it is seen smaller, and still has to fill the doorway
  const sky = h * 0.12;
  w *= 1.16;
  h += sky + 60;
  line += sky;
  const o = { name },
    dice = random(29),
    L = -w / 2,
    T = -h / 2,
    y0 = T + line,
    [mx, my] = [moon[0], T + sky + moon[1]];
  o.w = w;
  o.line = line;
  o.back = yield* book.slowly(
    w,
    h,
    [
      ({ ink: c }) => {
        c.fillStyle = wash(c, 0, T, 0, y0, '#0c1546', '#1b3578', '#3c6fae', '#8fc4d2', '#d8e8d2');
        c.fillRect(L, T, w, line + 2);
        c.fillStyle = bloom(
          c,
          mx,
          my,
          330,
          'rgb(236 240 214 / .62)',
          'rgb(150 190 214 / .32)',
          'rgb(90 130 190 / .1)',
          'rgb(60 90 160 / 0)',
        );
        c.fillRect(L, T, w, line + 60);
        for (let i = 0; i < w * 0.34; i++) {
          c.globalAlpha = 0.2 + dice() * 0.6;
          c.fillStyle = dice() < 0.2 ? '#ffe3b8' : '#dfeaff';
          const r = 0.3 + dice() ** 4 * 1.1;
          c.beginPath();
          c.arc(L + dice() * w, T + dice() ** 1.3 * line * 0.8, r, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
      },
      ({ ink: c }) => {
        // the moon, with its seas
        c.fillStyle = bloom(
          c,
          mx,
          my,
          74,
          'rgb(255 250 226 / .9)',
          'rgb(255 246 214 / .5)',
          'rgb(255 246 214 / 0)',
        );
        c.fillRect(mx - 80, my - 80, 160, 160);
        c.save();
        c.beginPath();
        c.arc(mx, my, 38, 0, 7);
        c.clip();
        c.fillStyle = bloom(c, mx - 10, my - 12, 66, '#fffdf0', '#fbf0cd', '#dfcfa6');
        c.fillRect(mx - 40, my - 40, 80, 80);
        for (const [x, y, r, a] of [
          [-12, -10, 11, 0.16],
          [4, -14, 8, 0.12],
          [-16, 8, 9, 0.12],
          [10, 6, 13, 0.14],
          [0, 20, 7, 0.1],
          [20, -10, 6, 0.1],
        ]) {
          c.fillStyle = `rgb(120 128 150 / ${a})`;
          c.beginPath();
          c.ellipse(mx + x, my + y, r, r * 0.8, r, 0, 7);
          c.fill();
        }
        c.restore();
        // long clouds, lit from behind
        for (let i = 0; i < 7; i++) {
          const y = T + line * (0.42 + i * 0.07) + dice() * 8,
            x = L + dice() * w,
            r = 60 + dice() * 90;
          c.save();
          c.translate(x, y);
          c.scale(1, 0.05 + dice() * 0.05);
          c.fillStyle = bloom(
            c,
            0,
            0,
            r,
            'rgb(244 240 222 / .5)',
            'rgb(190 214 224 / .22)',
            'rgb(170 200 220 / 0)',
          );
          c.beginPath();
          c.arc(0, 0, r, 0, 7);
          c.fill();
          c.restore();
        }
      },
      ({ ink: c }) => {
        // hills, one behind the other, and the mist between them
        for (const [k, up, deep, ink, low] of [
          [0.011, 46, 20, '#86b6c8', '#c4dcd6'],
          [0.017, 28, 13, '#5c93b4', '#a3c8cd'],
          [0.026, 13, 9, '#3f7299', '#86b2bf'],
        ]) {
          c.fillStyle = wash(c, 0, y0 - up - deep, 0, y0 + 8, ink, low);
          c.beginPath();
          c.moveTo(L, y0 + 10);
          for (let x = L; x <= -L; x += 6)
            c.lineTo(x, y0 - up - sin(x * k + up) * deep - sin(x * k * 2.7 + up * 2) * deep * 0.3);
          c.lineTo(-L, y0 + 10);
          c.fill();
        }
        // poplars far off
        for (let i = 0; i < w / 11; i++) {
          const x = L + (i + dice() * 0.8) * 11,
            s = 10 + dice() * 15;
          c.fillStyle = i % 2 ? '#3a6b8d' : '#4a7d9c';
          c.beginPath();
          c.ellipse(x, y0 - s * 0.6, 2.4 + s * 0.07, s, 0, 0, 7);
          c.fill();
        }
      },
      ({ ink: c }) => {
        // the lawn in the light of the moon, mown in stripes
        c.fillStyle = wash(
          c,
          0,
          y0,
          0,
          -T,
          [0, '#5f9a92'],
          [0.1, '#2f6f74'],
          [0.3, '#15424f'],
          [0.52, '#0a2436'],
          [1, '#061725'],
        );
        c.fillRect(L, y0, w, h - line);
        for (let i = 0; i < 9; i++) {
          const a = y0 + 6 + (i / 9) ** 1.8 * 210,
            z = y0 + 6 + ((i + 0.5) / 9) ** 1.8 * 210;
          c.fillStyle = 'rgb(150 220 200 / .075)';
          c.beginPath();
          c.moveTo(L, a + 3);
          c.quadraticCurveTo(0, a - 5, -L, a + 4);
          c.lineTo(-L, z + 4);
          c.quadraticCurveTo(0, z - 5, L, z + 3);
          c.fill();
        }
        // the path comes from the gap in the hedge to the door
        c.fillStyle = wash(
          c,
          0,
          y0,
          0,
          y0 + 330,
          [0, '#eef0d8'],
          [0.14, '#b7cbcf'],
          [0.4, '#6d86a4'],
          [0.75, '#26395a'],
          [1, '#0c1c30'],
        );
        c.beginPath();
        c.moveTo(-7, y0 - 4);
        c.bezierCurveTo(-6, y0 + 44, 46, y0 + 74, -20, y0 + 150);
        c.bezierCurveTo(-60, y0 + 210, -96, y0 + 300, -110, -T);
        c.lineTo(130, -T);
        c.bezierCurveTo(120, y0 + 300, 60, y0 + 190, 58, y0 + 140);
        c.bezierCurveTo(66, y0 + 70, 9, y0 + 40, 7, y0 - 4);
        c.fill();
        dabs(
          c,
          dice,
          420,
          (d) => {
            const k = d() ** 1.4;
            return [mix(0, 6, k) + (d() - 0.5) * mix(14, 170, k), y0 + 6 + k * 320, 0.4 + k * 1.6];
          },
          1.3,
          'rgb(236 240 232 / .16)',
        );
      },
      ({ ink: c }) => {
        // the hedge, with a gap cut into it like a keyhole
        const top = (x) => y0 - 46 - 5 * sin(x * 0.05) - (abs(x) > 60 ? 12 : 0);
        const hole = new Path2D();
        hole.rect(L - 9, T, w + 18, h);
        hole.moveTo(17, y0 - 34);
        hole.arc(0, y0 - 34, 17, 0.9, PI - 0.9, true);
        hole.lineTo(-15, y0 + 8);
        hole.lineTo(15, y0 + 8);
        hole.closePath();
        c.save();
        c.clip(hole, 'evenodd');
        c.fillStyle = wash(c, 0, y0 - 66, 0, y0 + 9, '#1f5866', '#123c4d', '#0b2938');
        c.beginPath();
        c.moveTo(L, y0 + 8);
        for (let x = L; x <= -L; x += 5) c.lineTo(x, top(x));
        c.lineTo(-L, y0 + 8);
        c.fill();
        const some = (lift, n, size, ink) =>
          dabs(
            c,
            dice,
            n,
            (d) => {
              const x = L + d() * w,
                t = top(x);
              return [x, t + lift(d) * (y0 + 8 - t)];
            },
            size,
            ink,
          );
        some((d) => d(), w * 1.5, 2.2, '#0f3546');
        some((d) => d() ** 2 * 0.8, w * 1.3, 2, '#2b6f77');
        some((d) => d() ** 4 * 0.5, w * 0.9, 1.7, '#7fbcb4');
        // balls clipped on top of it
        for (let x = -84; x > L - 30; x -= 74)
          for (const k of [-1, 1]) {
            const r = 15,
              X = x * k,
              Y = top(X) - r * 0.7;
            c.fillStyle = bloom(c, X + (mx - X) * 0.05, Y - 7, r * 1.7, '#3f8a8c', '#1a4c5b', '#0d2f3f');
            c.beginPath();
            c.arc(X, Y, r, 0, 7);
            c.fill();
            dabs(
              c,
              dice,
              60,
              (d) => {
                const a = d() * TAU,
                  q = r * d() ** 0.5;
                return [X + cos(a) * q, Y + sin(a) * q];
              },
              1.7,
              '#2b6f77',
            );
            dabs(
              c,
              dice,
              40,
              (d) => {
                const a = -PI / 2 + (mx > X ? 0.5 : -0.5) + (d() - 0.5) * 2;
                return [X + cos(a) * r * 0.94, Y + sin(a) * r * 0.94];
              },
              1.5,
              '#a9dccc',
            );
          }
        c.restore();
        // light comes through the gap and lies on the grass
        c.fillStyle = bloom(
          c,
          0,
          y0 + 6,
          70,
          'rgb(240 246 220 / .5)',
          'rgb(200 230 214 / .16)',
          'rgb(200 230 214 / 0)',
        );
        c.save();
        c.translate(0, y0 + 8);
        c.scale(1, 0.3);
        c.translate(0, -y0 - 8);
        c.fillRect(-80, y0 - 80, 160, 170);
        c.restore();
      },
      ({ ink: c }) => {
        // borders of flowers on both sides of the path
        for (const k of [-1, 1])
          for (let j = 0; j < 5; j++) {
            const q = j / 5,
              far = (d) => {
                const e = q + d() * 0.2;
                const x = k * (24 + e * 62 + d() * (30 + e * 70)) + 14 * sin(e * 5),
                  y = y0 + 12 + e ** 1.6 * 150;
                return [x, y - d() * (5 + e * 20), 0.5 + e * 1.5];
              };
            dabs(c, dice, 150, far, 2.4, '#0d3443');
            dabs(c, dice, 80, far, 2, '#2c7373');
            dabs(c, dice, 46, far, 1.9, ['#f4f1e4', '#8fa8f0', '#f7b9c4', '#f4f1e4', '#b79af0'][j]);
            dabs(c, dice, 16, far, 1.4, '#ffffff');
          }
      },
      ({ ink: c }) => {
        // the grass runs on to the door and under the words, darker with every step
        c.fillStyle = wash(
          c,
          0,
          y0 + 60,
          0,
          y0 + 330,
          [0, 'rgb(5 19 32 / 0)'],
          [0.2, 'rgb(5 18 31 / .22)'],
          [0.42, 'rgb(5 16 28 / .62)'],
          [0.68, 'rgb(5 14 24 / .86)'],
          [1, 'rgb(5 13 22 / .95)'],
        );
        c.fillRect(L, y0 + 60, w, h);
        c.lineCap = 'round';
        for (const [n, ink, tall] of [
          [420, '#0b2a3a', 1],
          [300, '#0f3a47', 0.9],
          [150, '#1a5358', 0.8],
        ]) {
          c.strokeStyle = ink;
          for (let j = 0; j < 6; j++) {
            c.lineWidth = 0.8 + j * 0.34;
            c.globalAlpha = 0.95 - j * 0.11;
            c.beginPath();
            for (let i = 0; i < n / 6; i++) {
              const k = (j + dice()) / 6,
                x = L + dice() * w,
                y = y0 + 84 + k * (h - line - 84),
                r = (5 + k * 20) * tall * (0.6 + dice() * 0.7),
                a = (dice() - 0.5) * 0.9;
              c.moveTo(x, y);
              c.quadraticCurveTo(x + a * r * 0.2, y - r * 0.6, x + a * r, y - r);
            }
            c.stroke();
          }
        }
        c.globalAlpha = 1;
        // what is nearest to the words is nothing but ground
        c.fillStyle = wash(
          c,
          0,
          y0 + 200,
          0,
          -T,
          'rgb(5 13 22 / 0)',
          'rgb(5 13 22 / .55)',
          'rgb(5 13 22 / 1)',
        );
        c.fillRect(L, y0 + 200, w, h);
      },
    ],
    { fine, flat: true },
  );
  yield;
  // two cypresses that stand nearer
  const cypress = ({ ink: c }) => {
    const wide = (k) => 25 * Math.pow(k, 0.62) * (1 - Math.pow(k, 9) * 0.4);
    c.fillStyle = '#0a2737';
    c.beginPath();
    c.moveTo(0, -140);
    for (let i = 0; i <= 20; i++) c.lineTo(wide(i / 20), -140 + i * 13.6);
    for (let i = 20; i >= 0; i--) c.lineTo(-wide(i / 20), -140 + i * 13.6);
    c.fill();
    const leaf = (side) => (d) => {
      const k = d(),
        q = side ? side * (0.5 + 0.55 * d() ** 0.5) : d() * 2 - 1;
      return [wide(k) * q * 1.04, -140 + k * 274];
    };
    dabs(c, dice, 900, leaf(0), 3, '#0c2f40');
    dabs(c, dice, 480, leaf(0), 2.6, '#17495a');
    dabs(c, dice, 380, leaf(1), 2.4, '#35808a');
    dabs(
      c,
      dice,
      190,
      (d) => {
        const [x, y] = leaf(1)(d);
        return [x * 1.06, y];
      },
      2,
      '#a6ddd0',
    );
  };
  o.cypress = yield* book.slowly(64, 290, [cypress], { fine, flat: true });
  yield;
  // roses close to the eye
  o.roses = yield* book.slowly(
    230,
    290,
    [
      ({ ink: c }) => {
        const bush = (d) => {
          const a = d() * TAU,
            q = d() ** 0.5;
          return [cos(a) * q * 100, 46 + sin(a) * q * 82, 1];
        };
        dabs(c, dice, 520, bush, 8, '#081f2c');
        dabs(c, dice, 260, bush, 7, '#0f3a46');
        dabs(c, dice, 110, bush, 6, '#24686a');
      },
      ({ ink: c }) => {
        for (let i = 0; i < 15; i++) {
          const a = dice() * TAU,
            q = dice() ** 0.6,
            x = cos(a) * q * 84,
            y = 40 + sin(a) * q * 66,
            r = 11 + dice() * 7;
          c.fillStyle = '#0b2430';
          c.beginPath();
          c.arc(x + 2, y + 4, r, 0, 7);
          c.fill();
          // petals from the outside in
          for (let ring = 0; ring < 4; ring++)
            for (let k = 0; k < 6; k++) {
              const e = (k / 6) * TAU + ring * 0.5 + i,
                s = r * (1 - ring * 0.23);
              c.fillStyle = ['#9fb6d4', '#d4dfe8', '#f3f2ea', '#fff4dc'][ring];
              c.beginPath();
              c.ellipse(x + cos(e) * s * 0.46, y + sin(e) * s * 0.42, s * 0.56, s * 0.44, e, 0, 7);
              c.fill();
              c.strokeStyle = 'rgb(70 90 130 / .4)';
              c.lineWidth = 0.7;
              c.stroke();
            }
          c.fillStyle = '#e8b98a';
          c.beginPath();
          c.arc(x, y, r * 0.16, 0, 7);
          c.fill();
        }
        // it stands in the dark: its foot melts away
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = wash(c, 0, 30, 0, 122, 'rgb(0 0 0 / 0)', 'rgb(0 0 0 / .5)', 'rgb(0 0 0 / 1)');
        c.fillRect(-115, 30, 230, 120);
        c.globalCompositeOperation = 'source-over';
      },
    ],
    { fine: fine * 0.8, flat: true },
  );
  yield;
  o.bough = yield* book.slowly(
    240,
    130,
    [
      ({ ink: c }) => {
        c.lineCap = 'round';
        const twig = (d, wide) => {
          c.strokeStyle = '#0a1c2b';
          c.lineWidth = wide;
          c.stroke(new Path2D(d));
        };
        twig('M-120 -50C-60 -46 -10 -40 100 -6', 7);
        twig('M-50 -45C-20 -20 0 10 24 40M10 -34C40 -20 60 6 74 34', 3.6);
        const on = (d) => {
          const k = d();
          return d() < 0.5
            ? [-110 + k * 210, -50 + k * 44 + (d() - 0.5) * 40]
            : [-50 + k * 90 + (d() - 0.5) * 30, -44 + k * 84 + (d() - 0.5) * 26];
        };
        dabs(c, dice, 260, on, 7, '#0b2b3b');
        dabs(c, dice, 120, on, 6, '#1e5a66');
        dabs(c, dice, 70, on, 5.4, '#e9eef2');
        dabs(c, dice, 50, on, 4, '#ffffff');
        dabs(c, dice, 26, on, 3, '#f3b7c6');
      },
    ],
    { fine: fine * 0.7, flat: true },
  );
  yield;
  yield* makeArch(o, book, fine, dice);
  makeCat(o, book, fine);
  yield* book.work();
  return o;
}

// The arch over the path, with roses on its posts. Whoever owns the garden has his name on it, in lamps
const BEND = 236, // its radius, and how far below the middle of the sheet its own middle lies
  DEEP = 154,
  SPAN = 0.6;
function* makeArch(o, book, fine, dice) {
  const on = (a, r) => [sin(a) * r, DEEP - cos(a) * r];
  const arc = (c, r, wide, ink) => {
    c.beginPath();
    c.arc(0, DEEP, r, -PI / 2 - SPAN, -PI / 2 + SPAN);
    c.lineWidth = wide;
    c.strokeStyle = ink;
    c.stroke();
  };
  o.arch = yield* book.slowly(
    340,
    250,
    [
      ({ ink: c }) => {
        c.lineCap = 'round';
        for (const [wide, ink] of [
          [7, '#081527'],
          [4, '#7d6238'],
          [1.4, '#ffe3a0'],
        ]) {
          arc(c, BEND, wide, ink);
          arc(c, BEND - 17, wide * 0.8, ink);
          c.lineWidth = wide;
          for (const k of [-1, 1]) {
            const [x, y] = on(k * SPAN, BEND - 8);
            for (const d of [-9, 9]) {
              c.beginPath();
              c.moveTo(x + d, y + (d * k > 0 ? 6 : -6));
              c.lineTo(x + d, 122);
              c.stroke();
            }
          }
          // rings between the two bows, and rungs between the posts
          c.lineWidth = wide * 0.55;
          for (let i = -10; i <= 10; i++) {
            c.beginPath();
            c.arc(...on((i / 10.6) * SPAN, BEND - 8.5), 5.6, 0, 7);
            c.stroke();
          }
          for (const k of [-1, 1])
            for (let y = -14; y < 116; y += 15) {
              const x = on(k * SPAN, BEND - 8)[0];
              c.beginPath();
              c.moveTo(x - 9, y);
              c.lineTo(x + 9, y + 9);
              c.moveTo(x + 9, y);
              c.lineTo(x - 9, y + 9);
              c.stroke();
            }
        }
      },
      ({ ink: c }) => {
        // the roses climb up the posts and a little way along the bow
        const climb = (d) => {
          const k = d() < 0.5 ? -1 : 1,
            q = d() ** 1.3,
            loose = 13 - q * 7;
          const [x, y] =
            q < 0.72
              ? [on(k * SPAN, BEND - 8)[0], 122 - (q / 0.72) * 152]
              : on(k * SPAN * (1 - (q - 0.72) * 1.5), BEND - 9);
          return [x + (d() + d() - 1) * loose * 1.6, y + (d() - 0.5) * loose];
        };
        dabs(c, dice, 700, climb, 4.4, '#0a2733');
        dabs(c, dice, 420, climb, 3.8, '#17505a');
        dabs(c, dice, 240, climb, 3, '#3f8d82');
        dabs(c, dice, 120, climb, 3.2, '#b98aa8');
        dabs(c, dice, 90, climb, 2.8, '#f6dfe2');
        dabs(c, dice, 60, climb, 1.8, '#ffffff');
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = wash(c, 0, 96, 0, 124, 'rgb(0 0 0 / 0)', 'rgb(0 0 0 / 1)');
        c.fillRect(-170, 96, 340, 30);
        c.globalCompositeOperation = 'source-over';
      },
    ],
    { fine, flat: true },
  );
  yield;
  // the letters stand on the bow, and shine
  const sign = (ink) =>
    function ({ ink: c }) {
      c.font = "900 39px 'Piazzolla', Georgia, serif";
      c.textAlign = 'center';
      c.lineJoin = 'round';
      const text = [...o.name],
        wide = text.map((q) => c.measureText(q).width + (q === ' ' ? 2 : 2.6)),
        all = wide.reduce((a, q) => a + q, 0);
      for (const layer of ink) {
        let x = -all / 2;
        text.forEach((q, i) => {
          c.save();
          const a = (x + wide[i] / 2) / (BEND + 20);
          c.translate(...on(a, BEND + 7));
          c.rotate(a);
          layer(c, q);
          c.restore();
          x += wide[i];
        });
      }
    };
  const edge =
    (wide, ink, y = 0) =>
    (c, q) => {
      c.lineWidth = wide;
      c.strokeStyle = ink;
      c.strokeText(q, 0, y);
    };
  const fill = (ink) => (c, q) => {
    c.fillStyle = typeof ink === 'string' ? ink : wash(c, 0, -27, 0, 0, ...ink);
    c.fillText(q, 0, 0);
  };
  o.sign = yield* book.slowly(
    340,
    250,
    [sign([edge(7.5, '#071226', 1.4), edge(3.4, '#a8742c'), fill(['#fff6d2', '#ffd98a', '#f3ab45'])])],
    { fine: fine * 1.2, flat: true },
  );
  yield;
}

// The cat: white, and not impressed. She lies on a cushion
function makeCat(o, book, fine) {
  const how = { fine: fine * 1.2, reach: 4.4, steep: 1.4, hollow: 5 },
    FUR = '#f7f3ec';
  o.cushion = book.make(
    130,
    40,
    (t) => {
      t.fill(
        'M-60 0C-64 -14 -40 -14 0 -14C40 -14 64 -14 60 0C64 16 40 15 0 15C-40 15 -64 16 -60 0Z',
        '#a3173f',
        0.6,
        -0.5,
      );
      t.fill(
        'M-60 0C-64 -14 -40 -14 0 -14C40 -14 64 -14 60 0C64 16 40 15 0 15C-40 15 -64 16 -60 0Z',
        null,
        t.dome(0, -4, 64, 0.95, 0.2, -0.5),
      );
      t.line('M-59 1C-30 5 30 5 59 1', 2.6, '#f2bd62', 0.95, 0.8);
      for (const k of [-1, 1]) t.disc(k * 59, 1, 4, '#f2bd62', 1, 0.9);
    },
    how,
  );
  o.cat = book.make(
    120,
    72,
    (t) => {
      const p = 'M-46 28C-56 8 -40 -14 -12 -14C10 -15 34 -12 44 4C52 18 50 30 40 31C10 34 -36 34 -46 28Z';
      t.fill(p, FUR, 0.6, -0.12);
      t.fill(p, null, t.dome(-2, 4, 52, 0.95, 0.15, -0.12));
      t.fill(
        'M10 32C4 16 16 2 32 4C46 8 52 30 38 31C28 33 18 33 10 32Z',
        '#fffdf8',
        t.dome(30, 16, 24, 1, 0.55, -0.12),
      );
      // paws tucked under her
      for (const x of [-34, -22])
        t.disc(x, 28, 9, '#ffffff', t.dome(x, 27, 9, 0.98, 0.5, -0.12), undefined, 5.4);
      const g = t.ink.createLinearGradient(0, 8, 0, 34);
      g.addColorStop(0, 'rgb(130 150 200 / 0)');
      g.addColorStop(1, 'rgb(110 120 180 / .5)');
      t.fill(p, g);
    },
    how,
  );
  o.face = book.make(
    56,
    54,
    (t) => {
      for (const k of [-1, 1]) {
        t.fill(`M${k * 5} -10L${k * 17} -24L${k * 20} -4Z`, FUR, 0.5, -0.12);
        t.fill(`M${k * 9.5} -10L${k * 16} -19L${k * 17.6} -7Z`, '#f2a7a7', 0.36, -0.12);
      }
      const p = 'M-22 2C-22 -14 -10 -17 0 -16C10 -17 22 -14 22 2C22 14 12 19 0 19C-12 19 -22 14 -22 2Z';
      t.fill(p, FUR, t.dome(0, 0, 25, 1, 0.45, -0.12));
      t.disc(-5, 9, 6.6, '#ffffff', t.dome(-5, 9, 7, 1, 0.8, -0.12), undefined, 5);
      t.disc(5, 9, 6.6, '#ffffff', t.dome(5, 9, 7, 1, 0.8, -0.12), undefined, 5);
      t.fill('M-2.6 4H2.6L0 7Z', '#e8848c', 1, -0.6);
      t.line('M0 7V9.6M0 9.6Q-3 13 -6 10.4M0 9.6Q3 13 6 10.4', 1.1, '#6a5568');
      t.line('M-13 8L-26 5M-13 10.6L-26 12M13 8L26 5M13 10.6L26 12', 0.6, '#ffffff');
    },
    how,
  );
  o.lid = book.make(14, 8, (t) => t.line('M-5 -1Q0 3.6 5 -1', 1.7, '#4b3a50'), { fine: fine * 1.4 });
  o.look = book.make(
    16,
    16,
    (t) => {
      t.disc(0, 0, 5.4, '#ffc02e', 0.9, -1, 5.8);
      t.disc(0, 0, 1.7, '#160a1a', null, 0, 4.6);
      t.disc(-1.6, -2, 1.1, '#ffffff');
    },
    { fine: fine * 1.4, reach: 1.4 },
  );
  o.tail = book.make(60, 24, (t) => t.line('M-22 4C-8 10 10 8 22 -4', 11, FUR, 0.8, -0.12), {
    fine: fine * 1.2,
    reach: 5,
    steep: 1.3,
  });
}

export function garden() {
  const dice = random(77),
    flies = Array.from({ length: 11 }, () => ({
      x: dice() * 2 - 1,
      y: dice(),
      a: dice() * 9,
      s: 0.5 + dice() * 0.7,
    }));
  const st = { t: 0, awake: 0, scare: 0, stars: [], tail: 0 };
  const RIDE = 26; // seconds from one coming in to the next
  return {
    begin(stars) {
      st.t = 0;
      st.stars = [...stars];
    },
    still(stars) {
      st.t = 9;
      st.awake = 0;
      st.stars = [...stars];
    },
    get t() {
      return st.t;
    },
    tap() {
      st.awake = 2.6;
      st.scare = 1;
    },
    step(dt) {
      st.t += dt;
      st.awake = max(0, st.awake - dt);
      st.scare *= exp(-dt * 0.9);
    },
    // `far` is how many px the eye still has to go to where it stops, `down` how far the page has moved there
    draw(b, o, folk, s, { far, down, unit, line, light, calm, t, marks = 0 }) {
      const { W, H, eye } = s,
        base = -H / 2 + line * unit;
      // something `d` px behind the place where the eye stops, seen from where it is now. 1 is its size at the end
      const at = (d, sink = 1) =>
        mat.mul(mat.move(0, ((base - down * sink) * (d + far)) / eye, eye - (d + far)), mat.size(d / eye));
      const plain = { glow: 2 };
      b.light.far_[3] = eye - 1000 - far;
      // the ground under everything, then the painted garden
      b.m = mat.flat();
      b.plate(0, 0, W * 1.1, H * 1.1, { bevel: 0, ink: GROUND.map((v) => v * light), glow: 2 });
      const back = 1 / (1 + far / (eye * 20));
      b.m = mat.mul(mat.move(0, base - down * 0.92, 0), mat.size(unit * back));
      b.sheet(o.back, 0, o.back.h / 2 - o.line, { ...plain, tint: [light, light, light] });
      // the thirteen, and those that were picked shine
      const kx = -min(150, o.w / 2.32 - 20),
        ky = -line * 0.74;
      SKY.forEach(([x, y], i) => {
        const on = st.stars[i % pins.length],
          rise = calm || !on ? 1 : ease((st.t - 0.6 - i * 0.12) / 1.6),
          X = kx + x * 1.1,
          Y = ky + y * 1.1 + (1 - rise) * line * 0.7;
        const twinkle = calm ? 1 : 0.85 + 0.15 * sin(t * 2.4 + i * 1.9);
        const r = (on ? 30 : 9) * twinkle;
        b.glow(X, Y, r, r, { ink: on ? [1, 0.84, 0.56] : [0.8, 0.88, 1], alpha: on ? 0.95 : 0.8 });
        if (!on) return;
        b.glow(X, Y, r * 1.8, 2, { ink: [1, 0.94, 0.8], alpha: 1.1, thread: 1 });
        b.glow(X, Y, r * 1.8, 2, { ink: [1, 0.94, 0.8], alpha: 1.1, thread: 1, turn: PI / 2 });
      });
      // and one more for every star that was punched on the way
      for (let i = 0; i < marks; i++) {
        const rise = calm ? 1 : ease((st.t - 1 - i * 0.1) / 1.6),
          X = (((i * 0.618 + 0.22) % 1) - 0.5) * (o.w / 1.24),
          Y = -line * (0.34 + 0.56 * ((i * 0.381 + 0.5) % 1)) + (1 - rise) * line * 0.6,
          r = 17 * (calm ? 1 : 0.86 + 0.14 * sin(t * 2.1 + i * 2.3));
        b.glow(X, Y, r, r, { ink: [1, 0.84, 0.56], alpha: 0.95 * rise });
        for (const turn of [0, PI / 2])
          b.glow(X, Y, r * 1.7, 1.8, { ink: [1, 0.94, 0.8], alpha: rise, thread: 1, turn });
      }
      const side = min(W / 2 / unit, 330);
      const put = (sheet, x, y, d, how, sink) => {
        b.m = mat.mul(at(d, sink), mat.size(unit));
        b.sheet(sheet, x, y, { ...plain, ...how, tint: (how?.tint ?? [1, 1, 1]).map((v) => v * light) });
      };
      put(o.cypress, -side * 0.78, 1, 2600, { size: 0.86 }, 0.95);
      put(o.cypress, side * 0.86, 22, 2300, { size: 0.78, tint: [0.9, 1, 1] }, 0.95);
      if (side > 260) {
        put(o.cypress, -side * 0.98, -12, 2000, { size: 1.06, tint: [0.85, 0.95, 1] }, 0.95);
        put(o.cypress, -side * 0.6, 14, 2900, { size: 0.66 }, 0.95);
        put(o.cypress, side * 0.66, 10, 2900, { size: 0.64 }, 0.95);
        put(o.cypress, side * 1.02, -16, 2000, { size: 1.12, tint: [0.85, 0.95, 1] }, 0.95);
      }
      // the arch, and the name over it: one lamp after the other
      const big = min(1.3, side / 170, (line - 14) / 232),
        lit = calm ? 1 : clip((st.t + 0.5) / 1.1);
      put(o.arch, 0, 72 - 118 * big, 1500, { size: big }, 0.97);
      b.m = mat.mul(at(1490, 0.97), mat.size(unit));
      b.glow(0, 72 - 196 * big, 420 * big, 190 * big, { ink: [1, 0.76, 0.4], alpha: 0.42 * lit });
      put(
        o.sign,
        0,
        72 - 118 * big,
        1490,
        { size: big, tint: [0.5 + 0.55 * lit, 0.5 + 0.55 * lit, 0.55 + 0.45 * lit] },
        0.97,
      );
      // fireflies
      for (const f of flies) {
        const run = calm ? 0 : t * 0.35 * f.s,
          x = (f.x + 0.16 * sin(run + f.a) + st.scare * 0.4 * f.x) * side,
          y = 40 + f.y * 96 + 14 * sin(run * 1.7 + f.a * 2) - st.scare * 60;
        const lit = calm ? 0.8 : clip(0.5 + sin(t * 1.4 * f.s + f.a * 3));
        b.m = mat.mul(at(1400), mat.size(unit));
        b.glow(x, y, 26 * f.s, 26 * f.s, { ink: [1, 0.86, 0.4], alpha: 0.6 * lit });
        b.glow(x, y, 6 * f.s, 6 * f.s, { ink: [1, 0.98, 0.8], alpha: 1.3 * lit });
      }
      // the cat on her cushion, right of the path
      const cx = min(74, side * 0.42),
        cy = 124;
      const dog = walk(calm ? 9 : st.t % RIDE, cx, cy);
      const cat = () => {
        b.m = mat.mul(at(1000), mat.size(unit));
        b.fog(cx + 4, cy + 20, 150, 30, { soft: 16, round: 14, alpha: 0.6 });
        b.sheet(o.cushion, cx, cy + 12, {});
        const flick = calm ? 0 : max(0, sin(t * 0.9)) ** 6 + st.scare;
        b.sheet(o.tail, cx + 50, cy + 8 - flick * 7, { turn: -0.2 - flick * 0.9 });
        const breath = calm ? 0 : sin(t * 1.5) * 0.012;
        b.sheet(o.cat, cx, cy - 18, { high: 1 + breath });
        const hx = cx - 27,
          hy = cy - 34 - breath * 40,
          tilt = st.awake > 0 ? 0.1 : -0.07;
        b.sheet(o.face, hx, hy, { turn: tilt, shade: { far: 4, soft: 2, alpha: 0.35 } });
        const open = st.awake > 0.2 || dog.near > 0.7;
        for (const k of [-1, 1]) {
          const ex = hx + k * 8.6 - tilt * 2,
            ey = hy + k * 8.6 * tilt;
          // she only ever opens one eye for him
          if (st.awake > 0.2 || (open && k < 0))
            b.sheet(o.look, ex, ey, { turn: tilt, high: st.awake > 0.2 ? 1 : 0.62, glow: 0.5 });
          else b.sheet(o.lid, ex, ey + 1, { turn: tilt, glow: 0.4 });
        }
      };
      const him = () => {
        b.m = mat.mul(at(dog.d), mat.size(unit));
        fetch(b, folk.fetch, dog.x, dog.y, 920 / dog.d, {
          ...dog.pose,
          wag: calm ? 0.4 : sin(t * dog.wag),
          shut: dog.shut,
        });
      };
      // Botch has come as far as the arch. He waves
      b.m = mat.mul(at(1420, 0.97), mat.size(unit));
      const wave = calm ? 0 : sin(t * 7) * (t % 6 < 2 || st.awake > 0 ? 1 : 0);
      b.fog(-0.42 * side, 82, 70, 14, { soft: 8, round: 7, alpha: 0.5 });
      botch(b, folk.botch, -0.42 * side, 82, 0.6, {
        lean: 0.02 * wave,
        left: [-26, -30],
        right: [34, -92 + 7 * wave],
        look: [0.6, 0],
        shut: !calm && t % 4.7 < 0.12 ? 1 : 0,
      });
      if (dog.y > cy + 14) {
        cat();
        him();
      } else {
        him();
        cat();
      }
      // roses and a bough close to the eye, not sharp. They come into sight when you are nearly there
      const close = 1 - clip(far / (eye * 0.55));
      if (close > 0) {
        put(o.roses, -side * 0.98, 106, 560, {
          alpha: close,
          size: 0.72,
          soft: 1.6,
          tint: [0.8, 0.85, 0.95],
        });
        put(o.roses, side * 1.04, 112, 520, {
          alpha: close,
          size: 0.78,
          soft: 1.8,
          wide: -1,
          tint: [0.75, 0.8, 0.92],
        });
        if (side > 260)
          put(
            o.bough,
            -side * 0.96,
            44 - line,
            480,
            {
              alpha: close,
              size: 0.9,
              soft: 2,
              tint: [0.7, 0.78, 0.9],
              turn: calm ? 0 : sin(t * 0.7) * 0.02,
            },
            0.9,
          );
      }
    },
  };

  // where Fetch is after `t` seconds: he comes past you, lies down by her, gets up again, and wants out
  function walk(t, cx, cy) {
    const out = {
      x: 0,
      y: 0,
      d: 1000,
      near: 0,
      wag: 4,
      shut: 0,
      pose: { walk: 0, stride: 0, nose: 0, lie: 0, flip: 1 },
    };
    const home = [cx - 98, cy + 20];
    const p = out.pose;
    if (t < 4.2) {
      const k = ease(clip((t - 0.6) / 3.4));
      out.d = mix(330, 1000, k ** 0.8);
      out.x = mix(-190, home[0], k);
      out.y = mix(178, home[1], k ** 0.8);
      p.walk = t * 9;
      p.stride = t > 0.6 && k < 0.98 ? 1 : 0;
      p.nose = 0.1;
      out.wag = 11;
      return out;
    }
    [out.x, out.y] = home;
    const down = ease((t - 4.4) / 0.7) * (1 - ease((t - 14.4) / 0.6));
    p.lie = down;
    out.near = down;
    p.nose = down * 0.35;
    out.shut = clip((t - 7) * 2) * (1 - clip((t - 14) * 3));
    out.wag = 3;
    if (t > 15.2) {
      // back to the door. He sits in front of it and looks at you
      const k = ease((t - 15.2) / 3);
      out.d = mix(1000, 760, k);
      out.x = mix(home[0], -min(120, abs(cx) + 40), k);
      out.y = mix(home[1], 168, k);
      p.walk = t * 9;
      p.stride = k > 0.02 && k < 0.98 ? 1 : 0;
      p.flip = k > 0.02 && k < 0.98 ? -1 : 1;
      p.nose = k > 0.98 ? -0.5 : 0;
      p.look = k > 0.98 ? [0, -0.6] : [0, 0];
      p.scratch = k > 0.98 && t % 2.6 < 0.9 ? t * 24 : 0;
      out.wag = 12;
      if (t > 24.4) {
        // nobody opens, so he has another go
        const q = ease((t - 24.4) / 1.6);
        out.x -= q * 160;
        p.walk = t * 9;
        p.stride = 1;
        p.flip = -1;
        p.nose = 0;
      }
    }
    return out;
  }
}
