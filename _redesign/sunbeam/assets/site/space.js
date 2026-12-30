/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Eight minutes of nothing much: the Sun behind, the Earth ahead, and a small world for every talk.
import { lowPower } from './surface.js';
import {
  TAU,
  between,
  clamp,
  dice,
  disc,
  down,
  lump,
  mix,
  oval,
  shaded,
  soft,
  stamp,
  step,
  thin,
  twinkle,
} from './draw.js';
import { SPACE as K } from './colours.js';
import { star } from './star.js';
import { fireworks, globe } from './globes.js';
import { light, trail } from './light.js';
import { puffs, rocket } from './rocket.js';
import { LIT } from './moods.js';

const PACE = 0.36; // of the window's width in a second: nothing goes faster than this here

// the dark, for this place and for the last one: stars, and clouds in steps. There are no stars in `clear`: that is for words
export function night(c, s, slide = 0, tones = K, clear = null) {
  c.fillStyle = down(c, 0, s.H, ...tones.sky);
  c.fillRect(0, 0, s.W, s.H);
  tones.cloud.forEach((colour, i) => {
    c.fillStyle = thin(colour, 0.62);
    const y = s.H * (0.5 + i * 0.13),
      tall = s.H * (0.2 - i * 0.02);
    c.beginPath();
    c.moveTo(-20, s.H + 20);
    for (let x = -20; x <= s.W + 40; x += 40) {
      const u = (x + slide * (0.12 + i * 0.05)) / s.e;
      c.lineTo(
        x,
        y +
          Math.sin(u * 0.0042 + i * 2.1 + s.time * 0.03) * tall * 0.6 +
          Math.sin(u * 0.011 + i * 4 - s.time * 0.05) * tall * 0.26,
      );
    }
    c.lineTo(s.W + 40, s.H + 20);
    c.fill();
  });
  const n = s.phone ? 90 : 210;
  for (let i = 0; i < n; i++) {
    const deep = 0.02 + dice(i * 5) * 0.08,
      x = ((((dice(i * 3.1) * (s.W + 40) - slide * deep) % (s.W + 40)) + s.W + 40) % (s.W + 40)) - 20,
      y = dice(i * 7.7) * s.H,
      r = between(i * 9, 0.7, 2.1) * clamp(s.e, 0.8, 1.3),
      on = 0.55 + 0.45 * Math.sin(s.time * between(i, 0.6, 2.4) + i);
    if (clear && x > clear.x - 9 && x < clear.x + clear.w + 9 && y > clear.y - 9 && y < clear.y + clear.h + 9)
      continue;
    if (i % 13 === 0) twinkle(c, x, y, r * 4.2 * (0.7 + 0.3 * on), thin(K.star, 0.5 + 0.5 * on));
    else disc(c, x, y, r, thin(K.star, 0.25 + 0.6 * on));
  }
}

// A small web of galaxies, its neighbours, and the one flown through.
const scales = lowPower ? [96, 166, 576] : [120, 256, 1024];
// a pinwheel of stars, far off
export function pinwheel(c, x, y, r, i, time, tones = ['#ff8fc4', '#c98bff', '#fff0cf']) {
  c.save();
  c.translate(x, y);
  c.rotate(between(i, -0.9, 0.9));
  c.scale(1, between(i * 3, 0.34, 0.8));
  c.rotate(time * 0.03 * (i % 2 ? 1 : -1));
  // stamped, because there are hundreds of them. One that fills the window has a few thousand stars to it
  const big = r > 130,
    side = scales[big ? 2 : r > 27 ? 1 : 0];
  c.drawImage(
    stamp(`pinwheel ${i % 4} ${tones[0]} ${big}`, side, 1, (k) =>
      swirl(k, side / 2.4, i % 4, tones, big ? 1500 : 58),
    ),
    -r * 1.2,
    -r * 1.2,
    r * 2.4,
    r * 2.4,
  );
  c.restore();
}
// `n` stars to an arm
function swirl(c, r, i, tones, n) {
  const arms = 2 + (i % 2),
    fine = n > 100;
  disc(c, 0, 0, r, thin(tones[1], 0.12));
  disc(c, 0, 0, r * 0.62, thin(tones[1], 0.16));
  if (fine) for (let k = 7; k > 0; k--) disc(c, 0, 0, r * (0.14 + k * 0.05), thin(tones[2], 0.07));
  for (let arm = 0; arm < arms; arm++)
    for (let k = 0; k < n; k++) {
      const u = k / n,
        a = (arm / arms) * TAU + u * 4.35,
        far = r * (0.12 + u * 0.84),
        off = fine
          ? (dice(k + arm * 6e3) + dice(k * 3 + arm) - 1) * (0.09 + u * 0.1)
          : between(k + arm * 60, -0.05, 0.05),
        off2 = fine
          ? (dice(k * 5 + arm * 7e3) + dice(k * 7 + arm) - 1) * (0.09 + u * 0.1)
          : between(k * 3 + arm, -0.05, 0.05);
      disc(
        c,
        Math.cos(a) * far + off * r,
        Math.sin(a) * far + off2 * r,
        r *
          (fine ? 0.0024 + 0.012 * dice(k * 11 + arm) ** 3 : between(k * 7, 0.03, 0.085) * (1.2 - u * 0.83)),
        thin(fine && k % 7 === 0 ? '#ffffff' : k % 4 ? tones[0] : tones[2], fine ? 0.9 : 0.75),
      );
    }
  disc(c, 0, 0, r * 0.2, thin(tones[2], fine ? 0.5 : 1));
  disc(c, 0, 0, r * 0.12, '#ffffff');
}

export function earth(c, x, y, r, time, dark = 1) {
  disc(c, x, y, r * 1.3, thin('#7fd4ff', 0.1));
  disc(c, x, y, r * 1.13, thin('#7fd4ff', 0.2));
  disc(c, x, y, r, '#2f86e8');
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  disc(c, x - r * 0.1, y - r * 0.1, r * 0.92, '#3c9bf5');
  c.fillStyle = '#4fc46a';
  for (const [a, b, w, seed] of [
    [-0.42, -0.34, 0.4, 1],
    [0.42, -0.2, 0.36, 4],
    [0.1, 0.52, 0.34, 7],
    [-0.55, 0.45, 0.22, 9],
    [0.78, 0.4, 0.2, 3],
  ]) {
    soft(c, lump(x + a * r, y + b * r, w * r, seed, { wild: 0.3, n: 11 }));
    c.fill();
  }
  c.fillStyle = '#7fdc6d';
  for (const [a, b, w, seed] of [
    [-0.48, -0.38, 0.22, 2],
    [0.36, -0.24, 0.18, 5],
    [0.08, 0.48, 0.18, 8],
  ]) {
    soft(c, lump(x + a * r, y + b * r, w * r, seed, { wild: 0.3, n: 9 }));
    c.fill();
  }
  country(c, x, y, r);
  const high = 1 - step(500, 1300, r); // the clouds in the way are somebody else's work by then
  for (let i = 0; i < 7 && high > 0; i++) {
    const u = ((time * 0.03 + dice(i * 3)) % 1) * 2.6 - 1.3,
      v = between(i * 5, -0.75, 0.8);
    for (let k = 0; k < 4; k++)
      oval(
        c,
        x + (u + k * 0.09) * r,
        y + (v + (k % 2) * 0.025) * r,
        r * between(i + k, 0.06, 0.12),
        r * 0.045,
        thin('#ffffff', 0.94 * high),
      );
  }
  c.fillStyle = thin('#123a9c', 0.55 * dark);
  c.beginPath();
  c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
  c.arc(x - r * 0.28, y - r * 0.24, r * 1.02, 0, TAU, true);
  c.fill('evenodd');
  c.restore();
}

// what there is to see on the green part when you fall towards it: the same again and again, each time smaller
export const SPOT = [-0.46, -0.36];
function country(c, x, y, r) {
  if (r < 260) return;
  for (let deep = 0; deep < 5; deep++) {
    const wide = r * 0.3 * 0.34 ** deep,
      seen = step(16, 60, wide);
    if (wide > 9000 || seen <= 0) continue;
    c.save();
    c.globalAlpha *= seen;
    for (let i = 0; i < 26; i++) {
      const n = i + deep * 40,
        a = dice(n * 3) * TAU,
        far = mix(0.36, 1.1, Math.sqrt(dice(n * 5))) * wide,
        px = x + SPOT[0] * r + Math.cos(a) * far,
        py = y + SPOT[1] * r + Math.sin(a) * far * 0.9,
        size = wide * between(n * 7, 0.05, 0.1);
      if (i < 9) {
        c.fillStyle = ['#a4e874', '#5fcf68', '#c9ee7e'][i % 3]; // fields
        soft(c, lump(px, py, size * 2, n, { wild: 0.16, n: 7, flat: 0.62 }));
        c.fill();
      } else if (i < 11)
        oval(c, px, py, size * 1.5, size * 0.8, '#3c9bf5', dice(n)); // a lake
      else
        for (const [u, v, k] of [
          [-0.7, 0.1, 0.5],
          [0.1, -0.2, 0.7],
          [0.8, 0.15, 0.45],
        ]) {
          disc(c, px + u * size, py + v * size, k * size, '#2a9a5a'); // woods
          disc(
            c,
            px + u * size - k * size * 0.2,
            py + v * size - k * size * 0.24,
            k * size * 0.66,
            '#3fb566',
          );
        }
    }
    c.restore();
  }
}

export class Space {
  cheers = new Map(); // which world is clapping, and for how long
  puffs = [];

  size(s) {
    this.sun = s.phone
      ? [-s.W * 0.06, s.H * 0.02, s.W * 0.3]
      : [-s.W * 0.015, s.H * 0.02, Math.min(s.H * 0.36, s.W * 0.24)];
    this.home = s.phone ? [s.W * 0.88, s.H * 0.93, s.W * 0.07] : [s.W * 0.945, s.H * 0.9, s.H * 0.05];
    this.ball = this.leave();
    this.way = [0.8, 0.6];
    this.dog = { x: s.W * 0.2, y: s.H * 0.5, way: 0.4, v: 0 };
    this.trace = [];
  }
  // where on the Sun it sets off: low enough to miss the heading
  leave() {
    const [x, y, r] = this.sun;
    return [x + r * 0.5, y + r * 0.86];
  }
  // while the Sun is on its way here, the light and the rocket stay where it comes out: at angle `a`
  wait(x, y, r, a, k) {
    this.ball = [x + Math.cos(a) * r, y + Math.sin(a) * r];
    this.trace = [];
    this.puffs = [];
    Object.assign(this.dog, {
      x: x + Math.cos(a - 0.5) * r * 1.2,
      y: y + Math.sin(a - 0.5) * r * 1.2 + (1 - k) * r * 0.1,
      way: a,
      v: 0,
    });
  }
  // the others hear it, and join in one after the other
  cheer(i) {
    this.spots.forEach((_, j) => this.cheers.set(j, 0.01 - Math.abs(j - i) * 0.45));
  }
  tap(x, y) {
    const i = this.spots.findIndex((p) => Math.hypot(p.x - x, p.y - y) < p.r * 1.5);
    if (i >= 0) this.cheer(i);
    document.dispatchEvent(new CustomEvent('noise', { detail: i < 0 ? 'ping' : 'clap' }));
  }

  tick(s, dt) {
    for (const [i, k] of this.cheers) k > 3 ? this.cheers.delete(i) : this.cheers.set(i, k + dt);
    // the light goes straight, at one speed, and that is all it can do
    const to = s.pointer ?? this.home,
      dx = to[0] - this.ball[0],
      dy = to[1] - this.ball[1],
      far = Math.hypot(dx, dy) || 1,
      hop = Math.min(far, PACE * Math.max(s.W, s.H * 0.8) * dt);
    this.ball[0] += (dx / far) * hop;
    this.ball[1] += (dy / far) * hop;
    if (far > 2) this.way = [dx / far, dy / far];
    if (far < 6 && !s.pointer) {
      this.ball = this.leave();
      this.trace = [];
      this.hit = s.time;
    }
    this.trace.push([...this.ball]);
    if (this.trace.length > 26) this.trace.shift();
    // Fetch steers for it and overshoots
    const d = this.dog,
      wish = Math.atan2(
        this.ball[1] - this.way[1] * s.e * 90 - d.y,
        this.ball[0] - this.way[0] * s.e * 90 - d.x,
      ),
      off = Math.atan2(Math.sin(wish - d.way), Math.cos(wish - d.way)),
      gap = Math.hypot(this.ball[0] - d.x, this.ball[1] - d.y);
    d.way += off * (1 - Math.exp(-dt * 3.4)) + Math.sin(s.time * 3) * 0.006;
    d.v += (clamp(gap * 1.5, 60 * s.e, 640 * s.e) - d.v) * (1 - Math.exp(-dt * 2.4));
    // he keeps out of the way of the words
    const w = this.words,
      deep = w.y + w.h + 74 * s.e - d.y;
    if (deep > 0 && d.x > w.x - 80 * s.e && d.x < w.x + w.w + 80 * s.e) d.y += Math.min(deep, 420 * s.e * dt);
    d.x += Math.cos(d.way) * d.v * dt;
    d.y += Math.sin(d.way) * d.v * dt;
    this.blow = (this.blow ?? 0) + dt;
    if (this.blow > 0.07) {
      this.blow = 0;
      this.puffs.push({
        x: d.x - Math.cos(d.way) * 52 * s.e,
        y: d.y - Math.sin(d.way) * 52 * s.e,
        r: between(s.time * 31, 7, 13) * s.e,
        k: 0,
      });
    }
    for (const p of this.puffs) p.k += dt * 0.7;
    this.puffs = this.puffs.filter((p) => p.k < 1);
  }

  // on the way here or away, the Sun, the Earth or all of it can be somewhere else
  draw(c, s, { sun = this.sun, home = this.home, earth: seen = 1, gone = 0 } = {}) {
    const { near, fire } = s,
      [sx, sy, sr] = [sun[0] - gone * (sun[0] + sun[2] * 2), sun[1] - gone * sun[2], sun[2]],
      words = { ...this.words, y: this.words.y + this.below - this.lift };
    night(c, s, gone * s.W, K, words);
    if (s.phone) pinwheel(c, s.W * 0.93, s.H * 0.035, 30 * s.e, 1, s.time);
    else pinwheel(c, s.W * 0.83, s.H * 0.13, 62 * s.e, 1, s.time);
    if (!s.phone) pinwheel(c, s.W * 0.42, s.H * 0.94, 40 * s.e, 2, s.time, ['#7fd4ff', '#5f8bff', '#eafcff']);
    star(c, sx, sy, sr, s.time, 1);
    disc(fire, sx, sy, sr * 0.96, '#a85a28');
    s.mood = LIT.space;
    s.hearth = [sx, sy, 1.25, sr * 1.02];
    if (gone < 0.6) this.belt(near, s, [sx, sy, sr], words);
    this.spots.forEach(({ x, y, r }, i) => {
      if (y < -r * 3 || y > s.H + r * 3) return;
      const cheer = Math.max(0, this.cheers.get(i) ?? 0);
      globe(near, x, y + Math.sin(s.time * 0.8 + i * 2) * r * 0.05, r, i, s.time + i * 3, cheer);
      const [bx, by, bright] = (cheer && fireworks([near, fire], x, y, r, i, cheer)) || [0, 0, 0];
      if (bright > (s.flash?.[2] ?? 0.02)) s.flash = [bx, by, bright, r * 0.6];
    });
    const [ex, ey, er] = home;
    if (seen > 0) {
      const q = gone ? c : near; // on the way down it is the ground, and no longer in anybody's light
      shaded(q, ex - er * 1.9, ey - er * 1.25, er * 0.24 * seen, '#fff0cf', '#cbb1c9', null);
      earth(q, ex, ey, er * seen, s.time);
    }
    if (gone) return;
    puffs(c, this.puffs);
    trail(c, this.trace, 13 * s.e);
    trail(fire, this.trace, 13 * s.e);
    const d = this.dog;
    rocket(near, {
      x: d.x,
      y: d.y,
      size: (s.phone ? 88 : 118) * s.e,
      way: d.way,
      time: s.time,
      push: 0.7 + d.v / (900 * s.e),
    });
    light(near, ...this.ball, 13 * s.e, s.time);
    disc(fire, ...this.ball, 17 * s.e, '#ffd27a');
    disc(fire, d.x - Math.cos(d.way) * 66 * s.e, d.y - Math.sin(d.way) * 66 * s.e, 15 * s.e, '#ff8a3c');
    s.lamp = [...this.ball, 0.8, 30 * s.e];
  }

  // stones that were here first. They go round the Sun, and its light comes through between them
  belt(c, s, sun, words) {
    this.stones(s, sun, words, (px, py, size, a, i) => stone(c, px, py, size, a, i));
  }
  stones(s, [x, y, r], words, put) {
    const n = s.phone ? 60 : 130;
    for (let i = 0; i < n; i++) {
      const far = i % 4 ? between(i * 13, 1.34, 1.62) * r : between(i * 13, 1.7, 5) * r,
        a = dice(i * 11) * TAU + (s.time * 26 * s.e) / far,
        px = x + Math.cos(a) * far,
        py = y + Math.sin(a) * far,
        size = between(i * 17, 2.5, i % 4 ? 9 : 13) * s.e;
      if (px < -20 || py < -20 || px > s.W + 20 || py > s.H + 20) continue;
      if (px > words.x - 16 && px < words.x + words.w && py > words.y - 12 && py < words.y + words.h)
        continue;
      put(px, py, size, a, i);
    }
  }
}
// its dark side is away from the Sun, which it sees at angle `a`
export function stone(c, x, y, size, a, i) {
  c.fillStyle = i % 3 ? '#8a55c8' : '#b0628f';
  soft(c, lump(x, y, size, i, { wild: 0.22, n: 7 }));
  c.fill();
  c.fillStyle = i % 3 ? '#5a2f96' : '#7d3c78';
  soft(
    c,
    lump(x + Math.cos(a) * size * 0.26, y + Math.sin(a) * size * 0.26, size * 0.7, i, { wild: 0.2, n: 7 }),
  );
  c.fill();
}
