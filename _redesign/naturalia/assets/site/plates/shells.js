/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps: one shell from three sides. Another app, and its four numbers slide until it is another shell, with another mark on its back.
import { numbers } from '../folio/gl.js';
import { rgb } from '../folio/dyes.js';
import { between, KINDS, room } from '../folio/shell.js';
import { WAY, wear } from '../folio/coats.js';
import { smooth } from '../folio/sums.js';
import { apps } from '../apps.js';

const LONG = 0.61; // seconds from one shell to the next
const COLOURS = [
  { tint: ['bone', '#e7c79a', '#f6d9c0', 'rose'], mark: '#6b3119' },
  { tint: ['#f3e2c4', 'rose', '#fbe3cf', 'orange'], mark: '#7a2433' },
  { tint: ['bone', 'sky', '#efe6f0', 'plum'], mark: '#2f3f6b' },
  { tint: ['#f5efd2', 'sea', '#fdf0d8', 'gamboge'], mark: '#1f5a50' },
  { tint: ['cream', 'gamboge', '#fff3dc', 'madder'], mark: '#5a3a1c' },
];
// the views: where, how big, and how it is turned from the way it likes to lie
const VIEWS = {
  wide: [
    [0.27, 0.5, 0.9, [0, 0, 0]],
    [0.63, 0.5, 0.74, [0.32, 2.5, -0.2]],
    [0.875, 0.52, 0.56, [1.4, 0.7, 0.4]],
  ],
  narrow: [
    [0.33, 0.5, 0.9, [0, 0, 0]],
    [0.78, 0.3, 0.52, [0.32, 2.5, -0.2]],
    [0.76, 0.76, 0.46, [1.4, 0.7, 0.4]],
  ],
};

export default function (press) {
  const { gl } = press;
  const looks = apps.list.map((app, i) => ({
    app,
    kind: KINDS[i % KINDS.length],
    colours: COLOURS[i % COLOURS.length],
  }));
  // Only the last four plates need their print kept on the card. 'from' and 'to' are the newest.
  const recent = [];
  const dress = (one) => {
    if (!one.coat) {
      one.coat = numbers(gl, 4, wear(one.app)).t;
      if (recent.length >= 4) {
        const oldest = recent.shift();
        gl.deleteTexture(oldest.coat);
        oldest.coat = null;
      }
    } else recent.splice(recent.indexOf(one), 1);
    recent.push(one);
    one.tint ??= new Float32Array(one.colours.tint.flatMap(rgb));
    one.mark ??= rgb(one.colours.mark);
    return one;
  };
  const of = (app) => dress(looks[Math.max(0, apps.list.indexOf(app))]);
  let from = null;
  let to = null;
  let k = 0;
  let views = [];

  const shape = (sheet, items) => {
    const e = smooth(0, 1, k);
    const now = to ? between(from.kind, to.kind, e) : from.kind;
    const box = room(now);
    const long = Math.max(...[0, 1, 2].map((i) => box[1][i] - box[0][i]));
    items.forEach((it, i) => {
      const [, , s] = views[i];
      Object.assign(it, { rule: now.rule, trim: now.trim, lip: now.lip, ends: box });
      it.c = box[0].map((v, j) => (v + box[1][j]) / 2);
      it.rot = now.look.map((v, j) => v + VIEWS[sheet.phone ? 'narrow' : 'wide'][i][3][j]);
      it.put[2] = s / long;
      if (to) {
        const kick = Math.sin(Math.PI * e) * (i % 2 ? -1 : 1);
        const cause = to.app.motion;
        if (cause === 'orbit') it.rot[2] += kick * 0.56;
        else if (cause === 'pour') it.rot[0] += kick * 0.34;
        else if (cause === 'attract') it.rot[1] += kick * 0.48;
        else it.put[2] *= 1 + Math.abs(kick) * 0.07;
      }
      it.coat = from.coat;
      it.coat2 = to?.coat;
      it.mix = to ? Math.max(0.002, e) : 0;
      it.tint = to ? from.tint.map((v, j) => v + (to.tint[j] - v) * e) : from.tint;
      it.mark = to ? from.mark.map((v, j) => v + (to.mark[j] - v) * e) : from.mark;
      sheet.pose(it);
    });
  };
  return {
    lay(w, h, phone, sheet) {
      if (!looks.length) return [];
      from ??= of(apps.app);
      views = VIEWS[phone ? 'narrow' : 'wide'].map(([x, y, s]) => [
        x * w,
        y * h,
        s * Math.min(h, w * (phone ? 0.62 : 0.5)),
      ]);
      const items = views.map(([x, y, s], i) => ({
        name: `shell${i}`,
        put: [x, y, s, 0.22],
        box: [x - s * 0.62, y - s * 0.62, s * 1.24, s * 1.24],
        room: 0.12,
        coatWay: WAY,
        delay: i * 0.4,
        holds: true,
        note: 3 + i * 2,
        long: 0.1,
        spin: [0, 0],
        way: [0.2, -1],
      }));
      sheet.phone = phone;
      shape(sheet, items);
      if (!sheet.wired) {
        sheet.wired = true;
        apps.onFrame(({ app }) => {
          if (to) from = to;
          to = of(app);
          sheet.play?.('shell');
          k = sheet.still ? 1 : 0;
          sheet.reprint();
        });
      }
      return items;
    },
    tick(dt, sheet) {
      if (!to) return false;
      k = Math.min(1, k + dt / LONG);
      if (k >= 1) {
        from = to;
        to = null;
      }
      shape(sheet, sheet.items);
      return true;
    },
  };
}
