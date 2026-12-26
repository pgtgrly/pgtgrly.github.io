/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: a video window whose speaker has turned into one for every talk. Wherever the window goes, the picture it was showing stays behind.
// Underneath, a tide of closing buttons comes and goes, and the dog rides it.
import { clamp, mix } from './kit/shape.js';
import { ink } from './hues.js';
import { print, wide } from './tiny.js';

const FRAMES = 9; // pictures a second in the video
const STAGE = { w: 300, h: 190 }; // the video's own picture, in dots
const BAR = 16; // the title bar of the video window
const BUTTON = 13;
const TIDE = { every: 15, low: 0.05, high: 0.2 }; // seconds from flood to flood, and how much of the screen it takes
const SPRING = 900; // how fast a wave runs
const CALM = 0.9; // how fast it dies

const tone = (c, k) => `rgb(${c.map((v) => Math.round(255 * clamp(v * k))).join(',')})`;

export class TalksStop {
  constructor({ screen, loose, sound, sheet, dog, panels, tall, titles }) {
    Object.assign(this, { screen, loose, sound, sheet, dog, panels, tall, titles });
    this.columns = Array.from({ length: Math.ceil(screen.w / BUTTON) + 1 }, () => ({ y: 0, v: 0 }));
    this.drops = [];
    this.front = null; // which speaker has stepped forward
    this.links = [...document.querySelectorAll('[data-talk]')];
    for (const [i, a] of this.links.entries()) {
      for (const on of ['pointerenter', 'focus']) a.addEventListener(on, () => (this.front = i));
      for (const off of ['pointerleave', 'blur']) a.addEventListener(off, () => (this.front = null));
    }
    this.step = this.links.map(() => 0);
  }
  enter(quiet) {
    const [x, y, w, h] = this.panels.spot('.player');
    const wideAs = Math.min(w, (h - BAR) * (STAGE.w / STAGE.h));
    this.home = [x + w / 2, y + h / 2];
    this.size = [wideAs, (wideAs * STAGE.h) / STAGE.w + BAR];
    this.t = quiet ? 4 : 0;
    this.old = -1;
    this.film(0);
    const from = quiet ? this.home : this.way(0);
    this.video = this.loose.add(...from, ...this.size, 0.72, {
      face: (it, a, b, stays) => this.show(it, a, b, stays),
      gap: 7,
    });
    this.level = TIDE.low * this.screen.h;
    this.dog.put(this.screen.w * 0.3, this.screen.h, 1);
    this.ride = { x: this.screen.w * 0.3, way: 1 };
  }
  // the long curve on which the video comes in, from below on the right. k goes from 0 to 1
  way(k) {
    const [x, y] = this.home;
    const { w, h } = this.screen;
    const from = [w + this.size[0] * 0.5, h * 0.62];
    const bend = [w * 0.62, h * (this.tall ? 0.95 : 1.02)];
    return [0, 1].map((i) => (1 - k) ** 2 * from[i] + 2 * k * (1 - k) * bend[i] + k * k * [x, y][i]);
  }
  leave() {
    this.dog.hide();
    this.drops.length = 0;
  }
  settle(world) {
    this.enter(true);
    if (!world.tidy) {
      for (let i = 0; i < 90; i++) {
        this.film(i * 0.12);
        this.show(this.video, ...this.way(i / 90), true);
      }
      this.level = this.screen.h * 0.13;
      this.columns.forEach((c, i) => (c.y = Math.sin(i * 0.21) * 13 + Math.sin(i * 0.07) * 9));
      this.surf(0);
    } else {
      this.level = 0;
      this.dog.hide();
    }
  }

  /* ---- the video ---- */
  film(t) {
    const n = Math.max(1, this.links.length);
    this.sheet.add('video', STAGE.w, STAGE.h, (x, w, h) => {
      // a curtain, a wooden floor
      for (let i = 0; i < w; i += 2) {
        const fold = 0.5 + 0.5 * Math.sin(i * 0.42 + Math.sin(i * 0.05) * 2);
        x.fillStyle = `rgb(${Math.round(66 + fold * 74)},${Math.round(16 + fold * 24)},${Math.round(62 + fold * 46)})`;
        x.fillRect(i, 0, 2, h);
      }
      // what is on the wall behind them: the title of whichever talk it is
      const on = this.front ?? Math.floor(t / 4) % n;
      x.fillStyle = '#efe6d2';
      x.fillRect(w / 2 - 92, 12, 184, 58);
      x.fillStyle = tone(ink(on / n + 0.1), 0.8);
      x.fillRect(w / 2 - 92, 12, 184, 9);
      x.fillStyle = '#2b2040';
      let line = '';
      let y = 28;
      for (const word of (this.titles[on] ?? '').split(' ')) {
        if (wide(`${line} ${word}`) > 168) {
          print(x, line, w / 2 - 84, y);
          line = '';
          y += 9;
        }
        line = line ? `${line} ${word}` : word;
      }
      print(x, line, w / 2 - 84, y);
      for (let i = 0; i < 5; i++) {
        x.fillStyle = i % 2 ? '#a8663a' : '#bd7a47';
        x.fillRect(0, h - 34 + i * 7, w, 7);
      }
      x.fillStyle = '#e0a468';
      x.fillRect(0, h - 34, w, 1);
      const order = [...Array(n).keys()].sort((a, b) => this.step[a] - this.step[b]);
      for (const i of order)
        this.speaker(
          x,
          w * (0.5 + (i - (n - 1) / 2) * Math.min(0.3, 0.86 / n)),
          h - 12,
          t - i * 0.22,
          ink(i / n + 0.1),
          1 + this.step[i] * 0.3,
          i,
        );
      // how far the film is
      x.fillStyle = '#f3ead6';
      x.fillRect(10, h - 7, w - 20, 1);
      x.fillRect(10 + ((t * 9) % (w - 24)), h - 10, 4, 7);
    });
  }
  // somebody on a stage, in one colour of light. They all make the same movements, each a little later
  speaker(x, left, floor, t, c, size, i) {
    x.save();
    x.translate(left, floor);
    x.scale(size, size);
    const sway = Math.sin(t * 1.7) * 3;
    const talk = Math.abs(Math.sin(t * 9)) * 2;
    const arm = (side, a, b) => {
      x.strokeStyle = tone(c, 0.72);
      x.lineWidth = 9;
      x.lineCap = x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(side * 14 + sway, -58);
      x.lineTo(side * 25 + sway, -42 + a * 6);
      x.lineTo(side * (28 + b * 9) + sway, -38 - a * 26);
      x.stroke();
      x.fillStyle = tone(c, 1.25);
      x.beginPath();
      x.arc(side * (28 + b * 9) + sway, -40 - a * 26, 4.5, 0, 7);
      x.fill();
    };
    x.fillStyle = tone(c, 0.5);
    x.beginPath();
    x.roundRect(-13 + sway * 0.4, -30, 11, 32, 3);
    x.roundRect(2 + sway * 0.4, -30, 11, 32, 3);
    x.fill();
    x.fillStyle = tone(c, 0.86);
    x.beginPath();
    x.roundRect(-18 + sway, -68, 36, 42, 9);
    x.fill();
    arm(-1, 0.5 + 0.5 * Math.sin(t * 2.3), Math.sin(t * 1.1));
    arm(1, 0.5 + 0.5 * Math.sin(t * 1.9 + 2), Math.cos(t * 1.3));
    x.fillStyle = tone(c, 1.25);
    x.beginPath();
    x.roundRect(-11 + sway * 1.3, -92, 22, 25, 9);
    x.fill();
    x.fillStyle = tone(c, 0.32);
    x.beginPath();
    x.roundRect(-13 + sway * 1.3, -97, 26, 12, 6);
    x.fill();
    x.fillRect(-6 + sway * 1.6, -83, 3, 4);
    x.fillRect(4 + sway * 1.6, -83, 3, 4);
    x.fillRect(-3 + sway * 1.6, -75, 7, 1 + talk);
    x.restore();
  }
  show(it, x, y, stays) {
    const [w, h] = [it.w, it.h];
    const { screen, sheet } = this;
    const hue = it.hue;
    const put = [x - w / 2 + 3, y - h / 2 + BAR + 2, w - 6, h - BAR - 5];
    if (stays) screen.stamp(x - w / 2, y - h / 2, w, h, ink(hue), { bar: BAR, shade: 0.12, dim: 0.86 });
    else screen.window(x - w / 2, y - h / 2, w, h, ink(hue), { bar: BAR, shade: 0.5 });
    screen[stays ? 'press' : 'sprite'](
      sheet.picture,
      sheet.places.get('video'),
      put[0] + put[2] / 2,
      put[1] + put[3] / 2,
      { w: put[2], h: put[3], dim: stays ? 0.8 : 1.05, shine: 0.3 },
    );
    if (stays) screen.flushLive(screen.kept);
  }

  /* ---- the tide ---- */
  water(dt, hand) {
    const { columns, screen } = this;
    const want =
      screen.h * mix(TIDE.low, TIDE.high, 0.5 + 0.5 * Math.sin((this.t / TIDE.every) * Math.PI * 2 - 1.2));
    this.level += (want - this.level) * Math.min(1, dt * 1.2);
    columns[0].y = Math.sin(this.t * 1.7) * 13 + Math.sin(this.t * 0.7) * 9;
    const small = dt / 2;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < columns.length; i++) {
        const l = columns[i - 1].y;
        const r = columns[i + 1]?.y ?? columns[i].y;
        columns[i].v += ((l + r) / 2 - columns[i].y) * SPRING * 2 * small - columns[i].v * CALM * small;
      }
      for (let i = 1; i < columns.length; i++)
        columns[i].y = clamp(columns[i].y + columns[i].v * small, -40, 70);
    }
    // a hand in it pushes it aside
    if (hand.over) {
      const i = Math.round(hand.x / BUTTON);
      const deep = hand.y - (screen.h - this.level - (columns[i]?.y ?? 0));
      if (deep > 0 && deep < 140) {
        for (let k = -4; k <= 4; k++)
          if (columns[i + k]) columns[i + k].v += (Math.abs(k) < 2 ? -260 : 210) * dt * 8;
        if (hand.held || Math.abs(hand.x - (this.was ?? 0)) > 14) this.splash(hand.x, hand.y, 2);
      }
      this.was = hand.x;
    }
    for (const d of this.drops) {
      d.vy += 900 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    this.drops = this.drops.filter(
      (d) =>
        d.y < screen.h + 20 &&
        !(
          d.vy > 0 &&
          d.y >
            screen.h - this.level - (columns[clamp(Math.round(d.x / BUTTON), 0, columns.length - 1)]?.y ?? 0)
        ),
    );
  }
  splash(x, y, n) {
    for (let i = 0; i < n && this.drops.length < 60; i++)
      this.drops.push({ x, y, vx: (Math.random() - 0.5) * 300, vy: -160 - Math.random() * 260 });
    this.sound('splash', x);
  }
  tap(x, y) {
    if (y < this.screen.h - this.level - 30) return false;
    const i = Math.round(x / BUTTON);
    for (let k = -3; k <= 3; k++) if (this.columns[i + k]) this.columns[i + k].v -= 320;
    this.splash(x, this.screen.h - this.level, 16);
    return true;
  }
  // the dog stands on a small window and lets the waves take him
  surf(dt) {
    const { ride, dog, columns, screen } = this;
    ride.x += ride.way * 74 * dt;
    if (ride.x > screen.w * 0.9) ride.way = -1;
    if (ride.x < screen.w * 0.1) ride.way = 1;
    const i = clamp(Math.round(ride.x / BUTTON), 2, columns.length - 3);
    const y = screen.h - this.level - (columns[i - 1].y + columns[i].y + columns[i + 1].y) / 3;
    ride.y = dt ? mix(ride.y ?? y, y, Math.min(1, dt * 9)) : y;
    dog.x = ride.x;
    dog.y = ride.y - 9;
    dog.face = ride.way;
    dog.want = { sit: 0, glad: 1, happy: 1 };
  }

  tick(dt, { hand, still, tidy }) {
    this.t += dt;
    this.links.forEach(
      (_, i) =>
        (this.step[i] +=
          ((this.front === i ? 1 : this.front === null ? 0 : -0.35) - this.step[i]) * Math.min(1, dt * 7)),
    );
    const frame = Math.floor(this.t * FRAMES);
    if (frame !== this.old) this.film((this.old = frame) / FRAMES);
    if (still || tidy) return;
    // the window comes in on a long curve, and then it can't keep still
    const it = this.video;
    if (!it.held) {
      const come = clamp(this.t / 1.5);
      const k = 1 - (1 - come) ** 3;
      const a = this.t * 0.34;
      const drift = clamp((this.t - 1.5) / 2);
      const [wx, wy] = this.way(k);
      const x = wx + Math.sin(a * 2) * 16 * drift;
      const y = wy + Math.sin(a * 3) * 10 * drift;
      this.loose.move(
        it,
        mix(it.x, x, come < 1 ? 1 : Math.min(1, dt * 3)),
        mix(it.y, y, come < 1 ? 1 : Math.min(1, dt * 3)),
      );
      it.vx = it.vy = 0;
    }
    this.water(dt, hand);
    this.surf(dt);
  }
  // the water stands in front of the video
  over() {
    const { columns, screen, sheet, drops, ride } = this;
    if (this.level < 1) return;
    const floor = screen.h;
    columns.forEach((c, i) => {
      const top = floor - this.level - c.y;
      for (let y = top, k = 0; y < floor + BUTTON; y += BUTTON, k++) {
        const deep = clamp((y - top) / (screen.h * 0.22));
        const lean = clamp(((columns[i + 1]?.y ?? c.y) - c.y) * -0.05, -0.5, 0.5);
        sheet.put('close', i * BUTTON + ((k * 7 + i * 3) % 5) - 2, y, {
          dim: mix(1.04, 0.42, deep),
          turn: k ? 0 : lean,
          shine: 0.5,
        });
      }
    });
    for (const d of drops) sheet.put('close', d.x, d.y, { turn: d.x * 0.05, shine: 0.5 });
    if (!this.dog.hidden) screen.window(ride.x - 46, ride.y - 9, 92, 15, ink(0.72), { bar: 9, shade: 0.2 });
  }
}
