/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The four apps in small windows: each a working model from toys/, drawn with the app's own cast. Used by /apps/.
//
//   const w = crowdWindow(level);   or sandWindow, ringWindow, wordWindow
//   w.fit(c, wide, high)            the drawing surface, in points
//   w.go(progress, speed)           how far the page is, 0 to 1, and how fast it goes, in screens a second
//   w.play(dt)                      a step and a picture
//   w.tap(x, y)                     in points
import { COIN, Crowd, GATE } from '../_base/assets/site/toys/crowd.js';
import { Grains, WALL } from '../_base/assets/site/toys/grains.js';
import { CRYSTAL, PADDLE, Rim, SHARD, TRAIL } from '../_base/assets/site/toys/rim.js';
import { clamp, dice, mix, smooth } from '../_base/assets/site/toys/play.js';
import { CHEER, STAND, coin, gate, magnet, post, troop } from './army.js';

class Window {
  fit(c, w, h) {
    Object.assign(this, { c, w, h });
    this.made();
    this.draw(0);
  }
  go(progress, speed) {
    this.toy.go(progress, speed);
  }
  play(dt) {
    this.toy.step(dt);
    this.draw(dt);
  }
  tap(x, y) {
    this.toy.tap(x / this.w, y / this.h);
  }
}

// --- Magnet Mob: the road, the gates, and whoever comes down it
class CrowdWindow extends Window {
  constructor(level) {
    super();
    this.level = level;
    this.time = 0;
  }
  made() {
    const { w, level } = this;
    // A wide window shows the middle of a taller room, so that the figures are big enough to have faces.
    this.tall = Math.max(this.h, Math.min(w * 1.15, this.h * 1.7));
    const h = this.tall;
    this.toy = new Crowd({ room: [w, h], level, seed: 5 });
    this.toy.settle();
    this.cast = troop(h / 11, Math.min(2, devicePixelRatio || 1), ['blue']);
  }
  draw(dt) {
    const { c, w, toy, cast, tall: h } = this;
    this.time += dt;
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate(0, (this.h - h) * 0.7);
    const p = (side, far) => {
      const [x, y] = toy.at(side, far);
      return [x * w, y * h];
    };
    const strip = (ink, l, r, near, far) => {
      c.fillStyle = ink;
      c.beginPath();
      for (const at of [p(l, far), p(r, far), p(r, near), p(l, near)]) c.lineTo(...at);
      c.fill();
    };
    strip('#0d1530', -1.16, 1.16, -0.06, 1.5);
    strip('#ffc93c', -1.09, 1.09, -0.06, 1.5);
    strip('#2b3d74', -1, 1, -0.06, 1.5);
    // Bands across the road, that come nearer: without them nobody would see that it goes forward.
    const run = (toy.age * 0.2 + toy.progress * 1.5) % 0.25;
    for (let k = 0; k < 6; k++) {
      const far = k * 0.25 - run;
      if (far > -0.06) strip('rgba(120, 150, 255, .13)', -1, 1, far, Math.min(1.5, far + 0.1));
    }
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += 8) {
      const [x, y, a, size, kind, life] = [
        b[i] * w,
        b[i + 1] * h,
        b[i + 2],
        b[i + 3] * h,
        b[i + 4],
        b[i + 5],
      ];
      if (kind === GATE) {
        const g = toy.gates.find((one) => one.who === toy.who[i / 8]);
        if (!g) continue;
        const wide = g.wide * w;
        const foot = y + size / 2;
        c.globalAlpha = clamp((1 - g.far) * 4);
        gate(c, x, foot, wide, size, g.text, g.good, g.lit ? 1 : clamp(life), this.time);
        post(c, x - wide / 2, foot, size, size * 0.1);
        post(c, x + wide / 2, foot, size, size * 0.1);
        c.globalAlpha = 1;
      } else if (kind === COIN) {
        c.save();
        c.translate(x, y);
        coin(c, size * 0.5, a);
        c.restore();
      } else {
        const who = toy.who[i / 8];
        const pose = toy.force ? CHEER : Math.floor(this.time * 11 + who * 1.7) % 6;
        cast.put(c, 'blue', pose, x, y + size * 0.5, a, size / cast.size);
      }
    }
    if (toy.force) {
      c.save();
      c.translate(toy.force.x * w, toy.force.y * h);
      magnet(c, h * 0.2 * clamp(toy.force.power * 1.5));
      c.restore();
    }
    c.restore();
  }
  tap(x, y) {
    this.toy.tap(x / this.w, (y - (this.h - this.tall) * 0.7) / this.tall);
  }
}

// --- Drizzl
const HUES = [[], [83, 232, 227], [241, 158, 220], [241, 191, 104], [143, 155, 255]];
class SandWindow extends Window {
  constructor(level) {
    super();
    this.level = level;
  }
  made() {
    const cells = clamp((this.w * this.h) / 9, 6000, this.level === 'full' ? 15000 : 7000);
    this.toy = new Grains({ room: [this.w, this.h], level: this.level, seed: 4, cells, mouth: 0.62 });
    this.toy.settle();
    const { cols, rows } = this.toy;
    this.sheet = document.createElement('canvas');
    [this.sheet.width, this.sheet.height] = [cols, rows];
    this.s = this.sheet.getContext('2d');
    this.image = this.s.createImageData(cols, rows);
    this.dots = new Uint32Array(this.image.data.buffer);
    // The same four shades in the same places, so that it looks like grains and not like paint.
    const roll = dice(9);
    this.shade = Uint8Array.from({ length: 1024 }, () => Math.floor(roll() * 4));
    this.inks = new Uint32Array(1024);
    for (let k = 1; k < HUES.length; k++)
      for (let s = 0; s < 4; s++) {
        const [r, g, b] = HUES[k].map((v) => Math.min(255, Math.round(v * [1, 0.9, 0.78, 1.1][s])));
        this.inks[k * 4 + s] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
      }
  }
  draw() {
    const { c, w, h, toy, dots, inks, shade } = this;
    const { cols, rows, field } = toy;
    for (let i = 0; i < field.length; i++)
      dots[i] = field[i] && field[i] !== WALL ? inks[field[i] * 4 + shade[(i * 7 + (i >> 5)) & 1023]] : 0;
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += 8) {
      const at = Math.floor(b[i + 1] * rows) * cols + Math.floor(b[i] * cols);
      if (at >= 0 && at < dots.length) dots[at] = inks[b[i + 4] * 4 + ((i >> 3) & 3)];
    }
    this.s.putImageData(this.image, 0, 0);
    c.clearRect(0, 0, w, h);
    c.imageSmoothingEnabled = false;
    c.drawImage(this.sheet, 0, 0, w, h);
  }
}

// --- AFTERARC
class RingWindow extends Window {
  constructor(level) {
    super();
    this.level = level;
  }
  made() {
    this.toy = new Rim({ room: [this.w, this.h], level: this.level, seed: 6 });
    this.toy.settle();
  }
  draw() {
    const { c, w, h, toy } = this;
    c.clearRect(0, 0, w, h);
    const [x0, y0, r0] = [toy.ring.x * w, toy.ring.y * h, toy.ring.r * h];
    c.beginPath();
    c.arc(x0, y0, r0, 0, 7);
    c.lineWidth = 1.5 + toy.flash * 5;
    c.strokeStyle = `rgba(164, 245, 220, ${0.32 + toy.flash * 0.68})`;
    c.stroke();
    if (toy.force) {
      c.beginPath();
      c.arc(toy.force.x * w, toy.force.y * h, toy.force.reach * h, 0, 7);
      c.lineWidth = 4;
      c.strokeStyle = `rgba(255, 215, 138, ${clamp(toy.force.power)})`;
      c.stroke();
    }
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += 8) {
      const [x, y, a, z, kind, life] = [b[i] * w, b[i + 1] * h, b[i + 2], b[i + 3] * h, b[i + 4], b[i + 5]];
      if (kind === PADDLE) this.crescent(x0, y0, r0);
      else if (kind === CRYSTAL || kind === SHARD) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.globalAlpha = kind === SHARD ? clamp(life) : 1;
        crystal(c, z / 2, kind === CRYSTAL && life < 0.9);
        c.restore();
      } else {
        const tail = kind === TRAIL;
        if (!tail) {
          const glow = c.createRadialGradient(x, y, 0, x, y, z * 2.6);
          glow.addColorStop(0, 'rgba(255, 207, 137, .5)');
          glow.addColorStop(1, 'rgba(255, 207, 137, 0)');
          c.fillStyle = glow;
          c.fillRect(x - z * 3, y - z * 3, z * 6, z * 6);
        }
        c.beginPath();
        c.arc(x, y, z / 2, 0, 7);
        c.fillStyle = tail ? `rgba(255, 207, 137, ${life * 0.4})` : '#ffcf89';
        c.fill();
      }
    }
  }
  // Thick in the middle, thin at its ends.
  crescent(x, y, r) {
    const { c, toy } = this;
    const { angle, half } = toy.paddle;
    c.beginPath();
    c.arc(x, y, r - 1, angle - half, angle + half);
    for (let i = 20; i >= 0; i--) {
      const u = (i / 20) * 2 - 1;
      const inner = r - 1 - r * 0.085 * Math.sqrt(1 - u * u * 0.97);
      c.lineTo(x + Math.cos(angle + u * half) * inner, y + Math.sin(angle + u * half) * inner);
    }
    c.closePath();
    c.fillStyle = '#a4f5dc';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = '#e6fff6';
    c.stroke();
  }
}

export function crystal(c, r, cracked) {
  const [t, b, l, q, m] = [
    [0, -r],
    [0, r * 1.15],
    [-r * 0.8, -r * 0.06],
    [r * 0.8, -r * 0.06],
    [0, r * 0.12],
  ];
  for (const [ink, ...points] of [
    ['#f0fff5', t, m, l],
    ['#bff9df', t, q, m],
    ['#52b5ac', m, q, b],
    ['#79ddc1', l, m, b],
  ]) {
    c.beginPath();
    for (const at of points) c.lineTo(...at);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
  }
  if (!cracked) return;
  c.beginPath();
  for (const at of [
    [-0.5, -0.4],
    [-0.1, -0.05],
    [-0.2, 0.3],
    [0.35, 0.55],
  ])
    c.lineTo(at[0] * r, at[1] * r);
  c.lineWidth = Math.max(1.2, r * 0.12);
  c.strokeStyle = '#06211f';
  c.stroke();
}

// --- Lexora: a page of small letters, and a word that comes together out of them, gets thinner, goes, and comes back heavier.
const ORDER = [
  ['mnemonic', 1],
  ['etymology', 1],
  ['mnemonic', 2],
  ['adaptive', 1],
  ['etymology', 2],
  ['mnemonic', 3],
  ['adaptive', 2],
  ['etymology', 3],
  ['adaptive', 3],
];
const HEAVY = [0, 260, 520, 900];
const LONG = [0, 3.4, 4, 4.6];
class WordWindow extends Window {
  constructor() {
    super();
    this.turn = 0;
    this.t = 0;
    this.speed = 0;
  }
  made() {
    const roll = dice(12);
    const gap = Math.max(17, this.w / 22);
    this.small = [];
    const every = 'mnemonicetymologyadaptive';
    for (let y = gap * 0.8; y < this.h; y += gap * 1.45)
      for (let x = gap * 0.5; x < this.w; x += gap)
        if (roll() > 0.16) this.small.push({ x, y, letter: every[Math.floor(roll() * every.length)] });
    this.gap = gap;
    this.next();
  }
  next() {
    const [word, n] = ORDER[this.turn % ORDER.length];
    const { c, w, h } = this;
    c.font = `900 100px "Lexora Fraunces", Georgia, serif`;
    let size = Math.min((w * 0.9 * 100) / c.measureText(word).width, h * 0.42);
    c.font = `900 ${size}px "Lexora Fraunces", Georgia, serif`;
    size *= Math.min(1, (w * 0.92) / c.measureText(word).width);
    const used = new Set();
    this.word = [...word].map((letter, i) => {
      const from = this.small
        .filter((s) => s.letter === letter && !used.has(s))
        .sort(
          (a, b) =>
            Math.abs(a.x - ((i + 0.5) * w) / word.length) * 0.4 +
            a.y * ((i % 3) - 1) -
            (Math.abs(b.x - ((i + 0.5) * w) / word.length) * 0.4 + b.y * ((i % 3) - 1)),
        )[0] ?? { x: w / 2, y: h };
      used.add(from);
      return { letter, from, wait: i * 0.055, soft: 'aeiouy'.includes(letter) };
    });
    Object.assign(this, { size, n, t: 0, taken: used });
  }
  go(progress, speed) {
    this.speed = speed;
  }
  tap() {
    this.turn =
      this.n < 3
        ? ORDER.findIndex(([word, n]) => word === ORDER[this.turn % ORDER.length][0] && n === this.n + 1)
        : this.turn + 1;
    this.next();
  }
  play(dt) {
    this.t += dt * (1 + Math.min(1.5, Math.abs(this.speed)));
    if (this.t > LONG[this.n] + 0.5) {
      this.turn++;
      this.next();
    }
    this.draw();
  }
  draw() {
    const { c, w, h, t, n, size } = this;
    c.clearRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `400 ${this.gap * 0.86}px "Lexora Fraunces", Georgia, serif`;
    c.fillStyle = 'rgba(32, 59, 53, .2)';
    for (const s of this.small) if (!this.taken.has(s) || t > LONG[n] - 0.6) c.fillText(s.letter, s.x, s.y);
    const goes = clamp((t - LONG[n] * 0.5) / (LONG[n] * 0.42));
    const heavy = Math.round((n === 3 ? 900 : mix(HEAVY[n], 100, smooth(goes))) / 20) * 20;
    const face = (px) => `${heavy} ${px}px "Lexora Fraunces", Georgia, serif`;
    c.font = face(size);
    const wide = this.word.map((l) => c.measureText(l.letter).width);
    let x = (w - wide.reduce((a, b) => a + b, 0)) / 2;
    const y = h * 0.5;
    c.fillStyle = '#14261d';
    for (const [i, l] of this.word.entries()) {
      const p = clamp((t - l.wait) / 0.75);
      const e = 1 - (1 - p) ** 3;
      const [tx, bow] = [x + wide[i] / 2, Math.sin(p * Math.PI) * -h * 0.12];
      x += wide[i];
      const q =
        n === 3 ? clamp((t - LONG[n]) * 2.5) : clamp((goes - (l.soft ? 0.35 : 0.55) - (i % 3) * 0.05) / 0.35);
      c.globalAlpha = p > 0 ? 1 - q : 0;
      c.save();
      c.translate(mix(l.from.x, tx, e), mix(l.from.y, y, e) + bow + (l.soft ? q * q * size * 0.2 : 0));
      c.rotate(Math.sin(p * Math.PI) * (i % 2 ? 0.5 : -0.5));
      const s = mix(this.gap / size, 1, e);
      c.scale(s, s);
      c.fillText(l.letter, 0, 0);
      c.restore();
    }
    c.globalAlpha = 1;
  }
}

export const crowdWindow = (level) => new CrowdWindow(level);
export const sandWindow = (level) => new SandWindow(level);
export const ringWindow = (level) => new RingWindow(level);
export const wordWindow = (level) => new WordWindow(level);
