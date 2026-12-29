/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cloth has one sewn edge and two swallowtail ends. The lettering,
// including its fine gold keyline, is stamped once after the type loads.
import words from './words.js';
import { font } from './faces.js';
import {
  backedBy,
  paper,
  place,
  oval,
  brush,
  line,
  min,
  max,
  wash,
  sin,
  cos,
  PI,
  random,
  ease,
} from './paintbox.js';
import { ink, night, claret, ruby, pearl, gold, gilt, cobalt, bronze, rosette, fleur } from './court.js';
import { knight } from './knight.js';

function crowned(c) {
  brush(c, 'M-71-7L-96-64L-57-40L-44-78L-15-51L0-89L16-51L44-78L56-40L96-64L71-7Z', gilt(c, -87, 0), ink, 6);
  brush(c, 'M-69-34Q0-12 69-34L65-16Q0 0-65-16Z', claret, bronze, 3);
  for (let i = -2; i <= 2; i++) {
    const j = Math.abs(i);
    oval(c, i * 43, -88 + j * 11, 8, 8, pearl, 0, ink, 3);
    oval(c, i * 24, -22 - j * j, 7, 5, i % 2 ? pearl : gold, 0, bronze, 2);
  }
}
function ends(c, u, h) {
  for (const side of [-1, 1])
    place(c, side * u, 0, 0, 1, () => {
      c.scale(side, 1);
      brush(c, 'M-16-47L108 3L81 54L97 116L1 71Z', claret, ink, 6);
      line(c, 'M-4-34L97 6L72 49L84 103L0 62', gold, 4);
      brush(c, 'M-27-30L42-51V53L-11 101Z', night, ink, 5);
      c.fillStyle = gilt(c, -h, h);
      c.fillRect(-8, -h - 22, 16, h * 2 + 47);
      line(c, 'M-8-' + (h + 21) + 'V' + (h + 24), bronze, 3);
      for (const v of [-1, 1]) {
        rosette(c, 0, v * (h + 10), 27, cobalt);
        place(c, 0, v * (h + 42), 0, 1, () => brush(c, 'M-10 0L0-27L10 0L0 26Z', gold, ink, 3));
      }
      place(c, 53, 30, 0.29, 1, () => brush(c, fleur, pearl));
    });
}
function plaque(c, w, h, rows) {
  const skin = new Path2D();
  skin.moveTo(-w, -h + 19);
  skin.quadraticCurveTo(0, -h - 25, w, -h + 19);
  skin.lineTo(w, h + 21);
  skin.quadraticCurveTo(0, h - 21, -w, h + 21);
  skin.closePath();
  // The crown rises out of the centre of the top bar.
  ends(c, w, h);
  place(c, 0, -h, 0, rows.length > 1 ? 1.25 : 1, () => crowned(c));
  brush(
    c,
    skin,
    wash(c, -w, 0, w, 0, '#571733', '#8b132e', '#be2030', '#811429', '#c82436', '#701328', '#481329'),
    ink,
    12,
  );
  line(c, skin, gold, 7);
  c.save();
  c.clip(skin);
  for (let i = -23; i <= 23; i += 1) {
    const x = i * 44;
    line(c, 'M' + x + ' -360l440 720M' + x + ' -360l-440 720', '#ffe3ab29', 1.5);
  }
  for (let i = -w + 20; i < w - 8; i += 18) {
    const d = (i / w) ** 2 * 20;
    for (const dy of [-1, 1]) {
      const y = dy * (h - 15) + d;
      oval(c, i, y, 4, 4, gold, 0, ink, 1);
      oval(c, i - 0.5, y - 1, 1.67, 1.69, pearl);
    }
  }
  place(c, 0, 0, 0, 1, () => {
    c.scale(0.946, 0.75);
    line(c, skin, pearl, 2.4);
  });
  for (const side of [-1, 1]) {
    place(c, side * (w - 46), 5, 0, 1.46, () => brush(c, fleur, gold, bronze, 1.9));
  }
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const nominal = rows.length > 1 ? 183 : 174;
  c.font = font(nominal);
  let most = 0;
  for (const row of rows) most = max(most, c.measureText(row).width);
  const k = min(1, (w * 2 - 182) / max(1, most));
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const m = c.measureText(row);
    const middle = (i - (rows.length - 1) * 0.5) * 183;
    const baseline = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
    place(c, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * k * 0.5, middle - 2, 0, k, () => {
      c.lineJoin = 'round';
      c.strokeStyle = ink;
      c.lineWidth = 14;
      c.strokeText(row, 0, baseline + 8);
      c.fillStyle = ink;
      c.fillText(row, 0, baseline + 9);
      c.strokeStyle = '#7f3119';
      c.lineWidth = 8;
      c.strokeText(row, 0, baseline + 4);
      c.strokeStyle = gold;
      c.lineWidth = 4;
      c.strokeText(row, 0, baseline + 2);
      c.fillStyle = wash(
        c,
        0,
        baseline - nominal * 0.83,
        0,
        baseline,
        pearl,
        '#fffcce',
        '#f9d881',
        '#f8ba58',
        '#ffeed1',
      );
      c.fillText(row, 0, baseline);
    });
  }
  c.restore();
}
export function pennon(s) {
  const { W, H } = s;
  const cover = s.frame(0),
    upright = W < H * 0.97,
    name = words.name.split(/\s+/).filter(Boolean),
    rows = upright && name.length > 1 ? [name[0], name.slice(1).join(' ')] : [words.name];
  const h = rows.length > 1 ? 232 : 141,
    w = rows.length > 1 ? 379 : 523;
  const half = w + 121,
    height = h + 114;
  const room = cover.h;
  const k = min(
    (W * (upright ? 0.976 : 0.805)) / (2 * half),
    (room * (upright ? 0.54 : 0.565)) / (height * 2 - 65),
  );
  const dy = max(66, min(H * 0.11, room * 0.15));
  const standard = paper(
    half * 2,
    height * 2,
    (x) => {
      x.translate(half, height);
      plaque(x, w, h, rows);
    },
    min(s.low ? 0.89 : 1.45, max(0.62, k * s.sharp)),
  );
  const up = cover.y - room * 0.5;
  const bottom = up + room;
  const y = up + min(room * (upright ? 0.379 : 0.344), (height + 12) * k + dy * 0.4);
  const floor = bottom - min(room * 0.075, 41);
  const top = y + k * (h + 26);
  const riderHeight = min((floor - top) * 0.962, W * 0.392, 356);
  const riderSize = max(0.035, riderHeight / 429);
  const gate = min(0.257 * W, riderSize * 287);
  const r = random(2023);
  const streamers = Array.from({ length: s.low ? 18 : 62 }, () => [r(), r(), r(), r()]);
  const cordTop = up - y - 22;
  const cords = [-1, 1].map((side) => {
    const peg = side * w * k;
    const knots = -(h + 7) * k;
    const tie = new Path2D();
    tie.moveTo(peg, knots);
    tie.quadraticCurveTo(peg + 12 * k * side, knots - 26 * k, peg + 26 * k * side, cordTop);
    return { side, peg, knots, tie };
  });
  function draw(c, t, elapsed, turn) {
    const start = ease(elapsed * 1.35),
      finish = ease((elapsed - 0.76) / 0.8);
    const motion = start - finish;
    const crossing = ease((elapsed - 0.12) / 1.6);
    const left = gate * (1 - 2 * crossing);
    const change = turn > 0 && crossing < 1;
    // On arrival they turn back to the crowd. Their pennons catch
    // the last gust raised by the charge.
    const lift = change ? Math.sin(crossing * PI) : 0;
    const pose = change ? ease((elapsed - 0.01) * 2.78) * (1 - ease((elapsed - 0.95) * 2.73)) : 0;
    const front = turn % 2 ? 1 : -1;
    const stride = elapsed * 12.5;
    const placeKnight = (sign, back) => {
      const firstSide = sign * (turn % 2 ? 1 : -1);
      const dir = change ? firstSide : -firstSide;
      const travel = change ? left : gate;
      const k = riderSize * (back ? 0.925 : 1.022);
      const x = W * 0.5 + dir * travel;
      const side = dir > 0;
      const coat = sign > 0;
      const mirrored = coat !== side;
      place(c, x, floor - (back ? riderSize * 28 : 0), 0, 1, () => {
        if (mirrored) c.scale(-1, 1);
        knight(
          c,
          0,
          0,
          k,
          t + 0.36 * sign,
          change ? stride + sign : t * 1.07 + sign,
          change ? lift : 0.09,
          change ? pose : 0.59 + sin(t * 1.2) * 0.042,
          coat,
        );
      });
    };
    placeKnight(-front, true);
    placeKnight(front, false);
    // Golden foil tumbles over the two horses at the crossing.
    if (elapsed > 0 && elapsed < 2.4) {
      for (const [a, b, d, e] of streamers) {
        const f = elapsed - 0.32 * e;
        if (f < 0 || f > 2) continue;
        const x = W * 0.5 + W * 0.43 * (a - 0.5) * 2 * f;
        const y =
          floor -
          (0.5 + d * 0.33) * riderHeight -
          (0.33 + b * 0.63) * riderHeight * f +
          riderHeight * 0.83 * f * f;
        place(c, x, y, f * 7 + d * 7, k * 7, () => {
          c.fillStyle = b > 0.52 ? gold : e > 0.5 ? ruby : pearl;
          c.fillRect(-0.6, -1.2, cos(f * 8) * 1.2, 2.4);
        });
      }
    }
    place(c, W / 2, y - (turn ? motion * 4 : 0), 0.005 * sin(t * 1.18), 1, () => {
      // The upper finials are laced to the crossbeam over the screen.
      for (const { side, peg, knots, tie } of cords) {
        line(c, tie, ink, max(2, k * 7));
        line(c, tie, gold, max(0.9, k * 3));
        oval(
          c,
          peg + side * k * 14,
          knots + (cordTop - knots) * 0.41,
          5 * k,
          8 * k,
          pearl,
          0,
          bronze,
          1.4 * k,
        );
      }
      c.drawImage(standard, -half * k, -height * k, 2 * half * k, 2 * height * k);
    });
  }
  return backedBy(draw, standard);
}
