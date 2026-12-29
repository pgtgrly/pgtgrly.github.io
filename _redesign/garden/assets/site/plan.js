/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page turned into a garden: every heading, note and list is measured where it stands on the screen, and the ground is laid out for it.
import * as T from './kit/three.min.js';
import { mesh } from './kit/geo.js';
import { fold, letter } from './raking.js';
import { GROUPS, boulderish, slab, tufts } from './things/stones.js';
import { paper } from './things/paper.js';

const TINTS = ['#f3ead6', '#e9c9c0', '#d7dcc2', '#f0dca8', '#cfdadd'],
  TILTS = [-0.022, 0.016, -0.012, 0.026, -0.018, 0.03];
const $$ = (s, e) => [...e.querySelectorAll(s)];

// what the sand is told about each thing: a stroke of a letter, a quiet patch, a flat stone, a round stone, moss
const STROKE = 0,
  PATCH = 1,
  FLAT = 2,
  ROUND = 3,
  MOSS = 4;

export class Plan {
  constructor(w, view, S) {
    Object.assign(this, { w, view, S });
    this.group = new T.Group(); // what stands there because of the words
    w.scene.add(this.group);
    this.held = []; // the words, and the place on the ground each belongs to
    this.spots = {}; // places by name, for whoever has something to do there
  }
  lay(parts) {
    this.empty();
    if (this.w.band) this.strip();
    parts.forEach((part, i) => {
      this.stop = i;
      this.view.at(i);
      $$('.raked, [data-lies]', part).forEach((e) => (e.style.transform = ''));
      const seat = i > 0 && i === parts.length - 1;
      if (seat) return this.garden(part, i);
      $$('.raked', part).forEach((e) => this.rake(e, i));
      $$('.rock', part).forEach((e) => e.offsetWidth && this.rocks(e.dataset.rock, this.box(e)));
      $$('[data-lies]', part).forEach((e, n) => e.offsetWidth && this[e.dataset.lies](e, i, n));
      $$('[data-pond]', part).forEach((e) => this.pond(e, part));
      $$('[data-mark]', part).forEach((e) =>
        this.w.studio.lay(this.box(e), this.box(part.querySelector('[data-tiles]')), this),
      );
      $$('[data-spot]', part).forEach((e) => (this.spots[e.dataset.spot] = this.box(e)));
    });
    this.finish(parts.length);
  }
  // the strip over the blog: some stones and one more on its own
  strip() {
    const { w, view, S } = this;
    view.at(0);
    const wide = view.under(view.rest, w.W, w.H / 2).x,
      k = w.phone ? 0.95 : 1.15,
      p = view.under(view.rest, w.W * 0.3, w.H * 0.4),
      lone = mesh(boulderish(9, 0.36, 0.26, 0.3), S.granite);
    this.stones('three', wide * 0.46, -0.1, k);
    this.stones('moss', -wide * 0.62, 0.5, k * 0.8);
    lone.position.set(p.x, 0.06, p.z);
    this.group.add(lone);
    this.shape(p.x, p.z, 0.34, 0.28, ROUND);
    this.block(p.x, p.z, 0.3, 0.25);
  }
  empty() {
    for (const c of [...this.group.children]) {
      this.group.remove(c);
      c.traverse((o) => {
        o.geometry?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      // Slab and paper materials are shared. The shoots are made afresh
      // for each arrangement of stones and own their wind material.
      if (c === this.tufts) c.material.dispose();
    }
    this.shapes = [];
    this.papers = [];
    this.held = [];
    this.spots = {};
    this.w.blocks = [];
    this.w.isles = [];
  }
  finish(stops) {
    const { w } = this;
    this.tufts = w.isles.length ? tufts(w, w.isles) : null;
    if (this.tufts) this.group.add(this.tufts);
    const [start, long] = w.band ? [-12, 24] : [-w.stride * 0.8, w.z(stops - 1) + w.stride * 1.9];
    w.sand.map(this.shapes, w.sand.wide, start, long, 0.55);
  }

  /* where a piece of the page lies on the ground, h above it: middle, width and depth */
  box(e, h = 0) {
    const { view } = this,
      b = e.getBoundingClientRect(),
      x = (b.left + b.right) / 2,
      y = (b.top + b.bottom) / 2,
      p = (X, Y) => view.under(view.rest, X, Y, h),
      at = p(x, y).clone(),
      left = p(b.left, y).x,
      right = p(b.right, y).x,
      top = p(x, b.top).z,
      foot = p(x, b.bottom).z,
      sides = [b.top, b.bottom].map((Y) => [p(b.left, Y).x, p(b.right, Y).x]);
    return {
      b,
      at,
      sides,
      w: right - left,
      d: foot - top,
      x: (left + right) / 2,
      z: (top + foot) / 2,
      top,
      foot,
    };
  }
  hold(e, { at, b }, turn = 0) {
    if (turn) e.style.transform = `rotate(${turn}rad)`;
    this.held.push({
      e,
      stop: this.stop,
      at: at.clone(),
      x: (b.left + b.right) / 2,
      y: (b.top + b.bottom) / 2,
      scale: this.view.scale(this.view.rest, at),
      turn,
      was: '',
    });
  }
  block(x, z, a, b, corners = 2) {
    this.w.blocks.push([x, z, a, b, corners]);
  }
  shape(x, z, a, b, kind, corner = 0, turn = 0) {
    this.shapes.push([x, z, a, b, kind, corner, turn, 0]);
  }

  /* words raked into the sand: the name as wide as the picture, a heading in its corner */
  rake(e) {
    const { w, view } = this,
      o = this.box(e),
      { b } = o,
      name = e.classList.contains('name'),
      own = e.dataset.rake,
      L = letter(own ? own.split('|') : fold(e.textContent.trim(), 3), {
        gap: name ? 0.2 : 0.22,
        lead: name ? 1.26 : 1.36,
      }),
      sx = Math.min(b.width / L.w, name ? 1e9 : b.height / (L.h + L.low)),
      sy = name ? Math.min(sx * (w.tall ? 1.75 : 1.12), b.height / (L.h + 0.2)) : sx,
      thick = (name ? (w.tall ? 0.122 : 0.092) : own ? 0.094 : 0.108) * Math.min(sx, sy),
      top = name || w.tall ? thick : (b.height - sy * (L.h + L.low)) * 0.5,
      put = ([x, y]) =>
        view.under(view.rest, b.left + thick + x * sx * (1 - (2 * thick) / (L.w * sx)), b.top + top + y * sy);
    for (const s of L.strokes)
      for (let k = 1; k < s.length; k++) {
        const p = put(s[k - 1]).clone(),
          q = put(s[k]);
        this.shapes.push([p.x, p.z, q.x, q.z, STROKE, thick / view.scale(view.rest, p), 0, 0]);
      }
    this.hold(e, o);
    const long = ((L.w * sx) / b.width) * o.w,
      line = (sy / b.height) * o.d;
    this.spots[name ? 'name' : 'title' + this.stop] = {
      x: o.x - o.w / 2 + long / 2,
      z: o.top + (((L.h * sy) / 2 + top) / b.height) * o.d,
      w: long,
      d: ((L.h * sy) / b.height) * o.d,
      line,
      top: o.top,
    };
  }
  /* a group of stones, as big as the box allows */
  rocks(kind, { x, z, w, d }) {
    const G = GROUPS[kind];
    return this.stones(kind, x, z, Math.min(w / G.size[0], d / G.size[1], 1.5));
  }
  stones(kind, x, z, k) {
    const { w, S } = this,
      { moss, stones } = GROUPS[kind];
    for (const [dx, dz, a, b] of moss) {
      w.isles.push([x + dx * k, z + dz * k, a * k, b * k]);
      this.block(x + dx * k, z + dz * k, a * k * 0.92, b * k * 0.92);
      this.shape(x + dx * k, z + dz * k, a * k, b * k, MOSS);
    }
    for (const [dx, dz, a, high, b, y, seed] of stones) {
      const X = x + dx * k,
        Z = z + dz * k,
        m = mesh(boulderish(seed, a * k, high * k, b * k, 0, a * k > 0.5 ? 5 : 4), S.granite);
      m.position.set(X, y * k, Z);
      m.rotation.y = seed;
      this.group.add(m);
      this.block(X, Z, a * k * 0.8, b * k * 0.8);
      if (w.moss(X, Z) < 0.05) this.shape(X, Z, a * k * 0.97, b * k * 0.97, ROUND, 0, seed);
    }
    this.spots[kind] = { x, z, k };
  }

  /* words laid on something: a quiet patch of sand, a flat stone, a sheet of paper */
  sand(e) {
    const o = this.box(e),
      p = 0.24,
      left = Math.min(...o.sides.map((s) => s[0])), // its far edge is wider than its near one
      right = Math.max(...o.sides.map((s) => s[1]));
    this.shape((left + right) / 2, o.z, (right - left) / 2 + p, o.d / 2 + p, PATCH, 0.3);
    this.block(o.x, o.z, o.w / 2 + 0.1, o.d / 2 + 0.1, 6);
    this.hold(e, o);
    this.spots['note' + this.stop] = o;
  }
  slab(e, i, n) {
    const high = e.closest('nav') ? 0.11 : 0.17,
      o = this.box(e, high),
      m = mesh(slab(o.w, o.d, high, i * 7 + n + 1), this.S.slate);
    m.position.set(o.x, 0, o.z);
    this.group.add(m);
    this.shape(o.x, o.z, o.w / 2, o.d / 2, FLAT, 0.12);
    this.block(o.x, o.z, o.w / 2, o.d / 2, 6);
    this.hold(e, o);
  }
  paper(e, i, n) {
    const o = this.box(e, 0.05),
      turn = TILTS[n % TILTS.length],
      g = paper(this.w, this.S, o.w, o.d, TINTS[n % TINTS.length], n + 1);
    g.position.set(o.x, 0, o.z);
    g.rotation.y = -turn;
    this.group.add(g);
    this.block(o.x, o.z, o.w / 2, o.d / 2, 6);
    this.hold(e, o, turn);
    if (e.matches('.all')) {
      this.spots.all = o;
      return (g.userData.powder.value = 0);
    }
    this.papers.push({ ...o, powder: g.userData.powder });
  }

  // water, wherever the words leave room for it
  pond(e, part) {
    const { x, z, w, d } = this.box(e),
      keep = $$('.raked, [data-lies="sand"]', part).map((q) => {
        const b = this.box(q),
          room = q.matches('.raked') ? 0.34 : 0.4;
        return [b.x, b.z, b.w / 2 + room, b.d / 2 + room];
      });
    this.w.pond?.lay([x, z, w, d], keep, this);
  }

  /* the last stop is seen from a seat, so nothing here is measured on the screen: a word lies in the sand in front of the boards */
  garden(part, i) {
    const { w, view } = this,
      edge = (view.edge = w.z(i) + 1.6),
      before = w.tall ? 5.4 : 2.7, // how far from the boards the word lies
      half = view.wide(before),
      left = -half * 0.93,
      wide = half * (w.tall ? 1.82 : 1.06),
      L = letter([part.querySelector('.raked').dataset.rake]),
      sx = wide / L.w,
      sz = Math.min(4.4, sx * (w.tall ? 1.9 : 1.75)),
      foot = edge - before;
    for (const s of L.strokes)
      for (let k = 1; k < s.length; k++)
        this.shapes.push([
          left + s[k - 1][0] * sx,
          foot + (s[k - 1][1] - 1) * sz,
          left + s[k][0] * sx,
          foot + (s[k][1] - 1) * sz,
          STROKE,
          0.2,
          0,
          0,
        ]);
    this.shape(0, edge + 4.02, 60, 4, PATCH, 0.02);
    this.block(0, edge + 4, 60, 4.1, 6);
    this.stones('last', half * 0.8, edge - (w.tall ? 8.6 : 6.9), w.tall ? 1.0 : 1.45);
    this.stones('moss', -half * 1.05, edge - (w.tall ? 9.6 : 8.6), w.tall ? 0.8 : 1.05);
  }
}
