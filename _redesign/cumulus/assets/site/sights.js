/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What there is to see at each stop, besides the deck and the name. Each sight hands out things to draw: { z, draw(world, air) }.
import { TILE, TUFTS } from './cloud/heaps.js';
import { FLOOR, smooth, mix } from './flight.js';
import { SCALE } from './deck.js';
import { Crew } from './crew.js';
import { Show } from './show.js';
import { Crowd } from './crowd.js';
import { LIKENESSES, heap } from './shapes.js';

const SEEN = 1.15; // stops away from its own: from there a sight is not worked out at all
const { sin, exp, PI } = Math;
const fract = (v) => v - Math.floor(v);
const hash = (n) => fract(sin(n * 127.1 + 311.7) * 43758.5453);

/* ---- the job: a mackerel sky, sorted into rows, and one of all those that is it ---- */

const ROWS = { many: 24, first: 4.2, apart: 2.3, wide: { y: 4.3 }, slim: { y: 4.6 } };
const ONE = { row: 6, wide: 2.7, slim: 1.2 }; // the one that is it: which row, and how far to the right
const GOLD = [2.6, 1.15, 0.34];
const EACH = (TILE / TUFTS) * SCALE; // from one small cloud to the next

class Rows {
  constructor(z, slim) {
    Object.assign(this, { z, y: ROWS[slim ? 'slim' : 'wide'].y, right: ONE[slim ? 'slim' : 'wide'] });
  }
  things(u, at) {
    const near = u - at;
    const loose = 1 - smooth(-0.62, -0.06, near) + 0.8 * smooth(0.3, 0.8, near);
    const out = [];
    for (let i = 0; i < ROWS.many; i++) {
      const z = this.z - ROWS.first - ROWS.apart * i;
      const own = hash(i + 3) - 0.5;
      const slide = EACH * (i % 2 ? 0.5 : 0) + 24 + loose * own * 3;
      let lamp = null;
      if (i === ONE.row) {
        // it sits in the middle of its own small cloud
        const cell = Math.floor((this.right + slide) / EACH);
        lamp = { at: [(cell + 0.5) * EACH - slide, 0.05], wide: EACH * 0.42, strong: 1 - loose, glow: GOLD };
      }
      const seen = smooth(-0.95, -0.55, near) * (1 - smooth(0.6, 0.95, near));
      out.push({
        z,
        draw: (w) =>
          w.painter.cloud(w.sheets.row?.[i % 4], {
            at: [0, this.y + loose * own * 1.6, z],
            slide,
            lamp,
            seen,
            astray: [loose * 0.9, EACH],
          }),
      });
    }
    return out;
  }
}

/* ---- the talks: a storm far off, lit from inside, one flicker for each ---- */

const STORM = { far: 60, grow: 3, wide: 9.5, slim: 2.6, gone: [0.4, 0.72] }; // gone: from when to when it melts away, in stops
const EVERY = 3.4; // seconds from one flicker to the next
const SLOWLY = 1.5; // seconds one lasts: it swells and goes, it does not flash
const INSIDE = [
  [-0.4, 3.2],
  [0.8, 5.6],
  [0.1, 1.7],
  [-1.6, 7.2],
  [2.4, 7.4],
  [0.9, 3.9],
]; // where, in its own units
const WHITE = [1.05, 1.25, 1.9];

class Storm {
  constructor(z, slim, many) {
    Object.assign(this, {
      z: z - STORM.far,
      x: STORM[slim ? 'slim' : 'wide'],
      many: Math.max(1, many),
      t: 0,
      asked: null,
      news: [],
    });
  }
  /** Let number i flicker now. */
  flicker(i) {
    this.t = EVERY * (Math.floor(this.t / EVERY / this.many) * this.many + i + this.many) + 0.05;
  }
  step(dt) {
    const was = Math.floor(this.t / EVERY);
    this.t += dt;
    if (Math.floor(this.t / EVERY) !== was) this.news.push('thunder');
  }
  /** Which one it is, and how bright. */
  get now() {
    const q = (this.t % EVERY) / SLOWLY;
    const strong = q < 1 ? sin(PI * Math.sqrt(q)) ** 2 * (0.8 + 0.2 * sin(q * 14)) : 0;
    return { i: Math.floor(this.t / EVERY) % this.many, strong };
  }
  things(near) {
    const { i, strong } = this.now;
    const seen = 1 - smooth(...STORM.gone, near);
    const [x, y] = INSIDE[i % INSIDE.length];
    const lamp = { at: [x, y], wide: 1.9, strong: 0.05 + 1.15 * strong, glow: WHITE };
    return [
      {
        z: this.z,
        draw: (w) =>
          w.painter.cloud(w.sheets.storm?.[0], {
            at: [this.x, FLOOR - 0.6, this.z],
            grow: STORM.grow,
            lamp,
            lit: 1.3,
            clear: 0.55,
            seen,
          }),
      },
    ];
  }
}

/* ---- the writing: long flat layers, with a title in each clear gap ---- */

const PAGES = { far: 10, wide: 0.62, slim: 1.15 };

class Pages {
  constructor(z, slim) {
    this.z = z - PAGES.far;
    this.grow = PAGES[slim ? 'slim' : 'wide'];
  }
  /** lines: where the titles are in the window, [x, y] of their left end below the words, 0 to 1. */
  things(u, at, cam, lines) {
    const out = [];
    const near = u - at;
    const far = cam.eye[2] - this.z;
    if (far < 1) return out;
    lines.forEach(([x, y, wide], i) => {
      const [nx, ny] = [x * 2 - 1, 1 - y * 2];
      const grow = Math.max(this.grow, (wide * 2 * cam.lens[0] * far) / 13);
      const spot = [
        cam.eye[0] + nx * cam.lens[0] * far + grow * 6.6,
        cam.eye[1] + (ny * cam.lens[1] + cam.lens[2]) * far,
      ];
      const late = smooth(-0.55 + 0.05 * i, -0.12 + 0.05 * i, near);
      const from = (i % 2 ? 1 : -1) * 9 * (1 - late);
      out.push({
        z: this.z - i * 0.01,
        draw: (w) =>
          w.painter.cloud(w.sheets.layer?.[i % 3], {
            at: [spot[0] + from, spot[1], this.z - i * 0.01],
            grow,
            seen: late * 0.92 * (1 - smooth(0.4, 0.75, near)),
          }),
      });
    });
    return out;
  }
}

/* ---- a cloud that makes up its mind, for whoever holds still ---- */

const DREAM = { far: 11, puffs: 110, still: 1.9, stays: 7 };
const SKY = { talks: [-1.7, 3.1, 0.95], writing: [3.4, 1.7, 0.95], end: [3.7, 1.15, 0.8] }; // where, seen from the eye, and how large
const HIGH = { talks: [0.2, 6.2, 1], writing: [1.2, -0.75, 0.75], end: [0.6, 1.8, 0.9] }; // on a phone

class Dream {
  constructor(flight, slim) {
    this.places = Object.entries(slim ? HIGH : SKY).map(([stop, [x, y, grow]]) => {
      const i = flight.at(stop);
      return { i, at: [x, y, flight.z(i) - DREAM.far], grow, bright: stop === 'end' ? 0.8 : 1.35 };
    });
    this.crowd = new Crowd(DREAM.puffs, 21);
    this.rest = heap(80, 4).map(([x, y, r]) => [x, y, r * 0.9]);
    this.crowd.become(this.rest);
    this.crowd.settle();
    this.which = 0;
    this.held = 0;
    this.made = null; // seconds since it made up its mind
    this.news = [];
  }
  /** still: seconds that nobody has moved. */
  step(dt, still) {
    if (this.made === null && still > DREAM.still) {
      this.crowd.become(LIKENESSES[this.which++ % LIKENESSES.length].map(([x, y, r]) => [x, y, r]));
      this.made = 0;
      this.news.push('dream');
    } else if (this.made !== null) {
      this.made += dt;
      if (this.made > DREAM.stays && (still < DREAM.stays || this.made > DREAM.stays * 1.6)) {
        this.crowd.become(this.rest);
        this.made = still > 1 ? -1.5 : null;
      } else if (this.made < 0 && this.made + dt >= 0) this.made = null;
    }
    this.crowd.step(dt);
  }
  things(u) {
    const p = this.places.find(({ i }) => Math.abs(u - i) < 0.9);
    if (!p) return [];
    const seen = 1 - smooth(0.5, 0.9, Math.abs(u - p.i));
    return [
      {
        z: p.at[2],
        draw: (w, air) =>
          w.vapour.draw(air, {
            puffs: { list: this.crowd.list, count: DREAM.puffs },
            at: p.at,
            grow: p.grow,
            seen,
            seed: 0.77,
            lumps: 1.1,
            bright: p.bright,
          }),
      },
    ];
  }
}

/* ---- the studio and its apps ---- */

const CREW = {
  far: 9,
  wide: { x: 0.75, y: -2.3, home: 1.35, throws: [-3.6, -1.2], grow: 1 },
  slim: { x: 0, y: -1.1, home: 1.15, throws: [-1.9, -0.9], grow: 1.12 },
};
const SHOW = {
  far: 9,
  wide: { x: 1.25, y: 0.5, room: 4.1, grow: 1 },
  slim: { x: 0, y: 2, room: 5.1, grow: 1 },
};
const BESIDE = { far: 8.2, wide: 2.5, slim: 1.35, y: -2.25 }; // where the dog runs along with whoever flies

export class Sights {
  constructor(flight, { slim, talks, calm, shape }) {
    const size = slim ? 'slim' : 'wide';
    const z = (stop) => flight.z(flight.at(stop));
    Object.assign(this, { flight, slim, calm });
    this.rows = new Rows(z('job'), slim);
    this.storm = new Storm(z('talks'), slim, talks);
    this.pages = new Pages(z('writing'), slim);
    this.dream = new Dream(flight, slim);
    this.crewAt = { ...CREW[size] };
    this.crew = new Crew({ home: this.crewAt.home, far: this.crewAt.throws });
    if (flight.at('apps') >= 0) {
      this.showAt = { ...SHOW[size] };
      this.show = new Show(this.showAt.room, calm);
    }
    if (shape) this.fit(shape);
    // the same dog, beside whoever flies
    this.runner = new Crew({ home: 40, far: [0, 0] });
    this.speed = 0;
    this.lines = [];
  }

  near(stop, u) {
    const i = this.flight.at(stop);
    return i >= 0 && Math.abs(u - i) < SEEN;
  }

  /** speed: stops a second. still: seconds that nobody has moved. */
  step(dt, u, { speed, still }) {
    if (this.near('talks', u)) this.storm.step(dt);
    if (this.near('studio', u)) this.crew.step(dt);
    if (this.show && this.near('apps', u)) this.show.step(dt);
    if (u > 1.3) this.dream.step(dt, still);
    this.speed +=
      (Math.min(1, Math.abs(speed) * 2.2) - this.speed) * (1 - exp(-dt * (Math.abs(speed) > 0.1 ? 5 : 1.6)));
    if (this.speed > 0.02) {
      const { dog } = this.runner;
      Object.assign(dog, {
        x: 0,
        y: 0.12 * Math.abs(sin(dog.run * 0.5)),
        face: speed < 0 ? -1 : 1,
        speed: 1,
        run: dog.run + dt * 17,
      });
      this.runner.all += dt;
      this.runner.count = 0;
      this.runner.puppy((x, y, r, { heat = 0.1, dark = 0, flat = 1, up = 0, seen = 1 } = {}) =>
        this.runner.list.set([x, y, r, up, seen, heat, dark, flat], this.runner.count++ * 8),
      );
    }
  }

  things(u, cam) {
    const out = [];
    const at = (stop) => this.flight.at(stop);
    const ORANGE = [0.5, 0.19, 0.045];
    if (this.near('job', u)) out.push(...this.rows.things(u, at('job')));
    if (this.near('talks', u)) out.push(...this.storm.things(u - at('talks')));
    if (this.near('writing', u)) out.push(...this.pages.things(u, at('writing'), cam, this.lines));
    out.push(...this.dream.things(u));
    if (this.near('studio', u)) {
      const { x, y, grow } = this.crewAt;
      const place = [x, y, this.flight.z(at('studio')) - CREW.far];
      const seen = 1 - smooth(0.55, 0.95, Math.abs(u - at('studio')));
      out.push({
        z: place[2],
        draw: (w, air) =>
          w.vapour.draw(air, {
            puffs: this.crew,
            at: place,
            grow,
            seen,
            seed: 0.45,
            lumps: 1.5,
            lit: 2.6,
            glow: ORANGE,
          }),
      });
    }
    if (this.show && this.near('apps', u)) {
      const { x, y, grow } = this.showAt;
      const place = [x, y, this.flight.z(at('apps')) - SHOW.far];
      const seen = 1 - smooth(0.55, 0.95, Math.abs(u - at('apps')));
      for (const group of this.show.groups(place, grow))
        out.push({ z: group.at[2], draw: (w, air) => w.vapour.draw(air, { ...group, seen }) });
    }
    const beside =
      this.speed *
      smooth(0.55, 0.8, u) *
      (1 - smooth(0.02, 0.4, this.flight.stops.length - 1 - u < 0.9 ? 1 : 0));
    if (beside > 0.02) {
      const place = [
        mix(6, BESIDE[this.slim ? 'slim' : 'wide'], beside) + cam.eye[0],
        cam.eye[1] + BESIDE.y + 0.75,
        cam.eye[2] - BESIDE.far,
      ];
      out.push({
        z: place[2],
        draw: (w, air) =>
          w.vapour.draw(air, {
            puffs: this.runner,
            at: place,
            seen: beside,
            seed: 0.45,
            lumps: 1.5,
            lit: 2.6,
            glow: ORANGE,
          }),
      });
    }
    return out;
  }

  // Place the performance at the settled camera. The bill is below
  // the clouds on an upright phone and beside them on a wide one.
  fit(shape) {
    const frame = (stop, far) => {
      const { eye, lens } = this.flight.camera(this.flight.at(stop), shape, [0, 0]);
      return {
        x: (fraction) => eye[0] + (2 * fraction - 1) * lens[0] * far,
        y: (fraction) => eye[1] + ((1 - 2 * fraction) * lens[1] + lens[2]) * far,
        height: 2 * lens[1] * far,
      };
    };
    const group = frame('studio', CREW.far);
    const grow = this.slim ? Math.min(1.18, group.height * 0.12) : 1;
    this.crewAt.grow = grow;
    this.crewAt.x = group.x(this.slim ? 0.5 : 0.715) - 0.48 * grow;
    this.crewAt.y = group.y(this.slim ? 0.345 : 0.8);
    if (!this.showAt) return;
    const app = frame('apps', SHOW.far);
    this.showAt.x = app.x(this.slim ? 0.5 : 0.735);
    this.showAt.y = app.y(this.slim ? 0.205 : 0.47);
    this.showAt.grow = this.slim ? Math.min(1.15, app.height * 0.105) : 1;
  }

  /** Where in the studio a place in the window is, for whoever clicks there. */
  spot(stop, cam, [nx, ny]) {
    const p = stop === 'studio' ? this.crewAt : this.showAt;
    const far = cam.eye[2] - (this.flight.z(this.flight.at(stop)) - CREW.far);
    return [
      (cam.eye[0] + nx * cam.lens[0] * far - p.x) / p.grow,
      (cam.eye[1] + (ny * cam.lens[1] + cam.lens[2]) * far - p.y) / p.grow,
    ];
  }

  /** What has happened since the last time anybody asked. */
  get news() {
    const all = [this.storm, this.dream, this.crew, this.show].flatMap((s) => s?.news.splice(0) ?? []);
    return all;
  }
}
