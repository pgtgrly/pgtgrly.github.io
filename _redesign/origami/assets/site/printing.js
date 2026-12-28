/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which picture is on which side of the sheet. A side is only ever printed while it is face down.
import { $ } from './page.js';
import { MARKS } from './prints.js';
import { drawName } from './name.js';

const NAMED = ['name', 'crane', 'end']; // the name is on the front for these. The crane is folded out of it

// the back of the last sheet: a small poster of everything it has been, from the pictures that the page shows without WebGL
const GAP = 0.009,
  POSTER = [
    ['job', 0, 0, 0.56, 0.49],
    ['writing', 0, 0.49, 0.56, 0.51],
    ['talks', 0.56, 0, 0.44, 0.33],
    ['studio', 0.56, 0.33, 0.44, 0.34],
    ['apps', 0.56, 0.67, 0.44, 0.33],
  ];
const sheet = (N) =>
  Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d');

export class Printer {
  constructor(light, stops, models, fresh) {
    Object.assign(this, { light, stops, models, fresh, has: {}, photos: {} });
  }
  size(N) {
    // picture() copies into the side's own GL texture. Reuse a single
    // drawing surface and skip the facets that face the other way.
    if (!this.plate) this.plate = sheet(N);
    else if (this.N !== N) this.plate.canvas.width = this.plate.canvas.height = N;
    this.N = N;
  }
  // what: 'name', 'end', or a model's name. about: for the models that carry letters or a picture, see show.js
  put(side, what, about) {
    const m = this.models[what],
      photos = what === 'end' && side === 'back' ? Object.keys(this.photos).length : '',
      key = [what, about?.key, !!m, photos, this.N].join();
    if (this.has[side] === key) return;
    this.has[side] = key;
    const c = this.plate;
    c.clearRect(0, 0, this.N, this.N);
    if (side === 'front' && NAMED.includes(what)) drawName(c, this.N);
    if (photos !== '') this.#poster(c);
    else if (m) MARKS[what]?.(m, side === 'front' ? [c, null] : [null, c], about);
    this.light.picture(side === 'front' ? 'tFront' : 'tBack', c.canvas);
  }
  #poster(c) {
    this.#photograph();
    const { N } = this;
    c.save();
    c.translate(N, 0);
    c.scale(-N, N);
    for (const [name, x, y, w, h] of POSTER) {
      const l = x + (x ? GAP / 2 : GAP * 2),
        t = y + (y ? GAP / 2 : GAP * 2),
        r = x + w - (x + w > 0.99 ? GAP * 2 : GAP / 2),
        b = y + h - (y + h > 0.99 ? GAP * 2 : GAP / 2),
        photo = this.photos[name];
      c.fillStyle = this.stops.pages[this.stops.index(name)] ?? '#fff';
      c.fillRect(l, t, r - l, b - t);
      if (!photo) continue;
      const k = Math.min(((r - l) * 0.84) / photo.w, ((b - t) * 0.84) / photo.h);
      c.drawImage(
        photo.image,
        (l + r - photo.w * k) / 2,
        (t + b - photo.h * k) / 2,
        photo.w * k,
        photo.h * k,
      );
    }
    c.restore();
  }
  #photograph() {
    if (this.asked) return;
    this.asked = true;
    for (const [name] of POSTER) {
      const e = $(`.act[data-stop=${name}] .flat svg`)?.cloneNode(true);
      if (!e) continue;
      const [, , w, h] = e.getAttribute('viewBox').split(' ').map(Number),
        k = 900 / Math.max(w, h),
        image = new Image();
      e.setAttribute('width', w * k);
      e.setAttribute('height', h * k);
      image.onload = () => {
        this.photos[name] = { image, w, h };
        this.fresh();
      };
      image.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(e));
    }
  }
}
