/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Eight minutes of nothing much: the Sun behind, the Earth ahead, and a small world for every talk.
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
import { globe } from './globes.js';
import { light, trail } from './light.js';
import { puffs, rocket } from './rocket.js';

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

// a pinwheel of stars, far off
export function pinwheel(c, x, y, r, i, time, tones = ['#ff8fc4', '#c98bff', '#fff0cf']) {
  const paint = (k, R) => {
    disc(k, 0, 0, R, thin(tones[1], 0.12));
    disc(k, 0, 0, R * 0.62, thin(tones[1], 0.16));
    for (let arm = 0; arm < 2 + (i % 2); arm++)
      for (let n = 0; n < 58; n++) {
        const a = (arm / (2 + (i % 2))) * TAU + n * 0.075,
          far = R * (0.12 + (n / 58) * 0.84);
        disc(
          k,
          Math.cos(a) * far + between(n + arm * 60, -0.05, 0.05) * R,
          Math.sin(a) * far + between(n * 3 + arm, -0.05, 0.05) * R,
          R * between(n * 7, 0.03, 0.085) * (1.2 - n / 70),
          thin(n % 4 ? tones[0] : tones[2], 0.75),
        );
      }
    disc(k, 0, 0, R * 0.2, tones[2]);
    disc(k, 0, 0, R * 0.12, '#ffffff');
  };
  c.save();
  c.translate(x, y);
  c.rotate(between(i, -0.9, 0.9));
  c.scale(1, between(i * 3, 0.34, 0.8));
  c.rotate(time * 0.03 * (i % 2 ? 1 : -1));
  // small ones are stamped. A big one is alone in the window, and is painted
  const side = Math.ceil(Math.max(r, 16) / 20) * 48;
  if (side > 400) paint(c, r);
  else
    c.drawImage(
      stamp(`pinwheel ${i % 4} ${tones[0]}`, side, 2, (k) => paint(k, side / 2.4)),
      -r * 1.2,
      -r * 1.2,
      r * 2.4,
      r * 2.4,
    );
  c.restore();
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
  cheer(i) {
    this.cheers.set(i, 0.01);
  }
  tap(x, y) {
    const i = this.spots.findIndex((p) => Math.hypot(p.x - x, p.y - y) < p.r * 1.5);
    if (i >= 0) this.cheer(i);
    document.dispatchEvent(new CustomEvent('noise', { detail: i < 0 ? 'ping' : 'clap' }));
  }

  tick(s, dt) {
    for (const [i, k] of this.cheers) k > 2.6 ? this.cheers.delete(i) : this.cheers.set(i, k + dt);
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
  draw(c, s, { sun = this.sun, home = this.home, earth: near = 1, gone = 0 } = {}) {
    night(c, s, gone * s.W, K, { ...this.words, y: this.words.y + this.below - this.lift });
    if (s.phone) pinwheel(c, s.W * 0.93, s.H * 0.035, 30 * s.e, 1, s.time);
    else pinwheel(c, s.W * 0.83, s.H * 0.13, 62 * s.e, 1, s.time);
    if (!s.phone) pinwheel(c, s.W * 0.42, s.H * 0.94, 40 * s.e, 2, s.time, ['#7fd4ff', '#5f8bff', '#eafcff']);
    this.rocks(c, s);
    const [sx, sy, sr] = sun;
    if (gone < 1) star(c, sx - gone * (sx + sr * 2), sy - gone * sr, sr, s.time, 1);
    this.spots.forEach(({ x, y, r }, i) => {
      if (y > -r * 3 && y < s.H + r * 3)
        globe(
          c,
          x,
          y + Math.sin(s.time * 0.8 + i * 2) * r * 0.05,
          r,
          i,
          s.time + i * 3,
          this.cheers.get(i) ?? 0,
        );
    });
    const [ex, ey, er] = home;
    if (near > 0) {
      shaded(c, ex - er * 1.9, ey - er * 1.25, er * 0.24 * near, '#fff0cf', '#cbb1c9', null);
      earth(c, ex, ey, er * near, s.time);
    }
    if (gone) return;
    puffs(c, this.puffs);
    trail(c, this.trace, 13 * s.e);
    light(c, ...this.ball, 13 * s.e, s.time);
    const d = this.dog;
    rocket(c, {
      x: d.x,
      y: d.y,
      size: (s.phone ? 88 : 118) * s.e,
      way: d.way,
      time: s.time,
      push: 0.7 + d.v / (900 * s.e),
    });
  }

  // stones that were here first
  rocks(c, s) {
    const n = s.phone ? 8 : 20;
    for (let i = 0; i < n; i++) {
      const x =
          ((((dice(i * 11) * s.W + s.time * between(i, 3, 9)) % (s.W + 80)) + s.W + 80) % (s.W + 80)) - 40,
        y = mix(0.2, 0.96, dice(i * 13)) * s.H,
        r = between(i * 17, 4, 13) * s.e;
      c.fillStyle = '#7a4bb8';
      soft(c, lump(x, y, r, i, { wild: 0.2, n: 7 }));
      c.fill();
      c.fillStyle = '#5a2f96';
      soft(c, lump(x + r * 0.2, y + r * 0.25, r * 0.72, i, { wild: 0.2, n: 7 }));
      c.fill();
    }
  }
}
