/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: a village hall with a full house. Every talk has a painted backdrop, Fetch works the rope, and Botch does the talking.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { head, loaded } from '../faces.js';
import { backdrop, card, cloudy } from './paint.js';
import { ease, lay } from './puppets.js';

const STAGE = 0.92,
  AWAY = 4.1, // how far up a backdrop goes when it is not wanted
  PULL = 17, // poses for a change of backdrop
  TOP = { wide: [2.5, STAGE + 2.84, -0.35], phone: [1.62, STAGE + 2.84, -0.35] },
  SPOT = { wide: [-1.72, 2.02, 1], phone: [-1.12, 1.24, 0.8] }; // where the two stand, and how big they are
const BOTCH = {
  at: [-1.72, STAGE, -0.4],
  turn: 0.22,
  L: { at: [0.62, 1.06, 0.3], to: [0.6, 0.75, 0.1], back: [0.3, 0, 1], grip: true },
  R: { at: [-0.5, 0.92, 0.42], to: [-0.4, 0.7, 0.4], back: [0, -0.3, -1] },
};
// what a speaker does with their face and hands, a few poses each
const SAYS = [
  { mouth: 'grin', eyes: 'open', brows: [0.6, 0], head: [-0.04, 0.05, 0.06] },
  {
    mouth: 'o',
    eyes: 'open',
    brows: [0.9, 0.3],
    head: [-0.06, 0.12, -0.05],
    R: { at: [-0.62, 1.12, 0.36], to: [-0.5, 0.9, 0.2], back: [0, -0.2, -1] },
  },
  { mouth: 'flat', eyes: 'shut', brows: [0.1, 0], head: [0.08, 0, 0.02] },
  {
    mouth: 'grin',
    eyes: 'glad',
    brows: [0.9, 0],
    head: [-0.08, 0.02, 0.1],
    R: { at: [-0.68, 0.86, 0.3], to: [-0.9, 0.3, 0.3], back: [0, -0.6, -1] },
  },
  { mouth: 'whistle', eyes: 'open', look: [0.7, 0.2], brows: [0.7, 0.2], head: [0, 0.4, 0] },
];
const FETCH = {
  at: [1.9, STAGE, -0.28],
  turn: -0.3,
  sit: 1,
  eyes: 'open',
  head: [-0.1, 0.1, 0],
  tail: [0.4, 0.1],
};

export class Hall {
  static set = 'hall';
  static cast = ['botch', 'fetch'];
  static tones = ['#a3201f', '#d99a34', '#2b5f63'];
  static still = 0.5;
  static data() {
    return { talks: document.querySelectorAll('[data-place]').length };
  }
  constructor(film, root) {
    Object.assign(this, { film, root, n: 0, on: 0, from: 0, at: -1, clap: 0 });
    this.items = [...document.querySelectorAll('[data-place]')];
    this.drops = [];
    for (let i = 0, g; (g = root.getObjectByName(`drop${i}`)); i++) this.drops.push(g);
    this.low = this.drops[0].position.y;
    const paint = () =>
      this.drops.forEach((g, i) => {
        const { place = '', year = '' } = this.items[i]?.dataset ?? {};
        card(g.getObjectByName('cloth'), 768, 448, (x, w, h) =>
          backdrop(x, w, h, place, year, i, head, ...(film.phone ? [0.58, 0.5] : [0.72, 0.55])),
        );
      });
    paint();
    loaded.then(() => (paint(), (this.fresh = true)));
    this.rows = [0, 1, 2].map((i) => root.getObjectByName(`row${i}`));
    this.pointer = root.getObjectByName('pointer');
    this.rope = null;
    this.mark();
  }
  mark() {
    this.items.forEach((li, i) => li.toggleAttribute('data-on', i === this.on));
  }
  rig() {
    return {
      key: {
        at: [3.4, 5.6, 9.4],
        to: [-0.5, STAGE + 1.2, -0.8],
        size: 0.24,
        wide: 38,
        power: 230,
        tone: [1, 0.9, 0.72],
        far: 24,
      },
      rim: {
        at: [-3.4, 4.6, -2.9],
        to: [0.4, STAGE + 0.6, 0.4],
        size: 0.4,
        wide: 74,
        power: 40,
        tone: [0.5, 0.7, 1],
      },
      flame: { at: [0, STAGE + 0.24, 0.62], soft: 0.05, power: 1.9, tone: [1, 0.55, 0.24] },
      day: 0.62,
      sky: cloudy,
      fill: [0.03, 0.022, 0.022],
      heart: [0, 2.2, 0.6],
      reach: 5.2,
    };
  }
  view(cam, t, phone) {
    const k = smooth(0, 1, t);
    if (phone) {
      cam.fov = 40;
      cam.position.set(mix(0.5, -0.3, k), 2.6, mix(12.6, 11.4, k));
      cam.lookAt(0, 1.55, 0);
    } else {
      cam.fov = 30.2;
      cam.position.set(mix(0.6, -0.6, k), mix(2.3, 2.0, k), mix(11.4, 10.2, k));
      cam.lookAt(-1.86, 2.42, 0);
    }
    return { sharp: cam.position.distanceTo(new T.Vector3(-0.6, 2, -0.6)), open: 0.16, band: [188, 445, 8] };
  }
  next() {
    const n = this.drops.length;
    this.from = this.on;
    this.on = (this.on + 1) % n;
    this.at = 0;
    this.mark();
    this.film.sound.play('rope');
  }
  act(t, sure) {
    this.n++;
    const talk = Math.floor(clamp(t * 1.02) * 9), // the speaker goes on as the page does
      beat = this.n % 70,
      idle = beat > 56;
    let moved = sure || talk !== this.was || this.at >= 0 || idle || this.fresh;
    this.was = talk;
    this.fresh = false;
    if (!moved) return false;
    const a = this.at >= 0 ? this.at / PULL : 1;
    if (this.at >= 0 && ++this.at > PULL) {
      this.at = -1;
      this.clap = 12;
      this.film.sound.play('clap');
    }
    // one goes up into the dark, the next comes down too far and settles
    const down = a < 0.42 ? 0 : ease.over(clamp((a - 0.42) / 0.58));
    this.drops.forEach((g, i) => {
      const up = i === this.on ? 1 - down : i === this.from && a < 1 ? ease.slow(clamp(a / 0.45)) : 1;
      g.position.y = this.low + up * AWAY;
      g.rotation.z = i === this.on && a < 1 ? 0.03 * Math.sin(a * 22) * (1 - a) : 0;
      g.visible = up < 0.98;
    });
    if (idle && beat < 62) moved = true;
    const { botch, fetch } = this.film,
      pull = a < 1 ? Math.sin(clamp(a * 1.1) * Math.PI * 3) ** 2 * (1 - a * 0.4) : 0;
    let b = lay(BOTCH, SAYS[(talk + (idle ? 1 + Math.floor((beat - 56) / 7) : 0)) % SAYS.length]);
    if (a < 1)
      b = lay(
        b,
        a < 0.35
          ? { head: [-0.25, 0.5, 0.05], eyes: 'wide', mouth: 'o', look: [0.5, 0.8], brows: [1, 0.5] }
          : {
              head: [-0.3, 0.75, -0.05],
              body: [-0.12, 0.5, 0],
              eyes: 'open',
              mouth: 'wobble',
              look: [0.4, 0.8],
              brows: [1, 0.8],
            },
      );
    const [mine, theirs, size] = this.film.phone ? SPOT.phone : SPOT.wide;
    Object.assign(b, { at: [mine, STAGE, -0.4], size });
    botch.pose(b);
    // the pointer sits in Botch's fist
    botch.root.updateMatrixWorld(true);
    const { handL } = botch.parts;
    this.pointer.position.copy(handL.getWorldPosition(new T.Vector3()));
    this.pointer.rotation.set(0.25 - 0.3 * (a < 1), 0, -0.62 + 0.1 * Math.sin(talk * 2.3));
    this.pointer.translateY(-0.16);
    const f = lay(FETCH, {
      body: [-0.16 * pull, 0, 0.05 * pull],
      sway: [0, -0.16 * pull],
      head: [-0.45 - 0.25 * pull, 0.1, 0.08 * Math.sin(this.n)],
      ears: [0.4 * pull, -0.4 * pull],
      eyes: pull > 0.5 ? 'shut' : idle && beat > 60 && beat < 63 ? 'shut' : 'open',
      look: [-0.7, 0.3],
      frontL: [0.13, 0.62 + 0.2 * pull, 0.62, 0, -0.9],
      frontR: [-0.08, 0.86 - 0.24 * pull, 0.62, 0, -0.9],
      tail: [Math.sin(this.n * 1.2) * 0.4, 0.1],
    });
    Object.assign(f, { at: [theirs, STAGE, -0.28], size });
    fetch.pose(f);
    fetch.root.updateMatrixWorld(true);
    this.hang(fetch, pull);
    // the house claps, by hopping about on its benches
    if (this.clap > 0) this.clap--;
    this.rows.forEach((g, i) => {
      const c = this.clap ? Math.abs(Math.sin(this.clap * 1.3 + i * 1.1)) * 0.06 : 0;
      g.position.y = c;
      g.rotation.z = this.clap ? 0.012 * Math.sin(this.clap * 1.7 + i) : 0;
    });
    if (this.clap) moved = true;
    return true;
  }
  // the rope, from the pulley to four paws
  hang(fetch, pull) {
    this.rope ??= fetch.string(this.root, 0.026, '#d9c08c');
    const top = this.film.phone ? TOP.phone : TOP.wide;
    const at = ['frontR', 'frontL'].map((k) =>
      fetch.parts[k].getWorldPosition(new T.Vector3()).add(new T.Vector3(0.0, 0.04, 0.07)),
    );
    this.rope.bend([
      new T.Vector3(...top),
      new T.Vector3(top[0] - 0.12, 2.6, 0.05),
      at[0],
      at[1],
      new T.Vector3(at[1].x + 0.12, STAGE + 0.35, at[1].z + 0.1),
      new T.Vector3(at[1].x + 0.35 + pull * 0.2, STAGE + 0.03, at[1].z + 0.16),
      new T.Vector3(at[1].x + 0.62, STAGE + 0.03, at[1].z - 0.05),
    ]);
  }
}
