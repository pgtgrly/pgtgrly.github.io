/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A laurel at the last drawer opens into a flight of beetles and bright dust.
import { line, brush, oval, place, wash, random, clip, ease, mix, sin, cos, TAU, min } from './paintbox.js';
import { gold, gilt, light, dark, piece } from './chitin.js';
import { sides, sparkle } from './cabinet.js';
import { insect, pin } from './beetle.js';

const order = [1, 5, 2, 6, 0, 4, 3];
const flight = [
  ['ruby', -333, 2, -0.48, 0.49],
  ['jade', -192, -116, -0.21, 0.37],
  ['pool', -152, 125, -0.54, 0.31],
  ['honey', 0, 5, 0.07, 0.75],
  ['lapis', 333, 2, 0.48, 0.49],
  ['ruby', 192, -116, 0.21, 0.37],
  ['jade', 152, 125, 0.54, 0.31],
];
function leaf(c, gilded) {
  const edge = 'M0 0Q-23 -40 0 -101Q29 -41 0 0Z';
  brush(
    c,
    edge,
    gilded
      ? gold(c, -14, -30, 16, -21)
      : wash(c, -13, -44, 21, -47, '#1e1430', '#296561', '#0d3448', '#152a3f'),
    dark,
    2,
  );
  line(c, 'M0 0V-94M0 -16L-9 -37M0 -31L12 -58M0 -46L-9 -69M0 -60L7 -79', gilded ? '#7b3d23' : gilt, 1);
}
function laurel(c) {
  for (const d of sides) {
    c.save();
    c.scale(d, 1);
    const branch = 'M4 229Q439 193 430 -145';
    line(c, branch, dark, 10);
    line(c, branch, gold(c, 12, 210, 395, -24), 6);
    for (let i = 0; i < 17; i++) {
      const u = i / 18;
      const x = 4 + 870 * u - 444 * u * u,
        y = 229 - 72 * u - 302 * u * u;
      const a = 1.48 - u * 1.47;
      place(c, x, y, a + (i % 2 ? 0.82 : -0.72), 0.74 + 0.13 * cos(i), () => leaf(c, i % 3 === 0));
      place(c, x, y, a, 0.73, () => {
        line(c, 'M0 1Q3 -19 27 -26', gilt, 1.35);
        oval(c, 27, -27, 5, 6, i % 3 ? gilt : light, 0.51, dark);
      });
    }
    c.restore();
  }
}
export function departure() {
  const wreath = piece(-500, -230, 1000, 510, laurel, 1.24);
  let began = -4,
    from = 0,
    to = 0,
    duration = 1;
  function rise({ t, calm }) {
    return calm ? to : mix(from, to, ease((t - began) / duration));
  }
  const r = random(731);
  const motes = Array.from({ length: 41 }, () => [r() * TAU, r(), r() * TAU]);
  return {
    tap(s) {
      from = rise(s);
      began = s.t;
      to = 1 - to;
      // A second press reverses the flight from its present position.
      duration = 0.39 + 1.93 * Math.sqrt(Math.abs(to - from));
    },
    draw(s, w, h) {
      const { c, calm } = s;
      const t = calm ? 1.8 : s.t;
      const tall = h > w * 0.92;
      const k = min(w / 1010, h / (tall ? 990 : 574)),
        p = rise(s);
      const gust = sin(Math.PI * p);
      place(c, 0, 0, 0, k, () => {
        c.save();
        if (tall) c.scale(1, 1.56);
        wreath(c);
        c.restore();
        for (const [a, d, phase] of motes) {
          const y = sin(a) * d * (tall ? 354 : 206) - 53 * p - 71 * gust;
          const x = cos(a) * d * 413 + 35 * gust * sin(phase + 3 * p);
          sparkle(c, x, y, 6 + d * 6, 0.15 + 0.11 * cos(t * 1.21 + phase) + 0.65 * gust);
        }
        // Outside pairs slip into wider, staggered arcs to give the central
        // specimen room to open both wings. The smaller pairs bank in unison.
        for (const i of order) {
          const [name, x, y, tilt, size] = flight[i];
          const phase = i * 2.7;
          const centre = i === 3;
          const high = y < 0,
            side = Math.abs(x) > 300;
          const delay = centre ? 0 : high ? 0.045 : side ? 0.11 : 0.19;
          const q = clip((p - delay) / (1 - delay));
          const beat = q === 1 ? 0 : sin(Math.PI * q);
          const drift = beat * sin(Math.PI * 2 * q);
          const dx = centre ? 0 : Math.sign(x);
          const X = centre
            ? 24 * drift
            : x +
              dx * ((high ? 56 : side ? 29 : -43) * beat + (high ? 17 : side ? 13 : -15) * q) +
              14 * drift;
          const span = tall ? 2.65 : 1;
          const Y = centre
            ? y - (tall ? 96 : 51) * beat - 23 * q
            : y * span +
              beat * (high ? -75 : side ? (tall ? 136 : 82) : 64) +
              q * (high ? -11 : side ? 16 : tall ? 0 : 28);
          const a = tilt * (1 - 1.86 * q) + (centre ? 0.29 : 0.52 * dx) * drift - 0.16 * beat;
          const scale =
            size * (centre ? 1 + 0.075 * beat : 1 - 0.087 * beat) * (tall ? (centre ? 1.23 : 1.35) : 1);
          place(c, X, Y + 2.7 * sin(t + phase), a, scale, () => {
            if (centre || beat > 0.012) {
              insect(c, name, t + phase, {
                open: centre ? 0.26 + 0.69 * ease(q / 0.61) : min(0.92, beat * 1.16),
                flight: beat,
                gait: 0.14 + 0.45 * beat,
                small: !centre && beat < 0.095,
              });
            } else pin(c, name);
          });
        }
      });
    },
  };
}
