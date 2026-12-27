/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of the page. Each block hangs somewhere in the shaft, on its board or in the air of its place, and stays there while the eye moves:
// it comes nearer, is there to be read, and goes past.
import { FOCUS, HIGH } from './place.js';

const COME = [8.5, 2.2]; // how far the eye still is from the stop: nothing to be seen of it, all there
const NOTE = [2.6, 0.5]; // the same for the notes in the margin, so that they don't hang in the way
const GO = [10.9, 9.2]; // all there, gone
const FREE = 0.6; // from here on it can be clicked
const HIDE = [0.14, 0.4]; // words on a board behind Botch and Fetch, or behind the note on their swing: they start to go when this much of the board is covered, and are gone at that (units)

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const half = (el) => [el.offsetWidth / 2, el.offsetHeight / 2];

export class Signs {
  constructor(view) {
    this.view = view;
    this.boards = [...view.querySelectorAll('[data-sign]')];
    this.loose = [...view.querySelectorAll('[data-float]')]; // stand where the stylesheet puts them
    this.list = [];
  }
  // how large the blocks are, in units: { bio: [[w, h]], talk: […], … }
  measure(unit) {
    const size = {};
    for (const el of this.boards)
      (size[el.dataset.sign] ??= []).push([el.offsetWidth / unit, el.offsetHeight / unit]);
    return size;
  }
  // how much room there is on a screen under the heading of a stop, as y
  under(stop, unit) {
    const h = stop?.querySelector('[data-float="top"]');
    return h ? HIGH / 2 - (h.offsetTop + h.offsetHeight) / unit : HIGH / 2;
  }
  hang(places, stops, { unit, wide, high }) {
    Object.assign(this, { unit, wide, high, list: [] });
    const nth = {};
    const found = new Map();
    for (const el of this.boards) {
      const what = el.dataset.sign;
      nth[what] = (nth[what] ?? -1) + 1;
      found.set(`${what} ${nth[what]}`, el);
    }
    places.forEach((p) => {
      for (const s of p.signs) {
        const el = found.get(`${s.what} ${s.i}`);
        if (!el) continue;
        this.list.push({
          el,
          x: s.x,
          y: s.y,
          z: s.z,
          lift: s.lift, // these words go down with it, from `top`
          top: s.y,
          place: p,
          cx: el.offsetWidth / 2,
          cy: el.offsetHeight / 2,
          half: half(el),
        });
      }
    });
    for (const el of this.loose) {
      const n = stops.indexOf(el.closest('.stop'));
      const p = places[n];
      if (!p) continue;
      const [cx, cy] = [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2];
      const low = el.dataset.float === 'low' ? p.fall : 0;
      this.list.push({
        el,
        x: p.o[0] + (cx - wide / 2) / unit,
        y: p.o[1] + (high / 2 - cy) / unit - low,
        z: p.o[2] + 0.2,
        place: p,
        cx,
        cy,
        half: half(el),
        note: el.dataset.float !== 'top',
      });
    }
  }
  // a ring round something in the picture that can be pressed: bells
  tie(el, it, box) {
    this.list.push({ el, it, box, place: null, cx: 0, cy: 0 });
  }
  // `crew`: the room each of the two takes in the picture: [left, top, right, foot], units from the middle, y up
  place(eye, lean, crew) {
    const { unit, wide, high } = this;
    for (const s of this.list) if (s.lift) s.y = s.top - s.lift.down;
    const taken = [
      ...crew,
      ...this.list.filter((s) => s.lift).map((s) => this.box(s, FOCUS / (s.z - eye[2]), eye, lean)),
    ];
    for (const s of this.list) {
      const { el } = s;
      const z = s.it ? s.it.z : s.z;
      const d = z - eye[2];
      const left = s.place ? s.place.o[2] - eye[2] - FOCUS : 0;
      const k = FOCUS / d;
      const [none, all] = s.note ? NOTE : COME;
      const near =
        Math.min(clamp((none - left) / (none - all)), clamp((d - GO[1]) / (GO[0] - GO[1]))) *
        (s.it || s.lift || !s.place.fall || el.dataset.sign === 'post'
          ? 1
          : this.uncovered(this.box(s, k, eye, lean), taken));
      const there = s.it ? Number(d > 9 && d < 20) : near;
      const free = there > FREE;
      if (there !== s.there) {
        s.there = there;
        el.style.opacity = there < 1 ? there.toFixed(3) : '';
        if (free !== s.free) el.toggleAttribute('data-off', !free);
        s.free = free;
      }
      if (!there) continue;
      if (s.it) {
        const { it, box } = s;
        const x = wide / 2 + ((it.x + box[0] * it.s - eye[0]) * k + lean[0]) * unit;
        const y = high / 2 - ((it.y - box[1] * it.s - eye[1]) * k + lean[1]) * unit;
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
        continue;
      }
      const x = wide / 2 + ((s.x - eye[0]) * k + lean[0]) * unit;
      const y = high / 2 - ((s.y - eye[1]) * k + lean[1]) * unit;
      el.style.transform = `translate(${(x - s.cx).toFixed(2)}px,${(y - s.cy).toFixed(2)}px)${Math.abs(k - 1) > 0.0005 ? ` scale(${k.toFixed(4)})` : ''}`;
    }
  }
  // a block on the screen: [left, top, right, foot], units from the middle, y up
  box(s, k, eye, lean) {
    const [x, y] = [(s.x - eye[0]) * k + lean[0], (s.y - eye[1]) * k + lean[1]];
    const [w, h] = s.half.map((v) => (v / this.unit) * k);
    return [x - w, y + h, x + w, y - h];
  }
  // how much of the words on a board can be read past whatever takes that room in front of it
  uncovered([x0, y1, x1, y0], taken) {
    const covered = Math.max(
      ...taken.map(([left, top, right, foot]) =>
        Math.min(Math.min(x1, right) - Math.max(x0, left), Math.min(y1, top) - Math.max(y0, foot)),
      ),
    );
    return 1 - clamp((covered - HIDE[0]) / (HIDE[1] - HIDE[0]));
  }
  // where a block hangs: its place, and how far the eye has to sink for it
  of(node) {
    return this.list.find((s) => !s.it && s.el.contains(node));
  }
}
