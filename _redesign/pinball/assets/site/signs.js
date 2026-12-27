/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The signs: dark sheets on chrome rods in front of the camera at every stop. The words on them are the page itself, laid over the sheet.
import { Mesh, rounded } from './mesh.js';
import { STUFF as S, PARTS } from './parts.js';
import { lay } from './pin.js';
import { upload } from './stock.js';
import { clamp, near } from './sums.js';

const { PI, cos, min, sin, tan } = Math;
export const SHORT = 560; // a lying window that is lower than this is a phone on its side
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
    const m = new Mesh(9000);
    this.clearance =
      ((document.querySelector('.exits')?.getBoundingClientRect().bottom || 48) + 10) / innerHeight;
    for (const s of this.signs) {
      const place = places[s.i];
      s.on = Boolean(s.card && place);
      if (!s.on) continue;
      // a large window gets a larger sign, words and all
      const k = this.tall
        ? clamp(min(innerWidth / 390, innerHeight / 844), 1, 1.7)
        : clamp(min(innerWidth / 1280, innerHeight / 800), innerHeight < SHORT ? 0.8 : 1, 1.7);
      const wide = min(this.tall ? 460 : place.wide, (this.tall ? innerWidth - 24 : innerWidth * 0.44) / k);
      const room = 1 - this.clearance - (this.tall ? 0.12 : 0.07);
      const most = (innerHeight * min(room, this.tall ? 0.64 : 0.84)) / k;
      s.scale = k;
      s.card.style.width = wide + 'px';
      s.card.style.height = 'auto';
      s.high = min(s.card.offsetHeight, most);
      s.over = Math.max(0, s.card.offsetHeight - s.high);
      s.wide = wide;
      s.card.style.height = s.high + 'px';
      s.card.classList.toggle('long', s.over > 1);
      this.stand(s, views[s.i], place);
      this.cut(m, s, place);
    }
    this.mesh?.drop();
    this.mesh = upload(this.gl, m.done(), true);
  }
  // where a sign stands: between the camera and the table, turned a little to one side
  stand(s, { view, tall }, place) {
    const [w, h] = [(s.wide * s.scale) / innerWidth, (s.high * s.scale) / innerHeight];
    const u = this.tall ? 0.5 : clamp(place.left + w / 2, 0.025 + w / 2, 0.975 - w / 2);
    const v = clamp(this.tall ? place.top + h / 2 : place.middle, this.clearance + h / 2, 0.955 - h / 2);
    const deep = 0.27 * Math.hypot(...view.eye.map((e, k) => e - view.at[k]));
    const dir = view.ray(u, v);
    const t = deep / -dir.reduce((a, d, k) => a + d * view.back[k], 0);
    s.unit = (s.scale * 2 * deep * tan(tall / 2)) / innerHeight; // inches to a point of its words
    s.at = view.eye.map((e, k) => e + dir[k] * t);
    const turn = this.tall ? 0 : ((place.turn ?? 0) * PI) / 300;
    const nod = this.tall ? 0 : -0.03;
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
          [x, (s * h) / 2 + s * innerHeight, -THICK - 6],
        ],
        6,
        { sides: 12 },
      );
    }
  }
  tick(dt, ride) {
    for (const s of this.signs) {
      if (!s.on) continue;
      const stay = ride.stay(s.i);
      // The last bit of travel is a stationary camera. Never project the type during a turn.
      s.shown = stay >= -0.08 && stay <= 1.08;
      const roll = s.over * clamp((stay - 0.12) / 0.76);
      s.roll = dt ? near(s.roll, roll, 9, dt) : roll;
    }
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
      s.inner.style.transform = `translateY(${-s.roll.toFixed(1)}px)`;
    }
  }
  get any() {
    return this.signs.some((s) => s.shown);
  }
}
