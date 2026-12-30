/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Inside somebody's head, late. Every ball is a nerve cell: it fires when the light reaches it, and wakes the ones it is
// joined to. The posts hang on the ends of its longest threads, and Botch types them up.
import {
  TAU,
  bend,
  between,
  blend,
  clamp,
  dice,
  disc,
  down,
  ease,
  eyes,
  figure,
  glow,
  mix,
  shaded,
  slab,
  thin,
} from './draw.js';
import { BOTCH, MIND as K } from './colours.js';
import { bank, bar, blurred, halo, linear, mist, orb, plate, radial } from './finish.js';
import { botch } from './botch.js';
import { fetch } from './fetch.js';
import { light } from './light.js';
import { LIT } from './moods.js';

const REST = 1.5; // seconds a cell needs before it can fire again
const QUICK = 360; // how fast a signal runs, in px a second at full size
const JOINED = 3; // threads from one cell to its neighbours

const curve = ([ax, ay], [mx, my], [bx, by], k) => [
  (1 - k) ** 2 * ax + 2 * k * (1 - k) * mx + k * k * bx,
  (1 - k) ** 2 * ay + 2 * k * (1 - k) * my + k * k * by,
];

// branches that fork three times, as one path for each thickness
function branches(r, seed) {
  const paths = [new Path2D(), new Path2D(), new Path2D()],
    tips = [];
  const grow = (x, y, a, long, level, n) => {
    const b = a + between(seed + n * 7.3, -0.35, 0.35),
      [ex, ey] = [x + Math.cos(b) * long, y + Math.sin(b) * long];
    paths[level].moveTo(x, y);
    paths[level].quadraticCurveTo(x + Math.cos(a) * long * 0.55, y + Math.sin(a) * long * 0.55, ex, ey);
    if (level === 2) tips.push([ex, ey]);
    else
      for (const k of [-1, 1])
        grow(
          ex,
          ey,
          b + k * between(seed + n * 3.1 + k, 0.3, 0.75),
          long * between(seed + n * 5 + k, 0.55, 0.8),
          level + 1,
          n * 2 + (k > 0 ? 1 : 0) + 3,
        );
  };
  const n = 5 + Math.floor(dice(seed) * 3);
  for (let i = 0; i < n; i++)
    grow(0, 0, (i / n) * TAU + dice(seed + i) * 0.5, r * between(seed + i * 2, 1.7, 2.3), 0, i * 11 + 1);
  return { paths, tips };
}

export class Mind {
  signals = [];
  pages = [];
  typed = 0;

  size(s) {
    const f = this.free,
      e = s.e * (s.phone ? 1.05 : 1),
      n = s.many ?? (s.phone ? 9 : 13),
      small = s.phone ? 0.66 : 1;
    this.e = e;
    // cells keep their distance from each other, from the page's edge and from Botch's desk
    this.desk = s.phone
      ? [f.x + f.w * 0.76, f.y + f.h * 0.86]
      : [f.x + f.w * (f.x ? 0.78 : 0.24), s.H * 0.86];
    const cells = [];
    for (let i = 1; cells.length < n && i < 4000; i++) {
      const x = f.x + f.w * between(i * 1.7, 0.06, 0.95),
        y = f.y + f.h * between(i * 2.9, 0.08, 0.93),
        r = between(cells.length * 3, 25, 41) * e * small,
        room = (i < 1500 ? 122 : i < 3000 ? 96 : 74) * (s.phone ? 0.8 : 1);
      if (cells.some((o) => Math.hypot(o.x - x, o.y - y) < room * e + (r + o.r) * 0.5)) continue;
      if (Math.hypot(x - this.desk[0], (y - this.desk[1] + 60 * e) * 1.1) < 165 * e) continue;
      cells.push({
        x,
        y,
        r,
        i: cells.length,
        tone: K.cells[(cells.length * 3) % 4],
        hot: 0,
        rest: 0,
        ...branches(r, i),
      });
    }
    this.cells = cells;
    this.far = Array.from({ length: s.phone ? 7 : 15 }, (_, i) => ({
      x: dice(i * 13) * s.W,
      y: dice(i * 17) * this.tall,
      tone: K.far[i % 3],
      r: between(i * 19, 14, 24) * e,
      ...branches(between(i * 19, 14, 24) * e, i + 50),
    }));
    // each is joined to its nearest neighbours
    this.threads = [];
    for (const a of cells)
      for (const b of [...cells]
        .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))
        .slice(1, JOINED + 1))
        this.join(a, b);
    this.on = cells[0];
    this.dog = { x: cells[1].x, y: cells[1].y - cells[1].r, from: cells[1], to: cells[1], k: 1 };
    this.go(cells[0]);
  }
  join(a, b) {
    if (this.threads.some((t) => (t.a === a && t.b === b) || (t.a === b && t.b === a))) return;
    const far = Math.hypot(b.x - a.x, b.y - a.y),
      off = between(this.threads.length * 7, -0.24, 0.24) * far,
      mid = [(a.x + b.x) / 2 - ((b.y - a.y) / far) * off, (a.y + b.y) / 2 + ((b.x - a.x) / far) * off];
    this.threads.push({ a, b, mid, far });
  }
  threadsOf(cell) {
    return this.threads.filter((t) => t.a === cell || t.b === cell);
  }
  // the light picks its next thread: the one that leads to where it is wanted
  go(cell, wish) {
    const ways = this.threadsOf(cell),
      other = (t) => (t.a === cell ? t.b : t.a),
      score = (t) =>
        wish ? Math.hypot(other(t).x - wish[0], other(t).y - wish[1]) : (other(t).seen ?? 0) + dice(t.far);
    const t = ways.sort((p, q) => score(p) - score(q))[0];
    this.on = cell;
    cell.seen = (cell.seen ?? 0) + 1;
    this.leg = { t, back: t.b === cell, k: 0, to: other(t) };
  }
  fire(cell, wave = 0) {
    if (cell.rest > 0) return;
    cell.hot = 1;
    cell.rest = REST;
    if (wave > 5) return;
    for (const t of this.threadsOf(cell))
      if (dice(cell.i * 5 + t.far + wave) > wave * 0.16)
        this.signals.push({ t, back: t.b === cell, k: 0, wave, quick: wave < 0 ? 2.3 : 1 });
    this.typed = 0.5;
  }
  tap(x, y) {
    const near = this.cells.map((q) => [Math.hypot(q.x - x, q.y - y), q]).sort((a, b) => a[0] - b[0])[0];
    if (!near || near[0] > 130 * this.e) return;
    // one is enough to wake everybody
    near[1].rest = 0;
    this.fire(near[1], -9);
    this.storm = { cell: near[1], k: 1 };
    document.dispatchEvent(new CustomEvent('noise', { detail: 'fire' }));
  }
  // a post is pointed at: its own thread carries the word in
  call(i) {
    const cell = this.cells[(i * 5) % this.cells.length];
    this.fire(cell);
    this.told = { i, k: 0 };
  }

  tick(s, dt) {
    for (const q of this.cells) {
      q.hot *= Math.exp(-dt * 1.7);
      q.rest = Math.max(0, q.rest - dt);
    }
    for (const g of this.signals) {
      g.k += (dt * QUICK * this.e * g.quick) / g.t.far;
      if (g.k >= 1) this.fire(g.back ? g.t.a : g.t.b, g.wave + 1);
    }
    this.signals = this.signals.filter((g) => g.k < 1);
    if (this.storm && (this.storm.k -= dt * 0.8) < 0) this.storm = null;
    if (this.told && (this.told.k += dt * 1.4) > 1) this.told = null;
    this.read(s, dt);
    const leg = this.leg;
    leg.k += (dt * 210 * this.e) / leg.t.far;
    if (leg.k >= 1) {
      this.fire(leg.to);
      this.go(leg.to, s.pointer);
    }
    // Fetch jumps from cell to cell
    const d = this.dog;
    d.k += dt * 1.25;
    if (d.k > 1.12) {
      d.from = d.to;
      const from = d.from,
        to = this.leg.to;
      d.to =
        this.threadsOf(from)
          .map((t) => (t.a === from ? t.b : t.a))
          .sort((p, q) => Math.hypot(p.x - to.x, p.y - to.y) - Math.hypot(q.x - to.x, q.y - to.y))[0] ?? to;
      d.k = 0;
      if (d.to.x !== from.x) d.flip = d.to.x < from.x;
    }
    this.typed = Math.max(0, this.typed - dt);
    for (const p of this.pages) p.k += dt;
    this.pages = this.pages.filter((p) => p.k < 3);
    if ((this.sheet = (this.sheet ?? 0) + dt * (this.typed ? 2.4 : 0.6)) > 5) {
      this.sheet = 0;
      this.pages.push({ k: 0, i: s.time });
    }
  }

  draw(c, s) {
    const { e } = this,
      { near, fire, time: t } = s,
      sheets = new Set([c, near, fire]);
    c.fillStyle = down(c, 0, s.H, ...K.sky);
    c.fillRect(0, 0, s.W, s.H);
    for (const q of sheets) {
      q.save();
      q.translate(0, -this.lift);
    }
    this.behind(c, s);
    this.posts(c, s);
    this.sparks(c, s, fire);
    for (const q of this.cells) {
      this.cell(near, q, t);
      if (q.hot > 0.05) disc(fire, q.x, q.y, q.r * (0.9 + q.hot * 0.4), thin('#ffd08a', q.hot));
    }
    this.moving(near, s);
    disc(fire, ...this.at, 17 * e, '#ffd27a');
    for (const q of sheets) q.restore();
    this.lights(s);
  }
  // what lies furthest back, and never moves. The light level keeps it on a plate of its own
  behind(c, s) {
    if (s.light) return this.deep(c, s);
    const sharp = Math.min(s.sharp, Math.sqrt(3.2e6 / (s.W * this.tall)));
    c.drawImage(
      plate(`mind ${this.cells.length}`, s.W, this.tall, sharp, (q) => this.deep(q, s)),
      0,
      0,
      s.W,
      this.tall,
    );
  }
  deep(c, s) {
    const { e, tall } = this,
      m = Math.max(s.W, s.H);
    c.fillStyle = linear(
      c,
      s.W * 0.3,
      0,
      s.W * 0.7,
      tall,
      [0, '#1a0c52'],
      [0.4, '#3a1478'],
      [0.75, '#6a1c8c'],
      [1, '#94267f'],
    );
    c.fillRect(0, 0, s.W, tall);
    for (const [x, y, a, b, colour, alpha, turn] of [
      [0.2, 0.2, 0.6, 0.34, '#3b2bd0', 0.5, 0.4],
      [0.85, 0.1, 0.5, 0.3, '#8a2ad0', 0.45, -0.4],
      [0.5, 0.62, 0.7, 0.3, '#c42a9a', 0.34, 0.1],
      [0.05, 1, 0.6, 0.4, '#ff5a8c', 0.36, 0],
    ])
      mist(c, x * s.W, y * tall, a * m, b * m, colour, alpha, turn);
    // folds, one behind another
    for (let i = 0; i < 4; i++)
      bank(
        c,
        s.W,
        tall,
        tall * (0.5 + i * 0.15),
        Math.min(s.H * 0.16, s.W * 0.24),
        i + 11,
        ['#4a1a8c', '#6a2098', '#8a2794', '#a83290'][i],
        ['#8a4ae0', '#a855e0', '#d060d8', '#ff7ac0'][i],
        {
          alpha: 0.4,
          fade: 0.9,
        },
      );
    // the ones that are too far off to be sharp: first the blurred, then the smaller and clearer
    for (const [few, k] of [
      [9, 0.6],
      [4, 0.85],
    ]) {
      c.globalAlpha = k;
      blurred(c, `far ${few}`, s.W, tall, few / Math.min(1, s.e), (q) =>
        this.far.forEach((p, i) => i % 2 === (few > 5 ? 0 : 1) && this.cell(q, p, 0, true)),
      );
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 90; i++) {
      const r = between(i * 3, 0.8, 3) * e;
      disc(
        c,
        dice(i * 5) * s.W,
        dice(i * 7) * tall,
        r,
        thin(i % 3 ? '#ffb8f0' : '#a8c8ff', between(i, 0.15, 0.6)),
      );
    }
    for (const h of this.threads) this.thread(c, h.a, h.mid, h.b, e);
  }
  // the light, and what it sets off: in a head that is one and the same
  sparks(c, s, fire = null) {
    const { e } = this;
    for (const g of this.signals) {
      const k = g.back ? 1 - g.k : g.k,
        ends = [[g.t.a.x, g.t.a.y], g.t.mid, [g.t.b.x, g.t.b.y]],
        [x, y] = curve(...ends, k);
      // it leaves the thread alight behind it
      for (let n = 1; n < 7; n++) {
        const [u, v] = curve(...ends, clamp(k + (g.back ? 0.04 : -0.04) * n));
        if (fire) disc(fire, u, v, (8 - n) * e, thin('#7fe9ff', 0.8 - n * 0.1));
        disc(c, u, v, (6 - n * 0.7) * e, thin('#eaffff', 0.8 - n * 0.1));
      }
      disc(c, x, y, 6 * e, '#eaffff');
      if (fire) disc(fire, x, y, 9 * e, '#7fe9ff');
      else glow(c, x, y, 9 * e, '#7fe9ff', { steps: 2, strength: 0.3, far: 2.4 });
    }
  }
  // where the light is: on its thread, or beside the post that is being read
  get at() {
    const { t, k, back } = this.leg,
      p = curve([t.a.x, t.a.y], t.mid, [t.b.x, t.b.y], back ? 1 - k : k),
      { by = 0, at = p } = this.reading ?? {};
    return [mix(p[0], at[0], ease(by)), mix(p[1], at[1], ease(by))];
  }
  // On a phone the cells are gone by the time somebody reads, and the light comes along from post to post
  read(s, dt) {
    const r = (this.reading ??= { by: 0, at: [...this.at], i: -1 }),
      middle = s.H * 0.42,
      far = (q) => Math.abs(q.y - middle),
      on = s.phone && this.spots.length > 0 && this.lift + middle > this.free.h;
    r.by = clamp(r.by + (on ? dt : -dt) * 1.6);
    if (!on) return;
    const i = this.spots.reduce((a, q, j) => (far(q) < far(this.spots[a]) ? j : a), 0),
      to = [this.spots[i].x, this.spots[i].y + this.lift];
    if (i !== r.i) this.told = { i, k: 0 };
    if (!r.by || r.i < 0) r.at = [...to];
    r.i = i;
    for (const n of [0, 1]) r.at[n] += (to[n] - r.at[n]) * (1 - Math.exp(-dt * 7));
  }
  moving(near, s) {
    const { e } = this,
      t = s.time;
    this.typist(near, s);
    const d = this.dog,
      j = clamp(d.k),
      dx = mix(d.from.x, d.to.x, j),
      dy = mix(d.from.y - d.from.r, d.to.y - d.to.r, j) - Math.sin(j * Math.PI) * 74 * e;
    fetch(near, {
      x: dx,
      y: dy,
      size: 112 * e,
      pose: j < 1 && d.to !== d.from ? 'leap' : 'stand',
      time: t,
      flip: d.flip,
      glad: true,
      turn: (d.flip ? 1 : -1) * mix(0.35, -0.3, j) * (j < 1 ? 1 : 0),
    });
    near.how?.({ lit: 0 });
    light(near, ...this.at, 13 * e, t);
  }
  lights(s) {
    const { e } = this,
      [x, y] = this.at;
    s.mood = LIT.mind;
    s.lamp = [x, y - this.lift, 1.2, 40 * e];
    if (this.storm)
      s.flash = [this.storm.cell.x, this.storm.cell.y - this.lift, 1.9 * this.storm.k ** 2, 60 * e];
  }

  thread(c, a, mid, b, e, far = 1) {
    const go = (up = 0) => {
      c.beginPath();
      c.moveTo(a.x, a.y - up);
      c.quadraticCurveTo(mid[0], mid[1] - up, b.x, b.y - up);
      c.stroke();
    };
    c.lineCap = 'round';
    c.strokeStyle = '#8f45d0';
    c.lineWidth = 3.4 * e * far;
    go();
    // the sleeves around it, each with a shade below and a light on top
    c.setLineDash([21 * e, 17 * e]);
    for (const [wide, up, colour] of [
      [10.5, -0.8, '#7a35b8'],
      [9, 0, '#d99af5'],
      [3, 1.9, '#fff0ff'],
    ]) {
      c.strokeStyle = colour;
      c.lineWidth = wide * e * far;
      go(up * e * far);
    }
    c.setLineDash([]);
  }

  cell(c, q, t, far = false) {
    const [base, dark, bright] = far ? [q.tone, q.tone, q.tone] : q.tone,
      hot = q.hot ?? 0,
      r = q.r;
    c.save();
    c.translate(q.x, q.y);
    c.rotate(Math.sin(t * 0.5 + q.x) * 0.035);
    c.lineCap = c.lineJoin = 'round';
    if (!far) halo(c, 0, 0, r * 0.9, r * 2.6, base, 0.3 + 0.3 * hot, dark);
    // arms like tubes: a shade, the colour, and a thin light along the upper side
    const arms = far
      ? [[1, 0, q.tone]]
      : [
          [1.12, 0.035, radial(c, 0, 0, r, r * 4, [0, dark], [1, blend(dark, '#2a0f6a', 0.35)])],
          [0.9, 0, radial(c, 0, 0, r, r * 4, [0, blend(base, dark, 0.3)], [1, base])],
          [0.26, -0.045, thin(bright, 0.75)],
        ];
    for (const [wide, dy, colour] of arms) {
      c.strokeStyle = colour;
      c.save();
      c.translate(dy * r, dy * r);
      q.paths.forEach((p, i) => {
        c.lineWidth = r * [0.36, 0.2, 0.1][i] * wide;
        c.stroke(p);
      });
      c.restore();
    }
    if (!far)
      for (const [x, y] of q.tips) {
        disc(c, x, y, r * 0.2, thin(bright, 0.22));
        disc(c, x, y, r * 0.11, bright);
      }
    if (hot > 0.05) halo(c, 0, 0, r, r * 2.4, K.fire, 0.6 * hot, '#ff9a5c');
    c.rotate(-Math.sin(t * 0.5 + q.x) * 0.035);
    if (far) disc(c, 0, 0, r, q.tone);
    else this.body(c, q, t);
    c.restore();
  }
  body(c, q, t) {
    const { hot, tone } = q;
    orb(c, 0, 0, q.r * (1 + hot * 0.09), tone, { back: blend(tone[1], '#ff6ad0', 0.3) });
    if (hot > 0.05) disc(c, 0, 0, q.r * 0.86, thin(K.fire, hot * 0.7));
    eyes(c, 0, q.r * 0.05, q.r * 0.13, q.r * 0.3, '#2a0f4a', t + q.i, { shut: hot < 0.25 });
    if (hot < 0.25 && q.i % 2 === 0) disc(c, q.r * 0.02, q.r * 0.36, q.r * 0.07, tone[1]);
  }

  // The threads that end in a post. `part` is one half of it: what stays as it is, or what moves
  posts(c, s, part = '') {
    const { e } = this,
      still = part === 'still';
    this.spots.forEach(({ x, y: high }, i) => {
      const y = high + (part ? this.over : this.lift);
      if (!still && (y < -200 || y - this.lift > s.H + 200)) return;
      const to = this.cells[(i * 5) % this.cells.length],
        side = Math.sign(to.x - x) || 1,
        mid = s.phone
          ? [x - 10 * e, mix(y, to.y, 0.62)]
          : [mix(x, to.x, 0.45), y + Math.sin(i * 2 + (part ? 0 : s.time) * 0.4) * 16 * e],
        end = s.phone ? { x, y: y - 8 * e } : { x: x + side * 8 * e, y };
      if (part !== 'moving') this.thread(c, end, mid, to, e, 0.72);
      if (still) return;
      const told = this.told?.i === i ? this.told.k : 0,
        k = told || (s.time * 0.17 + i * 0.37) % 1,
        [px, py] = curve([end.x, end.y], mid, [to.x, to.y], k);
      disc(c, px, py, (told ? 8 : 4.5) * e, told ? K.fire : '#ffd9f3');
      const on = told ? 1 : 0.5 + 0.5 * Math.sin(s.time * 1.4 + i);
      glow(c, x, y, 9 * e, K.fire, { steps: 2, strength: 0.14 * on, far: 2.3 });
      shaded(c, x, y, 10 * e, K.cells[i % 4][0], K.cells[i % 4][1], null);
      disc(c, x, y, 4.6 * e, thin(K.fire, 0.4 + 0.6 * on));
    });
  }

  // somebody has to write it down
  typist(c, s, busy = this.typed > 0) {
    const { e } = this,
      [x, y] = this.desk,
      t = s.time,
      beat = busy ? 17 : 8,
      h = this.h(s);
    c.how?.({ lit: 1, solid: 1, front: h * 0.3 });
    if (!c.stamp) this.seat(c, s);
    // pages that are done
    for (const p of this.pages) {
      const k = p.k / 3,
        px = x + h * 0.36 + Math.sin(p.k * 3 + p.i) * 40 * e + k * 90 * e,
        py = y - h * 0.62 - k * 330 * e;
      c.save();
      c.translate(px, py);
      c.rotate(Math.sin(p.k * 2.4) * 0.5);
      c.globalAlpha = clamp((1 - k) * 3);
      sheet(c, 34 * e);
      c.restore();
    }
    // with a pen his hands have four places to be
    const keys = c.stamp ? Math.floor((t * beat * 4) / TAU) % 4 : 0;
    for (const n of c.quiet ? [0, 1, 2, 3] : [keys]) {
      const a = c.stamp ? ((n + 0.5) * TAU) / 4 : t * beat;
      botch(c, {
        x: x - h * 0.2,
        y: y - h * 0.04,
        size: h,
        time: t,
        legs: 'sit',
        look: [busy ? 0.9 : 0.5, 0.6],
        mood: busy ? 'glad' : 'calm',
        hands: [
          [0.27 + 0.05 * Math.sin(a), -0.24 - 0.03 * Math.abs(Math.sin(a))],
          [0.4 + 0.04 * Math.cos(a), -0.24 - 0.03 * Math.abs(Math.cos(a))],
        ],
        wears: nightcap,
        pose: `keys ${n}`,
      });
    }
    // the typewriter
    c.save();
    c.translate(x + h * 0.22, y - h * 0.02);
    slab(
      c,
      -h * 0.13,
      -h * 0.5 - this.sheet * h * 0.03,
      h * 0.26,
      h * 0.3 + this.sheet * h * 0.03,
      h * 0.015,
      '#fffaf0',
    );
    for (let i = 0; i < 4 + this.sheet; i++)
      slab(
        c,
        -h * 0.1,
        -h * 0.47 - this.sheet * h * 0.03 + i * h * 0.036,
        h * between(i, 0.12, 0.2),
        h * 0.012,
        h * 0.006,
        '#b9a3d6',
      );
    slab(c, -h * 0.21 + Math.sin(t * 1.1) * h * 0.02, -h * 0.275, h * 0.42, h * 0.07, h * 0.035, '#164a5c');
    const down = busy ? Math.floor(t * 20) % 8 : -1;
    if (c.stamp) figure(c, 'typewriter', [0.48, 0.28, 0, -0.11], (q) => keyboard(q, 1, -1), 0, 0, h);
    else keyboard(c, h, down);
    c.restore();
  }
  h(s) {
    return (s.phone ? 150 : 205) * this.e;
  }
  // the big cell that he sits on
  seat(c, s) {
    const { e } = this,
      [x, y] = this.desk,
      h = this.h(s);
    orb(c, x + 12 * e, y + h * 0.42, h * 0.62, ['#8c50ee', '#4a2098', '#dcb8ff'], {
      back: '#c04ac0',
      shine: 0.45,
    });
    for (const [px, py, r] of [
      [-0.42, 0.5, 0.06],
      [0.3, 0.72, 0.08],
      [0.46, 0.36, 0.05],
    ])
      for (const [k, d, colour] of [
        [1, 0, thin('#3a1880', 0.55)],
        [0.84, 0.16, thin('#9a62f5', 0.7)],
      ])
        disc(c, x + (px + d * r) * h, y + (py + d * r) * h, k * r * h, colour);
  }
}
function keyboard(c, h, down) {
  bar(c, -h * 0.19, -h * 0.235, h * 0.38, h * 0.2, h * 0.05, ['#2fb8b0', '#14707f', '#a8fff0']);
  bar(c, -h * 0.225, -h * 0.095, h * 0.45, h * 0.1, h * 0.04, ['#1f979a', '#0f5570', '#7fe8dc']);
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 8; i++)
      disc(
        c,
        -h * 0.165 + i * h * 0.047,
        -h * 0.075 + row * h * 0.04 + (down === i ? h * 0.008 : 0),
        h * 0.015,
        '#fff0cf',
      );
  slab(c, -h * 0.07, -h * 0.19, h * 0.14, h * 0.035, h * 0.015, BOTCH.lamp);
}
function sheet(c, w) {
  slab(c, -w * 0.4, -w * 0.52, w * 0.8, w * 1.04, w * 0.05, '#fffaf0');
  for (let i = 0; i < 6; i++)
    slab(c, -w * 0.3, -w * 0.4 + i * w * 0.13, w * between(i, 0.35, 0.6), w * 0.045, w * 0.02, '#b9a3d6');
}
function nightcap(c, y) {
  c.fillStyle = linear(c, -0.1, y - 0.42, 0.25, y - 0.15, [0, '#a8c8ff'], [0.4, '#5f8bff'], [1, '#3a3fc0']);
  c.beginPath();
  c.moveTo(-0.24, y - 0.19);
  c.quadraticCurveTo(-0.16, y - 0.42, 0.06, y - 0.4);
  c.quadraticCurveTo(0.3, y - 0.4, 0.4, y - 0.15);
  c.quadraticCurveTo(0.28, y - 0.27, 0.2, y - 0.2);
  c.fill();
  bend(c, [-0.22, y - 0.2], [0, y - 0.29], [0.21, y - 0.2], 0.065, '#fff0cf');
  disc(c, 0.4, y - 0.13, 0.05, '#fff0cf');
  for (const [x, dy] of [
    [-0.08, 0.31],
    [0.08, 0.34],
    [0.22, 0.31],
  ])
    disc(c, x, y - dy, 0.018, '#c6d6ff');
}
