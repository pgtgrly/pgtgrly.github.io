/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A field cabinet. Its beetle wears a different colour of chitin with each app. The games work the channel in the base.
import { wash, line, brush, oval, place, sin, cos, ease, clip, min, max } from './paintbox.js';
import { list, spelling } from './words.js';
import { field, cameo } from './filaments.js';
import { attendants } from './keepers.js';
import { piece, gold, dark, light, curved, gilt } from './chitin.js';
import { sides, rivet, measureAt, sparkle } from './cabinet.js';
import { insect } from './beetle.js';

const palettes = { pop: 'jade', attract: 'ruby', orbit: 'lapis', pour: 'pool' };
const unsigned = list.filter((entry) => !entry.mark);
// Without an app engraving, use a piece from the cabinet's old collection.
// The bee, moth and damselfly each have a different host shell.
const collection = [
  {
    species: 'honey',
    mark: 'M45 13Q50 5 55 13L60 26L67 19C111 -16 99 48 69 47Q91 53 87 70Q73 77 63 58Q63 79 50 94Q37 79 37 58Q27 77 13 70Q9 53 31 47C1 48 -11 -16 33 19L40 26ZM41 47H59V53H41ZM42 64H58V70H42Z',
  },
  {
    species: 'pool',
    mark: 'M48 29C42 19 23 6 9 13C5 34 15 47 31 52C5 60 14 97 34 87Q44 83 50 66Q56 83 66 87C86 97 95 60 69 52C85 47 95 34 91 13C77 6 58 19 52 29ZM35 36A7 7 0 1 0 21 36A7 7 0 1 0 35 36ZM79 36A7 7 0 1 0 65 36A7 7 0 1 0 79 36Z',
  },
  {
    species: 'lapis',
    mark: 'M48 90L45 53L16 68Q0 65 15 52L39 41Q0 37 7 19Q17 8 44 31L42 19C25 6 75 6 58 19L56 31Q83 8 93 19Q100 37 61 41L85 52Q100 65 84 68L55 53L52 90Z',
  },
];
const SCALE = 1.087,
  CEN = -68;
function platform(c) {
  const rim = gold(c, 0, 243, 0, 284);
  for (const d of sides) {
    for (const x of [190, 341])
      place(c, d * x, 283, 0, 1, () => {
        const foot = 'M-22 -4L-9 18L-17 21L-16 26H16L17 21L9 18L22 -4Z';
        brush(c, foot, gold(c, -20, 0, 26, 7), dark, 2);
      });
  }
  const plank =
    'M-383 244L-392 256L-392 267L-381 271L-381 283L-371 288H371L381 283L381 271L392 267L392 256L383 244Z';
  brush(c, plank, rim, dark, 3.2);
  c.fillStyle = wash(c, 0, 264, 0, 287, '#23162c', '#693029', '#301924', '#170f18');
  c.fillRect(-376, 269, 752, 12);
  line(c, 'M-376 258H376', light, 2);
  for (const d of sides)
    for (let j = 0; j < 12; j++) {
      const x = d * (179 + 17 * j);
      oval(c, x, 275, 3, 4.1, j % 3 ? gilt : light);
    }
  const tray = 'M-192 248L-169 210L-134 204L-115 194H115L134 204L169 210L192 248L167 288H-167Z';
  brush(c, tray, gold(c, -152, 201, 141, 292), dark, 2.5);
  const well = 'M-168 246L-159 215H159L168 246L157 282H-157Z';
  brush(c, well, wash(c, 0, 216, 0, 281, '#0c0711', '#35132a', '#21142d', '#123039'), gilt, 2.5);
  for (const d of sides) place(c, 177 * d, 247, 0, 0.71, () => rivet(c));
}
function tiles(c, word, t, burst, chit) {
  const gap = min(50, 301 / word.length),
    scale = gap / 50;
  c.font = '800 43px "Alegreya",serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (let i = 0; i < word.length; i++) {
    const lift = burst * max(0, sin(t * 16 - i * 0.88));
    place(c, gap * (i - (word.length - 1) * 0.5), 247 - lift * 39, 0.15 * lift, scale, () => {
      chit(c);
      c.fillStyle = '#35152b';
      c.fillText(word[i], 0, 2);
    });
  }
}
function marbles(c, move, t, power) {
  c.save();
  c.translate(0, 248);
  if (move === 'attract') {
    line(c, 'M-140 0H140', gilt, 0.96);
    for (const d of sides)
      for (let j = 0; j < 5; j++) {
        const x = d * (13 + j * (23 + 6.3 * (0.5 + 0.5 * cos(t * 3.2 + j * 0.2)) * (1 - power)));
        curved(c, x, 0, 11, 11, j % 2 ? '#e33626' : '#ecd693');
      }
  } else if (move === 'orbit') {
    for (let j = 0; j < 3; j++) oval(c, 0, 0, 53 + j * 42, 13 + j * 6, null, 0, '#eec78b', 1.56);
    curved(c, 0, 0, 15, 15, '#8b74ed');
    for (let j = 0; j < 5; j++) {
      const r = j % 3,
        a = j * 4 + t * (2.04 - 0.41 * r) + power;
      curved(c, cos(a) * (53 + r * 42), sin(a) * (13 + r * 6), 8, 9, '#e8d276');
    }
  } else if (move === 'pour') {
    for (let i = 0; i < 25; i++) {
      const a = i * 0.67 + t * 3;
      curved(c, (i - 12) * 11, 9 + 8 * cos(a), 5.8, 7.5, '#20c3cf');
    }
    for (let j = 0; j < 6; j++) {
      const fall = (0.38 * j + t * (1.05 + j * 0.07)) % 1;
      curved(c, 45 * (j - 2.5), -23 + fall * 30 + power * 6, 4.9, 6.4, '#89ebee');
    }
  } else {
    for (let j = 0; j < 11; j++) curved(c, (j - 5) * 26, 7 * cos(t * 2 + j), 10, 10, '#e79a36');
  }
  c.restore();
}
function pulse(t) {
  return sin(Math.PI * clip(t));
}
export function study() {
  const rail = piece(-400, 189, 800, 122, platform, 1.58);
  const chit = piece(-25, -31, 50, 62, (c) => {
    const slip = 'M-15 -28H15L22 -22V22L15 28H-15L-22 22V-22Z';
    brush(
      c,
      slip,
      wash(c, -6, -27, 7, 28, '#fffde3', '#f8dca0', '#fff0c3', '#d09143'),
      gold(c, -22, -17, 17, 22),
      3.1,
    );
    line(c, 'M-18 -17V17M18 -17V17', '#a46333', 1);
    curved(c, 0, -22, 2.7, 2.7, '#ac743e');
  });

  const keepers = attendants(),
    surroundings = field();
  const button = document.querySelector('[data-spread]');
  let start = -3,
    up = false,
    from = 0,
    shift = -3,
    dir = 1,
    current,
    crest,
    letters;
  const angle = (s) => {
    const to = up ? 1 : 0;
    return s.calm ? to : from + (to - from) * ease((s.t - start) / 0.7);
  };
  function label() {
    const action = up ? 'Fold the wings' : 'Lift the wings';
    if (button) {
      if (button.textContent !== action) button.textContent = action;
      button.toggleAttribute('data-open', up);
    }
  }
  return {
    change(s, d) {
      start = -4;
      up = false;
      dir = d;
      shift = s.t;
      label();
    },
    tap(s) {
      from = angle(s);
      up = !up;
      start = s.t;
      label();
    },
    draw(s) {
      const { c, app, calm } = s,
        t = calm ? 0.83 : s.t,
        motion = app?.motion;
      if (current !== app || !letters) {
        letters = spelling(app);
        current = app;
        crest = app && !app.mark ? collection[Math.max(0, unsigned.indexOf(app)) % collection.length] : app;
      }
      const { before, after } = letters;
      const species = palettes[motion] ?? crest?.species ?? 'honey';
      const burst = calm ? 0 : pulse((t - start) / 0.8),
        turn = calm ? 0 : pulse((t - shift) / 0.45);
      const flight = min(1, burst + turn),
        lift = angle(s);
      c.save();
      c.translate(0, CEN);
      measureAt(c, 252, 0.35 * sin(t * 0.26) + lift * 0.65 + turn * dir * 0.16, 0.84);
      surroundings(c, motion, t, lift);
      const move = motion === 'orbit' ? 0.26 : motion === 'attract' ? 0.13 : 0.065;
      const height = -10 * burst + turn * (motion === 'pour' ? 24 : -18);
      place(
        c,
        dir * turn * (motion === 'attract' ? 42 : 12),
        height,
        move * dir * turn + 0.023 * sin(t * 0.89),
        SCALE,
        () => {
          insect(c, species, t, { open: lift, gait: 0.14 + flight * 0.31, app: crest, flight, swell: turn });
        },
      );
      c.restore();
      if (app?.guest === 'fizz') cameo(c, t, lift);
      rail(c);
      if (after) tiles(c, up ? after : before || after, t, burst, chit);
      else marbles(c, motion, t, flight);
      keepers(c, t, flight);
      if (flight) sparkle(c, 19, -95, 21 + turn * 25, flight);
    },
  };
}
