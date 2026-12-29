/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in this sky that is made of numbers and light: gets it ready while the visitor reads, and draws it.
import words from './words.js';
import { open } from './gl.js';
import { Pool } from './pool.js';
import { SIDE } from './cloud/billow.js';
import { BLUE, blueNoise } from './cloud/blue.js';
import { STRETCHES, CELLS } from './cloud/heaps.js';
import { strokesOf } from './cloud/puffs.js';
import { Name } from './cloud/name.js';
import { Studio } from './cloud/sheet.js';
import { Painter, rise } from './draw.js';
import { Vapour } from './vapour.js';
import { Wind, MOST } from './wind.js';
import { Flight, HOURS, FLOOR, smooth } from './flight.js';
import { WIDE, TALL } from './air.js';
import { towards } from './sky.js';
import { Deck, LEANS, SCALE } from './deck.js';

const HIGH = 3.2; // degrees: the sun at the first stop
const SIDEWAYS = -60; // and how far round it is: to the left, and well behind the cloud
const SUN = towards(HIGH, SIDEWAYS);
const MOON = towards(27, 60);
const AHEAD = towards(9, -84);
const TURN = Math.PI / 2 + (SIDEWAYS * Math.PI) / 180; // from the sun to straight ahead
const BEHIND = towards(16, 86); // the moon at the last stop: right behind us, so that our shadow is in front

const LEAN = 0.105; // radians: from so far above a tower is photographed
const UNDER = -0.3; // and the small high ones from below
/** What is photographed: how many of each, [left, bottom, width, height] in units, how fine for a unit of the deck's own fineness, and the stop that needs it. */
const FRAMES = {
  wall: { many: 1, frame: [-8.1, -1, 16.2, 6.6], lean: LEAN, nooks: 1, fine: 1.9 },
  tower: { many: 8, frame: [-4.65, -1.2, 9.3, 7], lean: LEAN, nooks: 0.5 },
  row: { many: 4, frame: [0, -0.8, 24, 1.8], lean: UNDER, dim: 0, stop: 'job' },
  storm: { many: 1, frame: [-5.55, -1.2, 13.5, 10.6], lean: 0.06, nooks: 0.9, stop: 'talks' },
  layer: {
    many: 3,
    frame: [-9.3, -0.8, 18.6, 1.6],
    lean: 0.02,
    dim: 0,
    grain: 0.95,
    thick: 30,
    stop: 'writing',
  },
};
const DECK = [
  [0, -1.4, 24, 4.2],
  [0, -2.4, 24, 5.2],
  [0, -3.8, 24, 6.8],
];
const SOLID = { stretch: -0.56, cells: -0.1 }; // units: up to here a stretch has no gap anywhere, seen from any height
const EARLY = 0.95; // stops: so long before we are there
const FINE = { wide: 40, slim: 34 }; // pixels for each unit

/** The two words: how tall, how deep the bank they stand on, and where. */
export const WORDS = {
  wide: [
    { tall: 1.27, bank: 0, thick: 0.106, gap: 0.51, seed: 5, at: [0, 1.29, -5], grow: 1.455 },
    {
      tall: 1.075,
      bank: 0.18,
      thick: 0.103,
      gap: 0.5,
      seed: 13,
      at: [0.15, -1.4, 1.3],
      grow: 1.025,
      skirt: 1.2,
    },
  ],
  slim: [
    { tall: 2.05, bank: 0, thick: 0.108, gap: 0.4, seed: 5, at: [0, 4.93, -5], grow: 1.44 },
    { tall: 1.55, bank: 0.2, thick: 0.107, gap: 0.5, seed: 13, at: [0, -0.43, 1.3], grow: 1.055, skirt: 1.6 },
  ],
};
/** The light on them: a lamp of their own, from the left and well above, so that every letter has a bright side and a dark one. */
const LAMP = towards(30, 2);
const LOOK = {
  beam: [2.2, 1.41, 0.79],
  above: [0.026, 0.034, 0.056],
  below: [0.058, 0.033, 0.031],
  again: [0.5, 0.5],
  sun: LAMP,
  haze: [0.05, 0.052, 0.09],
  deep_: [0.058, 0.063, 0.108],
  misty: [0.26, 0.03],
  grain: 0.8,
  thick: 70,
};
const FOG = {
  wide: { fog: [-2, 0.6], melt: [-9, -8, -2.9, -2.1] },
  slim: { fog: [1.5, 3.8], melt: [-9, -8, -1.95, -1.35] },
};
const SMALL = 4; // the name is walked through at this much smaller a size, a different part of it every time
const LAST = 0.92; // stops: from here on the name is behind us
const SHADOW = 2.05; // units: half the width of the name's shadow at the last stop

function lettering(size) {
  return words.name
    .toUpperCase()
    .split(' ')
    .slice(0, 2)
    .map((word, i) => ({ word, ...WORDS[size][i] }));
}
export class World {
  /** Null where there is no WebGL2. */
  static open(canvas, stops, slim) {
    const g = open(canvas);
    return g && new World(g, stops, slim);
  }

  constructor(g, stops, slim) {
    this.g = g;
    this.slim = slim;
    this.size = slim ? 'slim' : 'wide';
    this.pool = new Pool();
    this.sheets = { stretch: LEANS.map(() => []), cells: LEANS.map(() => []) };
    this.wind = new Wind(g);
    this.stops = stops;
    this.asked = -1; // up to which stop everything has been ordered
    this.expose = 7;
  }

  /** Everything the first stop needs, and then the rest. fine: how fine, for the deck's own fineness. flies: called when we could set off. */
  async prepare(fine = FINE[this.size], flies = () => {}) {
    const { g, pool, lean } = this;
    const side = lean ? 72 : SIDE;
    if (lean) pool.many = 1;
    const where = WORDS[this.size];
    const list = lettering(this.size);
    const wants = [
      pool.ask('billow', { side }),
      pool.ask('name', { list, lean }),
      pool.ask('skies', { hours: HOURS, high: HIGH, turn: TURN }),
    ];
    const kinds = ['wall', 'stretch', 'tower', 'row', 'storm', 'layer', 'cells'];
    const many = (kind) => ({ stretch: STRETCHES, cells: CELLS })[kind] ?? FRAMES[kind].many;
    const clouds = {};
    for (const kind of kinds)
      clouds[kind] = Array.from({ length: many(kind) }, (_, i) =>
        pool.ask('cloud', { kind, i, lean }).catch((error) => ({ error })),
      );
    const [billow, name, { made }] = await Promise.all(wants);
    this.billow = g.block(side, side, side, { kind: 'RGBA8', data: billow.d, wrap: [true, true, true] });
    this.blue = g.flat(BLUE, BLUE, { kind: 'R8', data: blueNoise(), linear: false });
    billow.d = null;
    const hours = Object.fromEntries(
      Object.entries(HOURS).map(([k, h]) => [
        k,
        { ...h, ...made[k], data: undefined, table: g.flat(WIDE, TALL, { data: made[k].data }) },
      ]),
    );
    for (const sky of Object.values(made)) sky.data = null;
    this.flight = new Flight(this.stops, hours);
    this.deck = new Deck(this.flight, this.slim);
    this.painter = new Painter(g, this.billow);
    this.vapour = new Vapour(g, this.billow);
    this.studio = new Studio(g, this.billow, [SUN, MOON, AHEAD]);
    this.name = new Name(g, this.billow, this.blue, name);
    this.name.stand(where);
    this.look = { ...LOOK, ...FOG[this.size] };
    this.shade = shadeOf(g, list);
    await g.ready();
    if (this.full) this.resize(this.full);
    this.begun = true;
    flies();
    for (const kind of kinds) await this.pictures(kind, clouds[kind], fine);
    this.asked = 99;
  }

  // A turn of the phone only needs a new bank of letters. Reuse the other
  // clouds, workers and shader programs instead of starting the sky again.
  async turn(slim) {
    const size = slim ? 'slim' : 'wide';
    const token = (this.turning = {});
    if (size === this.size) return;
    const made = await this.pool.ask('name', { list: lettering(size), lean: this.lean });
    if (token !== this.turning) return;
    this.slim = slim;
    this.size = size;
    this.deck = new Deck(this.flight, slim);
    this.name.reshape(made);
    this.name.stand(WORDS[size]);
    this.look = { ...LOOK, ...FOG[size] };
  }

  /** Order photographs of one kind as soon as the numbers for them are there. */
  async pictures(kind, made, fine) {
    const deck = kind === 'stretch' || kind === 'cells';
    if (!deck) this.sheets[kind] = [];
    const last = this.stops.length - 1;
    for (let i = 0; i < made.length; i++) {
      const cloud = await made[i];
      if (cloud.error) throw cloud.error;
      made[i] = null;
      if (deck) {
        // only the last stop, and a phone, look at the deck from high above
        const cells = kind === 'cells';
        LEANS.forEach((lean, n) => {
          if (n === 2 && !cells && !this.slim) return;
          this.sheets[kind][n][i] = this.studio.sheet(cloud, {
            fine,
            lean,
            frame: DECK[n],
            scale: SCALE,
            nooks: cells || n === 2 ? 1 : 0,
            when: cells ? last - EARLY : 0,
          });
        });
        continue;
      }
      const { frame, lean, dim, grain, thick, nooks, fine: more = 1, stop } = FRAMES[kind];
      this.sheets[kind][i] = this.studio.sheet(cloud, {
        fine: fine * more,
        lean,
        frame,
        dim,
        grain,
        thick,
        nooks,
        scale: SCALE,
        when: stop ? this.stops.indexOf(stop) - EARLY : 0,
      });
    }
    if (kind === 'tower') this.asked = 0;
  }

  /** A little more of the preparations: so many pixels. */
  work(pixels) {
    if (!this.begun) return;
    const lamp = this.name.shine(LAMP, LOOK.grain, pixels > 20000 ? 4 : 1);
    this.pool.uploaded(this.studio.work(lamp ? pixels : pixels / 3));
  }

  /** Is there everything that can be seen from here? */
  has(u) {
    return (
      !!this.begun &&
      this.asked >= Math.min(u, 0) &&
      (u <= 0 || this.asked > 0) &&
      this.name.done &&
      this.studio.has(u)
    );
  }

  resize(full) {
    if (this.vapour?.plate && this.full?.[0] === full[0] && this.full[1] === full[1]) return;
    this.full = full;
    if (!this.vapour) return;
    this.vapour.resize(full);
  }

  /** Where the eye is at a place on the page. */
  camera(u, sway) {
    return this.flight.camera(u, this.full[0] / this.full[1], sway);
  }

  /** The deck, furthest first, with what the nearer stretches hide of the ones behind them: nobody has to draw that. */
  hide(deck, { eye }) {
    const tops = [];
    for (let i = deck.length - 1; i >= 0; i--) {
      const d = deck[i];
      d.over = tops.at(-1) ?? -Infinity;
      if (!SOLID[d.kind] || d.seen < 1) continue;
      const both = [d.i, d.turn > 0 ? d.i + 1 : d.i].map((n) => this.sheets[d.kind][n]?.[d.k]);
      if (!both.every((s) => s?.done)) continue;
      const far = eye[2] - d.at[2];
      const up = (eye[1] - d.at[1]) / d.grow;
      const low = Math.min(...both.map((s) => rise(SOLID[d.kind], s, up, far / d.grow)[0]));
      const steep = ((low - up) * d.grow) / far;
      tops.push(Math.max(steep, tops[tops.length - 1] ?? -Infinity));
    }
    return deck;
  }

  /**
   * One picture. things: whatever else there is, [{ z, draw(world, air) }]. firm: nothing moves, so draw the entire name directly.
   */
  draw(u, cam, things, { time = 0, firm = false } = {}) {
    const { name, painter, wind, sheets } = this;
    const near = u < LAST;
    const lit = 1 - smooth(0.25, 0.9, u);
    if (near) {
      const { beam, above, below, haze, deep_ } = LOOK;
      // the name goes into the evening with everything else
      const dusk = (v, k) => v.map((a) => a * (k + (1 - k) * lit));
      const look = {
        ...this.look,
        beam: dusk(beam, 0.4),
        above: dusk(above, 0.8),
        below: dusk(below, 0.6),
        haze: dusk(haze, 0.8),
        deep_: dusk(deep_, 0.8),
      };
      name.resize(this.full, firm ? 1 : SMALL);
      name.march(cam, { ...look, wind: wind.field });
    } else if (u >= 1.25) {
      // The name has flown well behind the camera. This returns the
      // moving picture's four full-size history buffers until the ascent.
      name.release();
    }
    const hour = this.flight.hour(u);
    const ring = smooth(this.stops.length - 1.5, this.stops.length - 1.05, u);
    const away = (cam.eye[1] - FLOOR - 1) / BEHIND[1];
    const air = {
      ...hour,
      ...cam,
      ...{
        sun: SUN,
        moon: ring > 0 ? BEHIND : MOON,
        full: this.full,
        // Keep the first sun on the name and its bright foreground.
        // The walls and towers behind it are still in blue hour.
        expose: this.expose * (1 - 0.44 * (1 - smooth(0.02, 0.34, u))),
        bankExposure: this.expose * (1 - 0.66 * (1 - smooth(0.02, 0.34, u))),
        nameExposure: this.expose,
        seed: (time * 7.13) % 1,
        time,
        wind: wind.field,
        stir: wind.strong > 0.02 ? MOST : 0,
      },
      ...{
        ring,
        dark: this.shade,
        shadow: [cam.eye[0] - BEHIND[0] * away, FLOOR + 1, cam.eye[2] - BEHIND[2] * away, SHADOW],
      },
    };
    painter.begin(air);
    const all = this.hide(this.deck.seen(cam.eye), cam).map((d) => {
      if (d.i === undefined) return { z: d.z, draw: () => painter.cloud(sheets[d.kind][d.k], d) };
      // the last deck may not have been photographed yet when it is seen from far away
      const from = sheets[d.kind][d.i][d.k]?.done ? sheets[d.kind] : sheets.stretch;
      const [a, b] = [from[d.i][d.k], from[d.i + 1][d.k] ?? from[d.i][d.k]];
      return {
        z: d.z,
        draw: () =>
          painter.cloud(d.turn >= 1 ? b : a, {
            ...d,
            two: d.turn > 0 && d.turn < 1 ? { sheet: b, turn: d.turn } : null,
          }),
      };
    });
    if (near)
      name.now.forEach((w, i) =>
        all.push({ z: name.planes[1 - i], draw: () => painter.letters(w, 1 - smooth(LAST - 0.2, LAST, u)) }),
      );
    all.push(...things);
    all.sort((a, b) => a.z - b.z).forEach((d) => d.draw(this, painter.air));
    return painter.drawn;
  }
}

/** The shadow of the name: what is dark in it. */
function shadeOf(g, list) {
  const [w, h] = [256, 192];
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const x = c.getContext('2d');
  if ('filter' in x) x.filter = 'blur(2.5px)';
  else {
    // Cast just the soft shadow onto the canvas. The solid strokes stay outside.
    x.shadowColor = '#fff';
    x.shadowBlur = 5;
    x.shadowOffsetX = w;
    x.translate(-w, 0);
  }
  x.lineCap = x.lineJoin = 'round';
  x.strokeStyle = '#fff';
  list.slice(0, 2).forEach(({ word }, row) => {
    const { wide, strokes } = strokesOf(word, 1);
    const k = Math.min((w * 0.8) / wide, h * 0.34);
    x.lineWidth = k * 0.24;
    for (const s of strokes) {
      x.beginPath();
      s.forEach(([a, b], i) =>
        x[i ? 'lineTo' : 'moveTo'](w / 2 + a * k, h * (0.47 + 0.42 * row) - b * k * ((h * 0.34) / k)),
      );
      x.stroke();
    }
  });
  const data = new Uint8Array(x.getImageData(0, 0, w, h).data.buffer);
  for (let i = 0; i < data.length; i += 4) data[i] = data[i + 3];
  return g.flat(w, h, { data });
}
