/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps as a shadow play: small paper things on the wire beside the flame, and as large as the room on the wall.
// The toys bring rules and numbers. Here they get their paper.
import { toyFor } from './toys/toy.js';
import { GUEST, HAND as WAITS } from './toys/fall.js';
import { COIN, RUNNER } from './toys/crowd.js';
import { BALL, CRYSTAL, PADDLE, TRAIL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { PI, TAU, abs, bloom, cos, sin, wash } from './paintbox.js';
import { CARD, FILM, card, cut, drop, film, hang, outline, piece, round, sickle } from './knife.js';
import { letters } from './hand.js';

const T = 60, // units of a letter's card
  WHITE = '#fffbe2',
  POWDER = [FILM.gold, FILM.crimson, FILM.jade, FILM.blue].map((c) =>
    [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  );

const tile = (text, bright) => (c) => {
  // a leaf of card, with the letter cut out and film behind it
  const h = T / 2 - 3;
  if (!bright) {
    card(c, outline([[-h, -h + 7], [-h + 7, -h], [h - 7, -h], [h, -h + 7], [h, h - 7], [h - 7, h], [-h + 7, h], [-h, h - 7]], true, 0.12)); // prettier-ignore
    c.fillStyle = CARD;
    for (const s of [-1, 1]) c.fill(round(s * h, 0, 5, 7));
  }
  c.strokeStyle = bright ? WHITE : FILM.amber;
  if (text) letters(c, text, 0, 0, T * 0.7, T * 0.72);
  else {
    c.fillStyle = c.strokeStyle;
    c.fill(round(0, 0, 13));
  }
};
const runner = (legs) => (c) => {
  // two poses are enough for somebody so small
  for (const s of [-1, 1]) {
    card(c, outline([[s * 4 - 4, 6], [s * 4 + 4, 6], [s * (legs ? 13 : 4) + 4, 22], [s * (legs ? 15 : 5) + 8, 28, 1], [s * (legs ? 13 : 4) - 4, 27, 1]])); // prettier-ignore
    card(
      c,
      outline([
        [s * 5, -8],
        [s * 9, -9],
        [s * 17, legs ? 2 : -14],
        [s * 12, legs ? 4 : -13],
      ]),
    );
  }
  film(
    c,
    outline([
      [-9, -10],
      [9, -10],
      [11, 4],
      [7, 12],
      [-7, 12],
      [-11, 4],
    ]),
    FILM.jade,
    3.4,
  );
  film(c, round(0, -18, 8.6), FILM.gold, 3.4);
  card(
    c,
    outline([
      [-10, -21],
      [0, -31, 1],
      [10, -21],
      [0, -24],
    ]),
  );
};
const penguin = (c) => {
  // whoever drops the letters: black card, a white shirt, a scarf
  for (const s of [-1, 1]) {
    film(
      c,
      outline([
        [s * 3, 24, 1],
        [s * 13, 24, 1],
        [s * 15, 30],
        [s * 1, 30],
      ]),
      FILM.amber,
      2,
    );
    card(
      c,
      outline([
        [s * 11, -6],
        [s * 23, 8],
        [s * 20, 14, 1],
        [s * 11, 9],
      ]),
    );
  }
  card(
    c,
    outline([
      [0, -33],
      [11, -29],
      [13, -16],
      [17, 4],
      [13, 25],
      [-13, 25],
      [-17, 4],
      [-13, -16],
      [-11, -29],
    ]),
  );
  film(
    c,
    outline([
      [0, -5],
      [9, 0],
      [11, 12],
      [7, 21],
      [-7, 21],
      [-11, 12],
      [-9, 0],
    ]),
    WHITE,
    0,
  );
  film(
    c,
    outline([
      [-13, -11],
      [13, -11],
      [12, -5],
      [-12, -5],
    ]),
    FILM.crimson,
    1.6,
  );
  for (const s of [-1, 1]) film(c, round(s * 5, -22, 3.4), WHITE, 0);
  film(
    c,
    outline([
      [-5, -18, 1],
      [5, -18, 1],
      [0, -11, 1],
    ]),
    FILM.amber,
    0,
  );
};
const coin = (c) => {
  film(c, round(0, 0, 13), FILM.gold, 4);
  c.fillStyle = CARD;
  c.fillRect(-4, -4, 8, 8);
};
const gate = (text, good) => (c) => {
  // two posts and a board: 100 wide, 70 high, and it stands on 0
  card(c, outline([[-50, 0, 1], [-50, -58, 1], [-58, -66, 1], [58, -66, 1], [50, -58, 1], [50, 0, 1], [43, 0, 1], [43, -30, 1], [-43, -30, 1], [-43, 0, 1]])); // prettier-ignore
  film(
    c,
    outline([
      [-42, -58, 1],
      [42, -58, 1],
      [42, -30, 1],
      [-42, -30, 1],
    ]),
    good ? FILM.jade : FILM.crimson,
    3,
  );
  c.strokeStyle = WHITE;
  letters(c, text, 0, -44, 21, 72);
  for (let x = -36; x <= 36; x += 12)
    film(c, drop(x, -29, 12, 3.4, PI / 2), good ? FILM.leaf : FILM.amber, 1.6);
};
const magnet = (c) => {
  const p = new Path2D();
  p.arc(0, 0, 24, PI, TAU);
  p.lineTo(24, 24);
  p.lineTo(10, 24);
  p.lineTo(10, 0);
  p.arc(0, 0, 10, TAU, PI, true);
  p.lineTo(-10, 24);
  p.lineTo(-24, 24);
  p.closePath();
  film(c, p, FILM.crimson, 4);
  for (const s of [-1, 1]) film(c, outline([[s * 10, 14, 1], [s * 24, 14, 1], [s * 24, 25, 1], [s * 10, 25, 1]]), WHITE, 3); // prettier-ignore
};
const bar = (colour, comb) => (c) => {
  // a strip of card. The sheets bend it into a part of a ring
  if (comb) for (let x = -46; x <= 46; x += 11.5) card(c, sickle(x, -3, x + 7, -14, 2, 2.6));
  film(
    c,
    outline([
      [-50, -5, 1],
      [50, -5, 1],
      [50, 5, 1],
      [-50, 5, 1],
    ]),
    colour,
    4,
  );
};
const crescent = (c) => film(c, outline([[-50, 6, 1], [-25, -4], [0, -8], [25, -4], [50, 6, 1], [25, 7], [0, 7], [-25, 7]]), WHITE, 4.6); // prettier-ignore
const mica = (cracked) => (c) => {
  const p = outline([
    [0, -21, 1],
    [16, -9, 1],
    [16, 10, 1],
    [0, 21, 1],
    [-16, 10, 1],
    [-16, -9, 1],
  ]);
  film(c, p, wash(c, -16, -20, 16, 20, FILM.sea, FILM.blue, FILM.violet), 4);
  c.strokeStyle = cracked ? WHITE : CARD;
  c.lineWidth = cracked ? 3.4 : 2.4;
  c.beginPath();
  if (cracked)
    for (const [x, y] of [[-12, -12], [4, -5], [-3, 4], [11, 12]]) c.lineTo(x, y); // prettier-ignore
  else {
    c.moveTo(0, -21);
    c.lineTo(0, 21);
    c.moveTo(-16, -9);
    c.lineTo(16, 10);
    c.moveTo(16, -9);
    c.lineTo(-16, 10);
  }
  c.stroke();
};
const splinter = (c) =>
  film(
    c,
    outline([
      [-9, 6, 1],
      [2, -10, 1],
      [9, 7, 1],
    ]),
    FILM.blue,
    2.6,
  );
const spark = (c) => {
  for (let i = 0; i < 8; i++) film(c, drop(9 * cos((i / 8) * TAU), 9 * sin((i / 8) * TAU), 18, 4.4, (i / 8) * TAU + 0.5), i % 2 ? FILM.crimson : FILM.amber, 2.2); // prettier-ignore
  film(c, round(0, 0, 11), bloom(c, 0, 0, 12, WHITE, WHITE, FILM.gold), 3);
};
const dot = (colour) => (c) => film(c, round(0, 0, 7), colour, 1.6);
const finger = (c) => {
  // the hand that waits: a cut-out hand that points down
  const p = outline([
    [-6, 26],
    [-6, 2],
    [-13, 6],
    [-17, -2],
    [-9, -16],
    [-8, -27, 1],
    [13, -27, 1],
    [15, -8],
    [12, 2],
    [6, 4],
    [5, 26],
  ]);
  film(c, p, WHITE, 4.4);
};
const floor = (c) => {
  // the wheel's rim, with a frill below
  for (let x = -144; x < 150; x += 16)
    film(c, drop(x + 8, 6, 20, 5.4, PI / 2), x % 32 ? FILM.crimson : FILM.gold, 2.6);
  card(
    c,
    outline([
      [-152, -3, 1],
      [152, -3, 1],
      [152, 7, 1],
      [-152, 7, 1],
    ]),
  );
};
const trough = (c) => {
  // what the powder lies in, for a room of 200 by 200
  film(c, outline([[-106, -20], [-114, -30], [-106, -40], [-96, -26], [-96, 101, 1], [96, 101, 1], [96, -26], [106, -40], [114, -30], [106, -20], [106, 112, 1], [-106, 112, 1]]), CARD, 2); // prettier-ignore
  cut(c, () => {
    for (let x = -92; x <= 92; x += 23) c.fill(round(x, 106.5, 2.7));
  });
};

export function theatre(kit, S, how, said) {
  const { gl } = kit;
  let P,
    toy = null,
    room = { x: 0, y: 0, w: 200, h: 200 }, // the free part of the wall: its middle, in units from the middle of its quarter
    box = room, // and what the toy has of it
    sand = null,
    pixels = null;

  // The road of the crowd comes down to your feet: only its far part is on the wall
  function place() {
    const long = toy?.name === 'crowd' ? 1.75 : 1;
    box = { ...room, h: room.h * long, y: room.y + (room.h * (long - 1)) / 2 };
  }
  function write() {
    if (!toy || !P) return;
    const names = toy.letters ?? toy.gates?.map((g) => g.text) ?? [];
    for (let i = 0; i < 8; i++) {
      if (toy.letters) {
        P.tiles[i].again(shift(tile(names[i] ?? '', false)));
        P.bright[i].again(shift(tile(names[i] ?? '', true)));
      } else if (toy.gates?.[i]) P.gates[i].again(shift(gate(names[i], toy.gates[i].good), 0, -31));
    }
  }
  // what is painted again keeps the pin of the first time
  const shift =
    (draw, x = 0, y = 0) =>
    (c) => {
      c.translate(-x, -y);
      c.lineJoin = c.lineCap = 'round';
      draw(c);
    };
  const X = (x) => box.x + (x - 0.5) * box.w,
    Y = (y) => box.y + (y - 0.5) * box.h;

  function body(b, i, kind, who, time, was) {
    const x = X(b[i]),
      y = Y(b[i + 1]),
      turn = b[i + 2],
      size = b[i + 3] * box.h,
      is = Math.round(b[i + 4]),
      life = b[i + 5];
    if (size <= 0) return;
    if (kind === 'fall') {
      if (is === WAITS) hang(S, P.finger, x, y - size * 0.2, 0, { size: size / 50, alpha: life });
      else if (is === GUEST) hang(S, P.guest, x, y, turn, { size: size / 46 });
      else {
        hang(S, P.tiles[is], x, y, turn, { size: size / T, alpha: was ? life : 1 });
        if (life > 0.02 && !was) hang(S, P.bright[is], x, y, turn, { size: size / T, alpha: life });
      }
    } else if (kind === 'crowd') {
      if (is === RUNNER) {
        const seen = Math.min(1, (1.05 - b[i + 1]) * 9);
        if (seen > 0) hang(S, P.runner[Math.floor(time * 7 + who * 0.37) % 2], x, y, turn, { size: (size / 56) * 1.7, alpha: seen, flip: who % 2 > 0 }); // prettier-ignore
      } else if (is === COIN)
        hang(S, P.coin, x, y, 0, { size: size / 26, wide: Math.max(0.12, abs(cos(turn))), alpha: life });
      else if (!was) {
        const at = toy.gates.findIndex((g) => g.who === who),
          g = toy.gates[at];
        if (g) hang(S, P.gates[at], x, y + size / 2, 0, { size: size / 66, wide: (g.wide * box.w * 66) / (size * 106), alpha: 1 - 0.35 * life }); // prettier-ignore
      }
    } else if (kind === 'rim') {
      if (is === BALL) hang(S, P.spark, x, y, time * 5, { size: size / 20 });
      else if (is === TRAIL)
        hang(S, P.dots[0], x, y, 0, { size: (size / 14) * (0.4 + 0.6 * life), alpha: life * 0.8 });
      else if (is === CRYSTAL)
        hang(S, life < 0.8 ? P.cracked : P.mica, x, y, turn * 0.3 + who, { size: size / 36 });
      else if (is !== PADDLE) hang(S, P.splinter, x, y, turn, { size: (size / 14) * 1.3, alpha: life });
    } else hang(S, P.dots[(is + 3) % 4], x, y, 0, { size: size / 10, alpha: was ? life : 1 });
  }

  return {
    get kind() {
      return toy?.name ?? '';
    },
    get box() {
      return box;
    },
    *cut() {
      const all = {};
      const some = function* (name, n, make) {
        all[name] = [];
        for (let i = 0; i < n; i++) {
          all[name].push(make(i));
          if (i % 4 === 3) yield;
        }
      };
      const box1 = [-T / 2, -T / 2, T / 2, T / 2];
      yield* some('tiles', 8, () => piece(S, box1, tile('', false), { fine: 1.3 }));
      yield* some('bright', 8, () => piece(S, box1, tile('', true), { fine: 1.3 }));
      yield* some('gates', 4, () => piece(S, [-60, -68, 60, 6], gate('', true), { fine: 1.3 }));
      yield* some('runner', 2, (i) => piece(S, [-20, -34, 24, 30], runner(!i)));
      yield* some('dots', 4, (i) => piece(S, [-9, -9, 9, 9], dot([FILM.gold, FILM.crimson, FILM.jade, FILM.blue][i]))); // prettier-ignore
      Object.assign(all, {
        guest: piece(S, [-26, -36, 26, 33], penguin),
        coin: piece(S, [-17, -17, 17, 17], coin),
        magnet: piece(S, [-28, -28, 28, 30], magnet),
        finger: piece(S, [-21, -31, 19, 30], finger),
      });
      yield;
      Object.assign(all, {
        hoop: piece(S, [-50, -8, 50, 16], (c) => (c.scale(1, -1), bar(FILM.amber, true)(c))),
        crescent: piece(S, [-54, -14, 54, 12], (c) => (c.scale(1, -1), crescent(c))),
        mica: piece(S, [-20, -25, 20, 25], mica(false)),
        cracked: piece(S, [-20, -25, 20, 25], mica(true)),
        splinter: piece(S, [-13, -14, 13, 11], splinter),
        spark: piece(S, [-32, -32, 32, 32], spark),
      });
      yield;
      all.floor = piece(S, [-154, -6, 154, 30], floor);
      all.trough = piece(S, [-118, -44, 118, 116], trough);
      yield;
      P = all;
      write();
    },
    change(app) {
      const after = toy;
      toy = app
        ? toyFor(app, { room: [room.w, room.h], level: how === 'full' ? 'full' : 'light', seed: 11, after })
        : null;
      place();
      toy?.fit([box.w, box.h]);
      write();
    },
    fit(to) {
      room = to;
      place();
      toy?.fit([box.w, box.h]);
    },
    settle() {
      toy?.settle(toy.name === 'crowd' && how !== 'full' ? 306 : undefined);
    },
    get pull() {
      const f = toy?.force;
      return f?.what === 'magnet' ? { x: X(f.x), y: Y(f.y), power: f.power } : null;
    },
    inside: (x, y) => !!toy && abs(x - box.x) < box.w * 0.54 && abs(y - box.y) < box.h * 0.56,
    tap: (x, y) => toy?.tap((x - box.x) / box.w + 0.5, (y - box.y) / box.h + 0.5),
    step(dt, progress, speed) {
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) said(e.what, X(e.x), Y(e.y), e.power, toy.name);
    },
    draw(time) {
      if (!toy || !P) return;
      const { x, y, w, h } = box,
        name = toy.name;
      if (name === 'fall') hang(S, P.floor, x, y + h / 2 + 3, 0, { wide: w / 300 });
      if (name === 'rim') {
        const r = toy.ring.r * h,
          n = 12,
          one = (TAU / n) * r;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + time * 0.1;
          S.put(P.hoop, x + cos(a) * r, y + sin(a) * r, {
            size: one / 100,
            tall: 100 / one,
            turn: a - PI / 2,
            bend: TAU / n,
          });
        }
        const { angle, half } = toy.paddle,
          long = 2 * half * r;
        S.put(P.crescent, x + cos(angle) * (r - 5), y + sin(angle) * (r - 5), { size: long / 104, tall: 130 / long, turn: angle - PI / 2, bend: 2 * half }); // prettier-ignore
      }
      if (name === 'grains') {
        hang(S, P.trough, x, y, toy.lean * 0.5, { size: h / 200, wide: w / h });
        powder();
        S.plate(sand, x - w / 2, y - h / 2, w, h, { alpha: 0.96, turn: toy.lean * 0.5 });
      }
      const b = toy.left;
      for (let i = 0; i < b.length; i += NUMBERS) body(b, i, toy.leftKind, i, time, true);
      const d = toy.bodies;
      for (let i = 0; i < d.length; i += NUMBERS) body(d, i, name, toy.who[i / NUMBERS], time, false);
      const f = toy.force;
      if (f?.what === 'magnet')
        hang(S, P.magnet, X(f.x), Y(f.y) - h * 0.12, PI + 0.15 * sin(time * 9), { size: h / 210 });
    },
  };

  // the heap of powder, one dot for each cell
  function powder() {
    const { cols, rows, field } = toy;
    if (!sand || sand.w !== cols || sand.h !== rows) {
      if (sand) kit.drop(sand);
      sand = { t: kit.texture(), w: cols, h: rows };
      pixels = new Uint8Array(cols * rows * 4);
    }
    for (let i = 0; i < field.length; i++) {
      const k = field[i],
        p = i * 4;
      if (!k || k === 255) pixels[p + 3] = pixels[p] = pixels[p + 1] = pixels[p + 2] = 0;
      else {
        // its upper edge is darker, so that the heap has an outline
        const edge = i >= cols && !field[i - cols] ? 0.2 : 0.86 + 0.14 * (((i * 7919) % 13) / 13),
          c = POWDER[(k + 3) % 4];
        pixels[p] = c[0] * edge;
        pixels[p + 1] = c[1] * edge;
        pixels[p + 2] = c[2] * edge;
        pixels[p + 3] = 255;
      }
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sand.t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  }
}
