/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first picture: a lock cut open. In the middle lies the barrel with the key in it. Above and below stands the housing with
// a spring and a driver for each pin. Everything here is measured in units of the key: its letters are about a hundred high.
import { rgb, GLASS } from './metal.js';
import { RAYS, BRUSHED, PEARLS } from './finish.js';
import { letters, pins, tooth, outline, RIB, REACH } from './key.js';
import { random, max, min } from './paintbox.js';

export const SHEAR = 146, // from the middle to the line where the barrel ends and the housing begins
  BORE = 116; // how deep the housing is drilled
const WIDE = 17, // a pin
  DRIVER = 27,
  WALL = 14; // the brass between the key's room and the line
export const INK = {
  blued: rgb('#2a63a4'),
  night: rgb('#173a66'),
  brass: rgb('#e6a552'),
  bronze: rgb('#a86434'),
  hollow: rgb('#24101f'),
  bore: rgb('#1b1228'),
  plum: rgb('#5b3350'),
  gold: rgb('#ffc862'),
};
// the same lock in the morning and at night
export const MORNING = {
  house: { ink: rgb('#148f97'), grain: RAYS, deep: 0.62, gloss: GLASS(0.7) },
  room: { ink: rgb('#ffdc9c'), grain: RAYS, deep: 0.7, gloss: 0.8 },
  rim: { ink: rgb('#ffc258'), grain: BRUSHED, deep: 0.4, fine: 1.2, gloss: 0.85 },
  bore: rgb('#0a4a58'),
  soft: 0.5,
};
export const NIGHTLY = {
  house: { ink: rgb('#2a55b8'), grain: RAYS, deep: 0.62, gloss: GLASS(0.8) },
  room: { ink: rgb('#241a6e'), grain: PEARLS, deep: 0.55, fine: 0.7, gloss: GLASS(0.75) },
  rim: { ink: rgb('#ffc258'), grain: BRUSHED, deep: 0.4, fine: 1.2, gloss: 0.9 },
  bore: rgb('#0a1130'),
  soft: 0.7,
};
const LINE = [1, 0.9, 0.66];

const GEMS = ['#e8174c', '#ffab1f', '#12b886', '#2f6fff', '#a040f0'];
// how long each pin must be, so that it ends at the line when the key is home
const own = pins.map((p) => SHEAR - tooth(p.row, p.x));

export function make(book, fine) {
  const o = {};
  // the key, all in one piece: black niello between gold
  o.key = book.make(
    REACH * 2 + 8,
    270,
    (t) => {
      const gold = t.ink.createLinearGradient(0, -124, 0, 128);
      for (const [at, ink] of [
        [0, '#ffdf96'],
        [0.4, '#f0ab46'],
        [0.5, '#dc9434'],
        [0.6, '#ffd280'],
        [1, '#e39c3c'],
      ])
        gold.addColorStop(at, ink);
      t.fill(outline(), '#c98436', 0.42, 0.72);
      t.fill(outline(2), '#f3bc60', 0.52, 0.95);
      t.fill(outline(4), '#1d1024', 0.2, 0.62);
      // niello is rubbed, not painted: fine strokes stay in it
      const dice = random(77);
      t.within(outline(4.4), () => {
        for (let i = 0; i < 260; i++) {
          const x = -REACH + dice() * REACH * 2,
            y = -124 + dice() * 248,
            l = 8 + dice() * 30;
          t.line(`M${x} ${y}l${l} ${l * 0.12}`, 0.5, dice() < 0.5 ? '#3a2340' : '#0d0713');
        }
      });
      // the milled groove along the middle
      t.fill(
        `M${-REACH + 12} ${1.6 - RIB}H${REACH}V${RIB - 1.6}H${-REACH + 12}L${-REACH + 7} 0Z`,
        '#e6a64c',
        0.46,
        0.92,
      );
      t.line(`M${-REACH + 14} 0H${REACH}`, 1.3, '#4a1e2a', 0.2, 0.4);
      for (const l of letters)
        t.at(l.x, l.y, 0, 1, () => {
          // the outline once more underneath: the letter stands on a step
          for (const { p, up } of l.parts) if (up) t.line(p, 3, '#0a0510', 0.12, 0.3);
          for (const { p, up } of l.parts)
            t.fill(p, up ? '#f4b352' : '#1d1024', up ? 0.92 : 0.2, up ? 0.93 : 0.62);
        });
      t.ink.globalCompositeOperation = 'source-atop';
      t.ink.globalAlpha = 0.7;
      t.ink.fillStyle = gold;
      t.ink.globalCompositeOperation = 'soft-light';
      t.ink.fill(new Path2D(outline(5)));
      // polished: the window of the workshop lies across it in two slanting bands
      const shine = t.ink.createLinearGradient(-REACH, -150, REACH * 0.72, 190);
      for (const [at, a] of [
        [0.1, 0],
        [0.2, 0.75],
        [0.27, 0.2],
        [0.3, 0.6],
        [0.36, 0],
        [0.58, 0],
        [0.68, 0.7],
        [0.76, 0.1],
        [0.8, 0.45],
        [0.86, 0],
      ])
        shine.addColorStop(at, `rgb(255 250 226 / ${a})`);
      t.ink.fillStyle = shine;
      t.ink.fill(new Path2D(outline(5)));
      t.ink.globalAlpha = 1;
      t.ink.globalCompositeOperation = 'source-over';
    },
    { fine, reach: 3.2, steep: 1.75, hollow: 7, dark: 1.5 },
  );
  // a pin that stands on the key: glaze in the colours of a jeweller, with a tip like a pencil and rings for the grease
  o.pin = own.map((long, i) =>
    book.make(
      WIDE + 2,
      long + 2,
      (t) => {
        const h = long / 2,
          w = WIDE / 2,
          tip = min(8, long * 0.4);
        const gold = t.rod(-w - 1, 0, w + 1, 0, 0, 1, 0.95);
        t.fill(
          `M${-w} ${-h}H${w}V${h - tip}Q${w * 0.8} ${h - 2} ${w * 0.3} ${h}H${-w * 0.3}Q${-w * 0.8} ${h - 2} ${-w} ${h - tip}Z`,
          '#ffc65e',
          gold,
        );
        const [y, Y] = [-h + 4, h - tip - 3];
        if (Y - y > 4)
          t.fill(
            `M${-w} ${y}H${w}V${Y}H${-w}Z`,
            GEMS[(i * 3 + (i > 6)) % 5],
            t.rod(-w - 1, 0, w + 1, 0, 0, 1, -0.95),
          );
        for (let q = y + 9 + (i % 3) * 3; q < Y - 5; q += 12 + (i % 2) * 5)
          t.fill(`M${-w} ${q}H${w}V${q + 2.6}H${-w}Z`, '#ffd98a', t.rod(-w, 0, w, 0, 0.1, 1, 0.95));
      },
      { fine, reach: 2, steep: 2.4, hollow: 3 },
    ),
  );
  // the drivers: plain, waisted like a spool, or with a cap like a mushroom
  o.driver = [0, 1, 2].map((k) =>
    book.make(
      WIDE + 2,
      DRIVER + 2,
      (t) => {
        const h = DRIVER / 2,
          w = WIDE / 2,
          n = k === 1 ? w - 3 : w;
        t.fill(
          k === 2
            ? `M${-w + 3} ${-h}H${w - 3}V${h - 7}L${w} ${h - 4}V${h}H${-w}V${h - 4}L${-w + 3} ${h - 7}Z`
            : `M${-w} ${-h}H${w}V${-h + 6}L${n} ${-h + 9}V${h - 9}L${w} ${h - 6}V${h}H${-w}V${h - 6}L${-n} ${h - 9}V${-h + 9}L${-w} ${-h + 6}Z`,
          '#dbe6f0',
          t.rod(-w - 1, 0, w + 1, 0, 0, 1, 0.95),
        );
        t.fill(`M${-w} ${h - 1.4}H${w}V${h}H${-w}Z`, '#ffffff');
      },
      { fine, reach: 2, steep: 2.4, hollow: 3 },
    ),
  );
  // a spring, as long as it is pulled
  o.spring = book.make(
    WIDE + 1,
    84,
    (t) => {
      const w = WIDE / 2 - 1.8,
        n = 8,
        step = 80 / n;
      for (let i = 0; i <= n; i++) {
        const y = -40 + i * step;
        t.line(`M${w} ${y - step / 2}L${-w} ${y}`, 2.6, '#35405c', 0.25, 0.5);
      }
      for (let i = 0; i < n; i++) {
        const y = -40 + i * step,
          turn = `M${-w} ${y}Q0 ${y + step * 0.42} ${w} ${y + step / 2}`;
        t.line(turn, 4, '#6d86a8', 0.5, 0.9);
        t.line(turn, 2, '#cfe2f4', 0.95, 0.95);
      }
    },
    { fine, reach: 1.6, steep: 1.8, hollow: 4 },
  );
  return o;
}

const halves = (half, wide) => {
  const a = half > 0 ? 0 : -wide,
    z = half < 0 ? 0 : wide;
  return [(a + z) / 2, z - a];
};
const mine = (half, x) => !half || x * half > 0;

// The barrel with the key. `half` is -1 for the left half of the lock, 1 for the right, 0 for all of it; `wide` how far it
// goes to each side; `away` how far the key still has to come in
export function barrel(b, o, { half = 0, wide, away, up, skin = NIGHTLY }) {
  const [cx, w] = halves(half, wide),
    cut = half ? (half < 0 ? [0, 0.5] : [0.5, 1]) : undefined;
  b.plate(cx, 0, w, SHEAR * 2, { bevel: 0, ...skin.room });
  for (const k of [-1, 1]) {
    b.fog(cx, k * (SHEAR - WALL), w + 40, 40, { soft: 20, alpha: skin.soft });
    b.plate(cx, k * (SHEAR - WALL / 2), w, WALL, { bevel: [0, 3], ...skin.rim });
  }
  pins.forEach((p) => {
    if (mine(half, p.x))
      b.plate(p.x, p.row * (SHEAR - WALL / 2), WIDE + 3, WALL, {
        bevel: [WIDE / 2, 0],
        ink: skin.bore,
        gloss: -0.4,
      });
  });
  // the shank goes on beyond the shoulder, out through the keyhole
  if (half >= 0) {
    const x = REACH + away - 1;
    if (x < wide)
      for (const [y, h, ink, bevel] of [
        [0, tooth(-1, 999) + tooth(1, 999), INK.gold, 5],
        [0, tooth(-1, 999) + tooth(1, 999) - 14, INK.plum, 0],
        [0, RIB * 2 - 3, INK.gold, 2],
      ])
        b.plate((x + wide) / 2, y, wide - x, h, { bevel: [0, bevel], ink, gloss: 0.85 });
  }
  if (away < REACH * 2 + wide) b.sheet(o.key, away, 0, { cut, shade: { far: 7, soft: 2, alpha: 0.75 } });
  pins.forEach((p, i) => {
    if (!mine(half, p.x)) return;
    const y = p.row * (SHEAR + up[i] - own[i] / 2);
    b.sheet(o.pin[i], p.x, y, { turn: p.row > 0 ? Math.PI : 0, shade: { far: 5, soft: 1.6, alpha: 0.7 } });
  });
}

// The housing: `rise` is how high it stands to both sides of the barrel, `light` how far it runs along the gap
export function housing(b, o, { half = 0, only = 0, wide, rise, up, skin = NIGHTLY, ...light }) {
  const [cx, w] = halves(half, wide);
  for (const k of [-1, 1]) {
    if (only && k !== only) continue;
    const y = k * (SHEAR + rise / 2 + 1);
    b.plate(cx, y, w, rise, { bevel: [0, 3.4], ...skin.house, slide: [-cx / 256, y / 256] });
  }
  pins.forEach((p, i) => {
    if (!mine(half, p.x) || (only && p.row !== only)) return;
    const k = p.row,
      head = SHEAR + 1,
      top = head + BORE;
    b.plate(p.x, k * (head + BORE / 2), WIDE + 7, BORE + 3, {
      bevel: 2,
      round: 3,
      ink: INK.brass,
      gloss: 0.9,
    });
    b.plate(p.x, k * (head + BORE / 2 - 1), WIDE + 3, BORE, {
      bevel: [WIDE / 2, 0],
      ink: skin.bore,
      gloss: -0.5,
    });
    const foot = SHEAR + up[i],
      long = top - foot - DRIVER - 4;
    b.sheet(o.spring, p.x, k * (top - 4 - long / 2), {
      high: long / 84,
      shade: { far: 4, soft: 1, alpha: 0.6 },
    });
    b.sheet(o.driver[i % 3], p.x, k * (foot + DRIVER / 2), {
      turn: k > 0 ? Math.PI : 0,
      shade: { far: 3, soft: 1, alpha: 0.5 },
    });
    b.plate(p.x, k * (top + 1), WIDE + 11, 9, { bevel: 3, round: 3, ink: INK.brass, gloss: 0.95, shade: 3 });
  });
  thread(b, { half, only, wide, up, ...light });
}

// One hair of light, as far as no pin is in its way, and a star wherever one has been picked
function thread(b, { half, only, wide, up, reach, bright, flash, star }) {
  const from = half > 0 ? 0 : -wide,
    end = half < 0 ? 0 : wide;
  [-1, 1].forEach((k, row) => {
    if (only && k !== only) return;
    const to = min(end, reach[row]);
    if (to <= from + 1) return;
    const at = [(from + to) / 2, k * (SHEAR + 0.6)],
      long = to - from + 6;
    b.glow(...at, long, 34 + flash * 150, {
      ink: [1, 0.55, 0.22],
      alpha: (0.3 + flash * 0.5) * bright,
      thread: 1,
    });
    b.glow(...at, long, 5 + flash * 7, { ink: LINE, alpha: 1.5 * bright, thread: 1 });
    // it stops short with a spark
    if (to < end - 1) b.glow(to, k * SHEAR, 40, 40, { ink: [1, 0.66, 0.3], alpha: 0.8 * bright });
  });
  pins.forEach((p, i) => {
    const a = star[i];
    if (!mine(half, p.x) || a <= 0.02) return;
    const y = p.row * (SHEAR + 0.6 + max(0, up[i]) / 2);
    b.glow(p.x, y, 60 * a + 16, 60 * a + 16, { ink: [1, 0.72, 0.36], alpha: 0.75 * a });
    b.glow(p.x, y, 90 * a, 3.4, { ink: LINE, alpha: 1.2 * a, thread: 1 });
    b.glow(p.x, y, 58 * a, 3, { ink: LINE, alpha: 1.1 * a, thread: 1, turn: Math.PI / 2 });
  });
}

// how far the stack over pin i is lifted above its place, when the key still has `away` to go
export function lift(i, away) {
  const p = pins[i];
  return max(-24, tooth(p.row, p.x - away) + own[i] - SHEAR);
}
