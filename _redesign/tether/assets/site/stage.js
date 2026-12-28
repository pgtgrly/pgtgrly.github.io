/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painting room. Knows every picture the film needs, paints them a few thousand strokes at a time while the film is already running, nearest first, and keeps them.
import { sheet, disc, dice, shape, stroke } from './paint/guide.js';
import { paintSign, paintBomb, paintAsterisk } from './paint/mark.js';
import { draw as drawApp } from './marks.js';
import { strokes } from './paint/hand.js';
import { HOURS, paintSky, paintFar, paintNear } from './paint/sky.js';
import {
  paintLetter,
  paintWindow,
  paintTree,
  paintPipe,
  paintLantern,
  paintLadder,
  wood,
} from './paint/ground.js';
import * as places from './paint/places.js';
import { LETTERS } from './letters.js';
import { top } from './levels/name.js';

const LOOK = 12; // the sky is painted for a picture this high …
const MIDDLE = [9.75, 5.65]; // … with its middle here
export const DEEP = { sky: 0.03, far: 0.14, near: 0.4 }; // how much each plane moves with the camera
const SOFT = 0.62; // what is far away is painted this much coarser
const SPARE = { sky: [0.7, 0.5], far: [2.4, 0.7], near: [5.6, 0.9] }; // painted beyond the edge of the picture, sideways and up
const FULL = 4000; // pixels: no picture is wider than this
export const LUMPS = 3; // kinds of dark cloud for the words to lie on
export const BOMB = 2.3; // how big the square of the studio's mark is when it is the bomb
const HOUR = ['dusk', 'nightfall', 'night', 'early', 'dawn', 'sunrise'];

const box = (points, m = 0.3) => {
  const [x, y] = [0, 1].map((i) => points.map((p) => p[i]));
  return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m];
};
export const FLOW = {
  sky: (x, y) => 0.12 + 0.5 * Math.sin(x * 5 + y * 3) * (1 - y) + Math.sin(x * 11) * 0.12,
  far: (x) => 0.2 * Math.sin(x * 7),
  near: (x) => 0.2 * Math.sin(x * 9),
  work: () => 0.03,
};

export class Stage {
  /** shows: as made by levels/index.js. scale: pixels to a unit on the screen. */
  constructor(painter, { shows, stops, scale, shape, slim, mark }) {
    Object.assign(this, { shows, stops, scale, shape, slim, mark });
    this.painter = painter;
    this.jobs = new Map();
    this.paper = document.createElement('canvas');
    this.plates = new Map();
    this.at = 0;
    this.pace = 9000; // strokes in one go
    shows.forEach((s, i) => this.#hour(s, i));
    stops.forEach((s, i) => this.#place(s, i));
    this.#loose();
  }

  hour(i) {
    return HOURS[i === this.shows.length - 1 ? HOUR.at(-1) : HOUR[i]]; // whatever is left out, the sun comes up at the end
  }

  /** near: the shows it belongs to. rank: the lower, the sooner. */
  add(name, near, rank, sheetBox, hand, draw, scale = this.scale, seed = 1) {
    const w = sheetBox[2] - sheetBox[0];
    this.jobs.set(name, {
      name,
      near,
      rank,
      box: sheetBox,
      hand,
      draw,
      scale: Math.min(scale, FULL / w, FULL / (sheetBox[3] - sheetBox[1])),
      seed,
      pic: null,
    });
  }

  get(name) {
    return this.jobs.get(name);
  }

  /* ---- what there is to paint ---- */

  #hour(show, i) {
    const C = this.hour(i);
    const { home } = show;
    // the sky's own units, laid over what the camera sees at this stop
    const high = this.slim ? 13.6 : LOOK;
    const f = home.tall / high;
    const mx = this.slim ? C.sun[0] + (C.sun[0] < MIDDLE[0] ? 1.3 : -1.3) : MIDDLE[0];
    const my = this.slim ? 4.5 : MIDDLE[1];
    const wide = high * this.shape;
    const where = this.#away(i, mx);
    ['sky', 'far', 'near'].forEach((plane, k) => {
      const [sx, sy] = SPARE[plane].map((v) => v / f);
      const b = [mx - wide / 2 - sx, my - high / 2 - sy, mx + wide / 2 + sx, my + high / 2 + sy];
      if (plane !== 'sky') b[3] = plane === 'far' ? 8.6 : 4.6; // nothing of it is higher than this
      const draw = {
        sky: (s) => paintSky(s, C, where),
        far: (s) => paintFar(s, C, where),
        near: (s) => paintNear(s, C),
      }[plane];
      this.add(
        `${plane}${i}`,
        [i],
        [0, 1, 3][k],
        b,
        plane === 'far' ? 'cloud' : plane,
        draw,
        this.scale * f * SOFT,
        k + 1,
      );
      const job = this.get(`${plane}${i}`);
      job.sky = true;
      job.world = [
        home.x + (b[0] - mx) * f,
        home.y + (b[1] - my) * f,
        home.x + (b[2] - mx) * f,
        home.y + (b[3] - my) * f,
      ];
      job.spare = SPARE[plane];
      if (plane === 'far') {
        const [t, w] = [where.theatre, where.workshop];
        const at = (x, y, r, c) => [home.x + (x - mx) * f, home.y + (y - my) * f, r * f, c];
        job.lamps = [];
        if (t) job.lamps.push(at(t[0], t[1] + 0.22 * t[2], 0.55 * t[2], [1, 0.7, 0.35, 0.5]));
        if (w)
          job.lamps.push(
            at(w[0] - 0.1, w[1] + 0.2 * w[2], 0.5 * w[2], [1, 0.6, 0.25, 0.42]),
            at(w[0] + 0.62 * w[2], w[1] + 0.47 * w[2], 0.28 * w[2], [1, 0.55, 0.2, 0.6]),
          );
      }
    });
  }

  /** What is seen far off at each hour: the moon, pieces of the workshop that broke away, and the places they are going to or have been. */
  #away(i, mx) {
    const at = (x, y, size) => [mx + (this.slim ? x * 0.3 : x), y, size * (this.slim ? 0.8 : 1)];
    const wide = [
      {
        moon: at(3, 10.55, 0.4),
        theatre: at(-6.77, 4.8, 1.35),
        workshop: at(-4.15, 4.5, 1.5),
        bells: at(-2.5, 5, 0.5),
        towers: [at(9, 5.2, 2.3), at(11.6, 4.6, 1.5), at(-10.2, 3.4, 1.2)],
      },
      {
        workshop: at(1.9, 4.9, 1.1),
        bells: at(5.2, 5.3, 0.6),
        towers: [at(-9.4, 4.8, 2), at(9.4, 4.4, 1.6)],
      },
      {
        moon: at(-1.6, 9.3, 0.85),
        theatre: at(-8.6, 5.2, 0.9),
        towers: [at(9.2, 5.4, 2), at(6.4, 4.6, 1.2)],
      },
      { bells: at(3.4, 5.4, 0.8), towers: [at(-3.4, 4.6, 1.5), at(9.6, 4.8, 1.8)] },
      { bells: at(1.6, 5.4, 0.8), towers: [at(-2.4, 4.7, 1.2), at(3.6, 4.4, 1.2)] },
      {
        theatre: at(-8.2, 5.6, 0.9),
        workshop: at(-5.2, 5.2, 1),
        towers: [at(-1.6, 4.6, 1.3), at(9.8, 4.6, 1.6)],
      },
    ];
    const slim = [
      {
        moon: at(2.2, 9.6, 0.38),
        theatre: at(-7, 5.7, 1.1),
        workshop: at(-3, 4.7, 1.5),
        bells: at(0.7, 5.6, 0.5),
        towers: [at(6, 4, 2)],
      },
      { workshop: at(5, 5.2, 1), towers: [at(-7, 4.6, 1.6)] },
      { moon: at(5.4, 10.6, 0.7), theatre: at(-7, 5.3, 0.9) },
      { bells: at(6, 5.4, 0.8), towers: [at(-6, 4.6, 1.5)] },
      { bells: at(-6, 5.4, 0.9), towers: [at(5, 4.6, 1.4)] },
      { theatre: at(-7, 5.4, 0.9), workshop: at(-1.5, 5, 1) },
    ];
    return (this.slim ? slim : wide)[i] ?? {};
  }

  #place(stop, i) {
    const near = this.shows.flatMap((s, k) => (s.stop === stop ? [k] : [])); // the studio is there for two of them
    const y = stop.floor;
    const ground = (b, draw, seed) => this.add(`ground${i}`, near, 0.4, b, 'work', draw, this.scale, seed);
    const prop = (name, b, draw, seed = 9) => this.add(name, near, 4, b, 'work', draw, this.scale, seed);
    stop.lamps = [];
    const lamp = (x, v, r, a = 0.5) => stop.lamps.push([x, v, r, [1, 0.62, 0.26, a]]);
    for (const p of stop.pieces ?? []) this.#piece(p, prop);
    if (stop.name === 'name') {
      const all = stop.letters.flatMap((l) => l.solid);
      const b = box(all, 0.5);
      b[0] -= stop.tree.size * 0.7; // the tree leans out over the edge
      b[1] -= 0.9;
      b[3] += stop.tree.size * 1.9;
      ground(b, (s) => this.#letters(s.g, stop), 4);
      const holes = stop.letters.filter((l) => l.holes.length && 'PRDOQ04689AB'.includes(l.letter));
      stop.windows = holes.filter((_, k) => k % 2 === 0 || k < 2).map((l) => l.holes.at(-1));
      for (const h of stop.windows) lamp(...mean(h), this.slim ? 0.85 : 1.25, 0.34);
      stop.hung = stop.letters.filter((l) => l.letter === 'A').map((l) => l.put([0.5, 0.73]));
      for (const [x, v] of stop.hung) lamp(x, v - 0.3, this.slim ? 0.8 : 1.2, 0.42);
      for (const k of stop.broken)
        if (k.bit) prop(`bit:${k.id}`, box(k.bit), (s) => wood(s.g, k.bit, 3, { bit: true }), 5);
      const [x0, y0] = stop.edge;
      const x1 = stop.next[0];
      const plank = [
        [x0 - 0.36, y0 - 0.2],
        [x1 + 0.12, y0 - 0.2],
        [x1 + 0.12, y0 - 0.03],
        [x0 - 0.36, y0 - 0.03],
      ];
      prop('gangway', box(plank), (s) => wood(s.g, plank, 14), 6);
    }
    if (stop.name === 'talks') {
      const pit = stop.stands.some((s) => s.pit);
      ground(
        [stop.x0 - 0.5, y - (pit ? 5.6 : 4), stop.x1 + 1.4, y + 7.7],
        (s) => places.paintTheatre(s.g, stop),
        7,
      );
      const [w, h] = places.SCREEN;
      for (const s of stop.stands) {
        const [x, v] = s.screen;
        prop(`screen${s.talk}`, [x - w / 2 - 0.2, v - h / 2 - 0.2, x + w / 2 + 0.2, v + h / 2 + 0.2], (q) =>
          places.litScreen(q.g, x, v, stop.views ? s.talk : null),
        );
      }
      const ends = [
        stop.stands[0].screen[0] - w / 2 - 0.42,
        ...stop.stands.map((s) => s.screen[0] + w / 2 + 0.42),
      ];
      for (const x of ends) lamp(x - 0.02, y + 5.7, 1.5, 0.5);
    }
    if (stop.name === 'writing') {
      const [c, lip, high] = stop.cliff;
      ground([stop.x0 - 0.5, y - 3.6, stop.x1 + 0.4, y + 6.4], (s) => places.paintWritingPlace(s.g, stop), 8);
      stop.pages.forEach(
        (p, k) =>
          p.missing &&
          prop(`page${k}`, box([p.from, p.to], 0.55), (s) => places.paintPage(s.g, p.from, p.to, k)),
      );
      stop.lifts.forEach((l, n) =>
        [l.a, l.b].forEach(([x], k) =>
          prop(
            `floor${n}${k}`,
            [-0.3, -0.5, l.wide + 0.4, 0.3],
            (s) => places.paintFloor(s.g, 0, 0, l.wide, k + 1),
            10 + x,
          ),
        ),
      );
      prop('wheel', [-0.5, -0.5, 0.5, 0.5], (s) => places.paintWheel(s.g, 0, 0, 0.36));
      lamp((c + lip) / 2, high + 1.4, 1.2, 0);
    }
    if (stop.name === 'studio') {
      ground(
        [stop.x0 - 0.5, y - 3.6, stop.x1 + 0.4, y + 5.6],
        (s) => {
          places.paintStudioPlace(s.g, stop);
        },
        9,
      );
      // Reuse the same planks and footings. Only the little enamel relief changes.
      prop('island', [-2.6, -2.9, 2.6, 3.5], (s) => places.paintAppPlace(s.g), 40);
      prop('windlass', [-0.56, -0.56, 0.56, 0.56], (s) => places.paintWheel(s.g, 0, 0, 0.4));
      if (this.mark)
        prop('paintedSign', [-0.96, -0.96, 0.96, 0.96], (s) => paintSign(s.g, this.mark, 0, 0, 1.15));
      const [a, b, high] = stop.rubble;
      this.heap = places.heap(a, b, y, high - y);
      prop('rubble', [a - 0.7, y - 0.3, b + 0.7, high + 0.6], (s) => places.paintRubble(s.g, this.heap, y));
      prop('bits', [0, 0, (places.BITS + 1) * 2, 2], (s) => places.paintBits(s.g));
      for (const t of [...stop.blocks, ...stop.late]) this.#block(t.letter, prop);
      this.#block('', prop);
      if (this.mark)
        prop(
          'bomb',
          [-BOMB * 0.6, -BOMB * 0.6, BOMB * 0.6, BOMB * 0.6],
          (s) => paintBomb(s.g, this.mark, 0, 0, BOMB),
          12,
        );
      lamp(stop.x0 + 1.15, y + 0.7, 1.3, 0.42);
      lamp(stop.x0 + 2.1, y + 1.05, 1.2, 0.42);
    }
    if (stop.name === 'end') {
      ground([stop.x0 - 0.5, y - 3.6, stop.x1 + 0.5, y + 4.4], (s) => places.paintEndPlace(s.g, stop), 10);
      prop('bell', [-0.55, -0.6, 0.55, 1], (s) => places.paintBell(s.g, 0, 0));
    }
  }

  /** What Fetch carries, drawn round 0, 0. */
  #piece(p, prop) {
    const name = `piece:${p.id}`;
    if (p.bit) {
      const [mx, my] = mean(p.bit);
      const b = p.bit.map(([x, y]) => [(x - mx) * 0.86, (y - my) * 0.62]);
      return prop(name, box(b), (s) => wood(s.g, b, 3, { bit: true }), 5);
    }
    if (p.page)
      return prop(name, [-0.7, -0.6, 0.7, 0.3], (s) => places.paintPage(s.g, [-0.42, 0.1], [0.42, 0.1], 3));
    if (p.spark)
      return this.mark && prop(name, [-0.5, -0.5, 0.5, 0.5], (s) => paintAsterisk(s.g, this.mark, BOMB));
    prop(name, [-0.55, -0.45, 0.55, 0.45], (s) => {
      wood(
        s.g,
        [
          [-0.34, -0.24],
          [0.34, -0.24],
          [0.34, 0.24],
          [-0.34, 0.24],
        ],
        6,
        { tins: ['#c08a4a', '#b67f44'] },
      );
      s.g.fillStyle = '#ffe9b4';
      s.g.fillRect(-0.24, -0.15, 0.48, 0.3);
      s.g.fillStyle = '#e8935a';
      s.g.fillRect(-0.24, -0.15, 0.48, 0.12);
      disc(s.g, 0.08, 0.02, 0.07, 0.07, '#fff8e0');
    });
  }

  /** A block with a letter on it, 1 unit wide, its foot at 0, 0. */
  #block(letter, prop) {
    const name = `block:${letter}`;
    if (this.jobs.has(name)) return;
    prop(name, [-0.25, -0.35, 1.35, 1.3], (s) => {
      wood(
        s.g,
        [
          [0.02, 0],
          [0.98, 0],
          [0.98, 0.98],
          [0.02, 0.98],
        ],
        5 + (letter.charCodeAt(0) || 0),
        { tins: ['#e3b26a', '#d9a35c', '#ecc07c'] },
      );
      const g = s.g;
      g.lineWidth = 0.07;
      g.strokeStyle = '#8f5c3c';
      g.strokeRect(0.07, 0.05, 0.86, 0.88);
      const L = LETTERS[letter];
      if (!L) return;
      const k = Math.min(0.62, 0.66 / L.w);
      const at = ([x, y]) => [0.5 + (x - L.w / 2) * k * 0.98, 0.18 + y * 0.62];
      g.beginPath();
      for (const p of [L.out, ...(L.holes ?? []), ...(L.bits ?? [])]) {
        p.forEach((q, i) => (i ? g.lineTo(...at(q)) : g.moveTo(...at(q))));
        g.closePath();
      }
      g.fillStyle = '#3a2330';
      g.fill('evenodd');
    });
  }

  /** What is not in one place: puffs of dust, leaves close to the lens, the bank of cloud that the words lie on. */
  #loose() {
    for (let k = 0; k < 3; k++) {
      const r = dice(400 + k);
      this.add(
        `puff${k}`,
        [0],
        5,
        [-0.6, -0.6, 0.6, 0.6],
        'work',
        ({ g }) => {
          const heads = Array.from({ length: 7 }, (_, i) => [
            Math.cos(i * 0.9 + k) * 0.24,
            Math.sin(i * 0.9 + k) * 0.2,
            r(0.16, 0.27),
          ]);
          for (const [x, y, s] of heads) disc(g, x + 0.03, y - 0.04, s, s, '#7d7c86');
          for (const [x, y, s] of heads) disc(g, x - 0.02, y + 0.03, s * 0.86, s * 0.84, '#efe0c4');
        },
        this.scale * 0.8,
        20 + k,
      );
    }
    this.add(
      'sprig',
      [0],
      5,
      [-4.4, -2.6, 0.4, 2.8],
      'near',
      ({ g }) => {
        const leaf = (x, y, a, l, c) =>
          shape(
            g,
            [
              [0, 0],
              [l * 0.35, l * 0.13],
              [l, 0],
              [l * 0.35, -l * 0.13],
            ].map(([m, n]) => [x + m * Math.cos(a) - n * Math.sin(a), y + m * Math.sin(a) + n * Math.cos(a)]),
            c,
          );
        for (const [x, y, a, n, k] of [
          [0, -2.2, 2.5, 12, 3.4],
          [0.2, -1.8, 2.85, 12, 4.3],
          [-0.9, -2.3, 2.1, 10, 2.8],
          [-0.1, -1.1, 1.9, 10, 2.6],
        ]) {
          for (let i = 0; i < n; i++) {
            const t = i / n;
            for (const s of [-1, 1])
              leaf(
                x + Math.cos(a) * t * k,
                y + Math.sin(a) * t * k - t * t * k * 0.3,
                a + s * (1.1 - t * 0.5),
                0.55 * (1.1 - t * 0.6),
                ['#071821', '#0e2a31', '#0a2028'][i % 3],
              );
          }
          stroke(
            g,
            [
              [x, y],
              [x + Math.cos(a) * k, y + Math.sin(a) * k - k * 0.3],
            ],
            0.05,
            '#0b1f28',
          );
        }
      },
      this.scale * 0.5,
      30,
    );
    // grey, so that it can take the colour of any hour
    for (let k = 0; k < LUMPS; k++) {
      const r = dice(700 + k);
      this.add(
        `lump${k}`,
        this.shows.map((_, i) => i),
        1,
        [-1.75, -1.4, 1.75, 1.4],
        'near',
        ({ g }) => {
          const heads = Array.from({ length: 26 }, (_, i) => {
            const a = i * 2.4;
            const far = Math.sqrt(i / 26);
            return [
              Math.cos(a) * far * 0.98 + r(-0.1, 0.1),
              Math.sin(a) * far * 0.72 + r(-0.1, 0.1),
              r(0.4, 0.62) * (1 - far * 0.25),
            ];
          }).reverse();
          for (const [x, y, s] of heads) {
            disc(g, x, y, s * 1.15, s, ['#666b72', '#6a6f76', '#62676e'][k]);
            disc(g, x - 0.05, y + 0.07, s * 0.98, s * 0.8, '#7f848a');
            disc(g, x - 0.13, y + 0.17, s * 0.62, s * 0.44, '#9fa2a2');
          }
        },
        this.scale * 0.45,
        31 + k,
      );
    }
  }

  /** A separate impression can go on both the island and its cargo. */
  app(app) {
    const old = this.plates.get(app);
    if (old) return old;
    if (this.plates.size >= 5) {
      // Keep the island still on its way out until the two have passed.
      const first = [...this.plates.keys()].find((k) => this.plates.get(k) !== this.chosen);
      const plate = this.plates.get(first);
      if (plate.pic) this.painter.drop(plate.pic);
      this.jobs.delete(plate.name);
      this.plates.delete(first);
    }
    const name = `app:${app.slug || app.name}`;
    this.add(
      name,
      [this.shows.length - 2],
      -2,
      [-1.3, -1.3, 1.3, 1.3],
      'work',
      ({ g }) => {
        g.scale(1, -1);
        const ink = { attract: '#d13d38', orbit: '#263377', pour: '#257684' }[app.motion] ?? '#503039';
        g.fillStyle = '#412937';
        drawApp(g, app, 0.07, 0.08, 2.45);
        g.fillStyle = '#ffdf9e';
        drawApp(g, app, 0.03, 0.03, 2.4);
        g.fillStyle = '#fff0d8';
        drawApp(g, app, 0, 0, 2.35);
        if (app.motion !== 'pop') {
          g.fillStyle = ink;
          drawApp(g, app, 0, 0, 2.05);
          g.fillStyle = '#ffefd8';
          drawApp(g, app, -0.015, -0.022, 1.88);
        }
      },
      Math.max(52, Math.min(this.scale * 1.2, 148)),
      40,
    );
    const plate = this.get(name);
    this.plates.set(app, plate);
    return plate;
  }

  #letters(g, stop) {
    const { letters, tree } = stop;
    const second = letters[1] ?? letters[0];
    paintTree(g, tree.at[0], tree.at[1] - 0.05, tree.size, 5);
    const px = second.x + second.width * 0.72;
    paintPipe(g, px, top(second, px) - 0.05, this.slim ? 0.6 : 0.75, 3);
    for (const l of letters) paintLetter(g, l);
    stop.windows.forEach((h, i) => paintWindow(g, h, 2 + i * 3));
    for (const [x, y] of stop.hung) paintLantern(g, x, y, 0.16, this.slim ? 0.6 : 0.8);
    const cross = letters.find((l) => l.y < letters[0].y && l.letter === 'A');
    const up = cross && letters.filter((l) => l.y > cross.y && l.x > cross.x - 1)[0];
    if (up)
      paintLadder(
        g,
        [cross.x + cross.width * 0.4, top(cross, cross.x + cross.width * 0.4) - 0.1],
        [up.x + up.width * 0.16, up.y + 0.14],
        this.slim ? 0.1 : 0.14,
      );
  }

  /* ---- painting ---- */

  /** Which stop is being looked at, and which way things are going. */
  near(at) {
    this.at = at;
  }

  #far(j) {
    let far = Infinity;
    for (const k of j.near) far = Math.min(far, Math.abs(k - this.at));
    return far;
  }

  #next() {
    let best = null;
    for (const j of this.jobs.values()) {
      if (j.pic && !j.pic.left) continue;
      const far = this.#far(j);
      if (far > 1.6) continue;
      if (j === this.chosen && !j.pic) return j;
      // first the broad strokes of everything that shows, then what comes next, and the finest ones last
      const pass = j.pic?.pass ?? 0;
      const base = !j.pic && j.name === 'island' ? -0.5 : !j.pic && j.name === 'lump0' ? -0.3 : 0;
      const cost = base + far * 10 + Math.min(far, 0.6) * 8 + j.rank * 0.5 + pass * 2 + (pass > 2 ? 9 : 0);
      if (!best || cost < best.cost) best = { cost, j };
    }
    return best?.j ?? null;
  }

  /** Whether there is a sky and a ground to look at. */
  shown(u) {
    const i = Math.min(this.shows.length - 1, Math.round(u));
    const ground = this.stops.indexOf(this.shows[i].stop);
    return !!(this.get(`sky${i}`)?.pic && this.get(`ground${ground}`)?.pic);
  }

  /** The rough drawing, and the thin paint under everything. */
  begin(j) {
    const s = sheet(j.box, j.scale, this.paper);
    j.draw(s);
    j.pic = this.painter.begin({
      guide: s.c,
      flow: FLOW[j.sky ? j.name.slice(0, -1) : 'work'],
      passes: strokes(j.hand, j.scale, (j.box[2] - j.box[0]) * (j.box[3] - j.box[1])),
      seed: j.seed,
    });
    s.c.width = s.c.height = 0;
    this.trim();
  }

  // Account for the guide and the finished picture while both exist.
  // Leave the view and its neighbours alone, even on an unusually wide
  // screen. Never repaint a distant island just to throw it away again.
  trim() {
    const limit = this.slim ? 18e6 : 30e6;
    let area = 0;
    const far = [];
    for (const j of this.jobs.values()) {
      if (!j.pic) continue;
      const q = j.pic.w * j.pic.h * (j.pic.src ? 2 : 1);
      area += q;
      if (j.rank >= 0 && this.#far(j) > 1.8) far.push(j);
    }
    if (area <= limit) return;
    far.sort((a, b) => this.#far(b) - this.#far(a));
    for (const j of far) {
      area -= j.pic.w * j.pic.h * (j.pic.src ? 2 : 1);
      this.painter.drop(j.pic);
      j.pic = null;
      if (area <= limit) break;
    }
  }

  /** Do a little. True while there is more to do. */
  work(most = this.pace) {
    const j = this.#next();
    if (!j) return false;
    if (!j.pic) this.begin(j);
    else this.painter.more(j.pic, most);
    return true;
  }

  /** Finish everything within `reach` stops of `at`, now. */
  finish(at, reach = 0.6) {
    this.near(at);
    for (const j of this.jobs.values()) {
      if (this.#far(j) > reach) continue;
      if (!j.pic) this.begin(j);
      this.painter.more(j.pic);
    }
  }

  drop() {
    for (const j of this.jobs.values()) if (j.pic) this.painter.drop(j.pic);
    this.jobs.clear();
    this.plates.clear();
  }
}

export const mean = (p) => [
  p.reduce((a, q) => a + q[0], 0) / p.length,
  p.reduce((a, q) => a + q[1], 0) / p.length,
];
