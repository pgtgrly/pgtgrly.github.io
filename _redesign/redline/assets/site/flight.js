/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All the places stand behind one another in one long dark; scrolling takes us from each to the next, straight through what is there.
import { eyeAt, seenBy, turned } from './eye.js';
import { LINES } from './tube.js';
import { stars, shine } from './ground.js';
import { Name } from './places/name.js';
import { Job } from './places/job.js';
import { Talks } from './places/talks.js';
import { Writing } from './places/writing.js';
import { Studio } from './places/studio.js';
import { Apps } from './places/apps.js';
import { End } from './places/end.js';
import { sheet, write } from './letters.js';

const APART = 80; // units from one place to the next
const STAYS = 0.34; // of a stop's length: so long we stand still before we go on
const DARK = 0.02;
const NEAR = 1.9; // from so near on things go dark towards the eye…
const PASSING = 13; // …and from here on while we fly
const FITS = { wide: 1.4, slim: 0.46 }; // width for height that the places are made for: in anything narrower we see as much, only smaller

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class Flight {
  /** names: the stops of the page in their order. facts: what the page says, see scene.js. */
  constructor(names, facts, slim) {
    const name = new Name(facts.name.split(' '), slim);
    const make = {
      name: () => name,
      job: () => new Job(slim, facts),
      talks: () => new Talks(slim, facts),
      writing: () => new Writing(slim, facts),
      studio: () => new Studio(slim),
      apps: () => new Apps(slim, facts),
      end: () => new End(slim, { name }),
    };
    this.fits = FITS[slim ? 'slim' : 'wide'];
    this.names = names;
    this.titles = facts.titles ?? {};
    this.places = names.map((n) => make[n]());
    const studio = this.get('studio');
    if (studio) studio.table = this.get('apps');
    this.here = names.map(() => 0); // seconds since somebody came to look
    this.stars = stars(420, 3);
  }

  /** The place with this name, or nothing when the page has no such stop. */
  get(name) {
    return this.places[this.names.indexOf(name)];
  }

  step(dt, u) {
    this.places.forEach((place, i) => {
      const near = Math.abs(u - i - STAYS / 2) < 0.75;
      this.here[i] = near ? this.here[i] + dt : 0;
      if (near || Math.abs(u - i) < 1.5) place.step?.(dt, this.here[i]);
    });
  }

  /** Everything as it is when nobody is in a hurry, for stills. */
  settle() {
    this.here.fill(Infinity);
    for (const place of this.places) place.settle?.();
  }

  /** The eye at a place on the page: numbers that can be mixed. lean: [sideways, up]. */
  pose(u, lean, alone) {
    const i = Math.min(this.places.length - 1, Math.floor(u));
    const [a, b] = [i, Math.min(i + 1, this.places.length - 1)].map((n) => this.places[n].eye(lean, alone));
    const k = i + 1 < this.places.length ? smooth(STAYS, 1, u - i) : 0;
    const mix = (x, y) => x + (y - x) * k;
    const out = { at: a.at.map((v, n) => mix(v, b.at[n]) + (n === 2 ? (i + k) * APART : 0)) };
    for (const n of ['yaw', 'pitch', 'lens', 'lift', 'push', 'glass', 'unit'])
      out[n] = mix(a[n] ?? 0, b[n] ?? 0);
    if (!alone) return out;
    // for two eyes the picture is in the middle, and we stand in front of it
    out.push = 0;
    out.at[0] += mix(
      this.places[i].middle ?? 0,
      this.places[Math.min(i + 1, this.places.length - 1)].middle ?? 0,
    );
    return out;
  }

  /** One picture into a tube. side: which eye, see eye.js; without one, 0. now: { time, since } for the places. */
  draw(tube, u, lean, now, { ratio, side = 0 }) {
    const alone = side !== 0;
    const p = this.pose(u, lean, alone);
    p.lens *= Math.max(1, (this.fits * LINES) / (tube.w * ratio));
    const eye = eyeAt({ ...p, way: turned(p.yaw, p.pitch), columns: tube.w, ratio, side });
    // on the way from one place to the next whatever we pass is dark, and lights up behind us or ahead of us
    const way = Math.sin(Math.PI * smooth(STAYS, 1, u % 1));
    tube.begin(eye, DARK, NEAR + (PASSING - NEAR) * way);
    shine(tube, this.stars);
    const i = Math.floor(u);
    for (const n of [i, i + 1]) {
      const place = this.places[n];
      // the next place only shows once we are on our way to it
      if (!place || (n > i && u - i <= STAYS)) continue;
      tube.eye = { ...eye, at: [eye.at[0], eye.at[1], eye.at[2] - n * APART] };
      place.draw(tube, { ...now, here: this.here[n] });
      if (alone) this.title(tube, place, this.titles[this.names[n]]);
    }
  }

  /** With both eyes his words on the page are out of the way: the title of a stop hangs in the depth instead. */
  title(tube, { title }, text) {
    if (!title || !text) return;
    const { at, high, most, plate } = title;
    const says = sheet(text, { high, most, cased: true });
    write(tube, says, { at }, 4, { lit: true });
    if (!plate) return;
    // where it is too busy behind it: a dark plate
    const see = seenBy(tube.eye, { at });
    const [x, y] = [says.wide / 2 + high, says.tall / 2 + high];
    const edge = [
      [-x, -y],
      [x, -y],
      [x, y],
      [-x, y],
    ].map(([a, b]) => see([a, b, 0.06]));
    tube.face([edge], 0, { lit: true });
    edge.reduce((a, b) => (tube.wire(a, b, 2, { lit: true }), b), edge.at(-1));
  }
}
