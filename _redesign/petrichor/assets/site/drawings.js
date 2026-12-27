/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's corner: Botch, Fetch, the letter tiles and Fizz, drawn in wax on the floor. They are redrawn as they move, and the rain does the rest.
// The canvas is read as a plan of the floor. Red: wax (stays pale and dry). Green: orange glaze. Blue: teal glaze; blue with a little green: blue glaze. Black: bare stone.
import { clamp, mix, smooth } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { spelling } from './words.js';
import { enamel } from './gauge.js';

const WAX = '#f00',
  ORANGE = '#0f0',
  TEAL = '#00f',
  BLUE = '#005aff',
  STONE = '#000';
const WIDE = Math.min(innerWidth, innerHeight) < 600 ? 640 : 960;
const TILE = 0.58,
  TILE_GAP = 0.08;

export class Drawings {
  constructor(den, app) {
    this.den = den;
    this.turnTo(app);
    this.canvas = Object.assign(document.createElement('canvas'), {
      width: WIDE,
      height: Math.round((WIDE * den.h) / den.w),
    });
    this.x = this.canvas.getContext('2d', { alpha: false });
    // where they are after each bang: Botch's middle, which way he faces, and the same for Fetch. In metres from the corner's lower left
    const [bx, by] = [den.bomb[0] - den.x, den.bomb[1] - den.y];
    this.places = [
      { robot: [bx - 1.72, by - 0.62, 1], dog: [bx + 1.42, by - 0.62, -1] },
      { robot: [bx + 1.55, by - 0.62, -1], dog: [bx - 1.5, by - 0.62, 1] },
    ];
    this.at = 0;
    this.show = 0;
    this.look = [0, 0];
    this.joy = 0;
    this.sit = 1;
    this.last = -1;
  }
  turnTo(app) {
    const { before, after } = spelling(app);
    this.app = app;
    this.before = before.length;
    this.tiles = [...after].map((letter) => ({ letter }));
    this.guest = app?.guest;
    this.gauge = !!app && !this.tiles.length;
    if (this.gauge) this.fill(false);
    this.last = -1;
  }
  fill(full) {
    this.full = full;
    this.badge = enamel(this.app, full, this.badge);
    this.fired = true;
    this.last = -1;
  }
  // draws them as they are at this moment, twelve times a second; returns true if the picture has changed
  draw(time, { letters = 0 } = {}) {
    const beat = Math.floor(time * 12);
    if (beat === this.last && letters === this.letters) return false;
    this.last = beat;
    this.letters = letters;
    const { x, den } = this,
      k = WIDE / den.w;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = STONE;
    x.fillRect(0, 0, WIDE, this.canvas.height);
    x.setTransform(k, 0, 0, -k, 0, this.canvas.height);
    x.lineCap = x.lineJoin = 'round';
    const p = this.places[this.at % this.places.length],
      t = beat / 12;
    if (!this.gauge) this.cup();
    this.robot(...p.robot, t);
    this.dog(...p.dog, t);
    if (this.tiles.length) this.word(letters);
    else if (this.gauge) this.picture(t);
    if (!this.gauge) this.spark(t);
    if (this.guest === 'fizz') this.fizz(t);
    return true;
  }
  line(color, width, ...points) {
    const { x } = this;
    x.strokeStyle = color;
    x.lineWidth = width;
    x.beginPath();
    points.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    x.stroke();
  }
  disc(color, cx, cy, a, b = a) {
    const { x } = this;
    x.fillStyle = color;
    x.beginPath();
    x.ellipse(cx, cy, a, b, 0, 0, 7);
    x.fill();
  }
  slab(color, cx, cy, w, h, r) {
    const { x } = this;
    x.fillStyle = color;
    x.beginPath();
    x.roundRect(cx - w / 2, cy - h / 2, w, h, r);
    x.fill();
  }
  // two tall eyes in a dark screen: they follow the hand, blink to lines, and turn up when he is pleased
  eyes(cx, cy, w, h, apart, t, off) {
    const blink = (t + off) % 4.7 < 0.17,
      [lx, ly] = this.look;
    for (const s of [-1, 1]) {
      const ex = cx + s * apart + lx * w * 0.8,
        ey = cy + ly * h * 0.25;
      if (this.joy > 0.3)
        this.line(
          WAX,
          w * 0.55,
          [ex - w * 0.7, ey - h * 0.12],
          [ex, ey + h * 0.28],
          [ex + w * 0.7, ey - h * 0.12],
        );
      else if (blink) this.line(WAX, w * 0.4, [ex - w * 0.6, ey], [ex + w * 0.6, ey]);
      else this.slab(WAX, ex, ey, w, h, w * 0.35);
    }
  }
  robot(cx, y, way, t) {
    const { x } = this,
      sway = Math.sin(t * 1.9) * 0.012,
      up = this.joy;
    x.save();
    x.translate(cx, y);
    x.scale(way, 1);
    // feet, body, tummy
    for (const s of [-1, 1]) {
      this.slab(WAX, s * 0.17, 0.07, 0.27, 0.15, 0.06);
      this.line(WAX, 0.13, [s * 0.14, 0.18], [s * 0.13, 0.3]);
    }
    this.slab(WAX, 0, 0.47, 0.56, 0.46, 0.17);
    this.disc(STONE, 0, 0.46, 0.155, 0.165);
    this.disc(WAX, 0, 0.46, 0.125, 0.135);
    this.slab(STONE, 0, 0.46, 0.045, 0.12, 0.01);
    // the far arm hangs or waves, the near one holds the mug out over the hollow
    this.line(
      WAX,
      0.115,
      [-0.27, 0.6],
      [-0.42 - up * 0.05, mix(0.42, 0.72, up)],
      [-0.4 - up * 0.16, mix(0.24, 1.08 + Math.sin(t * 13) * 0.06, up)],
    );
    this.disc(WAX, -0.4 - up * 0.16, mix(0.24, 1.08 + Math.sin(t * 13) * 0.06, up), 0.085);
    this.line(WAX, 0.115, [0.26, 0.6], [0.44, 0.5], [0.6, 0.6 + sway * 0.5]);
    // head: a rounded box that is mostly screen, round ears, one bent antenna
    x.translate(sway, 1.13 + sway);
    x.rotate(sway * 1.6);
    this.line(WAX, 0.1, [0, -0.38], [0, -0.3]);
    this.disc(WAX, -0.56, 0.0, 0.12, 0.15);
    this.disc(WAX, 0.56, 0.0, 0.12, 0.15);
    this.disc(STONE, -0.57, 0, 0.05);
    this.disc(STONE, 0.57, 0, 0.05);
    this.slab(STONE, 0, 0, 1.08, 0.78, 0.22);
    this.slab(WAX, 0, 0, 1.02, 0.72, 0.2);
    this.slab(STONE, 0, -0.01, 0.78, 0.48, 0.12);
    x.save();
    x.scale(way, 1);
    this.eyes(0, 0, 0.085, 0.27, 0.16, t, 0);
    x.restore();
    this.line(WAX, 0.05, [0.16, 0.37], [0.2, 0.52], [0.31, 0.62]);
    this.slab(ORANGE, 0.36, 0.69, 0.15, 0.15, 0.02);
    x.restore();
  }
  dog(cx, y, way, t) {
    const { x } = this,
      wag = Math.sin(t * (this.joy > 0.3 ? 15 : 5)) * (this.joy > 0.3 ? 0.13 : 0.05),
      nod = Math.sin(t * 1.3) * 0.012;
    x.save();
    x.translate(cx, y);
    x.scale(way, 1);
    // he sits: a haunch with a plus on it, a straight front leg, a tail that is a bent wire
    this.line(WAX, 0.05, [-0.38, 0.16], [-0.6, 0.22], [-0.7 - wag * 0.4, 0.42], [-0.62 - wag, 0.62]);
    this.disc(TEAL, -0.62 - wag, 0.66, 0.06);
    x.fillStyle = WAX;
    x.beginPath();
    x.moveTo(-0.44, 0.05);
    x.quadraticCurveTo(-0.5, 0.42, -0.1, 0.74);
    x.lineTo(0.24, 0.74);
    x.quadraticCurveTo(0.34, 0.42, 0.26, 0.05);
    x.closePath();
    x.fill();
    this.disc(STONE, -0.2, 0.25, 0.235, 0.225);
    this.disc(WAX, -0.2, 0.25, 0.2, 0.19);
    this.line(STONE, 0.055, [-0.2, 0.17], [-0.2, 0.33]);
    this.line(STONE, 0.055, [-0.28, 0.25], [-0.12, 0.25]);
    this.line(STONE, 0.17, [0.2, 0.52], [0.24, 0.05]);
    this.line(WAX, 0.115, [0.2, 0.56], [0.24, 0.06]);
    this.slab(WAX, 0.29, 0.05, 0.24, 0.1, 0.04);
    this.slab(WAX, -0.08, 0.05, 0.3, 0.1, 0.04);
    this.line(ORANGE, 0.075, [0.0, 0.79], [0.3, 0.74]);
    // head: a small dark screen, a long nose, one floppy ear, one antenna
    x.translate(0.16, 1.03 + nod);
    x.rotate(nod * 3 + this.look[1] * 0.06);
    this.slab(WAX, 0, 0, 0.58, 0.46, 0.14);
    this.slab(WAX, 0.32, -0.1, 0.36, 0.2, 0.08);
    this.disc(STONE, 0.46, -0.05, 0.045);
    this.slab(STONE, 0.06, 0.03, 0.36, 0.26, 0.07);
    x.save();
    x.scale(way, 1);
    this.eyes(way * 0.06, 0.03, 0.05, 0.15, 0.08, t, 2.2);
    x.restore();
    x.save();
    x.translate(-0.22, 0.2);
    x.rotate(-0.25 + wag * 0.5);
    this.slab(STONE, -0.03, -0.17, 0.24, 0.46, 0.1);
    this.slab(TEAL, -0.03, -0.17, 0.18, 0.4, 0.08);
    x.restore();
    this.line(WAX, 0.04, [0.1, 0.23], [0.12, 0.36]);
    this.slab(ORANGE, 0.125, 0.41, 0.1, 0.1, 0.015);
    x.restore();
  }
  // Botch's mug: a wax rim round a real hollow in the floor (plan.js cuts it)
  cup() {
    const { den } = this,
      [mx, my] = [den.mug[0] - den.x, den.mug[1] - den.y];
    this.line(
      WAX,
      0.075,
      [mx - 0.2, my + 0.12],
      [mx - 0.34, my + 0.09],
      [mx - 0.34, my - 0.09],
      [mx - 0.2, my - 0.12],
    );
    this.slab(WAX, mx, my, 0.44, 0.56, 0.12);
    this.slab(STONE, mx, my, 0.3, 0.42, 0.13);
  }
  // the asterisk of the studio's mark, where the fuse meets the stone
  spark() {
    const { den } = this,
      [bx, by] = [den.bomb[0] - den.x + 0.34, den.bomb[1] - den.y + 0.44];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI + Math.PI / 2,
        c = Math.cos(a) * 0.13,
        s = Math.sin(a) * 0.13;
      this.line(ORANGE, 0.055, [bx - c, by - s], [bx + c, by + s]);
    }
  }
  // Each gauge has a different watercourse cut into the stone.
  picture(t) {
    const { den, app, full } = this;
    const x = den.word[0] - den.x,
      y = den.word[1] - den.y;
    const n = full ? 3 : 1;
    if (app.motion === 'attract') {
      for (const sign of [-1, 1])
        for (let i = 0; i < n + 2; i++) {
          const h = y + 0.08 * i,
            reach = 1.3 - 0.13 * i;
          this.line(
            i === 0 ? ORANGE : WAX,
            0.043,
            [x + 0.28 * sign, h],
            [x + reach * sign, h - 0.21],
            [x + (reach + 0.15) * sign, h - 0.08],
          );
          this.disc(TEAL, x + (0.37 + 0.56 * (0.5 + 0.5 * Math.sin(t * 4 + i))) * sign, h - 0.1, 0.052);
        }
    } else if (app.motion === 'orbit') {
      for (let j = 0; j < n; j++) {
        const path = [];
        for (let i = 0; i <= 52; i++) {
          const a = (i * Math.PI) / 26;
          path.push([x + 1.15 * Math.cos(a), y + 0.27 * Math.sin(a) + 0.14 * (j - 1) * Math.cos(a)]);
        }
        this.line(j ? BLUE : WAX, 0.045, ...path);
        this.disc(ORANGE, ...path[Math.floor(t * 12 + j * 15) % 52], 0.11);
      }
    } else {
      for (let i = 0; i <= n; i++) {
        const path = [];
        for (let j = -22; j <= 22; j++)
          path.push([x + j * 0.061, y + 0.18 * i - 0.39 + 0.075 * Math.sin(t * 3 + j * 0.44 + i)]);
        this.line(i % 2 ? TEAL : WAX, 0.062, ...path);
      }
    }
  }
  // the letters: squares of wax with the letter left out, so that wet stone writes it
  word(shown) {
    const n = this.tiles.length;
    if (!n) return;
    const { x: middle, w: widest } = this.den.tiles;
    const s = Math.min(TILE, (widest + TILE_GAP) / n - TILE_GAP),
      row = n * (s + TILE_GAP) - TILE_GAP,
      left = middle - row / 2 + s / 2;
    this.tiles.forEach(({ letter }, i) => {
      if (i >= shown) return;
      const cx = left + i * (s + TILE_GAP),
        cy = this.den.word[1] - this.den.y + 0.06;
      this.slab(WAX, cx, cy, s, s, 0.05);
      const t = write([letter], { height: s * 0.58 });
      for (const line of t.strokes) this.line(STONE, s * 0.135, ...line.map(([a, b]) => [cx + a, cy + b]));
    });
  }
  // Fizz, on the one glazed tile
  fizz() {
    const cx = this.den.w - 0.62,
      cy = this.den.h - 0.7;
    this.slab(BLUE, cx, cy, 0.62, 0.62, 0.05);
    this.disc(STONE, cx, cy - 0.01, 0.17, 0.215);
    this.disc(WAX, cx, cy - 0.06, 0.115, 0.145);
    for (const s of [-1, 1]) {
      this.disc(WAX, cx + s * 0.062, cy + 0.085, 0.045, 0.05);
      this.disc(STONE, cx + s * 0.055, cy + 0.085, 0.018);
      this.slab(ORANGE, cx + s * 0.07, cy - 0.235, 0.09, 0.035, 0.015);
    }
    this.slab(ORANGE, cx, cy + 0.035, 0.07, 0.045, 0.015);
  }
  // which of them is under this place on the floor
  under(px, py) {
    const p = this.places[this.at % this.places.length],
      ax = px - this.den.x,
      ay = py - this.den.y;
    for (const who of ['robot', 'dog']) {
      const [cx, cy] = p[who];
      if (Math.abs(ax - cx) < 0.62 && ay > cy - 0.1 && ay < cy + (who === 'robot' ? 1.95 : 1.5)) return who;
    }
    return null;
  }
}
void clamp;
void smooth;
