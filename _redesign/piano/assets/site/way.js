/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the page. Scrolling feeds the paper, then flies through a hole in it, looks about, and comes back out through another.
import { clamp, mix, smooth } from './kit/shape.js';
import { $, paper, root } from './page.js';
import { D } from './place.js';
import { OFF } from './roll.js';

const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10),
  between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
// a camera at C that looks at T: its right, its up, and straight back
const aim = (C, T) => {
  const unit = (v) => v.map((a) => a / Math.hypot(...v)),
    b = unit(C.map((v, i) => v - T[i])),
    r = unit([b[2], 0, -b[0]]),
    u = [b[1] * r[2] - b[2] * r[1], b[2] * r[0] - b[0] * r[2], b[0] * r[1] - b[1] * r[0]];
  return [...r, ...u, ...b];
};

export class Way {
  constructor(w) {
    this.w = w;
    this.view = { z: 1, at: 0, k: 0, hole: null, pos: 0, pan: 0 };
    this.head = { x: 0, y: 0, tx: 0, ty: 0 }; // looking straight at the mechanism
    this.measure();
  }
  measure() {
    const { p, roll } = this.w,
      { W, H, pit, phone, mar, yr, by } = p,
      cy = (yr + by) / 2,
      of = (kind) => {
        const b = roll.at($(`[data-cut="${kind}"]`));
        return { x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w, h: b.h };
      },
      posOf = (m) => m.y - OFF + yr - cy;
    // the nearest good hole to a spot in a picture
    const hole = (kind, fx, fy) => {
      const m = of(kind),
        x = m.x + fx * Math.min(m.w, m.h),
        y = m.y + fy * m.h,
        d = (s) => Math.hypot(mar + (s.t + 0.5) * pit - x, (s.a + s.b) / 2 - y),
        all = roll.tracks.flat().filter((s) => s.k === kind && s.b - s.a > pit * 1.7);
      const s = all.sort((a, b) => d(a) - d(b))[0];
      return { x: mar + (s.t + 0.5) * pit, y: (s.a + s.b) / 2 };
    };
    const M = of('mic'),
      Q = of('quill'),
      h = Math.max(520, H),
      a = (this.a = h * 0.08);
    this.board();
    this.zm = Math.max(W / 2 / (pit * 0.36), H / 2 / (pit * 0.8)) * 1.35;
    this.z1 = phone ? 1.06 : 1.2;
    this.Q = Q;
    this.pos = [posOf(M), posOf(Q), posOf(of('hand'))];
    this.holes = [hole('mic', 0, -0.13), hole('quill', 0.05, -0.02), hole('hand', 0.02, 0.12)];
    // the lengths of the legs, in px of scrolling
    this.s = [this.pos[0] - p.base];
    // the flights through a hole are as long as they can be while words are never far away
    for (const leg of [a + h * 0.5, h * 1.75, h * 0.22, h * 0.04, h * 0.22, h * 1.75, h * 0.4])
      this.s.push(this.s.at(-1) + leg);
    const { s } = this,
      top = (e) => clamp(roll.at($(e)).y - OFF - p.base - (phone ? 6 : 10), 0, s[0]);
    // A narrow opening shows only part of the studio. Frame the picture
    // and selector together, with the active app title on the same strip.
    let studio = '.studio';
    if (phone) {
      const short = by - yr < 430;
      if ($('.say')) studio = short ? '.studio .cut.stage' : '.studio .maker .lk a';
      else if (short) studio = '.studio .about';
    }
    const apps = $('.say .apps');
    this.range = null;
    this.appAt = top(studio);
    if (apps) {
      const nav = roll.at(apps.querySelector('.apps-nav') ?? apps),
        box = roll.at(apps),
        key = roll.at(apps.querySelector('.app[data-on] a') ?? apps.querySelector('a') ?? apps),
        high = Math.max(1, by - yr - 30),
        row = nav.y - OFF - p.base;
      // Keep the selector and its destination on the same stretch of paper.
      const start = Math.min(box.y, nav.y, key.y) - OFF - p.base - 10,
        end = Math.max(key.y + key.h, nav.y + nav.h, p.compact ? box.y + box.h : 0) - OFF - p.base - high;
      this.appAt = clamp(Math.max(end, Math.min(start, top(studio))), 0, s[0]);
      if (this.appAt > row - 8) this.appAt = clamp(row - 8, 0, s[0]);
      this.range = [row + nav.h - (by - yr), row + 4];
    }
    this.end = s[7] + h * 0.08;
    this.stops = [
      0,
      top('.day'),
      this.appAt,
      mix(s[1], s[2], 0.5),
      mix(s[5], s[6], 0.42),
      this.end,
      this.end + p.deep,
    ];
  }
  reading() {
    return this.range && scrollY >= this.range[0] && scrollY <= this.range[1];
  }
  // where a place on the page is: how far the paper has run, and how far through it you are
  along(at) {
    const { s, a, zm, z1, w } = this,
      [pM, pQ, pH] = this.pos,
      [hM, hQ, hH] = this.holes,
      part = (i, j) => clamp((at - i) / (j - i)),
      // Settle continuously into one view, held for the middle 76% of each chapter.
      read = (u) => (u < 0.12 ? 0.5 * smooth(0, 0.12, u) : 0.5 + 0.5 * smooth(0.88, 1, u)),
      up = Math.log(zm),
      low = Math.log(z1),
      v = { z: 1, at: 0, k: 0, hole: hM, pos: 0, pan: clamp(at - this.end, 0, w.p.deep) };
    if (at <= s[1]) {
      v.pos = at < s[0] - a ? at + w.p.base : at < s[0] + a ? pM - (s[0] + a - at) ** 2 / (4 * a) : pM;
      v.at = 1;
      v.z = Math.exp(up * ease(part(s[0] + a * 0.2, s[1])));
    } else if (at <= s[2]) {
      v.at = 1;
      v.k = read(part(s[1], s[2]));
      v.z = zm;
      v.pos = mix(pM, pQ, smooth(0.04, 0.96, v.k));
      v.hole = v.k < 0.5 ? hM : hQ;
    } else if (at <= s[5]) {
      v.hole = hQ;
      v.pos = pQ;
      v.at = at < s[4] ? 1 : 2;
      v.k = at < s[4] ? 1 : 0;
      v.z = Math.exp(at < s[3] ? mix(up, low, ease(part(s[2], s[3]))) : mix(low, up, ease(part(s[4], s[5]))));
    } else if (at <= s[6]) {
      v.at = 2;
      v.k = read(part(s[5], s[6]));
      v.z = zm;
      v.pos = v.k < 0.8 ? pQ + 200 * v.k : mix(pQ + 160, pH, smooth(0.8, 1, v.k));
      v.hole = v.k < 0.5 ? hQ : hH;
    } else {
      v.at = 2;
      v.k = 1;
      v.pos = pH;
      v.hole = hH;
      v.z = Math.exp(up * (1 - ease(part(s[6], s[7]))));
    }
    if (v.z < 1.0005) v.z = 1;
    if (v.z > zm * 0.999) v.z = zm;
    if (w.calm) v.z = v.z > Math.sqrt(zm) ? zm : 1;
    return v;
  }
  // 0 in front of the paper, 1 behind it among the hammers, 2 above the keys
  get there() {
    return this.view.z >= 3 ? this.view.at : 0;
  }
  look(dt) {
    const { head } = this,
      k = Math.min(1, dt * 3);
    head.x += (head.tx - head.x) * k;
    head.y += (head.ty - head.y) * k;
  }
  // where the hole is on the screen, where it is drawn, and how far through it we are
  #through() {
    const { view, zm, w } = this,
      { p, pos } = w,
      n = ease(clamp(Math.log(view.z) / Math.log(zm))),
      c = [p.PL + view.hole.x, view.hole.y - OFF - pos + p.yr];
    return { n, c, m: [mix(c[0], p.W / 2, n), mix(c[1], p.H * 0.5, n)] };
  }
  // the camera among the hammers
  inside() {
    const { view, head, w } = this,
      { z, k } = view,
      { p, pos } = w,
      { W, H, U, eye, phone } = p,
      { c, m } = this.#through(),
      hx = (c[0] - W / 2) / U,
      hy = (eye - c[1]) / U,
      s = w.calm ? 1 : smooth(0.02, 0.3, k) * (1 - smooth(0.78, 0.98, k)),
      go = clamp((k - 0.1) / 0.8),
      front = [hx - hx / z, 0.4 + (0 - hy) / z, D / z],
      near = phone ? [mix(-3.0, -1.6, go), 3.3, 2.9] : [mix(-6.3, -4.3, go), 2.35, 1.75],
      at = phone
        ? [mix(-0.6, 0.8, go) + head.x * 0.3, -1.9 + head.y * 0.3, -3.9]
        : [mix(-1.0, 1.2, go) + head.x * 0.5, -2.0 + head.y * 0.3, -3.9],
      C = between(front, near, s);
    return {
      C,
      aim: aim(C, between([front[0], front[1], -6], at, s)),
      foc: mix(U * D, phone ? H * 0.92 : Math.max(W * 0.72, H * 1.02), s),
      mid: [mix(W / 2 + m[0] - c[0], W / 2, s), mix(eye + m[1] - c[1], H * 0.5, s)],
      go: [W / 2 - p.PL, pos + OFF - p.yr + eye - U * (hy - 0.4), U, 0],
      focus: mix(C[2] + 3.4, Math.hypot(C[0] + 1.4, C[1], C[2] + 3.3), s),
      m,
      c,
    };
  }
  // The back of the keys follows the actual height of the reading list.
  // A wrapped title on a short screen must not cover a playable note.
  board() {
    const y = Math.ceil($('.writing').getBoundingClientRect().bottom);
    const n = this.w.p.phone ? 8.8 : 21;
    if (this.keysAt?.y === y && this.keysAt.n === n) return false;
    this.keysAt = { n, y };
    root.style.setProperty('--key-window', y + 'px');
    return true;
  }
  // the camera above the keys
  above() {
    const { view, head, Q, w } = this,
      { k } = view,
      { p, pos } = w,
      { n: e, c, m } = this.#through(),
      a = this.keysAt,
      wide = p.W / a.n,
      foc = p.U * D,
      far = w.calm ? 1 : 1 + (1 - e) * 1.6 + 0.1 * (1 - smooth(0, 0.3, k)),
      d = (foc / wide) * far,
      turn = w.calm ? 0 : (1 - e) * 0.22 * (k < 0.5 ? 1 : -1),
      cr = Math.cos(turn),
      sr = Math.sin(turn),
      tall = Q.h / 6.1;
    return {
      C: [head.x * 0.25 * e, d, (p.H / 2 - a.y) / wide + head.y * 0.15 * e],
      aim: [cr, 0, sr, sr, 0, -cr, 0, 1, 0],
      foc,
      mid: [p.W / 2, p.H / 2],
      go: [p.PW / 2, Q.y + (pos - this.pos[1] - 84) * 1.1 - 3.0 * tall, p.PW / (p.phone ? 8.6 : 13.4), tall],
      focus: d - 0.1,
      m,
      c,
    };
  }
}

/* What the page does meanwhile: the words of each place, the menu, and the sheet that comes nearer */
export class Places {
  constructor(w) {
    this.w = w;
    this.words = [$('.talks'), $('.writing')];
    this.was = '';
  }
  show() {
    const { w } = this,
      { way, pos } = w,
      { z, at } = way.view,
      full = z >= way.zm,
      seen = w.calm ? +full : smooth(6, Math.min(22, way.zm), z),
      on = [at === 1 ? seen : 0, at === 2 ? seen : 0],
      now = [z.toFixed(4), ...on.map((v) => v.toFixed(3)), pos.toFixed(1)].join();
    if (now === this.was) return;
    this.was = now;
    this.words.forEach((e, i) => {
      e.style.opacity = on[i].toFixed(3);
      e.classList.toggle('here', on[i] > 0.5);
    });
    root.classList.toggle('near', z > 1.02);
    root.classList.toggle('through', z > 9);
    root.classList.toggle('over', at === 2 && full);
    this.#sheet(z, at);
  }
  #sheet(z, at) {
    const el = paper.parentElement;
    if (z <= 1 || z >= 9) {
      el.style.transform = '';
      el.style.opacity = z >= 9 ? '0' : '';
      return;
    }
    const s = at === 1 ? this.w.way.inside() : this.w.way.above(),
      x = s.m[0] - s.c[0] * z + el.offsetLeft * (z - 1),
      y = s.m[1] - s.c[1] * z + el.offsetTop * (z - 1);
    el.style.transformOrigin = '0 0';
    el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${z.toFixed(4)})`;
    el.style.opacity = (1 - smooth(2, 7, z)).toFixed(3);
  }
}
