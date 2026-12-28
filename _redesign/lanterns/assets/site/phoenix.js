/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long-necked lantern bird. The shoulder turns before the wing tips, then the silk train opens underneath.
import { paper, oval, brush, line, bloom, wash, place, ease, sin, cos, abs, PI, clip } from './paintbox.js';
import { plumage } from './feathers.js';
import { light } from './silk.js';
const deep = '#481430',
  gold = '#ffcf39',
  pale = '#fff7af';
function breast(c) {
  c.translate(102, 128);
  const shape = 'M-48 -93Q-95 -47 -57 27Q-44 61 -11 86Q-6 103 0 111Q43 71 63 18Q92 -70 47 -83L16 -112Z';
  brush(c, shape, bloom(c, 12, -33, 131, pale, '#ffbc32', '#ff521d', '#d51531', '#671942'), deep, 6);
  line(c, shape, gold, 3);
  for (let i = 0; i < 5; i++) {
    const y = -58 + i * 26;
    line(c, 'M' + (-51 + i * 5) + ' ' + y + 'Q-2 ' + (y + 55) + ' ' + (56 - i * 6) + ' ' + y, deep, 4.8);
    line(
      c,
      'M' + (-51 + i * 5) + ' ' + (y - 4) + 'Q-2 ' + (y + 49) + ' ' + (56 - i * 6) + ' ' + (y - 4),
      gold,
      3.4,
    );
  }
  const scale = 'M3 -78Q44 -59 20 -37Q-2 -12 -5 12Q-11 -24 -27 -41Q-40 -64 3 -78Z';
  brush(c, scale, bloom(c, 0, -55, 57, '#ffffbd', '#56e5ba', '#067c85', '#13365d'), deep, 4.9);
  line(c, scale, gold, 3.7);
  oval(c, 0, -54, 10, 14, pale);
}
function crest(c) {
  c.translate(181, 122);
  const neck =
    'M-66 127Q-104 63 -38 7Q-40 -27 -13 -31Q25 -47 51 0Q12 7 11 19C0 50 -48 61 -33 115Q-61 79 -66 127Z';
  brush(c, neck, wash(c, -63, 93, 16, 15, '#f03c1e', '#ffcc38', '#fe6223', '#bb1431'), deep, 5);
  line(c, neck, gold, 2.61);
  const plume =
    'M-5 -5Q-62 -70 -143 -58Q-105 -36 -79 -29Q-124 -14 -161 -31Q-116 18 -41 9Q-74 22 -98 23Q-78 40 -42 33Z';
  brush(c, plume, wash(c, -71, -61, -81, 24, '#fffea3', '#f99016', '#df2b29', '#a00839'), deep, 6.2);
  line(c, plume, gold, 3.1);
  line(c, 'M-9 0Q-82 -35 -105 -47 M-24 4Q-93 -9 -128 -15 M-25 18Q-40 23 -59 22', deep, 2.44);
  for (let i = 0; i < 3; i++) {
    const x = -35 - 32 * i,
      y = -79 + i * 13;
    const sprig = 'M-5 -9Q-6 -55 ' + x + ' ' + y;
    line(c, sprig, deep, 6.68);
    line(c, sprig, gold, 3.1);
    oval(c, x, y, 6.2, 11, bloom(c, x - 3, y - 3, 13, pale, '#40e1bd', '#13777b'), -1, gold, 2.1);
  }
  const crown = 'M-62 31Q-37 -4 -45 -36Q16 -58 43 -10Q28 17 5 29Q-30 54 -70 61L-98 54Z';
  brush(c, crown, bloom(c, -4, -10, 77, '#fffab4', '#ffb32a', '#cf1c35'), deep, 5.27);
  line(c, crown, gold, 2.4);
  brush(
    c,
    'M26 -12C94 -39 80 3 105 12Q54 3 11 15Q35 0 26 -12',
    wash(c, 40, -21, 53, 18, pale, '#ffaa32', '#d33b28'),
    deep,
    4.25,
  );
  brush(c, 'M27 -9Q51 -14 81 -1Q57 -3 28 0', deep);
  brush(c, 'M-56 -27Q-12 1 26 -13Q3 14 -22 6Z', deep, gold, 2);
  oval(c, -3, -4, 10, 11, bloom(c, -7, -2, 11, '#cafc9d', '#1dbd83', '#126351'), 0, gold, 1.8);
  oval(c, -1, -5, 5, 8, deep);
  oval(c, -2, -8, 2.8, 2.8, pale);
  line(c, 'M-52 33Q-18 33 6 18 M-44 21Q-27 24 -14 14', pale, 2.6);
}
function wing(c, s, t, side, open, flap) {
  c.save();
  c.scale(side, 1);
  const lift = 0.119 * cos(t * 1.83) + 0.087 * open - 0.27 * flap;
  c.translate(33, -86);
  c.rotate(-lift);
  for (let i = 0; i < 11; i++) {
    const angle = 0.62 - i * 0.106 - 0.114 * cos(t * 1.83 + i * 0.24) - 0.24 * open;
    const size = 0.66 + i * 0.027;
    const feather = s.feathers[(i + 2) % 3];
    place(c, 7 + i * 12, -4 - i * 4, angle, size, () => {
      c.drawImage(feather, -31, -56, 402, 116);
    });
  }
  place(c, 1, -21, -0.18, 1, () => c.drawImage(s.shoulder, -34, -82, 276, 182));
  c.restore();
}
function spread(c, s, t, open, pulse) {
  const width = 0.82 + 0.78 * open + 0.07 * pulse;
  for (let j = 7; j >= 0; j--) {
    for (let d = -1; d <= 1; d += 2) {
      if (j === 0 && d === 1) continue;
      const i = j * d;
      const a = PI * 0.5 + (i * width) / 7 + 0.058 * sin(t * 2.41 + j * 0.56);
      const size = 0.93 + 0.05 * cos(i * 1.9) + sin(t * 2.17 + i * 0.72) * 0.024;
      const feather = s.tail[j % 3];
      place(c, i * 3, -23 + abs(i) * 3, a, size, () => {
        if (i < 0) c.scale(1, -1);
        c.scale(1, 1 - 0.31 * open);
        c.drawImage(feather, -31, -56, 402, 116);
      });
      if (open > 0.17) {
        const tip = 357 * size;
        light(c, tip * cos(a), tip * sin(a), 71, j % 3 === 2 ? 0 : 1, 0.74 * open);
        const flicker = (i * 0.17 + t * 0.77 + 3) % 1;
        const r = tip + 49 * flicker;
        oval(c, r * cos(a), r * sin(a) - 17 - 38 * flicker, open * 4, open * 1.71, pale, a + 0.67);
      }
    }
  }
}
export function phoenix() {
  let stamp = -12,
    fan = false,
    s,
    face,
    body,
    spreadFrom = 0;
  function openAt(page) {
    const age = page.t - stamp;
    return page.calm ? +fan : (spreadFrom + (1 - spreadFrom) * ease(age / 0.53)) * ease((3.23 - age) / 1.45);
  }
  function prepare() {
    s ??= plumage();
    face ??= paper(303, 257, crest, 1.68);
    body ??= paper(219, 251, breast, 1.39);
  }
  return {
    prepare,
    tap(page) {
      spreadFrom = openAt(page);
      stamp = page.t;
      fan = !fan;
    },
    draw(page, t) {
      prepare();
      const age = page.t - stamp;
      const open = openAt(page);
      const pulse = page.calm ? 0 : sin(7.2 * clip(age / 1.07)) * ease(1 - age / 1.43);
      const c = page.c;
      place(c, 0, 10 * sin(t * 2.34) - 6 * open, 0.034 * cos(t * 1.83), 1, () => {
        light(c, 0, -59, 374, 0, 0.57 + open * 0.32);
        spread(c, s, t, open, pulse);
        for (const d of [-1, 1]) wing(c, s, t, d, open, pulse);
        c.drawImage(body, -102, -192, 219, 251);
        place(c, 19, -234, -0.114 + 0.14 * cos(t * 2.34) + open * 0.12, 0.95, () => {
          c.drawImage(face, -181, -122, 303, 257);
        });
        oval(c, 0, -113, 13, 16, bloom(c, -6, -119, 20, '#ffffd9', '#67eeb6', '#0e6474'), 0, gold, 3.1);
        light(c, 0, -113, 29, 3, 0.57 + open * 0.3);
        light(c, 17, -238, 38, 3, 0.49 + open * 0.3);
      });
    },
  };
}
