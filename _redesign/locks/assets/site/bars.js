/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second door, at noon: a portcullis behind bars as thick as a leg, one for each talk, with the talk on it. They shoot out to
// the left and to the right, and the door goes up.
import { mat, rgb, GLASS, CHINA } from './metal.js';
import { RAYS } from './finish.js';
import { china, ruby, bar, post, under, GOLD, PALE, STEEL, WHITE } from './trim.js';
import { clip, ease, max, min } from './art.js';

const CORAL = rgb('#dd3f58'),
  DEEP = rgb('#a3122e');

export function bars() {
  // how each bar jolts: how far, and how fast
  let jolt = [],
    idle = 0;
  // the wheel: how far it is wound up, and how fast it turns. It draws the bars back a little, and then slips
  const wheel = { at: 0, v: 0, tight: false, hard: false };
  const away = (i, w) => clip((w - 0.02 - i * 0.055) / 0.2) ** 2;
  const way = (i) => (i % 2 ? 1 : -1);
  const it = {
    goes: 0.36,
    runs: 0.28,
    light: {
      sun: [1, 0.93, 0.76],
      sky: [1.05, 0.86, 0.9],
      low: [1, 0.6, 0.35],
      mood: [1.2, 1, 0.8, 0.0001],
      far_: [1, 0.72, 0.6, 0],
      beam: 0.4,
    },
    at: (i, s, w) =>
      way(i) * (away(i, w) * s.W * 1.5 + clip(wheel.at / 2.4) * min(26, s.W * 0.045)) + (jolt[i]?.x ?? 0),
    lift: (w) => ease(clip((w - 0.28) / 0.36)),
    step(dt, s, near, noise) {
      const n = s.frames[1].bolts.length;
      while (jolt.length < n) jolt.push({ x: 0, v: 0 });
      idle += dt;
      // somebody tries them all, one after the other
      if (near && !s.calm && idle > 4.2) {
        idle = 0;
        wheel.v += 1.6;
        jolt.forEach((j, i) => (j.late = i * 0.11 + 0.01));
      }
      const { at } = wheel;
      if (s.calm) Object.assign(wheel, { at: 0, v: 0, hard: false });
      if (wheel.v > 0 && wheel.tight) wheel.v -= wheel.v * 2.2 * dt;
      else wheel.v += (-wheel.at * 70 - wheel.v * 5) * dt;
      if (wheel.v < 0.6) wheel.tight = false;
      wheel.at += wheel.v * dt;
      if (at > 0.5 && wheel.at < 0.5) wheel.hard = true;
      if (at > 0 && wheel.at <= 0 && wheel.hard) {
        // and they slam home
        wheel.hard = false;
        noise?.('clunk');
        s.hit(0.5);
        jolt.forEach((j, i) => (j.v -= way(i) * 330));
      }
      jolt.forEach((j, i) => {
        if (j.late > 0 && (j.late -= dt) <= 0) {
          j.v += way(i) * 190;
          j.late = 0;
        }
        j.v += (-j.x * 900 - j.v * 11) * dt;
        j.x += j.v * dt;
      });
    },
    tap(s, x, y) {
      const f = s.frames[1];
      let best = 0;
      f.bolts.forEach((q, i) => {
        const mid = (a) => Math.abs(a.y + a.h / 2 - s.H / 2 - s.inside - y);
        if (mid(q) < mid(f.bolts[best])) best = i;
      });
      if (jolt[best]) jolt[best].v += way(best) * 260;
      if (wheel.at < 2) Object.assign(wheel, { v: max(wheel.v, 0) + 6.4, tight: true });
      idle = 0;
      return 'ratchet';
    },
    hole(s, w, go, past) {
      const foot = s.frames[1].tall - s.H / 2 - past + 46 - it.lift(w) * s.H * 1.35 - 20;
      return foot > s.H / 2 ? null : [-s.W * 2, foot, s.W * 2, s.H * 2];
    },
    draw(b, o, { s, w, z, past }) {
      const { W, H } = s,
        f = s.frames[1],
        up = it.lift(w) * H * 1.35,
        top = -H / 2 - past,
        X = (q) => q.x + q.w / 2 - W / 2,
        Y = (q) => q.y + q.h / 2 + top;
      const wide = W * 2.4,
        high = f.tall + H,
        foot = top + f.tall + 46;
      const mid = f.bolts.length ? (Y(f.bolts[0]) + Y(f.bolts.at(-1))) / 2 : 0;
      b.m = mat.move(0, -up, z);
      b.plate(0, foot - high / 2, wide, high, {
        bevel: [0, 6],
        ink: CORAL,
        grain: RAYS,
        deep: 0.6,
        slide: [0, (foot - high / 2 - mid) / 256],
        gloss: GLASS(0.8),
      });
      if (up > 1) {
        under(b, 0, foot, wide, 130, 1);
        // the teeth it stands on
        const n = Math.ceil(W / 58);
        for (let i = -n; i <= n; i++) post(b, i * 58, foot + 22, 24, 52, { ink: PALE, round: 6, shade: 6 });
      }
      bar(b, 0, foot - 14, wide, 30, { ink: GOLD, shade: 6 });
      if (o.parts)
        works(b, o.parts, s, {
          wound: wheel.at,
          top: (f.hint ? Y(f.hint) + f.hint.h / 2 : 0) + 6,
          foot: foot - 32,
          w,
          up,
        });
      const g = min(1.25, max(0.9, H / 820)),
        edge = W / 2 - 13 * g;
      // straps that hold the bars
      const room = f.bolts.map((q) => q.h + 14);
      f.bolts.forEach((q, i) => {
        for (const k of [-1, 1])
          b.plate(k * edge, Y(q), 30 * g, room[i] + 34 * g, {
            round: 10 * g,
            bevel: 4,
            ink: DEEP,
            gloss: GLASS(0.5),
            shade: 7,
          });
      });
      china(b, X(f.plate), Y(f.plate), f.plate.w, f.plate.h, { round: 16 });
      if (f.hint)
        china(b, X(f.hint), Y(f.hint), f.hint.w, f.hint.h, { round: f.hint.h / 2, rim: 3.5, shade: 5 });
      b.m = mat.move(0, 0, z);
      f.bolts.forEach((q, i) => {
        const x = it.at(i, s, w),
          h = room[i];
        if (Math.abs(x) > W * 1.45) return;
        const long = W * 1.12,
          from = -way(i) * W * 0.02;
        b.fog(x + from + 6, Y(q) + h * 0.3 - up, long, h, { soft: 26, round: h / 2, alpha: 0.42 });
        bar(b, x + from, Y(q), long, h, {
          ink: i % 2 ? STEEL : GOLD,
          bevel: [h * 0.3, h / 2],
          round: h * 0.3,
        });
        for (const k of [-1, 1])
          for (const d of [0, 9])
            bar(b, x + from + k * (long / 2 - h * 0.3 - 6 - d), Y(q), 4, h + 3, {
              ink: DEEP,
              gloss: 0.8,
              grain: 0,
            });
        b.plate(x + X(q), Y(q), q.w + 12, q.h - 2, { round: 9, bevel: 2, ink: PALE, gloss: 0.9 });
        b.plate(x + X(q), Y(q), q.w + 7, q.h - 7, {
          round: 7,
          bevel: 1.6,
          ink: WHITE,
          gloss: CHINA(0.4),
          glow: 0.6,
        });
      });
      b.m = mat.move(0, -up, z);
      f.bolts.forEach((q, i) => {
        for (const k of [-1, 1]) {
          b.plate(k * edge, Y(q), 13 * g, room[i] + 14 * g, {
            round: 6,
            bevel: [6 * g, 9],
            ink: GOLD,
            gloss: 0.95,
            shade: 6,
          });
          for (const j of [-1, 1]) ruby(b, k * edge, Y(q) + j * (room[i] / 2 + 9 * g), 6.5 * g);
        }
      });
    },
    words(s, { w, k, past }, show) {
      const f = s.frames[1],
        up = it.lift(w) * s.H * 1.35;
      show(f.plate.e, { k, y: -up * k, box: f.plate, past });
      if (f.hint) show(f.hint.e, { k, y: -up * k, box: f.hint, past });
      f.bolts.forEach((q, i) => show(q.e, { k, x: it.at(i, s, w) * k, box: q, past }));
      return w < 0.2;
    },
    // he turns the wheel, as hard as he can
    pose: (t, w) => {
      const a = t * 2.6 + w * 30 + wheel.at * 2;
      return {
        man: {
          lean: 0.08 + 0.05 * Math.cos(a),
          left: [-10 + 12 * Math.cos(a), -64 + 12 * Math.sin(a)],
          right: [40 + 12 * Math.cos(a), -62 + 12 * Math.sin(a)],
          look: [0.8, -0.2],
        },
      };
    },
    seats(s) {
      const f = s.frames[1],
        y = f.y + f.h - s.H / 2,
        size = min(1.15, (f.h - 6) / 122, s.W / 380),
        x = min(f.w / 2 - 6, 250) - 54 * size;
      return { dog: [x, y, size, -1], man: [-x, y, size, 1] };
    },
  };
  return it;
}

// The wheels that lift the door: they lean against each other, and turn when a bar is rattled and while the door goes up
function works(b, parts, s, { wound, top, foot, w, up }) {
  const high = foot - top;
  if (high < 50) return;
  const R = min(high * 0.62, s.W * 0.3),
    y = foot - high * 0.42,
    turn = (s.calm ? 0 : s.t * 0.12) + w * 5 + up / R + wound,
    small = R * 0.42,
    far = R + small - R * 0.075;
  for (const [x, dy, r, sheet, a, tint] of [
    [far * 0.9, -far * 0.42, small, parts.pinion, -turn * 2.4 + 0.1, undefined],
    [-far * 0.9, -far * 0.42, small, parts.pinion, -turn * 2.4 + 0.28, undefined],
    [0, 0, R, parts.wheel, turn, [1.3, 1.22, 1.05]],
  ]) {
    b.sheet(sheet, x, y + dy, {
      size: (r * 2) / sheet.w,
      turn: a,
      tint,
      shade: { far: r * 0.12, soft: 2.2, alpha: 0.5 },
    });
    ruby(b, x, y + dy, r * 0.13);
  }
}
