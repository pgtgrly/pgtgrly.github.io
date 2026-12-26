/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The newsreel. Every post is a front page: it comes out of the distance, spinning, and slaps flat against the glass. When the
// street goes on, the last one finds its feet and walks along.
import { PAINT } from '../draw/ink.js';
import { body, font } from '../faces.js';
import { Fetch } from '../cast/fetch.js';
import { Paper } from '../cast/things.js';
import { wait, walk, wrap } from '../cast/steps.js';
import { Act, clamp, mix } from './act.js';

const TAU = Math.PI * 2,
  SPIN = 3, // beats that a page is on its way
  EACH = 4,
  EDGE = 14;

export class News extends Act {
  constructor(film, k) {
    super(film, k);
    this.rows = [...film.rows[k].querySelectorAll('li:not(.more)')];
    this.lead(0);
    this.sheets = []; // pages on their way, and those that lie under the last
    this.queue = this.rows
      .slice(0, 3)
      .map((_, i) => i)
      .reverse(); // the newest one comes last and stays
    this.seller = new Paper();
    this.shown = !this.rows.length;
    this.wait = 0.5;
  }
  // which post has the big headline
  lead(i) {
    this.rows.forEach((li, j) => li.toggleAttribute('data-lead', j === i));
    this.top = i;
  }
  // the page of the browser: only there once a sheet lies still
  get seen() {
    return this.shown ? 1 : 0;
  }
  get bare() {
    return !this.shown || this.sheets.length > 0;
  }
  get ones() {
    return this.sheets.some((s) => s.t < SPIN + 0.4) && this.here;
  }
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.5, 1.5, { under: 0.3 })
      : { unit: Math.min(h * 0.262, w / 5), feet: 0.72, eye: 1.5, away: 8.2, x: 0 };
  }
  marks() {
    const { phone, edge } = this.film,
      c = this.card;
    return phone
      ? { botch: [edge.l + 60, 20, 1, 0.84], fetch: [edge.l + 160, 26, 1, 0.8] }
      : {
          botch: [Math.max(edge.l + 74, c[0] - 78), 118, 1, 1.12],
          fetch: [Math.min(edge.r - 180, c[2] + 112), 124, -1, 1.08],
        };
  }
  // he reads one himself
  botch(b) {
    const m = this.marks().botch,
      w = wait(b, 0.5, { up: 0.34 }),
      nod = [3, 1, -2, 0][Math.floor(wrap(b) * 4)],
      busy = this.sheets.some((s) => s.t < SPIN);
    if (busy)
      return {
        ...w,
        look: [0.6, -0.4],
        turn: 0.5,
        hands: [
          [-0.3, -0.06, -2.4, 'open'],
          [0.32, 0.1, -0.7, 'open'],
        ],
        mouth: 'oh',
      };
    this.reads = [m[0] + this.off, m[1] - 88 * m[3] + nod, m[3]];
    return {
      ...w,
      look: [Math.sin(b * Math.PI) * 0.5, 0.7],
      turn: 0,
      grip: [
        [this.reads[0] - 37 * m[3], this.reads[1], 0.2, 'fist'],
        [this.reads[0] + 37 * m[3], this.reads[1], 2.9, 'fist'],
      ],
      elbow: [
        [-1, 0.6],
        [1, 0.6],
      ],
    };
  }
  fetch(b) {
    return { ...Fetch.pose(b, { wag: 1.3 }), look: [0.5, -0.5] };
  }
  extra() {
    if (this.sheets.some((s) => s.t < SPIN) || this.rows.length < 2) return;
    this.throw((this.top + 1) % this.rows.length);
    this.film.redraw();
  }
  // post i sets out
  throw(i) {
    const { film } = this,
      a = this.rows[i].querySelector('a'),
      n = (this.count = (this.count ?? 0) + 1);
    this.sheets.push({
      i,
      title: a.textContent.trim(),
      when: this.rows[i].querySelector('span')?.textContent ?? '',
      t: film.calm ? SPIN : 0,
      tilt: 0.055 * (n % 2 ? 1 : -1) * (1 + (n % 3) * 0.4),
      side: n % 2 ? 1 : -1,
    });
    film.sound.play('whirl', { pan: n % 2 ? 0.3 : -0.3 });
    if (film.calm) this.slap(this.sheets.at(-1));
  }
  slap(s) {
    const { film } = this;
    this.lead(s.i);
    s.down = true;
    if (film.calm) {
      this.sheets.length = 0;
      this.shown = true;
      return;
    }
    film.shake = 3;
    film.sound.play('slap');
    const c = this.card;
    for (const [x, y] of [
      [c[0], c[1]],
      [c[2], c[1]],
      [c[0], c[3]],
      [c[2], c[3]],
    ])
      film.bits.add('puff', x + this.off, y, {
        vx: Math.sign(x) * 7,
        vy: y === c[1] ? -4 : 3,
        size: 1.4,
        life: 11,
      });
  }
  still() {
    this.queue.length = this.sheets.length = 0;
    this.lead(this.top ?? 0);
    this.shown = true;
  }
  step() {
    const { film } = this,
      { b, phone, edge } = film;
    if (this.here && !film.calm) {
      this.wait -= 1 / 8;
      if (this.queue.length && this.wait <= 0) {
        this.throw(this.queue.shift());
        this.wait = EACH;
      }
    } else if (this.queue.length && film.u > this.k + 0.1) this.still(); // the visitor has gone on: no more of this
    for (const s of this.sheets) {
      s.t += 1 / 8;
      if (!s.down && s.t >= SPIN) this.slap(s);
    }
    // the last one lies still: now it is the page itself, and the others were never there
    const last = this.sheets.at(-1);
    if (last && last.t > SPIN + 0.6 && !this.queue.length) {
      this.sheets.length = 0;
      this.shown = true;
    } else if (this.sheets.length) this.shown = false;
    // somebody has to sell them
    const x = phone ? edge.r - 66 : Math.min(edge.r - 70, this.card[2] + 225),
      going = Math.abs(film.slid) > 1,
      p = going ? walk(wrap(film.frame / 16)) : wait(b, 0.4),
      call = Math.floor(b / 2) % 2;
    this.seller.step(
      {
        ...p,
        hands: going
          ? p.hands
          : [
              [-0.2, -0.2, 0.2, 'fist'],
              [0.36, call ? 0.42 : 0.3, -1.1, 'open'],
            ],
        mouth: call ? 'sing' : 'smile',
        sing: 0.6 + 0.4 * Math.sin(b * 6),
        look: [-0.4, 0.1],
      },
      x + this.off,
      phone ? 6 : -2,
      1,
      phone ? 0.86 : 1.04,
    );
  }
  back(pen) {
    pen.shade(this.seller.x + 4, this.seller.y, 40 * this.seller.size);
    this.seller.draw(pen);
  }
  front(pen) {
    // what Botch reads, and what Fetch has brought
    const { stars } = this.film;
    if (this.film.u === this.k && this.reads && stars.botch.pose.grip) {
      const [x, y, s] = this.reads;
      pen.push(x, y, 0, s);
      pen.shape(
        [
          [-40, -27],
          [0, -22],
          [40, -27],
          [40, 25],
          [0, 30],
          [-40, 25],
        ],
        { fill: PAINT.cream, soft: false, line: 1.1 },
      );
      pen.stroke(
        [
          [0, -22],
          [0, 30],
        ],
        { line: 0.8, ends: [0.9, 0.9] },
      );
      pen.stroke(
        [
          [-34, -16],
          [-6, -13],
        ],
        { line: 1.6, ends: [0.9, 0.9] },
      );
      for (let i = 0; i < 4; i++)
        for (const k of [-1, 1])
          pen.stroke(
            [
              [k * 20 - 14, -5 + i * 7],
              [k * 20 + 13 - ((i * 5) % 9), -4 + i * 7],
            ],
            { line: 0.65, ends: [0.8, 0.6] },
          );
      pen.pop();
      const { botch: o } = stars;
      pen.push(o.x, o.y, 0, o.size);
      for (const i of [0, 1]) o.mitt(pen, i);
      pen.pop();
    }
    const c = this.card.map((v, i) => v + (i % 2 ? 0 : this.off));
    for (const s of this.sheets) this.sheet(pen, s, c);
  }
  sheet(pen, s, [l, t, r, d]) {
    const w = r - l + EDGE * 2,
      h = d - t + EDGE * 2,
      q = clamp(s.t / SPIN),
      far = s.down ? 1 : 0.03 + 0.97 * q ** 2.4,
      // it hits the glass a little too hard, and gives
      hit = s.down ? 1 + 0.05 * Math.exp(-(s.t - SPIN) * 9) * Math.cos((s.t - SPIN) * 22) : 1,
      x = mix(s.side * 150, (l + r) / 2, Math.min(1, q * 1.1)),
      y = mix(-260, (t + d) / 2, Math.min(1, q * 1.1)),
      turn = s.tilt + (1 - q) * TAU * 3.2 * s.side;
    pen.push(x, y, turn, far * hit);
    const box = (e) => [
      [-w / 2 + e, -h / 2 + e],
      [w / 2 - e, -h / 2 + e],
      [w / 2 - e, h / 2 - e],
      [-w / 2 + e, h / 2 - e],
    ];
    pen.push(5, 6);
    pen.shape(box(0), { fill: PAINT.bone, soft: false });
    pen.pop();
    pen.shape(box(0), { fill: PAINT.cream, soft: false, line: 1.2 });
    if (far > 0.12) {
      const wide = w * 0.84,
        size = Math.min(w * 0.072, h * 0.15),
        lines = wrapped(pen, s.title, wide, size);
      for (const k of [0, 4])
        pen.stroke(
          [
            [-wide / 2, -h * 0.36 + k],
            [wide / 2, -h * 0.36 + k],
          ],
          { line: k ? 0.6 : 1.4, soft: false, ends: [0.9, 0.9] },
        );
      lines.forEach((text, i) =>
        pen.write(text, 0, -h * 0.36 + size * (1.35 + i * 1.12), size, {
          font: body,
          weight: 700,
          fill: '#241812',
          wide,
        }),
      );
      const from = -h * 0.36 + size * (1.35 + lines.length * 1.12);
      pen.write(s.when, 0, from - size * 0.2, size * 0.46, { font: body, fill: '#5c4030', wide });
      for (let y1 = from + size * 0.3, i = 0; y1 < h / 2 - 22; y1 += 11, i++)
        for (const k of [-1, 0, 1])
          pen.stroke(
            [
              [(k * wide) / 3 - wide * 0.15, y1],
              [(k * wide) / 3 + wide * (0.15 - 0.03 * ((i * 7 + k * 3 + 9) % 4)), y1],
            ],
            { line: 0.55, ink: '#8d7757', soft: false, ends: [0.8, 0.7] },
          );
    }
    pen.pop();
  }
}

// a headline in lines that fit
function wrapped(pen, text, wide, size) {
  const c = pen.ctx,
    out = [''];
  c.save();
  c.font = font(size, 700, body);
  for (const word of text.split(' ')) {
    const more = `${out.at(-1)} ${word}`.trim();
    if (c.measureText(more).width > wide && out.at(-1)) out.push(word);
    else out[out.length - 1] = more;
  }
  c.restore();
  return out.slice(0, 4);
}
