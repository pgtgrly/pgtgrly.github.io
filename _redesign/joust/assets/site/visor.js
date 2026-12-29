/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// At the end of the tournament the knight takes a bow.
// The starling keeping house in his helm bows back.
import { place, sin, cos, max, min, oval, wash, line, brush, ease } from './paintbox.js';
import {
  ink,
  claret,
  ruby,
  pearl,
  bronze,
  gold,
  cobalt,
  blue,
  leaf,
  night,
  steel,
  jade,
  gilt,
  iron,
  fleur,
  rosette,
} from './court.js';
import { glitter } from './court-games.js';

function laurel(c, t) {
  for (const dir of [-1, 1])
    place(c, 0, 54, 0, 1, () => {
      c.scale(dir, 1);
      line(c, 'M0 137C196 140 296 28 237-135', bronze, 11);
      line(c, 'M0 137C196 140 296 28 237-135', gold, 5);
      for (let i = 0; i < 11; i++) {
        const a = 0.534 + i * 0.169;
        const x = 244 * sin(a),
          y = -29 + 166 * cos(a);
        const sway = sin(t + 0.63 * i) * 0.026;
        for (const s of [-1, 1])
          place(c, x, y, 1.631 - a + s * 0.671 + sway, 0.97 - i * 0.023, () => {
            brush(c, 'M0 0Q-29-38 4-72Q29-26 0 0Z', s > 0 ? leaf : jade, ink, 3.7);
            line(c, 'M0-2L2-51', gold, 2.6);
          });
        if (i % 2 === 0) oval(c, x, y, 9, 9, ruby, 0, ink, 3);
      }
    });
}
function plume(c, t, lift) {
  place(c, -8, -132, -0.14 + 0.103 * sin(t * 1.53) - 0.061 * lift, 1, () => {
    for (let i = 0; i < 6; i++) {
      place(c, 0, -3, 0.67 - i * 0.14, 0.625 + i * 0.059, () => {
        brush(
          c,
          'M-9-6C-12-78 120-176 219-100Q256-72 244-25Q214-67 172-70L185-50Q112-78 98-47L113-47Q38-30 17 9Z',
          wash(c, 0, -128, 0, -6, '#ff874c', ruby, claret),
          ink,
          4.4,
        );
        line(c, 'M5-4Q89-145 204-92', '#ffab64', 3);
      });
    }
    brush(c, 'M-16-39H19L12 2H-10Z', gilt(c, -47, 0), ink, 4);
    rosette(c, 0, -27, 17, cobalt);
  });
}
function starling(c, t, open) {
  place(c, 0, 80 - open * 65, 0.084 + 0.13 * sin(t * 3.01), 0.86, () => {
    oval(c, 0, 35, 68, 60, night, 0, ink, 3);
    oval(c, 0, 51, 45, 50, steel);
    for (let i = -2; i <= 2; i++) {
      line(c, 'M' + (i * 15 - 6) + ' 26l7 8l7 -8', blue, 3);
    }
    brush(c, 'M-58-49Q-98-108-31-79L-68-114Q5-106 41-65Q-27-34-58-49Z', jade, ink, 5);
    oval(c, -9, -37, 72, 61, leaf, 0, ink, 4);
    const blink = min(1, max(0.067, 110 * (1 - cos(2.32 * t + 0.134))));
    for (const dir of [-1, 1]) {
      const x = dir * 32;
      oval(c, x, -40, 35, 38, pearl, 0, ink, 3.2);
      oval(c, x + 6, -39, 19, 26 * blink, night);
      oval(c, x + 10, -39 - 9 * blink, 6, 6 * blink, pearl);
    }
    brush(c, 'M-8-8L12 6L39-11L11-27Z', gold, ink, 3);
    line(c, 'M-4-9L36-11', bronze, 2);
    place(c, 80, 27, 0.61 - 1.83 * open + 0.41 * sin(t * 7), 1, () => {
      brush(c, 'M-26-22Q30-65 24 21Q24 61-10 86Q-33 20-26-22Z', blue, ink, 4);
      line(c, 'M3 9Q13 45-10 86', steel, 3);
    });
  });
}

function faceguard(c) {
  // Each slit is cut back under the metal lip.
  brush(c, 'M-145-58Q-23-80 145-58L115 36L0 90L-123 34Z', iron(c, -133, -22, 222, 39), ink, 6);
  brush(c, 'M-140-48L0-30L140-48L121-19L0-1L-122-17Z', night, ink, 5);
  line(c, 'M-139-49L0-34L138-49', pearl, 5);
  for (const side of [-1, 1])
    place(c, 0, 0, 0, 1, () => {
      c.scale(side, 1);
      brush(c, 'M18 14L120-9L113 29L15 72Z', iron(c, 22, 71, 96, -73), cobalt, 3);
      for (let i = 0; i < 5; i++)
        place(c, 30 + i * 18, 21 - i * 3, 0.04, 0.98 - i * 0.066, () => {
          brush(c, 'M-5 0L6-2V27L-5 32Z', night, ink, 2.4);
          line(c, 'M-4 36L7 30', pearl, 2.4);
        });
    });
  brush(c, 'M-12-63L0-91L12-64L9 82L0 97L-11 83Z', gilt(c, -82, 77), bronze, 4);
  rosette(c, 0, -59, 18);
}
const aperture = new Path2D('M-111-36Q-87-108 6-96Q111-101 113 4L118 95H-109Z');
export function visor(c, t, age) {
  const open = ease(age * 2.37) * (1 - ease((age - 1.864) * 2.1));
  const bow = ease((age - 1.12) * 2.16) * (1 - ease((age - 1.604) * 2.06));
  laurel(c, t);
  place(c, 0, 29 + 8 * bow, 0.023 * sin(t * 1.37) + bow * 0.03, 1, () => {
    plume(c, t, open);
    brush(
      c,
      'M-138 14C-195-198 169-200 138 20L121 110L150 151L-146 151L-117 118Z',
      iron(c, -140, -41, 257, -28),
      ink,
      6,
    );
    line(c, 'M-99-91Q-45-154 38-127', pearl, 4);
    brush(c, 'M-104-32Q-86-103 0-96Q117-98 103 4L84 68Q0 144-94 73Z', night, cobalt, 6);
    c.save();
    c.clip(aperture);
    starling(c, t, open);
    c.restore();
    brush(
      c,
      'M-124 41Q0 70 124 41L137 128L154 156L38 189L0 177L-36 189L-154 156L-139 131Z',
      iron(c, -138, 33, 276, 72),
      ink,
      5,
    );
    for (let i = 0; i < 3; i++)
      place(c, 0, 58 + i * 28, 0, 1, () => {
        line(c, 'M-125 12Q0 57 125 12', cobalt, 6);
        line(c, 'M-125 16Q0 64 125 16', pearl, 2);
      });
    const h = 1 - open * 0.31;
    place(c, 0, -23 - 97 * open + 3 * bow, 0, 1, () => {
      c.scale(1, h);
      faceguard(c);
    });
    for (const dir of [-1, 1]) {
      place(c, dir * 135, -37, dir * 0.162, 1, () => {
        oval(c, 0, 0, 23, 29, gold, 0, ink, 4);
        rosette(c, 0, 0, 18, cobalt);
      });
    }
    brush(c, 'M-151 146Q0 202 151 146L162 164Q0 228-162 164Z', gilt(c, 147, 191), ink, 5);
    oval(c, 0, 179, 39, 37, claret, 0, ink, 5);
    oval(c, 0, 179, 33, 31, null, 0, gold, 4);
    place(c, 0, 177, 0, 1.05, () => brush(c, fleur, pearl));
    glitter(c, age - 0.16, -114, -95, 0.71);
  });
}
