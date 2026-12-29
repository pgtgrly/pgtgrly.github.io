/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is written on the glass at this stop, and how far the finger has got with it: the heading, whatever the stop adds, and the mist kept quiet behind the small print.
import { clamp, mix } from './kit/shape.js';
import { now, $, $$, parts, calm, still, NAME } from './page.js';
import { heading, length } from './script.js';
import { fold } from './more.js';

// how far the mist is calmed around the page's own words: [grow, blur, how much]
const HUSH = {
  // a breath, for something that stands on clear glass
  breath: [
    [8, 12, 150],
    [15, 24, 150],
    [24, 34, 70],
  ],
  menu: [
    [8, 16, 150],
    [14, 60, 120],
  ],
  note: [
    [14, 40, 90],
    [34, 110, 100],
    [70, 220, 110],
  ],
};

// where each word of an element stands on the screen
function words(e) {
  const out = [],
    range = document.createRange(),
    walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode;
    for (const m of node.data.matchAll(/\S+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const b = range.getBoundingClientRect();
      if (b.width) out.push([b.left, b.top, b.right, b.bottom]);
    }
  }
  return out;
}
// one box around many
const around = (boxes) => [0, 1, 2, 3].map((k) => Math[k < 2 ? 'min' : 'max'](...boxes.map((b) => b[k])));

export class Written {
  constructor(gx, water, dice) {
    this.gx = gx;
    this.water = water;
    this.dice = dice;
    this.quiet = document.createElement('canvas');
    this.sheet = document.createElement('canvas');
    this.ctx = this.sheet.getContext('2d');
    this.stop = -1;
    this.head = []; // the lines of the heading
    this.body = []; // and what the stop has drawn under it
    this.notes = [];
    this.long = 0; // how far the finger has come, in pixels, of `total`
    this.total = 0;
    this.done = false;
    this.fade = 1;
    this.t = 0; // seconds since it was finished
    this.nextDrip = 6;
    this.healing = 0; // seconds that the mist still closes over old lines
  }
  get lines() {
    return this.head.concat(this.body);
  }
  resize(scale) {
    this.scale = scale;
    const width = Math.round(now.W * scale),
      height = Math.round(now.H * scale);
    if (width !== this.sheet.width) this.sheet.width = width;
    if (height !== this.sheet.height) this.sheet.height = height;
  }
  // a stop begins. draw(glass) gives the lines that belong to it
  open(stop, draw, first) {
    this.stop = stop;
    this.fade = 1;
    const glass = parts[stop].firstElementChild;
    parts.forEach((p, k) => p.firstElementChild.classList.toggle('on', k === stop));
    fold(glass, () => {
      this.open(stop, draw, false);
      this.fade = 1;
    });
    this.head = heading($('.write', glass));
    this.#settleNotes(glass);
    this.#halo();
    this.body = draw(glass) || [];
    this.clean = first || calm() ? 0 : 0.53;
    this.#begin(0);
  }
  // other lines in place of the stop's own, from the `keep`th on: the heading stays. heal: the mist closes over the old ones first
  replace(body, keep = 0, heal = false) {
    if (heal) this.healing = 1.2;
    this.body = body;
    this.#begin(this.head.concat(body.slice(0, keep)).reduce((a, s) => a + length(s), 0));
  }
  #begin(from) {
    this.feet = null;
    this.#calm();
    this.total = this.lines.reduce((a, s) => a + (s.late ? 0 : length(s)), 0);
    // Start with the name already written. In a still picture every title is complete.
    const headline = this.head.reduce((sum, stroke) => sum + length(stroke), 0);
    this.long = calm() ? this.total : this.stop === NAME ? Math.max(headline, from) : from;
    this.speed = Math.max(this.total - from, now.H * 0.4) / (this.stop ? 1.7 : 2.3);
    this.done = false;
    this.t = 0;
    this.draw();
  }
  #settleNotes(glass) {
    const { H } = now,
      grow = ([a, b, c, d], x, y) => [(a - x) / H, (b - y) / H, (c + x) / H, (d + y) / H];
    this.notes = $$('[data-text]', glass).flatMap((e) => {
      // most of them lie on one quiet place; with `data-each` every piece has a breath of its own
      const pieces = e.dataset.each ? $$(e.dataset.each, e) : [e];
      return pieces.map((piece, i) => {
        const how = e.classList.contains('top') ? 'menu' : e.dataset.each ? 'breath' : 'note';
        // A paragraph has one continuous resting place behind it. Only
        // the menu needs a separate measurement of every word.
        const b = piece.getBoundingClientRect();
        const w = how === 'menu' ? words(piece) : b.width ? [[b.left, b.top, b.right, b.bottom]] : [];
        return { e: i ? null : e, w, how, box: w.length ? around(w) : null };
      });
    });
    // the two links at the top of the page need quiet mist behind them too
    if (this.stop === NAME) {
      const w = words($('.exits'));
      this.notes.push({ w, how: 'menu', box: around(w) });
    }
    // big drops keep away from the small print, and take care around the heading
    this.water.keep = this.notes.flatMap(({ w, how, box }) => {
      if (how === 'menu') return w.map((b) => grow(b, 9, 5));
      return box ? [grow(box, 16, 12)] : [];
    });
  }
  // around what is written, the trails of the drops are faint
  #calm() {
    const { H } = now,
      dry = this.body.filter((s) => s.dry);
    this.water.calm = [this.head, dry]
      .filter((lines) => lines.length)
      .map((lines) => around(lines.flatMap((s) => s.p.map(([x, y]) => [x, y, x, y]))))
      .map(([a, b, c, d]) => [a / H - 0.03, b / H - 0.035, c / H + 0.03, d / H + 0.035]);
  }
  /* the sheet: green where the mist is quiet, blue where a finger has been, red where somebody has breathed first */
  draw() {
    const x = this.ctx;
    x.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#000';
    x.fillRect(0, 0, now.W, now.H);
    x.globalCompositeOperation = 'lighter';
    x.lineCap = x.lineJoin = 'round';
    x.drawImage(this.quiet, 0, 0, now.W, now.H);
    this.#breathed();
    this.#strokes(106, 1.14);
    this.#strokes(255, 0.84);
    this.gx.put(this.gx.text, this.sheet);
  }
  // under a small heading, and inside whatever the stop wants on breath of its own: [x, y, half its width, round]
  // The soft band of breath under a heading and its notes does not
  // move with the fingertip. Lay it down once per stop at low resolution.
  #halo() {
    const scale = Math.min(this.scale, 0.6, 640 / Math.max(now.W, now.H));
    const { quiet } = this,
      x = quiet.getContext('2d');
    const width = Math.ceil(now.W * scale),
      height = Math.ceil(now.H * scale);
    if (quiet.width !== width) quiet.width = width;
    if (quiet.height !== height) quiet.height = height;
    x.setTransform(width / now.W, 0, 0, height / now.H, 0, 0);
    x.clearRect(0, 0, now.W, now.H);
    x.globalCompositeOperation = 'lighter';
    const offset = (4000 * width) / now.W;
    for (const n of this.notes) this.#hush(n, x, scale, offset);

    if (this.stop > 0) {
      x.save();
      x.strokeStyle = '#000';
      x.shadowColor = 'rgb(90,0,0)';
      for (const s of this.head) {
        x.lineWidth = s.w * 4.5;
        x.shadowBlur = s.w * 4 * scale;
        x.shadowOffsetX = offset;
        x.beginPath();
        for (const [a, b] of s.p) x.lineTo(a - 4000, b);
        x.stroke();
      }
      x.restore();
    }
  }
  #breathed() {
    const x = this.ctx;
    for (const { on, k = 1 } of this.body) {
      if (!on || k <= 0) continue;
      const [a, b, half, round] = on;
      x.fillStyle = `rgb(${Math.round(255 * k)},0,0)`;
      x.beginPath();
      x.roundRect(a - half, b - half, half * 2, half * 2, round);
      x.fill();
    }
  }
  #hush({ w, how, box }, x, scale, offset) {
    if (!box) return;
    const far = 4000; // only the shadow is wanted, so the shape itself stands far outside
    x.save();
    x.fillStyle = '#0f0';
    x.shadowOffsetX = offset;
    for (const [a, b, c, d] of how === 'menu' ? w : [box])
      for (const [grow, blur, much] of HUSH[how]) {
        x.shadowColor = `rgb(0,${much},0)`;
        x.shadowBlur = blur * scale;
        x.beginPath();
        x.roundRect(
          a - grow - far,
          b - grow * 0.7,
          c - a + grow * 2,
          d - b + grow * 1.4,
          how === 'breath' ? (d - b) * 0.6 + grow : grow + 14,
        );
        x.fill();
      }
    x.restore();
  }
  #strokes(blue, wide) {
    const x = this.ctx;
    let left = this.long;
    for (const s of this.lines) {
      const k = s.k ?? 1,
        far = s.late ? Infinity : left;
      if (!s.late) left -= length(s);
      if (far <= 0 || k <= 0) continue;
      x.strokeStyle = `rgb(0,0,${Math.round(blue * k)})`;
      x.lineWidth = s.w * wide;
      x.beginPath();
      this.#along(s.p, far);
      x.stroke();
    }
  }
  // a line as far as the finger has got
  #along(p, far) {
    const x = this.ctx;
    x.moveTo(...p[0]);
    let gone = 0;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (gone + d > far) {
        const f = (far - gone) / d;
        this.tip = [mix(a[0], b[0], f), mix(a[1], b[1], f)];
        x.lineTo(...this.tip);
        return;
      }
      x.lineTo(...b);
      gone += d;
    }
    if (p.length < 3) x.lineTo(p[0][0] + 0.1, p[0][1]);
  }
  /* the water a fingertip pushes aside: it stands in beads along the edge, gathers at the foot, and then it goes */
  #squeeze() {
    const { water, dice } = this;
    for (const s of this.lines) {
      if (s.late) continue;
      const R = s.w / now.H / 2;
      s.edge = [];
      for (let i = 1; i < s.p.length; i++) {
        const [a, b] = [s.p[i - 1], s.p[i]].map((q) => q.map((v) => v / now.H)),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          across = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
        water.rub(...a, ...b, R * 0.92, 1, 1);
        water.near(...b, R * 1.15, (d) => (d.gone = 1));
        for (const side of [-1, 1])
          if (dice() < 0.62)
            s.edge.push([
              b[0] + across[0] * side * R * mix(0.98, 1.14, dice()),
              b[1] + across[1] * side * R * mix(0.98, 1.14, dice()),
              R * mix(0.045, 0.16, dice() ** 2),
            ]);
      }
      const e = s.p.at(-1);
      for (let k = 0; k < 4; k++)
        s.edge.push([
          e[0] / now.H + (dice() - 0.5) * R * 1.8,
          e[1] / now.H + R * mix(0.5, 1.1, dice()),
          R * mix(0.1, 0.24, dice()),
        ]);
    }
  }
  #beads() {
    for (const s of this.lines) {
      for (const [x, y, R] of s.edge || [])
        if (!this.water.dry(x, y)) this.water.bead(x, y, Math.min(R, 0.004));
      s.edge = null;
    }
  }
  // the lowest points of the lines, where nothing is written underneath
  #lowest() {
    const lines = this.lines.filter((s) => !s.late),
      low = (s) => s.p.reduce((a, b) => (b[1] > a[1] ? b : a)),
      under = ([x, y, w], s) =>
        s.p.some((p, k) => {
          const o = s.p[Math.max(0, k - 1)],
            mid = (p[1] + o[1]) / 2,
            beside = Math.min(p[0], o[0]) - w * 1.1 < x && Math.max(p[0], o[0]) + w * 1.1 > x;
          return beside && mid > y + w && mid < y + now.H * 0.3;
        });
    return lines
      .filter((s) => !s.dry)
      .map((s) => [...low(s), s.w])
      .filter((f) => !lines.some((s) => under(f, s)));
  }
  drip(n, soon) {
    const { dice, water } = this;
    this.feet ||= this.#lowest();
    for (let i = 0; i < n; i++) {
      const f = this.feet[Math.floor(dice() * this.feet.length)];
      if (!f) return;
      const [x, y, w] = f.map((v) => v / now.H);
      if (water.dry(x, y + w)) continue;
      const R = mix(0.0045, 0.0085, dice()) * clamp(w / 0.02, 0.75, 1.5);
      water.drop(x + (dice() - 0.5) * w * 0.6, y + w * 0.42, R, {
        wait: dice() * (soon ? 1.5 : 7),
        slow: 0.03 + dice() * 0.1,
        odd: 0.4,
      });
    }
  }
  // here: the page still stands at this stop
  step(dt, here) {
    this.fade = still && here ? 1 : clamp(this.fade + (here ? dt * 4 : -dt * 3.2));
    this.clean = Math.max(0, this.clean - dt);
    this.healing = Math.max(0, this.healing - dt);
    if (this.fade > 0.3 && here && !this.done && this.clean < 0.2) this.#write(dt);
    this.t += dt;
    if (this.wet && this.t > 0.05) {
      this.wet = false;
      this.#beads();
    }
    if (this.done && this.fade > 0.9 && (this.nextDrip -= dt) < 0) {
      this.nextDrip = 2.5 + this.dice() * 5;
      this.drip(1, true);
    }
  }
  #write(dt) {
    if (this.long < this.total) {
      this.long += dt * this.speed * (still ? 99 : 1);
      this.draw();
    }
    if (this.long >= this.total) {
      this.done = true;
      this.t = 0;
      this.#squeeze();
      this.wet = true;
      this.drip(this.stop ? 7 : 14, true);
    } else if (this.tip && this.dice() < 0.22)
      this.water.near(this.tip[0] / now.H, this.tip[1] / now.H, 0.03, (d) => (d.gone = 1));
  }
}
