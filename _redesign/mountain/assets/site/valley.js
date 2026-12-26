/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What hangs at each stop on the way up: the hills, the mist between them, and the cloth that the words are on.
import { eyeAt } from './climb.js';
import { DYE, Hanging, KIND } from './sheets.js';
import { clamp, dice, mix } from './gl.js';
import { ROOM } from './letters.js';

const FAR = 40; // the mountain and the last hills before it are always this far ahead
const { piece, houses, cord, folding } = KIND;
// a number that belongs to a text, the same every time
const of = (text) => [...text].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 7);
const pick = (list, r) => list[Math.floor(r() * list.length)];

// fits: how wide the window is compared to the one this was laid out for, 390 by 844 or 1280 by 800
export function valley({ narrow, fits, score, letters, box, talks, stones, shop }) {
  const cloth = new Hanging(score);
  const lamps = []; // for each lamp, where it hangs at each stop
  let eye;
  const put = (z, at, rise, who, dye, more) => cloth.hang(eye, { z, at, rise, who, dye, ...more });
  const stop = (n) => {
    cloth.home = n;
    eye = eyeAt(n);
  };
  // a strip of the thinnest cloth: mist. swag: how high its ends hang
  const mist = (z, at, tall, off, swag, who = 'horns4', more = {}) =>
    put(z, at, 0.03, who, z < 6.5 ? 'cool' : 'plain', {
      wide: 2.2,
      off,
      muslin: 1,
      tall,
      fold: 1.5,
      rough: 0.05,
      peak: [off * 0.3, swag, -0.55],
      ...more,
    });
  // a dark cloth close by for words to stand on: its level place is as wide as they are
  const ground = (
    el,
    z,
    { dye = 'night', who = 'flute1', off = -1.2, room = 0.05, side = 0, ...more } = {},
  ) => {
    const b = box(el, cloth.home, z);
    const [from, to] = [b.left - room * z, b.right + room * 1.6 * z];
    return put(z, narrow ? -0.5 : -0.42, 0.045, who, dye, {
      wide: 3.4,
      off,
      gold: 0.75,
      thread: 0.005 * z,
      rough: 0.03,
      lit: 0.2,
      shelf: [
        side < 0 || side === 'both' ? from - 9 : from,
        side > 0 || side === 'both' ? to + 9 : to,
        b.top + room * 1.1 * z,
        0.13 * z,
      ],
      holds: true,
      ...more,
    });
  };
  // on a phone: a dark cloth let down from above, with the title of a stop on it
  const curtain = (el, z, dye, more) => {
    const b = box(el, cloth.home, z);
    const [low, high] = [b.bottom - 0.03 * z, eye[1] + 0.6 * z];
    return put(z, 0, 0, 'flute1', dye, {
      kind: piece,
      shape: [eye[0], (low + high) / 2, 0.24 * z, (high - low) / 2],
      more: [0, 0],
      gold: 0.85,
      thread: 0.0045 * z,
      lit: 0.1,
      print: 0.5,
      holds: true,
      ...more,
    });
  };
  // a cloth with the words of one thing on it, hung up by its top edge or lying there as a patch
  const hung = (el, z, dye, { room = [0.03, 0.03], round = 0, ...more } = {}) => {
    const b = box(el, cloth.home, z);
    const wide = (b.right - b.left) / 2 + room[0] * z;
    const tall = (b.top - b.bottom) / 2 + room[1] * z;
    return put(z, 0, 0, 'flute1', dye, {
      kind: piece,
      shape: [(b.left + b.right) / 2, (b.top + b.bottom) / 2, wide, tall],
      more: [round * tall, 0],
      gold: 0.85,
      thread: 0.0035 * z,
      lit: 1,
      holds: true,
      el,
      ...more,
    });
  };

  /* ---- the first screen: the name along the ridge ---- */
  stop(0);
  const { cuts, stand } = letters;
  const [one, two] = cuts.map((c) => c.wide);
  const word = (n, z, x, up, k) => ({
    word: [n, x * z - ROOM * k, eye[1] + up * z - ROOM * k, k],
    shape: [ROOM + cuts[n].wide / 2, ROOM, 0, 0],
    more: [1, 1],
    stand: (stand[n] + ROOM) * k,
  });
  const big = narrow ? clamp(fits, 0.9, 1.2) : clamp(fits, 0.5, 1.2);
  const named = narrow
    ? [
        put(10.6, 0.15, 0.02, 'flute1', 'dusk', {
          off: -0.9,
          gold: 0.9,
          ...word(0, 10.6, -0.163 * big, 0.158 + 0.12 * (big - 1), (10.6 * 0.326 * big) / one),
        }),
        // a paler cloth between the two words, so that both are read at a glance
        put(10, 0.128, 0.02, 'horns4', 'rose', {
          off: 0.2,
          wide: 2.4,
          fold: 1.4,
          rough: 0.02,
          open: 0.16,
          lit: 1.15,
        }),
        put(9.4, 0.0, 0.02, 'flute1', 'indigo', {
          off: -1.5,
          gold: 0.95,
          ...word(1, 9.4, -0.16 * big, 0.006 - 0.04 * (big - 1), (9.4 * 0.32 * big) / two),
        }),
      ]
    : (() => {
        const k = (1.12 * big) / (one + two + 0.42);
        return [
          put(10.3, 0.0, 0.016, 'flute1', 'dusk', {
            wide: 2.6,
            off: -1.0,
            gold: 0.9,
            ...word(0, 10.3, -0.56 * big, 0.012, k * 10.3),
          }),
          put(9.6, -0.008, 0.016, 'flute1', 'night', {
            wide: 2.6,
            off: -1.6,
            gold: 0.9,
            ...word(1, 9.6, 0.56 * big - two * k, 0.004, k * 9.6),
          }),
        ];
      })();
  put(13.5, -0.02, 0.06, 'lute1', 'plum', { wide: 2.2, off: -0.3, rough: 0.05, fold: 1.6 });
  put(17, 0.0, 0.07, 'deep2', 'lac', { wide: 1.9, off: 0.4, rough: 0.05, open: 0.16, fold: 1.6 });
  // the valley, full of the thinnest cloth
  mist(9.1, -0.028, 0.75, 0.2, 0.035);
  put(8.4, -0.09, 0.06, 'lute2', 'plum', {
    wide: 2.4,
    off: 0.7,
    gold: 0.35,
    rough: 0.05,
    peak: [-0.4, 0.06, 0.3],
  });
  mist(7.6, -0.095, 0.7, -0.5, 0.05, 'flute2');
  const walk0 = put(6.8, -0.15, 0.06, 'flute2', 'lac', {
    wide: 2.6,
    off: -0.4,
    gold: 0.4,
    rough: 0.05,
    peak: narrow ? [0.24, 0.1, 0.34] : [0.5, 0.11, 0.34],
  });
  mist(5.9, -0.165, 0.55, 0.6, 0.06, 'horns5');
  put(5.2, -0.225, 0.075, 'deep3', 'indigo', {
    wide: 2.8,
    off: -0.7,
    gold: 0.5,
    rough: 0.05,
    print: 1,
    peak: [-0.56, 0.14, 0.44],
  });
  mist(4.4, -0.25, 0.4, -0.2, 0.07);
  const near = put(3.6, -0.32, 0.09, 'lute3', 'madder', {
    close: true, // everybody gets to see how this one is woven
    wide: 2.6,
    off: 0.1,
    gold: 0.7,
    print: 1,
    thread: 0.014,
    rough: 0.04,
    lit: 0.4,
    peak: [0.5, 0.17, 0.5],
  });
  const front = { dye: 'night', gold: 0.8, print: 0.6, thread: 0.012 };
  if (narrow) ground('.first .words', 2.4, { ...front, side: 'both', room: 0.03, lit: 0.1 });
  else
    put(2.4, -0.4, 0.05, 'flute1', 'night', {
      ...front,
      wide: 3.4,
      off: -1.2,
      rough: 0.03,
      peak: [-0.52, 0.17, 0.7],
    });

  /* ---- a village in the valley, still asleep ---- */
  stop(1);
  const plot = narrow ? 0.62 : 0.74;
  const row = (z, at, dye, cell, tall, more) =>
    put(z, at, 0.05, 'lute3', dye, {
      kind: houses,
      wide: 3.2,
      off: -z * 0.13,
      gold: 0.42,
      thread: 0.0034 * z,
      rough: 0.04,
      lit: 0.75,
      shape: [cell, tall, -99, -99],
      ...more,
    });
  put(17, 0.09, 0.09, 'deep2', 'blue', { wide: 2, off: 0.1, rough: 0.06, fold: 1.7, gold: 0.2 });
  const ridge1 = put(13.6, 0.05, 0.07, 'lute1', 'sky', {
    wide: 2.1,
    off: -0.4,
    rough: 0.05,
    fold: 1.5,
    gold: 0.2,
  });
  mist(12, 0.02, 1.1, 0.3, 0.05);
  row(10.2, narrow ? 0.09 : -0.02, 'plum', plot, 0.42, {
    peak: [narrow ? 0 : 0.34, narrow ? 0.05 : 0.07, 0.4],
  });
  mist(9, narrow ? 0.055 : -0.05, 0.6, -0.4, 0.05, 'flute2');
  const street = row(7.4, narrow ? 0.03 : -0.1, 'indigo', plot * 0.94, 0.4, {
    peak: [narrow ? 0.05 : 0.42, narrow ? 0.03 : 0.08, 0.4],
  });
  {
    // the one window that is lit: in the middle of the picture, or as near to that as there is a house
    const x = eye[0] + (narrow ? 0.045 : 0.2 * Math.min(1, fits)) * 7.4;
    street.found = Math.floor(x / street.shape[0]);
    street.shape[3] = street.found * 4;
  }
  put(6.2, narrow ? -0.035 : -0.16, 0.03, 'horns4', 'silk', {
    wide: 2,
    fold: 0.5,
    lit: 1.5,
    rough: 0.015,
    gold: 0.3,
  }); // the river
  mist(5.7, narrow ? -0.07 : -0.19, 0.5, 0.5, 0.04);
  row(4.8, narrow ? -0.13 : -0.26, 'night', plot * 0.8, 0.33, {
    peak: [narrow ? 0.15 : 0.5, 0.1, 0.4],
    lit: 0.9,
  });
  ground('.work .words', 2.3, { side: -1, dye: 'night', print: 0.5 });

  /* ---- a gorge, and cloth hung across it to dry ---- */
  stop(2);
  put(18, 0.16, 0.1, 'deep2', 'rose', { wide: 1.8, off: -0.2, rough: 0.07, open: 0.14, fold: 1.8 });
  put(14.5, -0.02, 0.09, 'lute1', 'marigold', {
    wide: 1.8,
    off: 0.3,
    rough: 0.07,
    fold: 1.6,
    peak: [0.62, 0.42, 0.62],
  });
  put(12, -0.04, 0.09, 'deep3', 'madder', {
    wide: 1.9,
    off: -0.4,
    rough: 0.07,
    fold: 1.6,
    gold: 0.3,
    peak: [-0.62, 0.42, 0.66],
  });
  mist(10.4, -0.1, 1.5, 0.3, 0.05);
  put(9, -0.13, 0.08, 'lute2', 'lac', {
    wide: 2.2,
    off: 0.2,
    rough: 0.06,
    gold: 0.35,
    peak: [narrow ? 0.34 : 0.78, 0.5, 0.42],
  });
  mist(7.6, -0.2, 1, -0.4, 0.06, 'flute2');
  const low2 = put(5.8, -0.3, 0.07, 'deep3', 'blue', {
    wide: 2.4,
    off: 0.6,
    rough: 0.05,
    gold: 0.5,
    print: 0.8,
    peak: [narrow ? 0.3 : 0.6, 0.12, 0.5],
  });
  const ropes = [];
  {
    const Z = 4.6;
    const dyes = ['turmeric', 'rose', 'marigold'];
    const rows = new Map();
    talks.forEach((el, i) => {
      const r = dice(of(el.textContent));
      const s = hung(el, Z + i * 0.03, dyes[i % 3], {
        room: narrow ? [0.012, 0.016] : [0.022, 0.05],
        print: 1,
        open: 0.05,
        lit: narrow ? Math.min(2.3, 1.45 + i * 0.4) : 1.05, // the lower ones are further from the light
        seed: r(),
      });
      s.swings = { by: 0, v: 0 };
      const top = Math.round((s.shape[1] + s.shape[3]) * 4);
      if (!rows.has(top)) rows.set(top, s);
    });
    // the cords they hang from, one side of the gorge to the other
    for (const s of rows.values())
      ropes.push(
        put(Z - 0.03, 0, 0.004, 'flute1', 'night', {
          kind: cord,
          base: s.shape[1] + s.shape[3] + 0.035,
          gold: 0.95,
          fold: 0,
          peak: [0, 0.03, -0.75],
          lit: 1,
        }),
      );
  }
  if (narrow) curtain('.talking .words', 3.4, [0.13, 0.05, 0.2, 0.03]);
  else ground('.talking .words', 2.5, { side: -1, dye: [0.11, 0.05, 0.16, 0.03], who: 'deep2' });

  /* ---- stones by the path ---- */
  stop(3);
  put(17, 0.12, 0.09, 'lute4', 'silk', {
    wide: 1.8,
    off: -0.2,
    rough: 0.08,
    fold: 1.8,
    tall: 0.1,
    peak: [-0.42, 0.16, 0.6],
  });
  put(13.5, 0.05, 0.09, 'deep4', 'ash', {
    wide: 2,
    off: 0.3,
    rough: 0.08,
    fold: 1.5,
    peak: [0.5, 0.18, 0.5],
  });
  mist(11.5, 0, 1.2, 0.3, 0.05);
  const ridge3 = put(9.5, -0.05, 0.08, 'lute3', 'turmeric', {
    lit: 1.45,
    wide: 2.2,
    off: 0.2,
    rough: 0.06,
    gold: 0.3,
    peak: [-0.3, 0.12, 0.5],
  });
  put(7.8, -0.15, 0.08, 'deep3', 'marigold', {
    lit: 1.5,
    wide: 2.4,
    off: 0.6,
    rough: 0.05,
    gold: 0.4,
    print: 0.7,
    peak: [0.55, 0.2, 0.6],
  });
  put(6, -0.28, 0.07, 'lute2', 'madder', {
    lit: 1.5,
    wide: 2.6,
    off: 0.1,
    rough: 0.05,
    gold: 0.5,
    print: 0.8,
    peak: [0.4, 0.14, 0.6],
  });
  const rocks = stones.map((el, i) => {
    const r = dice(of(el.textContent));
    const s = hung(
      el,
      4.4 + i * 0.12,
      pick(
        [
          [0.13, 0.15, 0.25, 0],
          [0.2, 0.1, 0.18, 0],
          [0.08, 0.17, 0.22, 0],
          [0.17, 0.13, 0.28, 0],
        ],
        r,
      ),
      {
        room: narrow ? [0.014, 0.014] : [0.034, 0.022],
        round: 0.72 + r() * 0.26,
        lit: 0.42,
        seed: r(),
        fold: 0.6,
        thread: 0.006 * 4.4,
      },
    );
    return s;
  });
  if (narrow) curtain('.writing .words', 3.4, 'night');
  else ground('.writing .words', 2.4, { side: -1, dye: 'night', who: 'lute1' });

  /* ---- snow: somewhere to sit down ---- */
  stop(4);
  const white = { stains: 1, fold: 1.2 };
  put(18, 0.1, 0.1, 'horns4', 'snow', {
    wide: 1.8,
    rough: 0.08,
    off: 0.3,
    fold: 1.8,
    open: 0.08,
    peak: [0.4, 0.14, 0.6],
    stains: 1,
  });
  put(14, 0.02, 0.1, 'deep4', 'snow', {
    wide: 1.9,
    rough: 0.07,
    off: -0.3,
    fold: 1.6,
    open: 0.06,
    peak: [-0.5, 0.16, 0.6],
    stains: 1,
    gold: 0.25,
  });
  mist(12, -0.02, 1.4, 0.3, 0.05);
  put(9, narrow ? 0.03 : -0.06, 0.07, 'flute4', 'snow', {
    wide: 2.2,
    rough: 0.05,
    off: 0.4,
    gold: 0.35,
    peak: [narrow ? 0.2 : 0.62, 0.13, 0.5],
    ...white,
  });
  const slope = put(6.2, narrow ? 0.06 : -0.15, 0.04, 'horns4', 'snow', {
    wide: 2.4,
    rough: 0.02,
    off: -0.3,
    gold: 0.5,
    thread: 0.0034 * 6.2,
    print: 0.35,
    ...white,
  });
  if (shop) {
    // the studio's own cloth, with a picture of the app printed on it
    const Z = 6.6;
    const [x, y, w, h] = shop.map((v) => v * Z);
    put(Z, 0, 0, 'flute1', 'snow', {
      kind: folding,
      shape: [eye[0] + x, eye[1] + y, w, h],
      more: [0, 0],
      gold: 0.95,
      thread: 0.0034 * Z,
      lit: 1,
      touch: { x: 0, y: 0, by: 0, wide: 1, to: 0 },
    });
    put(Z - 0.03, 0, 0.003, 'flute1', 'night', {
      kind: cord,
      base: eye[1] + y + h + 0.02,
      gold: 0.95,
      fold: 0,
      peak: [x / Z, 0.05, -0.8],
      lit: 1,
    });
  }
  ground('.studio .words', 2.4, {
    side: narrow ? 'both' : -1,
    dye: 'night',
    who: 'deep2',
    room: narrow ? 0.02 : 0.045,
    print: 0.35,
  });

  /* ---- the top: everything they came through is under them ---- */
  stop(5);
  // on a phone the two words share what is left between the menu and the hill with the links on it, and there is room under them for
  // Botch and Fetch, so that nobody stands in front of a letter
  const low = narrow ? (box('.last .words', cloth.home, 2.6).top - eye[1]) / 2.6 + 0.055 + 0.066 : 0;
  const high = Math.min(big, (0.385 - 62 / (1.3 * innerHeight) - low) / 0.285);
  const last = narrow
    ? [
        put(10.6, 0.15, 0.02, 'flute5', [0.5, 0.05, 0.1, 0.02], {
          off: -0.9,
          gold: 1.2,
          print: 0,
          ...word(0, 10.6, -0.163 * high, low + 0.148 * high, (10.6 * 0.326 * high) / one),
        }),
        mist(10, low + 0.12 * high, 1.3, 0.2, 0.01, 'horns4', { dye: DYE.plain }),
        put(9.4, 0.0, 0.02, 'flute5', [0.26, 0.05, 0.3, 0.02], {
          off: -1.5,
          gold: 1.2,
          ...word(1, 9.4, -0.16 * high, low, (9.4 * 0.32 * high) / two),
        }),
      ]
    : (() => {
        const k = (1.12 * big) / (one + two + 0.42);
        return [
          put(10.3, 0.0, 0.016, 'flute5', [0.5, 0.05, 0.1, 0.02], {
            wide: 2.6,
            off: -1,
            gold: 1.2,
            ...word(0, 10.3, -0.56 * big, 0.012, k * 10.3),
          }),
          put(9.6, -0.008, 0.016, 'flute5', [0.26, 0.05, 0.3, 0.02], {
            wide: 2.6,
            off: -1.6,
            gold: 1.2,
            ...word(1, 9.6, 0.56 * big - two * k, 0.004, k * 9.6),
          }),
        ];
      })();
  put(17, -0.05, 0.05, 'lute5', 'rose', { wide: 1.8, off: 0.4, rough: 0.06, fold: 1.6, open: 0.14 });
  put(13.5, -0.05, 0.05, 'deep5', 'marigold', { wide: 2.2, off: -0.3, rough: 0.05, fold: 1.6 });
  mist(9.1, -0.03, 0.9, 0.2, 0.035);
  put(8.2, -0.1, 0.06, 'lute5', 'turmeric', {
    wide: 2.4,
    off: 0.3,
    gold: 0.5,
    rough: 0.05,
    peak: [-0.42, 0.08, 0.36],
  });
  mist(7.3, -0.11, 0.8, -0.5, 0.05, 'flute2');
  const ridge5 = put(6.2, narrow ? low - 0.12 : -0.17, narrow ? 0.03 : 0.06, 'flute5', 'marigold', {
    wide: 2.6,
    off: -0.2,
    gold: 0.5,
    rough: 0.05,
    print: 0.5,
    peak: [0.5, narrow ? 0.03 : 0.1, 0.36],
  });
  mist(5.4, -0.19, 0.6, 0.6, 0.06, 'horns5');
  const foot = ground('.last .words', 2.6, {
    side: -1,
    dye: narrow ? [0.15, 0.022, 0.062, 0.004] : [0.24, 0.035, 0.09, 0.007],
    who: 'deep5',
    room: narrow ? 0.05 : 0.065,
    print: 0.6,
    lit: 0.05,
  });

  /* ---- always ahead: the last hills, and the mountain all this is about ---- */
  stop(-1);
  eye = [0, 0, 0];
  const ahead = [
    put(FAR, 0.01, 0.06, 'flute4', 'far', {
      as: 23,
      wide: 1.7,
      off: -0.6,
      rough: 0.06,
      fold: 2 * 0.57,
      peak: [-0.4, 0.09, 0.5],
    }),
    put(FAR + 8, 0, 0.05, 'horns4', 'further', {
      as: 30,
      wide: 1.7,
      off: 0.6,
      rough: 0.08,
      fold: 2.2 * 0.62,
      peak: [0.3, 0.17, 0.7],
    }),
    put(FAR + 18, 0, 0.08, 'lute4', 'furthest', {
      as: 38,
      wide: 1.5,
      off: 0.1,
      rough: 0.2,
      fold: 2.6 * 0.66,
      tall: 0.26,
      peak: [narrow ? 0.02 : 0.045, narrow ? 0.3 : 0.35, 0.62],
    }),
  ];
  ahead.forEach((s) => {
    s.start = { z: s.z, base: s.base, off: s.off, peak: [...s.peak] };
  });

  /* ---- lamps, going up ahead ---- */
  const ways = narrow
    ? [
        [
          [0.0, -0.225, 4.0],
          [0.11, -0.17, 5.5],
          [-0.03, -0.125, 6.3],
          [-0.12, -0.085, 7.2],
          [-0.045, -0.05, 8],
          [0.11, -0.025, 8.8],
        ],
        [
          [0.08, -0.02, 5.2],
          [-0.09, 0.0, 6],
          [0.03, 0.045, 6.9],
          [0.12, 0.06, 8],
          [-0.05, 0.09, 9.4],
          [0.05, 0.13, 11],
        ],
        [
          [-0.13, -0.2, 5],
          [0.13, 0.02, 6.5],
          [-0.12, 0.13, 8],
          [0.06, 0.19, 10],
          [0.13, 0.24, 12],
          [0.02, 0.28, 14],
        ],
        [
          [0.14, -0.23, 5.4],
          [-0.14, 0.03, 6.4],
          [0.12, 0.16, 8],
          [-0.05, 0.2, 9.8],
          [0.06, 0.24, 11],
          [0.0, 0.29, 14],
        ],
        [
          [-0.15, 0.09, 5.6],
          [0.15, 0.11, 7.5],
          [-0.1, 0.14, 8.6],
          [0.07, 0.17, 10],
          [-0.02, 0.2, 13],
          [0.03, 0.25, 15],
        ],
        [
          [0.03, -0.17, 5],
          [-0.1, -0.12, 6],
          [0.12, -0.08, 7],
          [-0.04, -0.05, 7.8],
          [0.08, -0.03, 8.6],
          [-0.12, -0.01, 9],
        ],
      ]
    : [
        [
          [0.03, -0.225, 4.0],
          [0.17, -0.17, 5.5],
          [0.04, -0.135, 6.3],
          [-0.13, -0.1, 7.2],
          [-0.02, -0.068, 8],
          [0.12, -0.045, 8.8],
        ],
        [
          [0.13, -0.23, 5.1],
          [0.36, -0.15, 5.9],
          [0.06, -0.12, 6.6],
          [0.3, -0.055, 8.2],
          [0.16, 0.01, 9.6],
          [0.34, 0.075, 11.4],
        ],
        [
          [-0.16, -0.25, 5.2],
          [0.24, -0.27, 5.6],
          [0.02, -0.19, 7],
          [0.42, -0.13, 8.4],
          [0.2, -0.06, 9.7],
          [0.36, 0.1, 11],
        ],
        [
          [0.0, -0.27, 5.4],
          [0.46, -0.16, 6.6],
          [-0.1, -0.12, 7.4],
          [0.12, 0.0, 8.8],
          [0.5, 0.07, 10],
          [0.3, 0.16, 13],
        ],
        [
          [-0.02, -0.2, 5.4],
          [0.5, -0.13, 6.4],
          [0.4, -0.05, 8],
          [0.05, 0.0, 9.6],
          [0.2, 0.06, 11],
          [0.48, 0.13, 13],
        ],
        [
          [0.05, -0.23, 4.9],
          [0.3, -0.17, 6],
          [-0.05, -0.14, 6.9],
          [0.2, -0.09, 7.7],
          [-0.2, -0.06, 8.6],
          [0.4, -0.02, 9],
        ],
      ];
  for (let k = 0; k < 6; k++)
    lamps.push(
      ways.map((w, n) => {
        const e = eyeAt(n);
        const [x, y, z] = w[k];
        return [e[0] + x * z, e[1] + y * z, e[2] + z];
      }),
    );
  // which hills Botch and Fetch walk along, from where to where, and how tall they are there
  const along = (n, s, from, to, tall, end) => {
    const e = eyeAt(n);
    const z = s.z - e[2];
    const by = Math.min(1.1, fits) * z;
    return { s, from: e[0] + from * by, to: e[0] + to * by, tall: tall * z, end };
  };
  const paths = [
    along(0, walk0, ...(narrow ? [0.0, 0.1, 0.058] : [0.24, 0.425, 0.066])),
    along(1, ridge1, ...(narrow ? [-0.1, 0.06, 0.05] : [0.12, 0.42, 0.055])),
    // along the cord, unless it hangs so high that they would lose their heads
    ropes[0] && (ropes[0].base - eyeAt(2)[1]) / (ropes[0].z - eyeAt(2)[2]) < 0.3
      ? along(2, ropes[0], ...(narrow ? [-0.1, 0.02, 0.058] : [0.0, 0.3, 0.07]))
      : along(2, low2, ...(narrow ? [-0.1, 0.02, 0.058] : [0.05, 0.3, 0.07])),
    narrow ? {} : along(3, ridge3, -0.37, -0.25, 0.07), // on a phone the stones have all the room there is
    {},
    narrow ? along(5, foot, -0.13, 0.0, 0.043, 'sit') : along(5, ridge5, 0.1, 0.4, 0.066, 'sit'),
  ];
  return { cloth, named, last, near, street, rocks, slope, ahead, lamps, paths, narrow, FAR };
}
// a lamp on its way: at u it is between two stops, and it always leaves before the visitor does
export function lampAt(way, k, u, now) {
  const lead = clamp(u + 0.16 + k * 0.05, 0, way.length - 1);
  const i = Math.min(way.length - 2, Math.floor(lead));
  const f = lead - i;
  const t = clamp((f - 0.16) / (0.62 - 0.16));
  const s = t * t * (3 - 2 * t);
  const [a, b] = [way[i], way[i + 1]];
  return [
    mix(a[0], b[0], s) + Math.sin(s * Math.PI * 3 + k) * 0.5 * Math.sin(s * Math.PI),
    mix(a[1], b[1], s) + Math.sin(s * Math.PI) * 0.9 + Math.sin(now * 0.9 + k * 2.1) * 0.012,
    mix(a[2], b[2], s),
  ];
}
