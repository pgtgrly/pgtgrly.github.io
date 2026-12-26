/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as clay puppets. Every colour is a lump of its own, pushed on to the next. Arms and legs are not here:
// they are rolls round a wire, and acts/puppets.js bends new ones for every pose.
// Like real puppets of this kind they have a box of faces: mouths and eyes to take off and put on.
import * as T from '../kit/three.min.js';
import {
  fine,
  rbox,
  ellip,
  disc,
  ring,
  rod,
  smin,
  smax,
  lump,
  roll,
  clamp,
  noise,
  G,
  put,
  clay,
  stuff,
  TONE,
} from './model.js';

// a mitten: a palm, three fat fingers and a thumb. curl: 0 flat, 1 closed. It points down, its palm looks to -x
function hand(side = 1, curl = 0.3, seed = 1) {
  const F = [-1, 0, 1].map((k) => {
    const a = [0.012 * curl, -0.11, k * 0.068],
      b = [-0.07 * curl - 0.01, -0.205 - (k ? 0 : 0.02), k * 0.094],
      c = [-0.17 * curl - 0.015, -0.27 + 0.055 * curl - (k ? 0 : 0.025), k * 0.103];
    return [a, b, c];
  });
  const f = (x, y, z) => {
    let d = ellip(x, y + 0.07, z, 0.066, 0.11, 0.105);
    for (const [a, b, c] of F)
      d = smin(d, Math.min(rod(x, y, z, a, b, 0.041, 0.041), rod(x, y, z, b, c, 0.041, 0.037)), 0.014);
    d = smin(
      d,
      rod(x, y, z, [-0.005, -0.05, 0.075 * side], [-0.075, -0.115, 0.17 * side], 0.044, 0.039),
      0.024,
    );
    return d;
  };
  return lump(
    f,
    [0.25, 0.2, 0.25],
    0.0095,
    { seed, thumbs: 3, deep: 0.006, wide: 0.06, lump: 0.005, slow: 5 },
    [-0.05, -0.13, 0],
  );
}
const boot = (seed) =>
  lump(
    (x, y, z) =>
      smin(
        ellip(x, y - 0.02, z - 0.07, 0.17, 0.15, 0.25),
        rod(x, y, z, [0, 0.02, -0.04], [0, 0.2, -0.06], 0.13, 0.11),
        0.07,
      ),
    [0.2, 0.24, 0.35],
    0.015,
    { seed, thumbs: 4, deep: 0.014, wide: 0.1 },
    [0, 0.05, 0.05],
  );
const sole = (seed) =>
  lump(
    (x, y, z) => smax(ellip(x, y, z, 0.2, 0.2, 0.29), Math.abs(y) - 0.04, 0.05),
    [0.23, 0.08, 0.32],
    0.015,
    { seed, thumbs: 3, deep: 0.008, wide: 0.08 },
  );

function botch() {
  const m = {
    orange: clay('orange', { tone2: '#a93a1a', marble: 0.4, print: 1.5 }),
    rust: clay('rust', { tone2: TONE.orange }),
    brow: clay('#6b2208', { tone2: TONE.rust }),
    honey: clay('honey', { tone2: TONE.orange }),
    cream: clay('cream', { tone2: TONE.honey }),
    black: clay('black', { gloss: 0.6, soft: 0.05, rough: 0.62, shine: 0.02, tone2: '#24222a', print: 0.8 }),
    pale: clay('pale', { tone2: '#c9d8a0', marble: 0.12, print: 0.6 }),
    mint: clay('mint', { gloss: 0.3 }),
    navy: clay('navy', { tone2: '#3b5560' }),
    wire: stuff('metal', TONE.wire, { rough: 0.34, metal: 1 }),
  };
  const all = G(null, 0, 0, 0, 0, 0, 0, 'botch'),
    body = G(all, 0, 0, 0, 0, 0, 0, 'body'),
    head = G(body, 0, 0.7, 0, 0, 0, 0, 'head');
  // the body: a barrel, a tummy pushed on, a lamp, a collar
  const barrel = (x, y, z) => rbox(x, y, z, 0.35 - 0.05 * y, 0.33, 0.28, 0.21);
  put(body, lump(barrel, [0.4, 0.36, 0.32], 0.017, { seed: 3, thumbs: 9, deep: 0.02 }), m.orange, 0, 0.3, 0);
  put(
    body,
    lump(
      (x, y, z) => smax(ellip(x, y, z, 0.25, 0.265, 0.33), -barrel(x, y - 0.0, z) - 0.03, 0.02),
      [0.27, 0.28, 0.34],
      0.013,
      { seed: 5, thumbs: 4, deep: 0.01, lump: 0.007 },
    ),
    m.cream,
    0,
    0.29,
    0.02,
  );
  put(
    body,
    lump((x, y, z) => rbox(x, y, z, 0.038, 0.085, 0.03, 0.028), [0.05, 0.1, 0.04], 0.008, {
      seed: 6,
      thumbs: 2,
      deep: 0.005,
      wide: 0.05,
      lump: 0.005,
    }),
    m.mint,
    0.005,
    0.33,
    0.352,
    -0.05,
    0,
    0.06,
  );
  put(
    body,
    lump((x, y, z) => disc(x, y, z, 0.19, 0.06, 0.05), [0.21, 0.07, 0.21], 0.014, {
      seed: 7,
      thumbs: 3,
      deep: 0.01,
    }),
    m.rust,
    0,
    0.655,
    0,
  );

  for (const s of [-1, 1])
    put(
      body,
      lump((x, y, z) => ellip(x, y, z, 0.135, 0.145, 0.145), [0.14, 0.15, 0.15], 0.0135, {
        seed: 8 + s,
        thumbs: 4,
        deep: 0.012,
        wide: 0.09,
      }),
      m.rust,
      s * 0.335,
      0.465,
      0.02,
    );
  // the head: a big soft box, a hollow for the screen, a slab of black in it, and a roll of honey clay round that
  const W = 0.43,
    H = 0.305,
    frame = (x, y) => {
      const p = Math.abs(x) - W + 0.12,
        q = Math.abs(y) - H + 0.12;
      return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - 0.12;
    };
  const skull = (x, y, z) => {
    const w = 0.6 + 0.018 * Math.cos(y * 3.2) - 0.03 * y,
      d = rbox(x, y, z, w, 0.475 - 0.02 * x * x, 0.48, 0.27);
    return smax(d, -smax(frame(x, y) - 0.012, 0.395 - z, 0.02), 0.03);
  };
  const face = G(head, 0, 0.47, 0, 0, 0, 0, 'face');
  put(
    face,
    lump(skull, [0.64, 0.5, 0.5], 0.0165, { seed: 11, thumbs: 17, deep: 0.02, wide: 0.16, lump: 0.014 }),
    m.orange,
  );
  const slab = (x, y, z) =>
    smax(frame(x, y) + 0.004, Math.abs(z - 0.38) - 0.05 - 0.02 * (1 - (x * x) / 0.2 - (y * y) / 0.1), 0.03);
  put(
    face,
    lump(
      slab,
      [0.46, 0.33, 0.09],
      0.0145,
      { seed: 12, thumbs: 6, deep: 0.006, wide: 0.14, lump: 0.005 },
      [0, 0, 0.38],
    ),
    m.black,
  );
  put(
    face,
    lump(
      (x, y, z) =>
        Math.hypot(frame(x, y) - 0.025, (z - 0.462) * 1.05) - 0.044 - 0.004 * noise(x * 9, y * 9, 2),
      [0.52, 0.4, 0.06],
      0.0115,
      { seed: 13, thumbs: 9, deep: 0.007, wide: 0.055, lump: 0.006, slow: 5 },
      [0, 0, 0.462],
    ),
    m.honey,
  );
  // ears: a dark disc, a pale one, a pin through both
  for (const s of [-1, 1]) {
    const ear = G(face, s * 0.6, -0.02, -0.03, 0, 0, (-s * Math.PI) / 2);
    put(
      ear,
      lump((x, y, z) => disc(x, y, z, 0.255, 0.065, 0.055), [0.28, 0.08, 0.28], 0.015, {
        seed: 15 + s,
        thumbs: 5,
        deep: 0.012,
        wide: 0.1,
      }),
      m.rust,
      0,
      0.035,
      0,
    );
    put(
      ear,
      lump((x, y, z) => smin(disc(x, y, z, 0.165, 0.045, 0.04), 1, 0.01), [0.19, 0.06, 0.19], 0.012, {
        seed: 18 + s,
        thumbs: 4,
        deep: 0.01,
        wide: 0.08,
      }),
      m.honey,
      0,
      0.11,
      0,
    );
    put(ear, new T.SphereGeometry(0.036, 24, 16), m.wire, 0, 0.158, 0);
  }
  // the antenna is the wire that sticks out, with a lump on it
  put(
    face,
    roll(
      [
        [-0.32, 0.4, -0.08],
        [-0.33, 0.54, -0.08],
        [-0.27, 0.64, -0.06],
        [-0.3, 0.76, -0.05],
      ],
      0.021,
      { sides: 12, bumps: 0.02, ends: false },
    ),
    m.wire,
  );
  put(
    face,
    lump((x, y, z) => disc(x, y, z, 0.075, 0.03, 0.028), [0.09, 0.04, 0.09], 0.01, {
      seed: 23,
      thumbs: 3,
      deep: 0.006,
      wide: 0.05,
    }),
    m.rust,
    -0.32,
    0.475,
    -0.08,
  );
  put(
    face,
    lump((x, y, z) => rbox(x, y, z, 0.088, 0.088, 0.088, 0.042), [0.1, 0.1, 0.1], 0.0105, {
      seed: 21,
      thumbs: 6,
      deep: 0.013,
      wide: 0.07,
      lump: 0.007,
      slow: 5,
    }),
    m.orange,
    -0.31,
    0.82,
    -0.05,
    0.1,
    0.3,
    0.2,
  );
  // brows, two rolls pinched thin at the ends
  const brow = (s) =>
    lump(
      (x, y, z) =>
        rod(
          x,
          y + 0.35 * x * x * 2,
          z,
          [-0.105, 0, 0],
          [0.105, 0, 0],
          s < 0 ? 0.026 : 0.041,
          s < 0 ? 0.041 : 0.026,
        ),
      [0.16, 0.06, 0.05],
      0.008,
      { seed: 30 + s, thumbs: 3, deep: 0.006, wide: 0.04, lump: 0.005, slow: 8 },
    );
  for (const s of [-1, 1])
    put(face, brow(s), m.brow, s * 0.185 + 0.03, 0.375, 0.5, -0.2, 0, -s * 0.3, {
      name: s < 0 ? 'browR' : 'browL',
    });
  eyes(face, m.pale, 1, 0.045, 0.17, 0.035, 0.448);
  mouths(face, m.pale, clay('#d2452e', { gloss: 0.5, print: 0.5 }));
  // what hangs on the wires: shoulders are already there, so boots and mittens
  for (const s of [-1, 1]) {
    const g = G(all, 0, 0, 0, 0, 0, 0, s < 0 ? 'bootR' : 'bootL');
    put(g, boot(177 + s), m.orange);
    put(g, sole(179 + s), m.navy, 0, -0.06, 0.06);
    const h = G(all, 0, 0, 0, 0, 0, 0, s < 0 ? 'handR' : 'handL');
    [0.12, 0.7].forEach((curl, i) =>
      put(h, hand(s < 0 ? -1 : 1, curl, 181 + s + i * 4), m.cream, 0, 0, 0, 0, 0, 0, {
        name: i ? 'grip' : 'flat',
        off: !!i,
      }),
    );
  }
  return { all };
}

// pale pellets for eyes, one kind at a time: open, shut, glad, wide
function eyes(face, spec, k, x, apart, y, z) {
  const kinds = {
    open: (a, b, c) =>
      smax(ellip(a, b, c, 0.068, 0.142, 0.05), rbox(a, b, c, 0.06, 0.135, 0.04, 0.035), 0.02),
    shut: (a, b, c) => rod(a, b + 0.012 - a * a * 2.4, c, [-0.062, 0, 0], [0.062, 0, 0], 0.021),
    glad: (a, b, c) =>
      Math.hypot(Math.hypot(a, Math.max(b, -0.04 + 0.6 * Math.abs(a))) - 0.062, b < 0.0 ? b * 0.9 : 0, c) -
      0.022,
    wide: (a, b, c) => ellip(a, b, c, 0.092, 0.15, 0.045),
  };
  for (const s of [-1, 1]) {
    const g = G(face, s * apart + x, y, z, 0, 0, s * 0.02, s < 0 ? 'eyeR' : 'eyeL');
    for (const [name, f] of Object.entries(kinds))
      put(
        g,
        lump(
          (a, b, c) => f(a / k, b / k, c / k) * k,
          [0.1 * k, 0.17 * k, 0.05 * k],
          0.0085 * (0.35 + 0.65 * k),
          { seed: 40 + s, thumbs: 3, deep: 0.006 * k, wide: 0.06, lump: 0.004 * k, slow: 7 },
        ),
        spec,
        0,
        0,
        0,
        0,
        0,
        0,
        { name, off: name !== 'open' },
      );
  }
}
// the box of mouths. Each is a small piece of clay that is pushed on for a few pictures and then swapped
export const MOUTHS = ['smile', 'grin', 'o', 'flat', 'wobble', 'frown', 'smirk', 'whistle'];
export function mouth(name) {
  const arc = (x, y, z, R, half, r, up = 1, lean = 0) => {
      const a = clamp(Math.atan2(x, up * -y) - lean, -half, half) + lean;
      return (
        Math.hypot(x - Math.sin(a) * R, y + up * Math.cos(a) * R, z) -
        r * (1 - (0.35 * Math.abs(a - lean)) / half)
      );
    },
    f = {
      smile: (x, y, z) => arc(x, y - 0.075, z, 0.115, 1.05, 0.022),
      grin: (x, y, z) => smax(ellip(x, y - 0.035, z, 0.125, 0.115, 0.03), y - 0.035, 0.03),
      o: (x, y, z) =>
        Math.max(
          ellip(x, y, z, 0.058, 0.078, 0.034),
          0.02 - Math.hypot(x, y * 0.7) - 9 * Math.max(0, 0.012 - z),
        ),
      flat: (x, y, z) => rod(x, y - 0.1 * x * x, z, [-0.085, 0, 0], [0.085, 0, 0], 0.021, 0.018),
      wobble: (x, y, z) =>
        rod(x, y - 0.024 * Math.sin(x * 42), z, [-0.115, 0, 0], [0.115, 0, 0], 0.018) * 0.7,
      frown: (x, y, z) => arc(x, y + 0.085, z, 0.115, 0.95, 0.021, -1),
      smirk: (x, y, z) => arc(x + 0.02, y - 0.085, z, 0.12, 0.62, 0.022, 1, 0.42),
      whistle: (x, y, z) => ellip(x - 0.03, y, z, 0.032, 0.036, 0.04),
    }[name];
  return lump(f, [0.15, 0.13, 0.04], 0.0072, {
    seed: 44 + MOUTHS.indexOf(name),
    thumbs: 3,
    deep: 0.004,
    wide: 0.05,
    lump: 0.003,
    slow: 8,
  });
}
function mouths(face, pale, red) {
  const g = G(face, 0.05, -0.16, 0.452, 0, 0, 0, 'mouth');
  for (const name of MOUTHS) {
    const one = put(g, mouth(name), pale, 0, 0, 0, 0, 0, 0, { name, off: name !== 'smile' });
    if (name === 'grin')
      put(
        one,
        lump(
          (x, y, z) =>
            smax(
              ellip(x - 0.015, y + 0.055, z, 0.062, 0.032, 0.022),
              ellip(x, y - 0.035, z, 0.115, 0.108, 0.06),
              0.01,
            ),
          [0.08, 0.05, 0.03],
          0.0075,
          { seed: 60, thumbs: 1, deep: 0.003, wide: 0.05, lump: 0.002 },
          [0.015, -0.055, 0],
        ),
        red,
        0,
        0,
        0.022,
      );
  }
}

function fetch() {
  const m = {
    ivory: clay('#cfc49c', { tone2: '#a9875a', marble: 0.4 }),
    cream: clay('#ecd9ab', { tone2: '#c79b62', marble: 0.3 }),
    teal: clay('teal', { tone2: TONE.sea, marble: 0.4 }),
    sea: clay('sea', { tone2: TONE.teal, marble: 0.4 }),
    black: clay('black', { gloss: 0.6, soft: 0.05, rough: 0.62, shine: 0.02, tone2: '#24222a', print: 0.8 }),
    pale: clay('pale', { print: 0.6, marble: 0.1 }),
    orange: clay('orange', { tone2: '#c23c0e' }),
    nose: clay('nose', { gloss: 0.6, tone2: '#1c2526' }),
    wire: stuff('metal', TONE.wire, { rough: 0.34, metal: 1 }),
  };
  const all = G(null, 0, 0, 0, 0, 0, 0, 'fetch'),
    body = G(all, 0, 0, 0, 0, 0, 0, 'body'),
    head = G(body, 0, 0, 0, 0, 0, 0, 'head');
  // the shoulders have a hollow of their own in the trunk, so that they lie in it and not on it
  const shoulder = (x, y, z) => ellip(x, y, z, 0.075, 0.135, 0.13),
    bed = (x, y, z) => shoulder(Math.abs(x) - 0.2, y + 0.06, z - 0.31) - 0.007,
    trunk = (x, y, z) => smax(rbox(x, y, z, 0.255, 0.235 - 0.03 * z, 0.5, 0.2), -bed(x, y, z), 0.018);
  put(body, lump(trunk, [0.29, 0.28, 0.53], 0.017, { seed: 51, thumbs: 11, deep: 0.02 }), m.teal);
  put(
    body,
    lump(
      (x, y, z) =>
        smax(trunk(x * 0.97, y * 0.97 - 0.012, z) - 0.022, 0.045 + 0.05 * Math.sin(z * 5 + 1) - y, 0.03),
      [0.31, 0.3, 0.55],
      0.0165,
      { seed: 52, thumbs: 9, deep: 0.014 },
    ),
    m.ivory,
  );
  for (const s of [-1, 1])
    put(
      body,
      lump(
        (x, y, z) =>
          smin(rbox(x, y, z, 0.03, 0.1, 0.036, 0.022), rbox(x, y, z, 0.03, 0.036, 0.1, 0.022), 0.01),
        [0.04, 0.12, 0.12],
        0.009,
        { seed: 53 + s, thumbs: 3, deep: 0.006, wide: 0.05, lump: 0.004 },
      ),
      m.cream,
      s * 0.262,
      -0.03,
      -0.27,
    );

  // the head: a box, a cap, a hollow with a screen, a snout with a mouth cut into it by a thumb nail
  const face = G(head, 0, 0.24, 0.04, 0, 0, 0, 'face'),
    frame = (x, y) => rbox(x, y, 0, 0.245, 0.15, 1, 0.07);
  const skull = (x, y, z) =>
    smax(
      rbox(x, y, z, 0.295 + 0.02 * y, 0.275, 0.255, 0.16),
      -smax(frame(x, y - 0.05) - 0.006, 0.2 - z, 0.015),
      0.02,
    );
  put(
    face,
    lump(skull, [0.33, 0.3, 0.29], 0.0135, { seed: 61, thumbs: 11, deep: 0.014, wide: 0.12, lump: 0.01 }),
    m.ivory,
  );
  put(
    face,
    lump(
      (x, y, z) =>
        smax(frame(x, y - 0.05) + 0.003, Math.abs(z - 0.205) - 0.035 - 0.012 * (1 - (x * x) / 0.05), 0.02),
      [0.26, 0.17, 0.06],
      0.011,
      { seed: 62, thumbs: 4, deep: 0.004, wide: 0.1, lump: 0.004 },
      [0, 0.05, 0.205],
    ),
    m.black,
  );
  put(
    face,
    lump(
      (x, y, z) => smax(rbox(x, y, z, 0.275, 0.09, 0.235, 0.08), -0.01 - y, 0.03),
      [0.3, 0.12, 0.27],
      0.014,
      { seed: 63, thumbs: 6, deep: 0.012, wide: 0.1 },
    ),
    m.cream,
    0,
    0.225,
    0,
  );
  // three snouts: shut, open for a pant or a word, and pulled up round something carried
  const snout = (open) => (x, y, z) => {
    let d = rbox(x, y + open * 0.012, z, 0.185, 0.125 + open * 0.02, 0.2, 0.1);
    const smile = -0.045 + 0.55 * x * x - 0.36 * (z - 0.12); // the cut, which goes up at the back: a smile
    d = smax(
      d,
      -Math.max(Math.abs(y - smile + open * 0.03) - 0.011 - open * 0.052 * clamp((z + 0.02) * 6), 0.02 - z),
      0.022,
    );
    return d;
  };
  const jaws = G(face, 0, -0.17, 0.33, 0, 0, 0, 'mouth');
  for (const [name, open] of [
    ['shut', 0],
    ['open', 1],
  ]) {
    const one = put(
      jaws,
      lump(snout(open), [0.21, 0.18, 0.23], 0.0105, {
        seed: 64,
        thumbs: 6,
        deep: 0.012,
        wide: 0.1,
        lump: 0.008,
      }),
      m.cream,
      0,
      0,
      0,
      0,
      0,
      0,
      { name, off: !!open },
    );
    if (open)
      put(
        one,
        lump(
          (x, y, z) => rbox(x, y, z, 0.075, 0.016, 0.13, 0.016) + 0.02 * Math.max(0, z),
          [0.09, 0.03, 0.15],
          0.009,
          { seed: 59, thumbs: 3, deep: 0.004, wide: 0.05, lump: 0.004 },
        ),
        clay('#d2452e', { gloss: 0.5, print: 0.5 }),
        0,
        -0.115,
        0.085,
        0.16,
        0,
        0,
      );
  }
  put(
    face,
    lump(
      (x, y, z) =>
        smin(ellip(x, y, z, 0.082, 0.056, 0.06), ellip(x, y + 0.03, z + 0.01, 0.045, 0.045, 0.04), 0.03),
      [0.1, 0.09, 0.07],
      0.009,
      { seed: 65, thumbs: 2, deep: 0.005, wide: 0.05, lump: 0.004 },
    ),
    m.nose,
    0,
    -0.085,
    0.515,
  );
  // one ear up, one ear that gave up
  const flap = (bend, seed) =>
    lump(
      (x, y, z) => {
        const t = clamp(-y / 0.42),
          X = x - bend * t * t;
        return smax(
          Math.abs(X) - 0.042 + 0.012 * t,
          ellip(0, y + 0.19, z, 0.2, 0.235, 0.135 + 0.03 * t),
          0.045,
        );
      },
      [0.2, 0.26, 0.19],
      0.0125,
      { seed, thumbs: 5, deep: 0.012, wide: 0.09, lump: 0.008 },
      [bend * 0.4, -0.2, 0],
    );
  put(face, flap(0.07, 67), m.sea, 0.315, 0.235, -0.03, -0.12, 0, 0.22, { name: 'earL' });
  put(face, flap(-0.1, 68), m.sea, -0.27, 0.2, -0.06, 0.1, -0.2, -2.6, { name: 'earR' });
  put(
    face,
    roll(
      [
        [0.09, 0.27, -0.02],
        [0.1, 0.38, -0.02],
        [0.07, 0.48, -0.01],
      ],
      0.016,
      { sides: 10, bumps: 0.02, ends: false },
    ),
    m.wire,
  );
  put(
    face,
    lump((x, y, z) => rbox(x, y, z, 0.064, 0.064, 0.064, 0.032), [0.08, 0.08, 0.08], 0.009, {
      seed: 70,
      thumbs: 4,
      deep: 0.009,
      wide: 0.05,
      lump: 0.006,
    }),
    m.orange,
    0.065,
    0.53,
    0,
    0.2,
    0.4,
    0.2,
  );
  eyes(face, m.pale, 0.67, -0.042, 0.098, 0.075, 0.252);
  put(
    body,
    lump((x, y, z) => ring(x, y, z, 0.2, 0.05), [0.27, 0.07, 0.27], 0.012, {
      seed: 75,
      thumbs: 6,
      deep: 0.009,
      wide: 0.08,
      lump: 0.008,
    }),
    m.orange,
    0,
    0,
    0,
    0,
    0,
    0,
    { name: 'collar' },
  );
  put(
    body,
    lump((x, y, z) => rod(x, y, z, [0, -0.14, 0], [0, 0.12, 0], 0.18, 0.16), [0.2, 0.34, 0.2], 0.016, {
      seed: 76,
      thumbs: 4,
      deep: 0.012,
    }),
    m.teal,
    0,
    0,
    0,
    0,
    0,
    0,
    { name: 'neck' },
  );
  // shoulders, pushed well into the trunk, and thighs
  for (const s of [-1, 1]) {
    put(
      body,
      lump(shoulder, [0.09, 0.15, 0.15], 0.0125, { seed: 188 + s, thumbs: 4, deep: 0.01, wide: 0.08 }),
      m.ivory,
      s * 0.2,
      -0.06,
      0.31,
    );
    put(
      all,
      lump((x, y, z) => ellip(x, y, z, 0.12, 0.21, 0.22), [0.14, 0.23, 0.24], 0.015, {
        seed: 196 + s,
        thumbs: 5,
      }),
      m.ivory,
      0,
      0,
      0,
      0,
      0,
      0,
      { name: s < 0 ? 'thighR' : 'thighL' },
    );
  }
  const feet = [paw(192), paw(194)];
  ['frontR', 'frontL', 'backR', 'backL'].forEach((name, i) =>
    put(all, feet[i % 2], m.cream, 0, 0, 0, 0, 0, 0, { name }),
  );
  put(
    all,
    lump((x, y, z) => rbox(x, y, z, 0.07, 0.085, 0.07, 0.035), [0.09, 0.1, 0.09], 0.01, {
      seed: 202,
      thumbs: 4,
      deep: 0.01,
      wide: 0.06,
      lump: 0.007,
    }),
    clay('#a9dcb8', { tone2: '#4aa186' }),
    0,
    0,
    0,
    0,
    0,
    0,
    { name: 'tip' },
  );
  return { all };
}
const paw = (seed) =>
  lump(
    (x, y, z) => {
      let d = smax(ellip(x, y - 0.03, z - 0.03, 0.115, 0.105, 0.155), -0.045 - y, 0.03);
      for (const k of [-1, 1])
        d = smax(d, -rod(x, y, z, [k * 0.038, 0.11, 0.12], [k * 0.042, -0.05, 0.21], 0.011, 0.013), 0.02);
      return d;
    },
    [0.14, 0.13, 0.2],
    0.0105,
    { seed, thumbs: 3, deep: 0.009, wide: 0.07, lump: 0.007 },
    [0, 0.03, 0.03],
  );
// both of them, in one box
export function crew() {
  const g = G(null),
    { k } = fine;
  fine.k = k * 1.22; // their prints are in the paint, so they can do with less
  g.add(botch().all, fetch().all);
  fine.k = k;
  return g;
}
