/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painted sky: what everybody sees while the real one is being made, and all there is where a browser cannot make it. The same clouds in the same places, seen by the same eye, but shaded by hand (easel.js), once for every stop.
import words from './words.js';
import { KINDS, TILE } from './cloud/heaps.js';
import { wordPuffs, strokesOf, roomOf, dice } from './cloud/puffs.js';
import { Flight } from './flight.js';
import { Deck, SCALE } from './deck.js';
import { Easel, rgb } from './easel.js';
import { NUMBERS } from './vapour.js';

/** For each stop: the sky from the top to the horizon, and a cloud's bright side, its body and its shadow. near: the same three for the clouds that move. */
export const HOURS = {
  name: { sky: ['#3d5678', '#6f7383', '#b9998a', '#dcb48f'], cloud: ['#fff0da', '#d8bdb0', '#7d7097'] },
  job: { sky: ['#5d6a96', '#8f84a4', '#d59b8c', '#f0b87e'], cloud: ['#ffd9c6', '#d3a2ad', '#85719f'] },
  talks: { sky: ['#4a578e', '#6f689c', '#b27f97', '#e3a27c'], cloud: ['#e6bccb', '#b38db0', '#675d93'] },
  writing: { sky: ['#2f3c70', '#4b5088', '#8c6b91', '#cf8b7a'], cloud: ['#c4a2c0', '#8a78a6', '#4b4a7d'] },
  studio: {
    sky: ['#212c58', '#36406f', '#5a4d72', '#8a5862'],
    cloud: ['#a9aecf', '#66719f', '#38426d'],
    near: ['#fff1e6', '#dcb6b8', '#7d6a93'],
  },
  apps: {
    sky: ['#1c2850', '#2b3968', '#4a4c70', '#6a5667'],
    cloud: ['#a9bbdc', '#6277a3', '#34446f'],
    near: ['#eef4ff', '#a3b4d6', '#56659a'],
  },
  end: { sky: ['#1b2a5c', '#28396c', '#40567f', '#50688c'], cloud: ['#d3dff2', '#8295b8', '#3e4e7c'] },
};
const FINE = 620; // pixels: as wide as the picture is painted, at most
const STARS = 150;
const DIM = 0.013; // how fast the haze closes, a unit
const DEEP = 0.5; // how much of a puff's place in the depth of its layer counts
const NEARER = 6; // units: what there is to see stands in front of the stretch it is on
const CLOSE = 1; // units: nothing nearer to the eye than this
const WIDER = 1.3; // puffs behind the middle of a stretch need more of it to reach both sides
const LIFT = 0.12; // units: eyes lie on top of a face, and lights on top of that
const BUDS = 5; // smaller puffs on each one of those that move in the real sky

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** What a sheet of the real sky is made of; the numbers are worked out once. */
const made = {};
const puffsOf = (kind, i) => (made[kind + i] ??= KINDS[kind](i));
/** The real sky's sheets, as this one understands them. */
const every = (kind) => new Proxy({}, { get: (_, i) => ({ kind, i: Number(i) }) });
const SHEETS = { row: every('row'), storm: every('storm'), layer: every('layer') };

/** One picture that is being painted: where the eye is, the colours of the hour, and what gives light. */
class Painting {
  constructor(w, h, cam, { sky, cloud, near = cloud }, easel) {
    Object.assign(this, { w, h, eye: cam.eye, lens: cam.lens });
    this.easel = easel?.w === w && easel.h === h ? easel : new Easel(w, h);
    this.glows = [];
    this.line = h / 2 + (cam.lens[2] / cam.lens[1]) * (h / 2); // the horizon
    const colours = sky.map(rgb);
    const [bright, body, dark] = cloud.map(rgb);
    this.look = { bright, body, dark, mist: mix(colours[3], body, 0.3) };
    this.near = { ...this.look };
    [this.near.bright, this.near.body, this.near.dark] = near.map(rgb);
    this.easel.fill((y) => {
      if (y > this.line) {
        const k = (y - this.line) / (h - this.line);
        return mix(mix(colours[3], this.look.mist, Math.min(1, k * 12)), body, Math.min(1, k * 1.6));
      }
      const k = (y / this.line) * 3;
      const i = Math.min(2, Math.floor(k));
      return mix(colours[i], colours[i + 1], k - i);
    });
  }

  /** Where a place in the world is in the picture, and how many pixels a unit has there. */
  spot([x, y, z]) {
    const { w, h, eye, lens } = this;
    const one = w / 2 / lens[0] / (eye[2] - z);
    return [
      w / 2 + (x - eye[0]) * one,
      h / 2 + ((lens[2] - (y - eye[1]) / (eye[2] - z)) / lens[1]) * (h / 2),
      one,
    ];
  }

  /** One layer: go(put, [left, right]) puts its puffs, in units of their own from a foot at `at`. size: how large its domes are. lit: how much of the light it gets. level: seen from its own height, so that its base stays flat. */
  layer(at, grow, go, { seen = 1, size = 0.3, lit = 1, level = false, look = this.look } = {}) {
    const far = this.eye[2] - at[2];
    if (far < CLOSE) return;
    const [a, , one] = this.spot(at);
    const put = (x, y, z, r, tint = 0) => {
      const deep = level ? 0 : Math.min(z * grow, far - CLOSE);
      const [px, py, k] = this.spot([at[0] + x * grow, at[1] + y * grow, at[2] + deep]);
      this.easel.puff(px, py, r * grow * k, z * grow * one * DEEP, tint);
    };
    const ends = [-a, this.w - a].map((v) => (v / one / grow) * WIDER);
    go(put, ends);
    this.easel.shade(look, {
      haze: (1 - Math.exp(-far * DIM)) * 0.8,
      size: Math.max(3, size * grow * one),
      seen,
      lit,
    });
  }

  /** A sheet of the real sky. */
  sheet({ kind, i }, { at, grow = 1, slide = 0, seen = 1, lit = 1 }) {
    const { puffs, wrap } = puffsOf(kind, i);
    const off = slide / SCALE;
    const go = (put, ends) => {
      const [from, to] = wrap ? ends.map((v) => Math.floor((v + off) / TILE)) : [0, 0];
      for (let n = from; n <= to; n++)
        for (let p = 0; p < puffs.length; p += 4)
          put(puffs[p] + n * TILE - off, puffs[p + 1], puffs[p + 2], puffs[p + 3]);
    };
    this.layer(at, grow * SCALE, go, { seen, lit, level: kind === 'layer' });
  }

  /** A word of the name, without what would hide its letters: the bank under it and whatever has grown into their openings. */
  word(word, { at, grow, tall, seed, gap, thick }) {
    const { puffs } = wordPuffs(word, { tall, seed, gap, thick });
    const room = roomOf(word, tall, thick, gap);
    const go = (put) => {
      for (let p = 0; p < puffs.length; p += 4) {
        const [x, y, z, r] = puffs.subarray(p, p + 4);
        if (room(x, y) < 0) put(x, y, z, r);
      }
    };
    this.layer(at, grow, go, { size: 0.12 });
  }

  /** The sights draw themselves with the tools of the real sky, so they get some that look the same. */
  get tools() {
    return {
      sheets: SHEETS,
      painter: {
        cloud: (what, o) => {
          this.sheet(what, o);
          if (o.lamp) this.lamp(o.at, o.lamp, o.grow ?? 1);
        },
      },
      vapour: {
        draw: (_, o) =>
          this.layer(o.at, o.grow ?? 1, (put) => buds(o.puffs, put), {
            seen: o.seen,
            size: 0.2,
            look: this.near,
            level: true,
          }),
      },
    };
  }

  lamp([x, y, z], { at, wide, strong, glow }, grow) {
    if (this.eye[2] - z < CLOSE) return;
    this.glows.push({ at: [x + at[0] * grow, y + at[1] * grow, z], wide: wide * grow, strong, glow });
  }
}

/** stop: whose hour it is. where: the two words of the name, as in world.js. sights: what else there is, if it is known yet. place: the stop whose view it is, if that is another one. */
export function paint(
  canvas,
  stops,
  stop,
  { where = [], sights = null, slim = false, place = stop, easel, low = false } = {},
) {
  const wide = canvas.clientWidth;
  if (!wide || !canvas.clientHeight) return;
  const aspect = canvas.clientHeight / wide;
  const w = Math.max(
    1,
    Math.round(Math.min(low ? 440 : FINE, wide, Math.sqrt((low ? 185000 : 620000) / aspect))),
  );
  const h = Math.max(1, Math.round(w * aspect));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const flight = new Flight(stops, {});
  const u = stops.indexOf(place);
  const cam = flight.camera(u, w / h);
  const art = new Painting(w, h, cam, HOURS[stop], easel);
  const all = new Deck(flight, slim)
    .seen(cam.eye)
    .map((d) => ({ z: d.z, draw: () => art.sheet({ kind: d.kind, i: d.k }, d) }));
  const names = words.name.toUpperCase().split(' ');
  if (stop === 'name') where.forEach((o, i) => all.push({ z: o.at[2], draw: () => art.word(names[i], o) }));
  if (sights)
    all.push(...sights.things(u, cam).map((t) => ({ z: t.z + NEARER, draw: () => t.draw(art.tools, null) })));
  all.sort((a, b) => a.z - b.z).forEach((t) => t.draw());

  const g = canvas.getContext('2d');
  g.save();
  g.putImageData(art.easel.image, 0, 0);
  if (HOURS[stop].sky[0] < '#3') stars(g, w, art.line);
  for (const { at, wide: far, strong, glow: colour } of art.glows) {
    const [x, y, one] = art.spot(at);
    const most = Math.max(...colour);
    const c = colour.map((v) => Math.round((v / most) * 255)).join(' ');
    glow(g, [x, y], far * one * 1.4, `rgb(${c} / ${Math.min(0.85, strong)})`);
  }
  if (stop === 'end' && place === 'end') glory(g, w, h, art.line);
  g.restore();
  return art.easel;
}

/** The puffs of a changing cloud, eight numbers each, and smaller ones on every one of them. */
export function buds({ list, count }, put) {
  const r = dice(3);
  for (let i = 0; i < count; i++) {
    const [x, y, q, up, seen, heat, dark] = list.subarray(i * NUMBERS, i * NUMBERS + 7);
    if (seen < 0.3) continue;
    const tint = heat > 1 ? 2 : dark > 0.5 ? 1 : 0;
    put(x, y, (up + tint * LIFT) / DEEP, q, tint);
    if (tint) continue;
    for (let k = 0; k < BUDS; k++) {
      const a = r(0, Math.PI * 2);
      const c = r(0, 0.9);
      const s = Math.sqrt(1 - c * c) * q * 0.78;
      put(x + Math.cos(a) * s, y + Math.sin(a) * s, (up + c * q * 0.7) / DEEP, q * r(0.32, 0.55));
    }
  }
}

function stars(g, w, line) {
  const r = dice(7);
  g.fillStyle = '#dfe8ff';
  for (let i = 0; i < STARS; i++) {
    g.globalAlpha = r(0.15, 0.8);
    g.fillRect(r(0, w), line * r(0, 0.8), 1, 1);
  }
  g.globalAlpha = 1;
}

function glow(g, [x, y], r, colour) {
  const light = g.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, colour);
  light.addColorStop(1, 'rgb(0 0 0 / 0)');
  g.globalCompositeOperation = 'soft-light';
  g.fillStyle = light;
  for (let i = 0; i < 2; i++) g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = 'source-over';
}

/** The ring of colours round our shadow, and the shadow of the name in it. */
const RING = [
  ['#ffffff00', 0],
  ['#cfd6ff66', 0.12],
  ['#8fa6ff88', 0.34],
  ['#8ff0c888', 0.42],
  ['#fff0a088', 0.48],
  ['#ff9a8a99', 0.55],
  ['#9aa4ff33', 0.66],
  ['#a0f0d044', 0.82],
  ['#ffb0a044', 0.92],
  ['#ffffff00', 1],
];
function glory(g, w, h, line) {
  const r = Math.min(w, h) * 0.3;
  const [x, y] = [w * 0.5, line + (h - line) * 0.45];
  const ring = g.createRadialGradient(x, y, 0, x, y, r);
  for (const [c, at] of RING) ring.addColorStop(at, c);
  g.fillStyle = ring;
  g.globalCompositeOperation = 'hard-light';
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = 'multiply';
  g.strokeStyle = '#5a6796';
  g.lineCap = g.lineJoin = 'round';
  words.name
    .toUpperCase()
    .split(' ')
    .slice(0, 2)
    .forEach((word, row) => {
      const { wide, strokes } = strokesOf(word, 1);
      const k = Math.min((r * 0.86) / wide, r * 0.3);
      g.lineWidth = k * 0.2;
      g.beginPath();
      for (const s of strokes)
        s.forEach(([a, b], i) =>
          g[i ? 'lineTo' : 'moveTo'](x + a * k, y + r * (row * 0.3 - 0.02) - b * r * 0.24),
        );
      g.stroke();
    });
  g.globalCompositeOperation = 'source-over';
}
