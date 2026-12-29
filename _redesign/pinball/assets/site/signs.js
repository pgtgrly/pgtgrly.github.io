/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The signs: dark sheets on chrome rods in front of the camera at every stop. The words on them are the page itself, laid over the sheet.
import { Mesh, rounded } from './mesh.js';
import { STUFF as S, PARTS } from './parts.js';
import { lay } from './pin.js';
import { upload } from './stock.js';
import { clamp } from './sums.js';

const { PI, cos, min, sin, tan } = Math;
export const SHORT = 560; // a lying window that is lower than this is a phone on its side
const roll = (part) => clamp((part - 0.12) / 0.76);
const THICK = 9; // everything here is in points of the page

// cards: one for every stop, or null. Each holds one `.inner`
export class Signs {
  constructor(gl, cards, tall) {
    Object.assign(this, { gl, tall });
    this.signs = cards.map((card, i) => ({
      i,
      card,
      inner: card?.querySelector('.inner'),
      shown: false,
      roll: 0, // how far a long list has been pushed up
      over: 0,
    }));
    this.parts = new Float32Array(16 * PARTS);
    this.mesh = null;
  }
  // measures the words and cuts a sheet for each. views: the camera at every stop; places: `sign` from stops.js
  fit(views, places) {
    const W = innerWidth,
      H = innerHeight;
    const exits = document.querySelector('.exits');
    const safe = (exits?.offsetTop ?? 0) + (exits?.offsetHeight ?? 48) + 10;
    const k = clamp(this.tall ? min(W / 390, H / 844) : min(W / 1280, H / 800), 1, 1.7);
    const flat = !this.tall && (H < SHORT || W < 920);
    const width = this.tall ? W - 24 : W * (flat ? 0.54 : 0.44);
    const active = [];
    // Batch all type measurements. A sign can be far longer than its
    // metal frame. Its whole text is always present for keyboard use.
    for (const s of this.signs) {
      const place = places[s.i];
      s.on = Boolean(s.card && place);
      if (!s.on) continue;
      s.scale = k;
      s.clearance = s.i === 0 ? safe / H : 0.045;
      const room = Math.max(0.3, 1 - s.clearance - (this.tall ? 0.11 : 0.058));
      s.highest = (H * min(room, this.tall ? (place.most ?? 0.64) : 0.87)) / k;
      s.wide = min(this.tall ? 460 : place.wide, width / k);
      s.card.style.width = s.wide + 'px';
      s.card.style.height = 'auto';
      active.push(s);
    }
    for (const s of active) {
      const high = s.card.offsetHeight;
      s.high = min(high, s.highest);
      s.over = Math.max(0, high - s.high);
      s.text = s.inner.offsetHeight;
    }
    const key = [this.tall, ...active.flatMap((s) => [s.i, s.wide, s.high])].join(':');
    const m = key === this.key ? null : new Mesh(9000);
    for (const s of active) {
      s.card.style.height = s.high + 'px';
      s.card.classList.toggle('long', s.over > 1);
      this.stand(s, views[s.i], places[s.i], flat);
      if (m) this.cut(m, s, places[s.i]);
    }
    if (m) {
      this.mesh?.drop();
      this.mesh = upload(this.gl, m.done(), true);
      this.key = key;
    }
  }
  // Return how far through this stop to stand for a link or button.
  // Work in the unprojected type, independent of the camera angle.
  reading(i, control, stay) {
    const s = this.signs[i];
    if (!control || !s?.on || !s.over) return stay;
    const edge = min(22, s.high * 0.1);
    const room = s.high - 2 * edge;
    const bounds = (el) => {
      let top = 0;
      for (let p = el; p && p !== s.card; p = p.offsetParent) top += p.offsetTop;
      return [top, top + el.offsetHeight];
    };
    let [top, bottom] = bounds(control);
    const group = control.closest('.apps');
    if (group) {
      const link = group.querySelector('.app[data-on] a');
      for (const option of [link, group]) {
        if (!option?.offsetHeight) continue;
        const [a, b] = bounds(option);
        if (Math.max(bottom, b) - Math.min(top, a) > room) continue;
        top = Math.min(top, a);
        bottom = Math.max(bottom, b);
      }
    }
    const prior = roll(stay) * s.over;
    if (top - prior >= edge && bottom - prior <= s.high - edge) return stay;
    const offset = clamp((top + bottom - s.high) / 2 / s.over);
    return 0.12 + 0.76 * offset;
  }
  // where a sign stands: between the camera and the table, turned a little to one side
  stand(s, { view, tall }, place, flat) {
    const [w, h] = [(s.wide * s.scale) / innerWidth, (s.high * s.scale) / innerHeight];
    const u = this.tall ? 0.5 : clamp(place.left + w / 2, 0.025 + w / 2, 0.975 - w / 2);
    const v = clamp(this.tall ? place.top + h / 2 : place.middle, s.clearance + h / 2, 0.955 - h / 2);
    const deep = 0.27 * Math.hypot(...view.eye.map((e, k) => e - view.at[k]));
    const dir = view.ray(u, v);
    const t = deep / -dir.reduce((a, d, k) => a + d * view.back[k], 0);
    s.unit = (s.scale * 2 * deep * tan(tall / 2)) / innerHeight; // inches to a point of its words
    s.at = view.eye.map((e, k) => e + dir[k] * t);
    const turn = this.tall || flat ? 0 : ((place.turn ?? 0) * PI) / 300;
    const nod = this.tall || flat ? 0 : -0.03;
    const [c, n] = [cos(turn), sin(turn)];
    s.x = view.right.map((r, k) => r * c - view.back[k] * n);
    const out = view.back.map((b, k) => b * c + view.right[k] * n);
    s.y = view.top.map((q, k) => q * cos(nod) + out[k] * sin(nod));
    s.z = out.map((b, k) => b * cos(nod) - view.top[k] * sin(nod));
  }
  cut(m, { i, wide: w, high: h }, { rods = 0.32 }) {
    const part = i;
    const flat = [0, -h / 2, 0, 0, 1, PI / 2];
    m.as(S.sign, { part }).at(...flat);
    m.sheet(rounded(w, h, 20), -THICK, 0, 1.6);
    // a pale line just inside its edge
    const gap = this.tall ? 7 : 11;
    const line = rounded(w - 2 * gap, h - 2 * gap, 20 - gap * 0.6).map(([x, z]) => [x, 0.4, z - gap]);
    m.as(S.line, { part }).at(...flat);
    m.wire([...line, line[0], line[1]], 1.15, { sides: 6 });
    // two rods hold it: from below on a wide screen, from above on a tall one
    const s = this.tall ? 1 : -1;
    for (const x of [-w * rods, w * rods]) {
      m.as(S.chrome, { part }).at();
      m.wire(
        [
          [x, (s * h) / 2 - s * 26, -THICK - 6],
          [x, (s * h) / 2 + s * Math.max(2048, innerHeight), -THICK - 6],
        ],
        6,
        { sides: 12 },
      );
    }
  }
  tick(ride, way) {
    for (const s of this.signs) {
      if (!s.on) continue;
      const stay = ride.stay(s.i);
      s.shown = stay >= -0.08 && stay <= 1.08;
      if (s.shown) s.roll = s.over * roll(way - 2 * s.i);
    }
  }
  // Scrolling a long inscription does not need a new reflection,
  // a new ball position, or even another frame from the graphics card.
  read(way) {
    for (const s of this.signs) {
      if (!s.on || !s.shown || !s.over) continue;
      s.roll = s.over * roll(way - 2 * s.i);
      this.shift(s);
    }
  }
  shift(s) {
    const pixels = -s.roll.toFixed(1);
    if (s.pixels === pixels) return;
    s.pixels = pixels;
    s.inner.style.transform = `translateY(${pixels}px)`;
  }
  // the words follow the sheets
  lay(view) {
    for (const s of this.signs) {
      if (!s.on) continue;
      if (s.clear !== s.shown) {
        s.clear = s.shown;
        s.card.classList.toggle('away', !s.shown);
      }
      const at = s.at;
      const u = s.unit;
      this.parts.set(
        [...s.x.map((v) => v * u), 0, ...s.y.map((v) => v * u), 0, ...s.z.map((v) => v * u), 0, ...at, 1],
        s.i * 16,
      );
      if (!s.shown) {
        this.parts.fill(0, s.i * 16, s.i * 16 + 15);
        continue;
      }
      const corner = (x, y) =>
        view
          .spot(at.map((v, k) => v + ((s.x[k] * x * s.wide) / 2 + (s.y[k] * y * s.high) / 2) * u))
          .map((v, k) => v * (k ? innerHeight : innerWidth));
      lay(s.card, [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)], s.wide, s.high);
      this.shift(s);
    }
  }
  get any() {
    return this.signs.some((s) => s.shown);
  }
}
