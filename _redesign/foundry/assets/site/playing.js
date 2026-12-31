/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played with hot iron in a hollow of the sand: the letters are castings that drop in white and bounce red, the army is
// of small iron men, the ball is a drop that never cools, and what is poured is shot. The toys bring the rules. All shapes
// come from one small sheet, kept as distances so that they are sharp at every size.
import { toyFor } from './toys/toy.js';
import { GUEST, HAND } from './toys/fall.js';
import { COIN, RUNNER } from './toys/crowd.js';
import { BALL, PADDLE, SHARD, TRAIL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { hollow } from './hollow.js';
import { BLOB, CAST, FIELD, PICTURE } from './bits.js';
import { PI, TAU, cos, max, min, sin } from './paintbox.js';

const COLS = 8,
  ROWS = 4,
  CELL = 64,
  FACE = "'Passion One'";
const LETTER = 0, // to 7
  MAN = 8, // and 9
  DISC = 10,
  CLINK = 11,
  PIECE = 12,
  PALM = 13,
  RING = 14,
  FIZZ = 15,
  SIGN = 16; // to 23, two squares each
const cell = (i, wide = 1) => {
  const [x, y] = [i % COLS, Math.floor(i / COLS)];
  return [(x + 0.01) / COLS, (y + 0.01) / ROWS, (x + wide - 0.01) / COLS, (y + 0.99) / ROWS];
};

// Fizz, a penguin, in a hard hat
function fizz(c) {
  const oval = (x, y, a, b, colour, turn = 0) => {
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(x, y, a, b, turn, 0, TAU);
    c.fill();
  };
  oval(-15, 28, 8, 4, '#ff9a2e');
  oval(11, 28, 8, 4, '#ff9a2e');
  oval(-21, 6, 6, 15, '#1d2440', 0.4);
  oval(21, 6, 6, 15, '#1d2440', -0.4);
  oval(0, 3, 21, 26, '#26304f');
  oval(0, 9, 14.5, 18, '#fff4de');
  oval(-7, -9, 7.5, 8, '#fff4de');
  oval(7, -9, 7.5, 8, '#fff4de');
  oval(-6, -9, 3, 4, '#10131f');
  oval(6, -9, 3, 4, '#10131f');
  oval(0, -2, 6, 3.6, '#ffa436');
  c.fillStyle = '#ffd23c';
  c.beginPath();
  c.arc(0, -16, 15, PI, 0);
  c.lineTo(20, -16);
  c.lineTo(20, -12.5);
  c.lineTo(-20, -12.5);
  c.lineTo(-20, -16);
  c.fill();
  oval(0, -22, 4, 4, '#fffbe6');
}

export function playing(kit, { level }) {
  const { gl } = kit,
    atlas = kit.texture(),
    field = kit.texture(false, gl.NEAREST);
  let toy = null,
    room = null,
    held = '',
    shown = 0;

  function* sheet(letters, signs) {
    const mid = (i, work) => (c) => {
      c.save();
      c.translate(((i % COLS) + 0.5) * CELL, (Math.floor(i / COLS) + 0.5) * CELL);
      work(c);
      c.restore();
    };
    const text =
      (q, size, x = 0) =>
      (c) => {
        c.textAlign = 'center';
        c.font = `900 ${size}px ${FACE}`;
        const m = c.measureText(q);
        c.font = `900 ${size * min(1, (size * 1.02) / m.width)}px ${FACE}`;
        const n = c.measureText(q);
        c.fillText(q, x, (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2);
      };
    const man = (go) => (c) => {
      c.lineWidth = 8.5;
      const limb = (...p) => (c.beginPath(), p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), c.stroke()); // prettier-ignore
      c.beginPath();
      c.arc(0, -17, 8.5, 0, TAU);
      c.fill();
      c.lineWidth = 13;
      limb([0, -4], [0, 5]);
      c.lineWidth = 6.5;
      limb([-4, 8], [-5 - 5 * go, 17], [-4 - 9 * go, 26]);
      limb([4, 8], [5 + 3 * go, 16], [6 - 1 * go, 26]);
      limb([-6, -5], [-13, 1 + 5 * go]);
      limb([6, -5], [13, 1 - 5 * go]);
    };
    const draw = (c) => {
      letters.forEach((q, i) =>
        mid(LETTER + i, (c) => {
          c.beginPath();
          c.roundRect(-27, -27, 54, 54, 11);
          c.fill();
          c.globalCompositeOperation = 'destination-out';
          if (q) text(q, 48)(c);
          c.globalCompositeOperation = 'source-over';
        })(c),
      );
      mid(MAN, man(1))(c);
      mid(MAN + 1, man(-1))(c);
      mid(DISC, (c) => (c.beginPath(), c.arc(0, 0, 25, 0, TAU), c.fill()))(c);
      mid(CLINK, (c) => {
        c.beginPath();
        [[-6, -27], [14, -23], [26, -4], [20, 19], [-2, 27], [-22, 17], [-26, -8]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); // prettier-ignore
        c.fill();
      })(c);
      mid(PIECE, (c) => (c.beginPath(), c.moveTo(-20, 14), c.lineTo(4, -22), c.lineTo(20, 16), c.fill()))(c);
      mid(PALM, (c) => {
        c.beginPath();
        c.roundRect(-16, -2, 30, 27, 9);
        c.fill();
        [[-13, -14], [-5, -24], [3, -13], [10, -9]].forEach(([x, y], i) => (c.beginPath(), c.roundRect(x - 3.6, y, 7.4, 22, 3.6), i === 1 || c.globalAlpha, c.fill())); // prettier-ignore
      })(c);
      mid(RING, (c) => {
        c.lineWidth = 6;
        c.beginPath();
        c.arc(0, 0, 24, 0, TAU);
        c.stroke();
      })(c);
      // the last one says nothing: a plain bar
      [...signs, ...Array(4)]
        .slice(0, 3)
        .concat('')
        .forEach((q, i) =>
          mid(SIGN + i * 2, (c) => {
            c.translate(CELL / 2, 0);
            c.beginPath();
            c.roundRect(-59, -27, 118, 54, 9);
            c.fill();
            c.globalCompositeOperation = 'destination-out';
            if (q) text(q, 50)(c);
            c.globalCompositeOperation = 'source-over';
          })(c),
        );
    };
    const cut = yield* hollow(
      draw,
      COLS * CELL,
      ROWS * CELL,
      COLS * ROWS * CELL * CELL * (level === 'full' ? 4 : 1),
    );
    const canvas = Object.assign(document.createElement('canvas'), { width: cut.w, height: cut.h }),
      c = canvas.getContext('2d', { willReadFrequently: true });
    c.scale(cut.w / COLS / CELL, cut.h / ROWS / CELL);
    mid(FIZZ, fizz)(c);
    const { data } = c.getImageData(0, 0, cut.w, cut.h),
      [w1, h1] = [cut.w / COLS, cut.h / ROWS];
    for (let i = 0; i < cut.data.length; i++) {
      const x = i % cut.w,
        y = Math.floor(i / cut.w);
      if (Math.floor(x / w1) === FIZZ % COLS && Math.floor(y / h1) === Math.floor(FIZZ / COLS)) continue;
      data[i * 4 + 3] = max(0, min(255, 127.5 - (cut.data[i] / (CELL * 0.3)) * 255));
    }
    yield;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cut.w, cut.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  }
  let signs = [];
  const sign = (text) => {
    const i = signs.indexOf(text);
    return cell(SIGN + max(0, i) * 2, 2);
  };
  return {
    bar: cell(SIGN + 6, 2),
    look: { atlas, field, cells: [1, 1] },
    get toy() {
      return toy;
    },
    // the shapes that every app needs, once
    *make(list) {
      const letters = (list.find((a) => a.motion === 'pop')?.spell?.[1] ?? '').toUpperCase().slice(0, 8);
      const crowd = list.find((a) => a.motion === 'attract');
      signs = crowd ? [...new Set(toyFor(crowd, { seed: 3 }).gates.map((g) => g.text).concat(['+10', 'x3', '−8', '+2']))].slice(0, 3) : []; // prettier-ignore
      yield* sheet([...letters], signs);
    },
    fit(r) {
      room = r;
      toy?.fit([r.w, r.h]);
    },
    change(app) {
      shown = 0;
      toy = app ? toyFor(app, { room: [room.w, room.h], level: level === 'full' ? 'full' : 'light', seed: 11, after: toy ?? undefined }) : null; // prettier-ignore
    },
    settle: () => toy?.settle(),
    // the room is given on the page. Below zero is outside
    tap(x, y) {
      const [u, v] = [(x - room.x) / room.w, (y - room.y) / room.h];
      if (!toy || u < 0 || v < 0 || u > 1 || v > 1) return false;
      toy.tap(u, v);
      return true;
    },
    step(dt, progress, speed, fly, e) {
      if (!toy) return;
      shown += dt;
      toy.go(progress, speed);
      toy.step(dt);
      for (const q of toy.events) {
        const [x, y] = [room.x + q.x * room.w, -room.y - q.y * room.h];
        const big =
          { pop: 34, fling: 24, shatter: 9, gate: 10, land: 5, bounce: 2, slide: 0, pour: 0, pull: 6 }[
            q.what
          ] ?? 0;
        if (big) fly.burst(x, y, 4, { n: Math.round(big * (0.5 + 0.5 * min(4, q.power))), speed: 260 + 60 * min(4, q.power), to: [0, 0.5, 0.35], wild: 0.9, e, flakes: big > 20 ? 8 : 0 }); // prettier-ignore
      }
    },
    draw(bits, e) {
      if (!toy) return;
      const { name, bodies: b } = toy,
        z = 2 * e,
        X = (x) => room.x + x * room.w,
        Y = (y) => -room.y - y * room.h;
      if (name === 'grains') {
        const { field: cells, cols, rows } = toy;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, field);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        if (held !== `${cols} ${rows}`)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, cells); // prettier-ignore
        else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, cells);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        held = `${cols} ${rows}`;
        this.look.cells = [cols, rows];
        bits.put(FIELD, X(0.5), Y(0.5), z, room.w / 2, room.h / 2, 0, 1, 1, 0, [0, 0, 1, 1]);
      }
      if (name === 'rim') {
        const { x, y, r } = toy.ring,
          { angle, half } = toy.paddle;
        bits.put(
          CAST,
          X(x),
          Y(y),
          z,
          r * room.h * 1.33,
          r * room.h * 1.33,
          0,
          0.42 + 0.5 * toy.flash,
          1,
          0,
          cell(RING),
        );
        for (let i = -2; i < 3; i++) {
          const a = angle + (i / 2.5) * half;
          bits.put(CAST, X(x) + cos(a) * r * room.h, Y(y) - sin(a) * r * room.h, z + 3 * e, 0.05 * room.h, 0.05 * room.h, 0, 0.86, 1, 0.3, cell(DISC)); // prettier-ignore
        }
      }
      for (let i = 0; i < b.length; i += NUMBERS) {
        const x = X(b[i]),
          y = Y(b[i + 1]),
          turn = -b[i + 2],
          r = (b[i + 3] * room.h) / 2,
          is = Math.round(b[i + 4]),
          life = b[i + 5],
          who = toy.who[i / NUMBERS],
          own = (who * 0.37) % 1;
        if (name === 'fall') {
          if (is === HAND) bits.put(CAST, x, y, z + 9 * e, r * 1.2, r * 1.2, 0, 0.98, life, own, cell(PALM));
          else if (is === GUEST)
            bits.put(PICTURE, x, y, z + 5 * e, r * 1.25, r * 1.25, turn, 1, 1, 0, cell(FIZZ));
          else bits.put(CAST, x, y, z, r * 1.17, r * 1.17, turn, 0.7 + 0.32 * max(0, life), 1, own, cell(is));
        } else if (name === 'crowd') {
          if (is === RUNNER)
            bits.put(CAST, x, y, z + (3 - 3 * b[i + 1]) * e, r * 1.15, r * 1.15, turn, 0.72 + 0.16 * own, 1, own, cell(MAN + (Math.floor(toy.age * 9 + who * 0.7) & 1))); // prettier-ignore
          else if (is === COIN)
            bits.put(CAST, x, y, z, r * 1.1 * max(0.2, Math.abs(cos(b[i + 2]))), r * 1.1, 0, 0.98, 1, own, cell(DISC)); // prettier-ignore
          else {
            const g = toy.gates.find((q) => q.who === who);
            if (g) bits.put(CAST, x, y, z, (g.wide * room.w) / 2, r * 1.16, 0, g.good ? 0.9 + 0.12 * life : 0.56, 1, own, sign(g.text)); // prettier-ignore
          }
        } else if (name === 'rim') {
          if (is === BALL) {
            bits.put(BLOB, x, y, z + 2 * e, r * 5, r * 5, 0, 0.95, 0.8);
            bits.put(CAST, x, y, z + 4 * e, r * 1.3, r * 1.3, 0, 1.12, 1, own, cell(DISC));
          } else if (is === TRAIL) bits.put(BLOB, x, y, z + 1 * e, r * 1.7, r * 1.7, 0, 0.6 + 0.4 * life, life * 0.7);
          else if (is !== PADDLE) bits.put(CAST, x, y, z, r * (is === SHARD ? 1.2 : 1.35), r * (is === SHARD ? 1.2 : 1.35), turn, is === SHARD ? 0.5 + 0.4 * life : life < 0.8 ? 0.74 : 0.5, is === SHARD ? min(1, life * 2) : 1, own, cell(is === SHARD ? PIECE : CLINK)); // prettier-ignore
        } else bits.put(BLOB, x, y, z, max(2.6 * e, r * 2.6), max(2.6 * e, r * 2.6), 0, 1, 1);
      }
    },
  };
}
