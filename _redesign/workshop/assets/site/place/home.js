// The studio's workshop: an old computer the size of a house, on a wooden shop with everything still plugged in.
import { P } from '../art/paints.js';
import { aerial, dish, lantern, pot } from '../art/parts.js';
import { clump, hang } from '../art/plants.js';
import { clamp, hash } from '../art/sheet.js';
import { STUFF, tiles } from '../art/stuff.js';
import { boulder, bush, tree } from './ground.js';

export const SCREEN = { x: 9, y: 12, w: 62, h: 40 }; // the big picture tube, measured from the shell's upper left
const roof = tiles(P.tile, 4);

// the shell of the old computer: its front leans a little, its side goes back to the right
function shell(sheet, lamps, x, y) {
  const [w, h, deep] = [80, 66, 34];
  const lean = (j) => Math.round((h - j) * 0.06);
  for (let j = 0; j < h; j++) {
    for (let i = w; i < w + deep; i++) {
      const cut = (i - w) * 0.55;
      if (j < cut || j > h - 1 - (i - w) * 0.12) continue;
      const slot = j > 30 && j < 48 && i > w + 8 && i < w + 24 && (j - Math.round((i - w) * 0.2)) % 4 === 0;
      const seam = Math.abs(j - cut) < 1;
      sheet.put(
        x + i + lean(j),
        y + j,
        slot ? P.ink : i > w + deep - 7 ? P.tile : P.metal,
        slot
          ? 2
          : i > w + deep - 7
            ? 3.6
            : 3.7 + (seam ? 1.4 : 0) - (i - w) * 0.03 + (hash(i, j >> 2, 4) > 0.93 ? -0.7 : 0),
        0.9,
        0,
      );
    }
    for (let i = 0; i < w; i++) {
      const edge = Math.min(i, j, w - 1 - i, h - 1 - j);
      const stain = hash(i >> 1, j >> 2, 6) > 0.92 ? -0.7 : 0;
      sheet.put(
        x + i + lean(j),
        y + j,
        P.cream,
        5 + (i < 2 || j < 2 ? 1 : 0) - (i > w - 3 || j > h - 3 ? 1.6 : 0) + (edge === 4 ? -0.9 : 0) + stain,
        i < 2 ? -0.7 : i > w - 3 ? 0.7 : 0,
        j < 2 ? -0.7 : 0,
      );
    }
  }
  // the tube: a dark bezel, then glass with rounded corners
  const lamp = lamps.add(
    'screen',
    [[x + SCREEN.x + SCREEN.w / 2, y + SCREEN.y + SCREEN.h / 2, 88, 1.7, 1]],
    true,
  );
  for (let j = -4; j < SCREEN.h + 4; j++)
    for (let i = -4; i < SCREEN.w + 4; i++) {
      const [u, v] = [(i + 0.5) / SCREEN.w - 0.5, (j + 0.5) / SCREEN.h - 0.5];
      const d = Math.pow(Math.abs(u * 2), 7) + Math.pow(Math.abs(v * 2), 7);
      const [px, py] = [x + SCREEN.x + i, y + SCREEN.y + j];
      if (d > 1) {
        if (Math.pow(Math.abs(u * 1.8), 9) + Math.pow(Math.abs(v * 1.72), 9) < 1)
          sheet.put(px, py, P.metal, 1.6 + (v < 0 ? 0 : 1.2) + (u > 0 ? 0.5 : 0));
        continue;
      }
      lamps.put(
        lamp,
        px,
        py,
        [P.ink, 1.8 + (i - j * 0.7 > 32 && i - j * 0.7 < 40 ? 1 : 0)],
        [P.teal, 0.7 + (j % 2) * 0.35 + (1 - d) * 0.5],
      );
    }
  // knobs, a badge and a loading slot along the bottom
  for (const [i, paint] of [
    [66, P.tile],
    [72, P.metal],
  ])
    sheet.ball(x + i, y + 60, 2, paint, 4.6);
  sheet.box(x + 12, y + 59, 24, 2, P.ink, 1.6);
  sheet.box(x + 12, y + 61, 24, 1, P.cream, 6.4);
  sheet.box(x + 42, y + 59, 3, 2, P.glow, 3.5);
  return lamp;
}

// the shop under it: an open front, a counter, shelves, a coffee machine and an arcade cabinet
function shop(sheet, lamps, x, y) {
  const [w, h] = [104, 44];
  const lamp = lamps.add('shop', [[x + 48, y + 14, 74, 2.3, 0]], true);
  const both = (i, j, paint, light, lit = 2.2) =>
    lamps.put(
      lamp,
      x + i,
      y + j,
      [paint, Math.max(0.3, light - 1.6)],
      [paint, light + lit * clamp(1.15 - Math.hypot(i - 48, (j - 12) * 1.3) / 62)],
    );
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [paint, light] = STUFF.timber(i + 3, j, 21);
      both(i, j, paint, light - 1.4, 1.8);
    }
  // shelves with books
  for (const row of [9, 19]) {
    for (let i = 4; i < 25; i++) {
      const tall = 5 + Math.floor(hash(i >> 1, row, 3) * 3);
      const paint = [P.tile, P.teal, P.cream, P.rose, P.dusk][Math.floor(hash(i >> 1, row, 5) * 5)];
      if (hash(i >> 1, row, 8) > 0.14)
        for (let j = 0; j < tall; j++)
          both(i, row - j, paint, 3.4 + (i % 2 ? -0.8 : 0.4) + (j === tall - 1 ? 0.6 : 0), 1.4);
      both(i, row + 1, P.wood, 4.6, 1.4);
    }
  }
  // the counter
  for (let i = 3; i < 74; i++) {
    both(i, 27, P.wood, 5, 1.6);
    both(i, 28, P.wood, 3.6, 1.2);
    for (let j = 29; j < h; j++)
      both(i, j, P.wood, 2.4 + (i % 12 === 3 ? -1.4 : 0) + (i % 12 === 4 ? 0.8 : 0), 0.9);
  }
  // a little bench screen, a coffee machine, a stack of cartridges
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 15; i++) {
      const rim = i < 2 || j < 2 || i > 12 || j > 9;
      if (rim) both(30 + i, 14 + j, P.metal, 4.6 - (i > 12 ? 1.2 : 0), 1);
      else
        lamps.put(
          lamp,
          x + 30 + i,
          y + 14 + j,
          [P.ink, 2],
          [P.glow, 0.8 + ((i * 3 + j * 5) % 7 === 0 ? 2.6 : 0)],
        );
    }
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 12; i++)
      both(
        56 + i,
        13 + j,
        j > 5 && j < 11 && i > 2 && i < 9 ? P.ink : P.metal,
        j > 5 && j < 11 && i > 2 && i < 9 ? 1 : 4.2 + (j < 2 ? 1 : 0) - (i > 9 ? 1.2 : 0),
        1,
      );
  lamps.box(lamp, x + 58, y + 16, 2, 1, [P.tile, 2], [P.tile, 6]);
  // the arcade cabinet
  for (let j = 0; j < 38; j++) {
    const back = j < 15 ? Math.round((15 - j) * 0.12) : 0;
    const nose = j > 15 && j < 21 ? 3 : 0;
    for (let i = 0; i < 22; i++) {
      if (j === 0 && (i < 2 || i > 19)) continue;
      const side = i > 17;
      const glass = j > 4 && j < 14 && i > 2 && i < 16;
      if (glass)
        lamps.put(
          lamp,
          x + 78 + i + back,
          y + 6 + j,
          [P.ink, 1],
          [P.glow, 0.6 + ((i * 7 + j * 3) % 11 < 2 ? 3 : 0)],
        );
      else
        both(
          78 + i + back - (side ? 0 : nose),
          6 + j,
          side ? P.tile : j > 20 && j < 36 && i > 3 && i < 14 ? P.ink : P.tile,
          side ? 2.2 : j > 20 && i > 3 && i < 14 ? 2 : 4.4 + (i < 1 ? 1 : 0) + (j < 3 ? 1 : 0),
          0.9,
        );
    }
  }
  for (const [i, paint] of [
    [80, P.lamp],
    [84, P.glow],
    [87, P.rose],
  ])
    sheet.box(x + i - 2, y + 23, 2, 1, paint, 5.6);
  // the hanging lamp
  sheet.line(x + 48, y, x + 48, y + 5, P.wood, 1);
  for (let j = 0; j < 4; j++)
    for (let i = -2 - j * 2; i <= 2 + j * 2; i++) both(48 + i, 5 + j, P.tile, 4.4 - i * 0.12, 1.4);
  lamps.box(lamp, x + 43, y + 9, 11, 1, [P.ink, 3], [P.lamp, 7.8]);
  // posts and floor
  for (const i of [0, 26, 76, w - 2]) {
    sheet.box(x + i, y, 3, h, P.wood, 4);
    sheet.box(x + i + 2, y, 1, h, P.wood, 2.2);
  }
  for (let j = 0; j < 4; j++)
    for (let i = -8; i < w + 5; i++)
      sheet.put(
        x + i,
        y + h + j,
        P.wood,
        5.4 - j * 1.2 + (Math.floor((i + 8) / 9) % 2 ? 0.5 : 0) - ((i + 8) % 9 === 0 ? 1.6 : 0),
        0,
        j ? 0 : -0.9,
      );
  return lamp;
}

// everything, with the left end of its floor at x and its floor at y
export function home(sheet, lamps, x, y) {
  const lit = { shop: shop(sheet, lamps, x, y - 48) };
  // the shop's own roof, sticking out
  for (let j = 0; j < 11; j++)
    for (let i = -9 + j * -0.2; i < 108; i++) {
      const [paint, light] = roof(Math.round(i), j, 5);
      sheet.put(x + i, y - 58 + j, paint, light + (j === 0 ? 1 : 0) - (j > 9 ? 2 : 0), 0, -0.6);
    }
  for (let i = 0; i < 106; i++) for (let j = 0; j < 4; j++) sheet.shade(x + i, y - 47 + j, -1.6 + j * 0.4);
  lit.screen = shell(sheet, lamps, x + 6, y - 122);
  aerial(sheet, x + 34, y - 122, 26);
  dish(sheet, x + 16, y - 121, 8, 3);
  const leaves = [
    [98, -118, 11],
    [90, -126, 12],
    [104, -108, 10],
    [92, -110, 8],
    [112, -96, 8],
    [116, -84, 9],
    [100, -64, 9],
    [112, -60, 10],
    [90, -60, 7],
    [6, -112, 6],
    [4, -100, 5],
    [-6, -60, 9],
    [-14, -54, 8],
    [-20, -46, 6],
    [2, -62, 7],
  ];
  for (const [i, [u, v, r]] of leaves.entries()) clump(sheet, x + u, y + v, r, 60 + i);
  for (const [u, v, long] of [
    [98, -106, 40],
    [90, -114, 22],
    [5, -98, 26],
    [-8, -52, 26],
    [-16, -46, 16],
    [-2, -54, 14],
    [108, -54, 44],
    [100, -58, 12],
    [116, -80, 30],
  ])
    hang(sheet, x + u, y + v, long, 90 + u);
  lit.lamps = [lantern(sheet, lamps, x - 6, y - 40), lantern(sheet, lamps, x + 120, y - 20, { post: 14 })];
  sheet.line(x - 6, y - 47, x - 6, y - 43, P.wood, 3);
  pot(sheet, x - 14, y + 2, 4);
  return lit;
}

// a stone pillar with a bright ball over it: the switch for the whole place
export function pillar(sheet, x, y) {
  for (let j = 0; j < 30; j++)
    for (let i = -5; i <= 5; i++)
      sheet.put(
        x + i,
        y - j,
        P.metal,
        3 - i * 0.24 + (j % 9 === 0 ? -1 : 0) + (hash(i, j >> 1, 2) > 0.9 ? -0.9 : 0),
        i / 6,
        0,
      );
  sheet.box(x, y - 22, 1, 12, P.glow, 4);
  for (let j = 0; j < 3; j++) sheet.box(x - 7 - j, y - 31 - j, 15 + j * 2, 1, P.tile, 4.6 + j * 0.7, 0, -0.5);
  sheet.box(x - 9, y - 36, 2, 3, P.tile, 5.6);
  sheet.box(x + 8, y - 36, 2, 3, P.tile, 4);
  boulder(sheet, x - 10, y + 3, 20, 7, 4);
}
export const ORB = 46; // how high over the pillar's foot the ball floats

export function around(sheet, x, y) {
  bush(sheet, x + 150, y + 4, 12, 5, P.tile);
  bush(sheet, x + 172, y + 8, 16, 6, P.lamp);
  tree(sheet, x + 190, y + 2, 74, 9, { lean: -0.12 });
}
