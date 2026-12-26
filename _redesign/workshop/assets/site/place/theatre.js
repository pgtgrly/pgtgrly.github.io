/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talk itself: Fetch throws the slides on the cloth, and whoever lives nearby has come to listen.
import { P } from '../art/paints.js';
import { Sheet, hash, outline } from '../art/sheet.js';
import { lay } from './spell.js';
import { CLOTH, crowd, slide } from './stage.js';

const FACE = 'wkcC'; // seen from behind there are no eyes and no pale fronts
const most = (rows) => {
  const count = {};
  for (const c of rows.join('')) if (!`.${FACE}`.includes(c)) count[c] = (count[c] || 0) + 1;
  return Object.keys(count).sort((a, b) => count[b] - count[a])[0] || 'd';
};
const portrait = (rows, key) => {
  const sheet = new Sheet(rows[0].length + 2, rows.length + 2);
  sheet.stamp(1, 1, rows, key);
  outline(sheet, 0, 0, sheet.w, sheet.h, P.ink, 1);
  return sheet;
};
const LOOKS = crowd.map(({ rows, key, w, h }) => ({
  w,
  h,
  front: portrait(rows, key),
  back: portrait(
    rows.map((r) => r.replace(new RegExp(`[${FACE}]`, 'g'), most(rows))),
    key,
  ),
}));

export class Theatre {
  constructor(w, talks) {
    this.w = w;
    this.talks = Math.max(1, talks);
    this.at = 0;
    this.since = 0;
    this.pinned = null; // the talk whose title is being pointed at
    const { x, y } = w.stage;
    this.seats = Array.from({ length: 8 }, (_, i) => ({
      x: x - 14 + i * 14 + Math.round(hash(i, 3) * 4),
      y: y + 10 + (i % 2) * 5,
      who: LOOKS[(i * 5 + 1) % LOOKS.length],
      seed: i * 1.7,
      hop: 0,
    }));
  }

  show(n) {
    if (n === this.at) return;
    [this.was, this.at, this.since] = [this.at, n, 0];
  }

  step(dt) {
    this.since += dt;
    if (this.pinned !== null) this.show(this.pinned);
    else if (this.since > 6) this.show((this.at + 1) % this.talks);
    for (const s of this.seats) s.hop = Math.max(0, s.hop - dt * 1.6);
  }

  draw(sheet, t, awake) {
    const { x, y, lamp } = this.w.stage;
    if (lamp.on)
      for (let j = 0; j < CLOTH.h; j++)
        for (let i = 0; i < CLOTH.w; i++) {
          // the next one is pushed in from the side, like the plates of an old lantern
          const push = Math.round(Math.max(0, 1 - this.since * 2.6) * CLOTH.w);
          const old = i < push;
          const v = slide(old ? (this.was ?? this.at) : this.at, old ? i + CLOTH.w - push : i - push, j);
          sheet.put(
            x + CLOTH.x + i,
            y + CLOTH.y + j,
            P.glow,
            i === push && push ? 1 : v - Math.hypot(i - 37, j - 23) * 0.02,
          );
        }
    for (const s of this.seats) {
      const turned = s.hop > 0 || (t * 0.11 + s.seed) % 1 < 0.16;
      const up = Math.round(
        Math.abs(Math.sin(s.hop * 9)) * 5 * s.hop + (Math.sin(t * 1.1 + s.seed * 3) > 0.6 ? 1 : 0),
      );
      lay(sheet, turned ? s.who.front : s.who.back, s.x, s.y - s.who.h - up, { by: awake > 0.5 ? 0 : -1 });
    }
  }

  // from the dog's eye to the edges of the cloth
  beam(eye) {
    const { x, y } = this.w.stage;
    const [dx, dy] = [x + CLOTH.x + CLOTH.w / 2 - eye[0], y + CLOTH.y + CLOTH.h / 2 - eye[1]];
    return {
      x: eye[0],
      y: eye[1],
      way: Math.atan2(dy, dx),
      long: Math.hypot(dx, dy) * 1.7,
      wide: 1,
      open: 0.5,
      power: 0.55,
    };
  }
}
