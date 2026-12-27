/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole stack of sheets as numbers for the graphics card: which things can be seen from where the eye is, how much mist lies over each,
// how black it is when it stands in front, and which lamps burn. From the last sheet to the first.
import { EACH } from './glass.js';
import { KIND, LAMPS } from './paint.js';
import { FOCUS, HIGH } from './place.js';
import { DEEP } from './places/shaft.js';

export const IRIS = [0.17, 0.05]; // how soft things get in front of the depth in focus and behind it
const LONG = 20; // the depth that takes most of the colour out of a thing
const CLEARED = 95; // the same when the mist has been blown away
const START = 12.6; // where the mist begins
const LEAST = 0.55; // nearer than this nothing is drawn
const GONE = 0.93; // more mist than this and it might as well not be there
const NIGHT = { frame: [0.7, 1], ground: [0.4, 0.7] }; // how fast things get black in front, and how black: the frame of a stop, and whatever one has stood on
const APPEAR = 0.35; // seconds for something whose paint has only just come
// as near as this a thing is so much out of focus that one sees through it, down to nothing: the black frame of a stop, and whatever one has stood on
const CLOSE = { frame: [0.6, 3.6], ground: [5, 11.6] };
const PAST = [0.65, 7]; // the black frame of a stop thins out by this much, once the eye has gone on by so many units: there is another picture behind it now
const PASSED = [10.1, 11.7]; // the steps they have come down are gone at this distance, and all there at that
const BY = { d: 1.7, size: 3.4 }; // a sheet this near is going by the glass, and one hears it if it is at least this large
const TINY = 0.004; // a thing smaller than this share of the picture is left out
const MOSS = { near: 2.4, idle: 0.16, most: 1.5, quick: 3.5 };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export class Stack {
  constructor(glass, pages, mood, items, lamps) {
    Object.assign(this, { glass, pages, mood, items, lamps });
    this.flat = new Float32Array(LAMPS * 4);
    this.n = 0;
  }
  // `s`: { eye, lean, time, dt, dots (of the screen for a unit in focus), wide (units), still, clear, soot(z), lights: [{x, y, z}], loose, water, pond, pane }
  fill(s) {
    this.n = 0;
    this.s = s;
    this.long = LONG + (CLEARED - LONG) * s.clear;
    this.plain(KIND.sky);
    const seen = [];
    for (const list of [this.items, s.loose]) {
      for (const it of list) {
        const d = it.z - s.eye[2];
        if (d < LEAST || it.gone) continue;
        const mist = this.thick(d);
        if (mist > GONE && (it.most ?? 1) > GONE) continue;
        if (this.sees(it, d)) seen.push(it);
      }
    }
    const depth = (it) =>
      s.notes && it.page && Math.abs(it.z - s.eye[2] - FOCUS) < 1 ? it.z - 2 : (it.order ?? it.z);
    seen.sort((a, b) => depth(b) - depth(a));
    for (const it of seen) {
      if (it.wet && s.pond > 0.01) this.put(it, true);
      this.put(it, false);
    }
    this.plain(KIND.frame);
    this.seen = seen.length;
    return this.n;
  }
  thick(d) {
    return 1 - Math.exp(-Math.max(0, d - START) / this.long);
  }
  // the largest sheet that has gone by the glass while the eye went from `z0` to `z1`
  goneBy(z0, z1) {
    const [a, b] = [Math.min(z0, z1) + BY.d, Math.max(z0, z1) + BY.d];
    let [most, size] = [null, BY.size];
    for (const it of this.items) {
      if (it.z <= a || it.z > b || !it.thing) continue;
      const large = (it.thing.box[2] - it.thing.box[0]) * it.s;
      if (large > size) [most, size] = [it, large];
    }
    return most && { x: most.x, size };
  }
  // could any of it be inside the picture?
  sees(it, d) {
    const { eye, lean, wide } = this.s;
    const k = FOCUS / d;
    let [x0, y0, x1, y1] = [-it.w, -(it.h || it.w), it.w, it.h || it.w];
    let size = 1;
    if (it.thing) {
      [x0, y0, x1, y1] = it.thing.box;
      size = it.s;
      if (it.flip) [x0, x1] = [-x1, -x0];
      if (Math.max(x1 - x0, y1 - y0) * size * k < TINY * HIGH) return false;
    } else if (it.kind === KIND.shaft) y0 = 0;
    const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
    let [hw, hh] = [((x1 - x0) / 2) * size, ((y1 - y0) / 2) * size];
    if (it.turn) {
      const more = Math.abs(Math.sin(it.turn)) * (Math.max(hw, hh) + Math.hypot(mx, my) * size);
      hw += more;
      hh += more;
    }
    const soft = d < FOCUS ? 0.6 : 0.1;
    const x = (it.x + mx * size - eye[0]) * k + lean[0];
    const y = (it.y - my * size - eye[1]) * k + lean[1];
    return (
      Math.abs(x) - hw * k < wide / 2 + soft &&
      (Math.abs(y) - hh * k < HIGH / 2 + soft || (it.wet && this.s.pond > 0.01))
    );
  }
  write(...numbers) {
    this.glass.list.set(numbers, this.n++ * EACH);
  }
  plain(kind) {
    this.write(
      0,
      0,
      0,
      1,
      1,
      0,
      0,
      1,
      0,
      0,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      kind,
      2,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
    );
  }
  put(it, twin) {
    if (this.n > this.glass.list.length / EACH - 3) return;
    const { eye, time, still, soot, water, dots } = this.s;
    const d = it.z - eye[2];
    const u = it.z / DEEP;
    const air = this.mood.air(u, d);
    const down = twin ? -1 : 1;
    const y = twin ? 2 * water - it.y : it.y;
    if (it.thing) {
      const p = this.pages.find(it.thing, (dots * it.s * FOCUS) / d);
      if (!p) return;
      const turn = it.turn + this.passing(it);
      const [c, s] = [Math.cos(turn) * it.s, Math.sin(turn) * it.s];
      const f = it.flip ? -1 : 1;
      const [foot, footOver] = it.foot ?? [0, 0];
      const [head, headOver] = it.head ?? [0, 0];
      const what = it.frame ? 'frame' : 'ground';
      const [none, all] = CLOSE[what];
      const night = NIGHT[what];
      const dark =
        it.kind === KIND.crew
          ? it.dark
          : Math.max(it.dark, night[1] * (1 - Math.exp(-Math.max(0, FOCUS - 0.7 - d) * night[0])));
      const near = clamp((d - none) / (all - none));
      const past = it.frame ? clamp((eye[2] + FOCUS - Math.ceil(u) * DEEP) / PAST[1]) : 0;
      const there =
        (still ? 1 : clamp((time - p.born) / APPEAR, 0.02)) *
        (it.fade ?? 1) *
        near *
        near *
        (3 - 2 * near) *
        (1 - PAST[0] * past) *
        (it.way ? clamp((d - PASSED[0]) / (PASSED[1] - PASSED[0])) : 1);
      this.write(
        it.x,
        y,
        it.z,
        there,
        c * f,
        -s * f * down,
        -s,
        -c * (it.tall ?? 1) * down,
        ...p.box,
        ...p.uv,
        p.page,
        it.kind,
        it.hue ?? this.mood.hue(u),
        clamp(dark),
        ...air,
        Math.min(it.most, this.thick(d)),
        still ? 0 : it.sway,
        this.shine(it),
        foot,
        footOver,
        head,
        headOver,
        twin ? 1 : it.page ? 1 + it.page : 0,
        soot(it.z),
      );
      return;
    }
    const [c, s] = [Math.cos(it.turn), Math.sin(it.turn)];
    const shaft = it.kind === KIND.shaft;
    const rise = it.kind === KIND.mote && !still ? Math.sin(time * 0.3 + it.drift) * 0.3 : 0;
    const drift = it.kind === KIND.mote && !still ? Math.sin(time * 0.17 + it.drift * 3) * 0.4 : 0;
    const much =
      it.much * (it.flicker ? this.shine(it) : 1) * (it.kind === KIND.halo ? 1 - 0.75 * soot(it.z) : 1);
    this.write(
      it.x + drift,
      y + rise,
      it.z,
      1,
      c,
      s * down,
      s,
      -c * down,
      -it.w,
      shaft ? 0 : -(it.h || it.w),
      it.w,
      it.h || it.w,
      0,
      0,
      1,
      1,
      0,
      it.kind,
      2,
      0,
      ...(it.colour ?? air),
      much,
      0,
      1,
      0,
      0,
      0,
      0,
      twin ? 1 : 0,
      0,
    );
  }
  // grass and fronds give way when somebody comes past, and swing back
  passing(it) {
    const { walker, still } = this.s;
    if (!it.sway || still || Math.abs(it.z - walker.z) > 2.6 || !walker.wind) return 0;
    const far = Math.abs(it.x - walker.x) / 1.7;
    return far < 1 ? 0.22 * (1 - far) * walker.wind : 0;
  }
  // how strongly the bright parts of a thing burn
  shine(it) {
    if (it.moss) return it.shine * (it.glow ?? MOSS.idle);
    if (it.flicker) return it.shine * (this.s.steady + (1 - this.s.steady) * this.flicker());
    return it.shine;
  }
  flicker() {
    const { time, still } = this.s;
    if (still) return 0.5;
    const n = Math.sin(time * 13) * Math.sin(time * 5.3 + 1) + 0.6 * Math.sin(time * 31 + 2);
    return time % 5.3 < 1.4 ? 0.12 : n > 0.1 ? 1 : 0.25;
  }
  // moss wakes when a light comes near, and stays awake for a while
  wake(lights, dt, z, still) {
    for (const it of this.moss ?? (this.moss = this.items.filter((i) => i.moss))) {
      if (Math.abs(it.z - z) > DEEP / 2) continue;
      let near = 0;
      for (const l of lights)
        near = Math.max(near, 1 - Math.hypot(it.x - l.x, it.y - l.y) / (MOSS.near * (l.far ?? 1)));
      const want = MOSS.idle + (MOSS.most - MOSS.idle) * clamp(near * 1.6);
      it.glow = still
        ? want
        : (it.glow ?? MOSS.idle) +
          (want - (it.glow ?? MOSS.idle)) * (1 - Math.exp(-dt * (want > (it.glow ?? 0) ? MOSS.quick : 0.7)));
    }
  }
  // the lamps that matter from here: `first` ones always, then those nearest to the depth in focus
  burning(first, eye) {
    const { flat } = this;
    flat.fill(0);
    const z = eye[2] + FOCUS;
    const near = this.lamps
      .filter(
        (l) =>
          l.z > eye[2] + 2 &&
          l.z < z + 26 &&
          !l.out &&
          (Math.abs(l.x - eye[0]) - l.far) * FOCUS < (l.z - eye[2]) * 11,
      )
      .sort((a, b) => Math.abs(a.z - z) - Math.abs(b.z - z));
    [...first, ...near]
      .slice(0, LAMPS)
      .forEach((l, i) => flat.set([l.x, l.y, l.z, l.far * (l.strong ?? 1)], i * 4));
    return flat;
  }
}
