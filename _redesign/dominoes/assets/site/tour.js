/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera is for every place on the page, and how far the wave has got by then.
// At a stop it frames what stands there, whatever the window's shape; in between it runs along behind the front, close to the floor.
import { Camera, unit } from './gpu.js';
import { on, BENCH } from './course/course.js';
import { ROOM } from './hall/room.js';
import { clamp, mix, smooth } from './kit/shape.js';

const { sin, cos } = Math;
const blend = (a, b, k) => {
  const out = {};
  for (const n of Object.keys(a))
    out[n] = Array.isArray(a[n]) ? a[n].map((v, i) => mix(v, b[n][i], k)) : mix(a[n], b[n], k);
  return out;
};

/* a smooth line through given points that never goes back: [[u, T]...] */
function track(list) {
  const n = list.length;
  const slope = list.map((_, i) =>
    i < n - 1 ? (list[i + 1][1] - list[i][1]) / (list[i + 1][0] - list[i][0]) : 0,
  );
  const lean = list.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    return slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i]);
  });
  return (u) => {
    if (u <= list[0][0]) return list[0][1];
    if (u >= list[n - 1][0]) return list[n - 1][1];
    const i = list.findIndex((p, k) => u < list[k + 1][0]);
    const [[a, p], [b, q]] = [list[i], list[i + 1]];
    const [h, t] = [b - a, (u - a) / (b - a)];
    const [t2, t3] = [t * t, t * t * t];
    return (
      p * (2 * t3 - 3 * t2 + 1) +
      h * lean[i] * (t3 - 2 * t2 + t) +
      q * (3 * t2 - 2 * t3) +
      h * lean[i + 1] * (t3 - t2)
    );
  };
}

function bounds(seen) {
  return [
    Math.min(...seen.map((s) => s[0])),
    Math.min(...seen.map((s) => s[1])),
    Math.max(...seen.map((s) => s[0])),
    Math.max(...seen.map((s) => s[1])),
  ];
}

export class Tour {
  constructor(course, board, giants, narrow) {
    Object.assign(this, { course, board, giants, narrow, cam: new Camera(), kept: new Map() });
    const { field, rings, found, shelf, run, mast } = course;
    const first = rings.fields.length ? Math.min(...rings.fields.map((f) => f.from)) : rings.end;
    this.wave = track([
      [0, -6],
      [0.44, field.all + 10],
      [0.86, first - 6],
      [1, first + 95],
      [1.42, rings.end + 6],
      [1.66, found.from],
      [2, mix(found.from, found.end, 0.66)],
      [2.4, found.end + 14],
      [2.8, shelf.from - 40],
      [3, shelf.from - 3],
      [3.36, shelf.end + 14],
      [3.44, run.balloons[0].when - 16],
      [3.56, run.balloons.at(-1).when + 10],
      [3.62, run.steps.from],
      [3.72, run.steps.to],
      [3.76, run.slow[0]],
      [3.84, run.slow[1]],
      [3.93, run.crew - 70],
      [4, run.crew],
      [4.2, run.to - 30],
      [4.3, run.to],
      [4.42, mast.to],
      [4.62, giants.from - 6],
      [4.72, giants.last.from],
      [4.97, giants.last.to],
      [5, giants.last.end],
    ]);
    // how the camera goes along: at which time how high, how far behind, how far ahead it looks, how far to one side, how wide it sees, how much of the lens is open
    this.gait = [
      [0, 0.62, 44, 40, 0.1, 0.8, 0.012],
      [field.all, 0.62, 44, 40, 0.1, 0.8, 0.012],
      [first - 60, 0.9, 50, 40, 0, 0.8, 0.012],
      [rings.end, 0.95, 46, 30, 0.2, 0.8, 0.012],
      [found.from, 1.1, 50, 30, 0, 0.8, 0.012],
      [found.end, 0.9, 46, 30, 0.2, 0.8, 0.012],
      [shelf.end, 0.7, 40, 30, -0.4, 0.8, 0.012],
      [run.balloons[0].when - 20, 0.36, 36, 24, -0.34, 0.75, 0.014],
      [run.balloons.at(-1).when + 6, 0.36, 36, 24, -0.34, 0.75, 0.014],
      [run.steps.from + 26, 0.62, 34, 22, -0.42, 0.75, 0.014],
      [run.steps.to - 26, 0.62, 34, 22, -0.42, 0.75, 0.014],
      [run.slow[0] - 6, 0.13, 13, 8, -0.1, 0.62, 0.011],
      [run.slow[1], 0.12, 12, 8, -0.09, 0.62, 0.011],
      [run.slow[1] + 60, 0.62, 44, 34, 0, 0.8, 0.012],
      [run.to - 60, 0.7, 50, 30, 0.5, 0.8, 0.012],
      [run.to, 0.62, 52, 20, 0.7, 0.75, 0.012],
      [mast.to, 0.62, 54, 26, 0.7, 0.75, 0.012],
      [giants.from, 0.5, 44, 24, 0.6, 0.8, 0.012],
      [giants.from + 400, 0.5, 44, 24, 0.6, 0.8, 0.012],
    ];
    // between which places the camera lets go of one stop, and takes hold of the next
    this.hold = [
      [0.44, 0.6, 0.84, 1],
      [1.36, 1.56, 1.6, 1.86],
      [2.36, 2.56, 2.66, 2.92],
      [3.3, 3.42, 3.87, 3.99],
      [4.14, 4.26, 4.56, 4.74],
    ];
  }
  /* aspect: width by height; free: for each stop the part of the picture that is not under words, from -1 to 1 [left, bottom, right, top] */
  size(aspect, free) {
    this.aspect = aspect;
    this.free = free;
    this.kept.clear();
  }
  /* stands so that all the points fit into the free part. az and el: from where; tilt: how far the camera looks down */
  frame(points, i, { az = 0, el, tilt = el, fov, inside = false, ...rest }) {
    const { cam } = this;
    const [l, b, r, t] = this.free[i];
    const middle = [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
    const out = [sin(az) * cos(el), sin(el), cos(az) * cos(el)];
    const look = [-sin(az) * cos(tilt), -sin(tilt), -cos(az) * cos(tilt)];
    let far = 5;
    let box = [0, 0, 0, 0];
    Object.assign(cam, { fov, shift: [0, 0], roll: 0 });
    for (let k = 0; k < 24; k++) {
      cam.p = middle.map((v, q) => v + out[q] * far);
      cam.to = cam.p.map((v, q) => v + look[q]);
      cam.aim(this.aspect);
      const seen = points.map((p) => cam.on(p));
      if (seen.some((s) => s[2] < 0.2)) {
        far *= 1.3;
        continue;
      }
      box = bounds(seen);
      // the other way round for something to write on: its far edge is as wide as the words, or more
      if (inside) box = [seen[0][0], seen[2][1], seen[1][0], seen[0][1]];
      const over = [(box[2] - box[0]) / (r - l), (box[3] - box[1]) / (t - b)];
      far *= (inside ? Math.min(...over) : Math.max(...over)) ** 0.8;
    }
    const p = cam.p.map((v, k) =>
      k === 2 ? clamp(v, ROOM.z0 + 0.4, ROOM.z1 - 0.4) : k === 1 ? Math.min(v, ROOM.y1 - 0.6) : v,
    );
    const to = p.map((v, k) => v + look[k]);
    // Above the post walls the lens can hit the ceiling. Frame their
    // painted faces from the real position, widening the lens if needed.
    if (i === 3 && p[1] !== cam.p[1]) {
      Object.assign(cam, { p, to });
      cam.aim(this.aspect);
      box = bounds(points.map((point) => cam.on(point)));
      const scale = Math.max(1, (box[2] - box[0]) / (r - l), (box[3] - box[1]) / (t - b));
      fov = 2 * Math.atan(Math.tan(fov / 2) * scale);
      box = box.map((x) => x / scale);
    }
    return {
      p,
      to,
      fov,
      shift: [(box[0] + box[2] - l - r) / 2, (box[1] + box[3] - b - t) / 2],
      focus: middle,
      expose: 0.8,
      blur: 0.012,
      reach: 4.4,
      close: 2.4,
      ...rest,
    };
  }
  stop(i, u, T) {
    const { narrow, course, board } = this;
    const flat = (x0, z0, x1, z1, y = 0.04) => [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ];
    const once = (key, make) =>
      this.kept.has(key) ? this.kept.get(key) : this.kept.set(key, make()).get(key);
    if (i === 0) {
      const { x0, x1, z0, z1 } = course.field;
      const at = once('name', () =>
        this.frame(
          flat(x0, z0, x1, z1),
          0,
          narrow ? { el: 0.62, tilt: 0.36, fov: 1.1 } : { az: 0.02, el: 0.74, tilt: 0.5, fov: 0.92 },
        ),
      );
      // the camera leans a little after the wave
      const k = smooth(0, 0.5, u) * 0.35;
      return {
        ...at,
        p: [at.p[0] + k, at.p[1] - k * 0.5, at.p[2] - k * 0.6],
        to: [at.to[0] + k, at.to[1] - k * 0.5, at.to[2] - k * 0.6],
      };
    }
    if (i === 1) {
      const { fields, z, r } = course.rings;
      if (!fields.length) return this.follow(T);
      if (narrow) {
        // one after another, as they go
        const one = (f) =>
          once(`talk${f}`, () =>
            this.frame(flat(fields[f].x - r, z - r, fields[f].x + r, z + r), 1, {
              el: 0.72,
              tilt: 0.6,
              fov: 0.9,
              reach: 2.4,
            }),
          );
        const first = fields[0].from;
        const gap = fields.length > 1 ? fields[1].from - first : 1;
        const f = clamp((T - first - 60) / gap, 0, fields.length - 1);
        const k = Math.floor(Math.min(f, fields.length - 1.001));
        return fields.length > 1
          ? blend(one(Math.max(0, k)), one(Math.max(0, k) + 1), smooth(0.25, 0.95, f - Math.max(0, k)))
          : one(0);
      }
      return once('talks', () => {
        const xs = fields.map((f) => f.x);
        return this.frame(flat(Math.min(...xs) - r, z - r, Math.max(...xs) + r, z + r), 1, {
          az: 0.04,
          el: 0.6,
          tilt: 0.44,
          fov: 0.8,
          reach: 5,
        });
      });
    }
    if (i === 2) {
      const { x0, x1, z0, z1, goal, r } = course.found;
      return once('found', () =>
        this.frame(
          [...flat(x0, z0, x1, z1), [goal[0] + r, 0, goal[2]]],
          2,
          narrow
            ? { el: 0.86, tilt: 0.74, fov: 0.95, reach: 3 }
            : { az: 0.16, el: 0.92, tilt: 0.68, fov: 0.8 },
        ),
      );
    }
    if (i === 3) {
      const { walls } = course.shelf;
      if (!walls.length) return this.follow(T);
      return once('walls', () =>
        this.frame(
          walls.flatMap((v) => [0, v.h].flatMap((y) => [-1, 1].map((s) => [v.x + (s * v.w) / 2, y, v.z]))),
          3,
          narrow
            ? { el: 0.66, tilt: 0.5, fov: 0.9, reach: 3.4 }
            : { az: -0.06, el: 0.5, tilt: 0.31, fov: 0.78, reach: 3.6 },
        ),
      );
    }
    if (i === 4)
      return once('studio', () =>
        this.frame(
          [
            ...flat(board.x0, board.z0, board.x1 + (narrow ? 0.24 : 0.46), board.z1),
            [board.x0 + 0.5, 0.9, board.z0 - 0.4],
            [board.x1 - 0.7, 1.18, board.z0 - 0.3],
          ],
          4,
          {
            az: narrow ? 0 : 0.05,
            el: 0.74,
            tilt: 0.55,
            fov: narrow ? 0.9 : 0.72,
            reach: 2.6,
            focus: [board.x, 0.1, board.z0 + 0.25],
            blur: 0.014,
          },
        ),
      );
    return this.#end(u);
  }
  // in front of the last stone, low, while it leans over us; then up, to look down at what is on its back
  #end(u) {
    const { last, x } = this.giants;
    const { narrow } = this;
    const k = smooth(4.86, 5, u);
    const foot = last.z + last.h;
    const low = {
      p: [x + 0.5, narrow ? 0.75 : 0.62, foot + (narrow ? 1.9 : 1.35)],
      to: [x + 0.05, narrow ? 1.0 : 0.95, last.z],
      fov: narrow ? 1.15 : 0.95,
      shift: [0, 0],
      focus: [x, 1, last.z],
      expose: 0.8,
      blur: 0.012,
      reach: 3.6,
      close: 2.4,
    };
    const high =
      this.kept.get('table') ??
      this.kept
        .set(
          'table',
          this.frame(this.giants.table, 5, {
            az: narrow ? 0 : 0.03,
            el: 1,
            tilt: 0.78,
            fov: 0.95,
            reach: 3.6,
            inside: true,
          }),
        )
        .get('table');
    return blend(low, high, k);
  }
  follow(T) {
    const { trail } = this.course;
    const g = this.gait;
    const i = clamp(g.findIndex((v) => v[0] > T) - 1, 0, g.length - 2);
    const k = clamp((T - g[i][0]) / (g[i + 1][0] - g[i][0]), 0, 1);
    const [, high, behind, ahead, side, fov, blur] = g[i].map((v, q) =>
      mix(v, g[i + 1][q], k * k * (3 - 2 * k)),
    );
    const [cx, cz] = on(trail, trail.way, T);
    const [bx, bz] = on(trail, trail.way, T - behind);
    const [ax, az] = on(trail, trail.way, T + ahead);
    const d = unit([ax - bx, 0, az - bz]);
    // up on the bench everything is a little higher
    const { z0, z1, high: top } = BENCH;
    const lift = Math.abs(cx - BENCH.x) < 0.3 ? top * smooth(z0 - 1, z0, cz) * smooth(z1 + 1, z1, cz) : 0;
    const p = [bx - d[2] * side, high + lift, bz + d[0] * side];
    const to = [mix(cx, ax, 0.45), lift + 0.03, mix(cz, az, 0.45)];
    const wide = this.narrow ? 1.18 : 1;
    return {
      p,
      to,
      fov: fov * wide,
      shift: [0, 0],
      focus: [cx, lift, cz],
      expose: 0.8,
      blur,
      reach: clamp(high * 3.4, 0.9, 3),
      close: 2.4,
    };
  }
  at(u) {
    const T = this.wave(u);
    const i = clamp(Math.floor(u), 0, 4);
    const [a0, a1, b0, b1] = this.hold[i];
    const [from, to] = [1 - smooth(a0, a1, u), smooth(b0, b1, u)];
    let s = null;
    if (from > 0) s = this.stop(i, u, T);
    if (from < 1 && to < 1) {
      const f = this.follow(T);
      s = s ? blend(f, s, from) : f;
    }
    if (to > 0) {
      const next = this.stop(i + 1, u, T);
      s = s && to < 1 ? blend(s, next, to) : next;
    }
    return { ...s, wave: T };
  }
}
