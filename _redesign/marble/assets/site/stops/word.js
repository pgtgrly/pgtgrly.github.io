/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: the letters. Tiles that turn on a bar under the shelf, and spell the two words of the game the studio features.
import * as T from '../kit/three.min.js';
import { at, box, can, drawn, mesh } from '../kit/geo.js';
import { before, tiles } from '../speller.js';
import { font } from '../faces.js';
import { GOLD, NAVY } from '../shared.js';
import { LANE } from './shelf.js';

const UP = 1.56; // folded flat under the shelf
const STAY = 9; // seconds the late letters stay after a bang

const letter = (c, bg, ink) =>
  drawn(256, 256, (x, w) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, w);
    x.fillStyle = x.strokeStyle = ink;
    x.font = font(196);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.lineWidth = 7;
    x.fillText(c, w / 2, w * 0.54);
    x.strokeText(c, w / 2, w * 0.54);
  });

function block() {
  const g = box(2.05, 2.05, 0.62, 0.3, 4),
    uv = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.05 + 0.5, p.getY(i) / 2.05 + 0.5);
  return g;
}

export function word(w, { brass }) {
  const { M, scene, acts } = w,
    { x: cx, y } = M.tiles,
    mid = (tiles.length - 1) / 2,
    room = Math.min(2.3, 11.6 / Math.max(1, tiles.length)), // five at full size, or more of them smaller
    face = block();
  const row = tiles.map(({ letter: c, i, late }) => {
    const enamel = new T.MeshPhysicalMaterial({
      map: letter(c, late ? GOLD : '#fbf8f0', NAVY),
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const hinge = new T.Group(),
      tile = mesh(face, enamel);
    tile.position.y = -1.2;
    hinge.position.set(cx + (i - mid) * room, y + 1.2, LANE);
    hinge.scale.setScalar(room / 2.3);
    hinge.add(tile, mesh(at(can(0.07, 0.07, 1, 8), 0, 0, 0, 0, 0, Math.PI / 2), brass));
    scene.add(hinge);
    return { hinge, i, late, a: UP, v: 0, x: i - mid, wait: 0.12 + (i - before.length) * 0.4 };
  });
  let left = 0, // how long the late letters still hang
    gone = 9, // since the last bang
    shown = false,
    since = 9;
  acts.push((dt) => {
    left -= dt;
    gone += dt;
    since += dt;
    const back = w.back > 0;
    for (const t of row) {
      const late = !t.late || (left > 0 && gone > t.wait) || (w.still && !w.pinned),
        down = since > t.i * 0.07 ? shown && late : t.was,
        want = down ? (w.float > 0 ? 0.5 + 0.2 * Math.sin(w.t * 2 + t.i) : 0) : UP;
      if (down && t.was === false) w.noise('tile', { pitch: 1 + t.i * 0.12, pan: t.hinge.position.x / 16 });
      t.was = down;
      t.v += (-(t.a - want) * 60 - t.v * (want ? 9 : 4.6)) * dt;
      t.a += t.v * dt;
      t.hinge.rotation.x = t.a;
      t.x += ((back ? mid - t.i : t.i - mid) - t.x) * Math.min(1, dt * 5);
      t.hinge.position.x = cx + t.x * room;
      t.hinge.position.z = LANE + (back && Math.abs(t.x % 1) > 0.02 ? 0.3 * (t.i % 2) : 0);
    }
  });
  return {
    // fold them down, or away under the shelf
    show(on, now) {
      shown = on;
      since = now ? 9 : 0;
      if (!on) left = gone = 0;
      for (const t of row) {
        t.hinge.visible = on;
        if (!on) {
          t.was = false;
          t.a = UP;
          t.v = 0;
        }
      }
      if (now) for (const t of row) [t.a, t.v] = [on && !t.late ? 0 : UP, 0];
    },
    // the bang shakes every letter, and knocks the late ones down
    knock() {
      left = STAY;
      gone = 0;
      for (const t of row) t.v += 9 + 5 * Math.random();
    },
    unhook() {
      if (left < 7) left = 0;
    },
    serve() {
      if (left > 0) left = 0;
      else [left, gone] = [6, 0];
    },
    get glad() {
      return left > 0 && gone > 0.5 && gone < 5;
    },
    hit: (p) => shown && Math.abs(p.x - cx) < 6 && Math.abs(p.y - y) < 1.2,
  };
}
