/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part of the garden shares: the picture, the ground, the clock, and where each stop lies.
import * as T from './kit/three.min.js';
import { clamp, mix, rng } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Look } from './kit/look.js';
import { Sand } from './sand.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

export const FAR = 1e4; // where things wait that are not in the garden

const software = (gl) => {
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
};

export class World {
  constructor(canvas, signal) {
    this.signal = signal;
    const spare = (this.spare = document.documentElement.hasAttribute('data-low-power'));
    const query = new URLSearchParams(location.search);
    this.canvas = canvas;
    this.band = canvas.dataset.sand === 'band'; // the strip over the blog, not the whole page
    this.pinned = query.has('u'); // held at one place, for a photograph
    this.pin = this.pinned ? +query.get('u') : null;
    this.warm = +query.get('warm') || 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.still = this.calm || query.has('still'); // nothing moves by itself
    this.phone = Math.min(innerWidth, innerHeight) < 560;
    this.look = new Look(canvas, { still: this.still });
    this.soft = software(this.look.r.getContext()); // no graphics card
    const quick = (this.quick = spare || (this.soft && !this.still && !this.pinned)); // so draw less
    if (quick) this.lighten();
    this.look.pixels = spare ? 820000 : this.band ? 940000 : this.phone ? 1450000 : 2050000;
    this.look.samples = quick ? 0 : this.phone || this.band ? 2 : 4;
    this.scene = new T.Scene();
    this.sand = new Sand(this.look, { soft: this.soft || spare, spare });
    this.sound = new Sound(plan);
    this.t = 0;
    this.time = { value: 0 };
    this.wind = this.time;
    this.u = 0; // which stop you are at, in between ones too
    this.zc = 0; // and how far down the garden that is
    this.span = 16; // how much of the ground you see, side to side
    this.stops = 1;
    this.uLeaf = { value: 0 }; // how many leaves are on the trees
    this.uBloom = { value: 1 }; // and how much blossom
    this.blocks = []; // what nobody walks through: [x, z, half width, half depth, corners]
    this.isles = []; // moss: [x, z, half width, half depth]
    this.pond = null;
    this.random = rng(9);
  }

  // half the picture, and stone, wood and grain painted small: the first picture comes much sooner
  lighten() {
    const { look } = this,
      { tile } = look;
    if (this.soft && !this.still && !this.pinned) look.scale = 0.5;
    look.tile = (o) => tile.call(look, { ...o, size: 256 });
  }

  /* the size of the picture, and of a pixel on the ground */
  fit() {
    const { canvas, band, phone, look } = this;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    this.W = w;
    this.H = h;
    this.tall = w < h;
    look.size(w, h, Math.min(devicePixelRatio, this.spare ? 1.35 : phone ? 2 : 1.75));
    const high = band ? Math.max(4.4, h / 100) : 0;
    this.px = band ? h / high : Math.min(h / 9.6, w / (this.tall ? 5.7 : 13));
    this.span = (w / this.px) * 1.22;
    this.deep = h / this.px / Math.cos((31 * Math.PI) / 180);
    const wide = Math.max(9, (w / this.px) * 1.34),
      long = (h / this.px) * 1.62 + 1.2;
    // The nearest two grids carry real relief, even when the renderer
    // has reduced its pixel ratio. Count them independently of the canvas.
    const step = this.spare ? 0.016 : phone ? 0.0125 : 0.0105,
      max = this.spare ? 1000000 : this.band ? 1280000 : 2850000;
    this.sand.size(wide, long, Math.max(step, Math.sqrt((wide * long) / max)));
    this.size = [wide, long];
    this.stride = (1.18 * innerHeight) / this.px / Math.cos((31 * Math.PI) / 180);
  }
  // stop 0, 1, 2 … down the garden. The last one lies further off, behind the wall
  z(u) {
    const last = this.stops - 1,
      over = Math.max(0, u - (last - 1));
    return this.stride * (last > 0 ? u + over * 0.75 : 0);
  }
  /* how high the ground stands at a place: moss, boards, water */
  lift(x, z) {
    return this.pond?.lift(x, z) ?? this.moss(x, z);
  }
  moss(x, z) {
    let h = 0;
    for (const [a, b, c, d] of this.isles) {
      const l = Math.hypot((x - a) / c, (z - b) / d);
      if (l < 1) h = Math.max(h, 0.02 + 0.3 * (1 - Math.exp((l - 1) * Math.min(c, d) * 2.2)));
    }
    return h;
  }
  // under a stone or a word, where no leaf should lie
  quiet(x, z) {
    return this.blocks.some(([a, b, c, d]) => Math.abs(x - a) < c && Math.abs(z - b) < d);
  }
  // the nearest place with this much room around it
  clear(x, z, room = 0) {
    for (const [a, b, c, d, p] of this.blocks) {
      const X = (x - a) / (c + room),
        Z = (z - b) / (d + room),
        k = Math.pow(Math.abs(X) ** p + Math.abs(Z) ** p, 1 / p);
      if (k < 1) {
        const o = k < 0.02 ? 1 : 1 / k;
        x = a + (k < 0.02 ? c + room : (x - a) * o);
        z = b + (z - b) * o;
      }
    }
    return [x, z];
  }
  inside(x, z, room = 0) {
    const [a, b] = this.clear(x, z, room);
    return a !== x || b !== z;
  }
  near(z, by) {
    return Math.abs(z - this.zc) < by;
  }
}

/* values that change from stop to stop, with a rest at each */
export const along = (list, u) => {
  const i = clamp(Math.floor(u), 0, list.length - 1),
    j = Math.min(i + 1, list.length - 1),
    k = clamp((u - i - 0.24) / 0.52);
  return mix(list[i], list[j], k * k * (3 - 2 * k));
};
export const point = V;
