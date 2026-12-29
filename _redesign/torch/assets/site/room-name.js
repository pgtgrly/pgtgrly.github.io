/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first room: the name cut into the wall, the same name in the old signs, and in the corner a coffin with no face.
import words from './words.js';
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { PAINT, Wall } from './wall.js';
import { coffin } from './bodies.js';
import { GARG, PRANAV } from './signs.js';
import { blocks, columns, dado, reeds, ring, squares } from './pattern.js';
import { capitals, width } from './slab.js';
import { opening, panel, solid } from './panel.js';
import { barefoot, floorAndSky } from './stock.js';
import { compass } from './compass.js';

const [first, family] = words.name.toUpperCase().split(/\s+/);
const NAME = { care: [0.2, 0.5, 6.4, 2.25], kept: 0.5, soot: 0.6, seed: 3, gold: 1 };
const RED = '#f00'; // on the canvas of cuts: as deep as it is wide

/* ---- wide screens: you stand at one end and look along the wall ---- */
const HALL = { long: 9.6, wide: 3.7, high: 3.2 };
const DOOR = [2.42, 3.14, 1.78]; // from, to, how high
const NICHE = [0.2, 0.8, 1.86];
function longWall(scale) {
  const w = new Wall(HALL.long, HALL.high, scale);
  dado(w);
  blocks(w, 0, w.w, 2.74, 0.085);
  reeds(w, 0, w.w, 2.85, 0.31);
  squares(w, 0.35, 0.48, 6.35, 2.72);
  const h = 0.98;
  const x0 = 0.42;
  w.deep = true;
  w.cut.fillStyle = w.cut.strokeStyle = RED;
  capitals(w.cut, first, x0, 1.66, h);
  capitals(w.cut, family, x0, 0.58, h);
  const x1 = x0 + width(family) * h + 0.24;
  const left = x0 + width(first) * h - x1;
  ring(w, x1, 1.1, left, 0.46, PRANAV);
  ring(w, x1, 0.58, left * 0.68, 0.46, GARG);
  columns(w, 6.62, 9.56, 0.5, 2.7);
  return w;
}
function endWall(scale) {
  const w = new Wall(HALL.wide, HALL.high, scale);
  dado(w);
  blocks(w, 0, w.w, 2.74, 0.085);
  reeds(w, 0, w.w, 2.85, 0.31);
  frame(w, DOOR[0], DOOR[1], DOOR[2]);
  return w;
}
/* a painted frame round a doorway */
export function frame(w, a, b, top) {
  const c = w.dye;
  c.fillStyle = PAINT.red;
  c.fillRect(a - 0.16, 0, b - a + 0.32, top + 0.16);
  c.fillStyle = PAINT.yellow;
  c.fillRect(a - 0.13, 0, b - a + 0.26, top + 0.13);
  w.cut.strokeStyle = '#00f';
  w.cut.lineWidth = 0.012;
  w.cut.strokeRect(a - 0.16, -0.1, b - a + 0.32, top + 0.26);
  w.cut.strokeRect(a - 0.03, -0.1, b - a + 0.06, top + 0.13);
}

/* ---- tall screens: you face the wall, and the way on is a door under the name ---- */
const TALL = { long: 4.6, wide: 3.4, high: 5.1, across: 3.1 };
const GATE = [3.02, 3.78, 1.66];
const NOOK = [0.62, 1.2, 1.74];
function tallWall(scale) {
  const w = new Wall(TALL.long, TALL.high, scale);
  dado(w, 0.3);
  blocks(w, 0, w.w, 4.56, 0.085);
  reeds(w, 0, w.w, 4.67, 0.36);
  squares(w, 0.3, 1.92, 4.4, 4.52);
  const x0 = (TALL.long - TALL.across) / 2;
  w.deep = true;
  for (const [text, y] of [
    [first, 3.5],
    [family, 2.44],
  ]) {
    const h = 0.93;
    w.cut.save();
    w.cut.translate(x0, y);
    w.cut.scale(TALL.across / (width(text) * h), 1);
    w.cut.fillStyle = w.cut.strokeStyle = RED;
    capitals(w.cut, text, 0, 0, h);
    w.cut.restore();
  }
  ring(w, x0, 1.92, TALL.across * 0.58, 0.4, PRANAV);
  ring(w, x0 + TALL.across * 0.62, 1.92, TALL.across * 0.38, 0.4, GARG);
  frame(w, GATE[0], GATE[1], GATE[2]);
  return w;
}

export function room(look, stock, { small, tall }) {
  const group = new T.Group();
  const box = solid(coffin(), { side: T.DoubleSide, shine: 0.05 });
  box.scale.setScalar(0.88);
  group.add(box);
  let shut; // where the coffin stands while its lid is on
  let off; // and where the lid leans afterwards
  let prints;
  let hound;
  const out = {
    group,
    lantern: { at: [-44.4, 0.35, 2.35], power: 760 },
    who: ['hat', 'staff', 'pack', 'scarf'],
  };
  if (!tall) {
    const { long, wide, high } = HALL;
    const name = sheet(look, longWall, NAME, { first: 110, full: small ? 230 : 420, room: 0 });
    const end = sheet(look, endWall, { seed: 41, kept: 0.6 }, { first: 60, full: 150, room: 0 });
    group.add(
      panel(name, { origin: [0, 0, 0], across: [1, 0, 0], up: [0, 1, 0], small }),
      panel(end, {
        origin: [long, 0, 0],
        across: [0, 0, 1],
        up: [0, 1, 0],
        small,
        holes: [
          [DOOR[0], -1, DOOR[1], DOOR[2]],
          [NICHE[0], 0.08, NICHE[1], NICHE[2]],
        ],
      }),
      floorAndSky(stock, { x1: long, wide, high, small }),
      opening(stock.edge, {
        at: [long, 0, DOOR[0]],
        across: [0, 0, 1],
        w: DOOR[1] - DOOR[0],
        h: DOOR[2],
        small,
      }),
      opening(stock.edge, {
        at: [long, 0.08, NICHE[0]],
        across: [0, 0, 1],
        w: NICHE[1] - NICHE[0],
        h: NICHE[2] - 0.08,
        deep: 0.5,
        back: stock.edge,
        small,
      }),
    );
    shut = { p: [long + 0.26, 0.09, 0.5], r: [0, -Math.PI / 2, 0] };
    off = { p: [long - 0.36, 0, 1.14], r: [0, -Math.PI / 2 - 0.12, 0.0], lean: -0.13 };
    prints = barefoot([
      [long - 0.1, 0.5],
      [long - 0.8, 0.8],
      [long - 0.6, 2.1],
      [long + 0.4, 2.76],
    ]);
    hound = compass({ origin: [4.4, 0.06, 0.006] });
    const eye = { p: [-0.3, 1.62, 3.16], yaw: 0.845, tilt: 0, fov: 48 };
    out.path = [
      [-0.5, eye],
      [0.22, eye],
      [0.36, { p: [5.2, 1.6, 2.8], yaw: 1.4, tilt: -0.02, fov: 52 }],
      [0.5, { p: [long + 0.25, 1.25, 2.78], yaw: 1.57, tilt: 0, fov: 58 }],
    ];
    out.reach = { at: [0, 0, 0.52], min: [0.1, 0.35, 0.52], max: [9, 2.6, 0.52] };
    out.rest = [3.92, 0.92, 0.52];
    // hat, staff, pack, scarf
    out.party = [
      [-1.2, 1.2, 0.9],
      [-1.2, 2.44, 0.93],
      [-1.2, 1.83, 0.88],
      [-1.2, 0.56, 0.86],
    ]; // far enough apart to be counted
    out.lamps = [[6.3, 0.62, 0.3]];
  } else {
    const { long, wide, high } = TALL;
    const name = sheet(
      look,
      tallWall,
      { ...NAME, care: [0.4, 1.9, 3.8, 2.6] },
      { first: 110, full: 300, room: 0 },
    );
    group.add(
      panel(name, {
        origin: [0, 0, 0],
        across: [1, 0, 0],
        up: [0, 1, 0],
        small,
        holes: [
          [GATE[0], -1, GATE[1], GATE[2]],
          [NOOK[0], 0.08, NOOK[1], NOOK[2]],
        ],
      }),
      floorAndSky(stock, { x1: long, wide, high, small }),
      opening(stock.edge, {
        at: [GATE[0], 0, 0],
        across: [1, 0, 0],
        w: GATE[1] - GATE[0],
        h: GATE[2],
        small,
      }),
      opening(stock.edge, {
        at: [NOOK[0], 0.08, 0],
        across: [1, 0, 0],
        w: NOOK[1] - NOOK[0],
        h: NOOK[2] - 0.08,
        deep: 0.5,
        back: stock.edge,
        small,
      }),
    );
    box.scale.setScalar(0.83);
    shut = { p: [0.91, 0.09, -0.26], r: [0, 0, 0] };
    off = { p: [1.62, 0, 0.34], r: [0, 0.1, 0], lean: -0.13 };
    prints = barefoot([
      [0.9, 0.1],
      [1.2, 0.7],
      [2.6, 0.75],
      [3.4, 0.1],
      [3.4, -0.5],
    ]);
    hound = compass({ origin: [2.1, 0.05, 0.006] });
    const eye = { p: [2.3, 1.55, 3.2], yaw: 0, tilt: 0, fov: 99 };
    out.tablet = { across: TALL.across, rise: 4.43 - eye.p[1], depth: eye.p[2] };
    out.path = [
      [-0.5, eye],
      [0.22, eye],
      [0.37, { p: [2.95, 1.45, 1.7], yaw: 0.2, tilt: -0.04, fov: 84 }],
      [0.5, { p: [3.4, 1.2, -0.3], yaw: 0, tilt: 0, fov: 76 }],
    ];
    out.reach = { at: [0, 0, 0.55], min: [0.4, 0.4, 0.55], max: [4.2, 4.3, 0.55] };
    out.rest = [2.12, 1.48, 0.55];
    out.lantern = { at: [2.3, 0.7, 24], power: 132 };
    out.party = [
      [1.62, 4.2, 0.9],
      [2.86, 4.2, 0.92],
      [2.24, 4.2, 0.88],
      [1.02, 4.2, 0.86],
    ];
    out.lamps = [[2.2, 0.5, 0.4]];
  }
  box.name = 'coffin';
  prints.name = 'prints';
  group.add(prints, hound.mesh);
  out.step = ({ story }) => {
    const open = story.risen;
    const at = open ? off : shut;
    box.position.set(...at.p);
    box.rotation.set(at.lean ?? 0, at.r[1], 0, 'YXZ');
    prints.visible = open;
    hound.face(!open); // the coffin is to his right; once it is empty he looks the other way, at the door
  };
  return out;
}
