/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writing: Botch types, Fetch reads along. What comes out of the machine is the newest post's own title, a letter for every
// key (on a page of the blog, the title of that page), and the list of posts lies on the paper as real words (see sheets, and page.js).
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { body, loaded } from '../faces.js';
import { card, wash } from './paint.js';
import { lay } from './puppets.js';

const WIDE = 3,
  FLAT = 1.24, // from here on the paper lies on the table
  LINE = 30; // letters to a line
const BOTCH = {
  at: [0, 0, -1.86],
  up: 0.5,
  body: [0.12, 0, 0],
  head: [0.22, 0, 0],
  look: [0, -0.5],
  L: { at: [0.36, 0.7, 0.86], to: [-0.1, -0.7, 0.7], back: [0.2, 0.9, 0.5], out: [1, -0.1, -0.3] },
  R: { at: [-0.36, 0.7, 0.86], to: [0.1, -0.7, 0.7], back: [-0.2, 0.9, 0.5], out: [-1, -0.1, -0.3] },
};
const rainy = (d, out) => {
  const side = clamp(-d.z * 0.9 + 0.1),
    up = clamp(d.y);
  return out.setRGB(
    0.24 + 0.5 * side + 0.2 * up,
    0.3 + 0.62 * side + 0.24 * up,
    0.34 + 0.72 * side + 0.28 * up,
  );
};

export class Desk {
  static set = 'desk';
  static cast = ['botch', 'fetch'];
  static tones = ['#2c7a78', '#efe5c9', '#c8412c'];
  static still = 0.5;
  constructor(film, root) {
    Object.assign(this, { film, root, n: 0, typed: 0, hit: 0, bell: 0 });
    for (const k of ['carriage', 'arm']) this[k] = root.getObjectByName(k);
    this.title =
      (document.querySelector('.writing [data-title]') ?? document.querySelector('h1'))?.textContent.trim() ??
      '';
    const paint = (x, w, h) => this.type(x, w, h);
    this.paper = card(root.getObjectByName('sheet'), 1024, 1150, paint);
    loaded.then(() => (this.paper.again(), (this.fresh = true)));
  }
  // which line and column a letter goes to. A machine like this one can't break words
  place(i) {
    if (!this.places) {
      let line = 0,
        column = 0;
      this.places = this.title.split(/(?<= )/).flatMap((word) => {
        if (column + word.trimEnd().length > LINE) {
          line++;
          column = 0;
        }
        return [...word].map(() => [line, column++]);
      });
    }
    return this.places[Math.max(0, i)] ?? [0, 0];
  }
  // what has been typed so far, where the paper comes over the top towards us
  type(x, w, h) {
    x.fillStyle = '#efe5c9';
    x.fillRect(0, 0, w, h);
    wash(
      x,
      w,
      h,
      [
        [0, '#efe5c9'],
        [0.5, '#f1e8ce'],
        [1, '#efe5c9'],
      ],
      { seed: 3, thick: 0.05, wild: 0.4 },
    );
    const size = w * 0.034;
    x.font = `700 ${size}px ${body}`;
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    x.fillStyle = '#2a2630';
    const said = this.title.slice(0, this.typed);
    const now = this.place(this.typed - 1)[0];
    [...said].forEach((c, i) => {
      const [line, column] = this.place(i),
        y = h * 0.66 + (line - now) * size * 1.9,
        a = Math.sin(i * 12.9 + c.charCodeAt(0));
      x.globalAlpha = 0.75 + 0.2 * a;
      x.fillText(c, w * 0.1 + (column + 0.5) * w * 0.0267, y + a * 2.5);
    });
    x.globalAlpha = 1;
  }
  rig(phone) {
    return {
      key: {
        at: [phone ? 1.05 : 1.95, 1.72, -0.7],
        to: [0.2, 0, phone ? 1.8 : 1.5],
        size: 0.12,
        wide: 74,
        power: 15,
        tone: [1, 0.72, 0.42],
        far: 12,
      },
      rim: {
        at: [-4.4, 5.4, -2.6],
        to: [0, 0.4, 0.8],
        size: 1.1,
        wide: 56,
        power: 95,
        tone: [0.62, 0.84, 1],
        far: 20,
      },
      day: 0.8,
      sky: rainy,
      fill: [0.03, 0.036, 0.04],
      heart: [0, 0.8, 0.4],
      reach: 6,
    };
  }
  view(cam, t, phone) {
    const k = smooth(0, 1, t);
    if (phone) {
      cam.fov = 41.1;
      cam.position.set(0, 8.65, mix(6.95, 6.8, k));
      cam.lookAt(0, 0.09, 2.54);
    } else {
      // A higher, more perpendicular view keeps the furthest line legible.
      cam.fov = 32;
      cam.position.set(mix(0.23, 0.04, k), 5.6, mix(5.6, 5.3, k));
      cam.lookAt(0.02, 0.17, 1.95);
    }
    return {
      sharp: cam.position.distanceTo(new T.Vector3(0, 0.4, phone ? 0.9 : 0.6)),
      open: phone ? 0.075 : 0.04,
      band: [48, 724, 4],
    };
  }
  // where the list of posts lies: the corners of the paper, top left, top right, bottom right, bottom left
  sheets(phone) {
    const x = WIDE / 2 - 0.06,
      from = FLAT,
      to = phone ? 5.6 : 4.3;
    return {
      posts: [
        [-x, 0.02, from],
        [x, 0.02, from],
        [x, 0.02, to],
        [-x, 0.02, to],
      ],
    };
  }
  key() {
    if (this.typed >= this.title.length) {
      this.typed = 0;
      this.bell = 14;
      this.film.sound.play('bell');
    } else {
      do this.typed++;
      while (this.title[this.typed - 1] === ' ' && this.typed < this.title.length);
      if (this.place(this.typed)[0] > this.place(this.typed - 1)[0]) {
        this.bell = 8;
        this.film.sound.play('bell');
      }
    }
    this.hit = 3;
    this.hand = this.hand === 'L' ? 'R' : 'L';
    this.film.sound.play('key', { pan: 0.2 * Math.sin(this.typed) });
  }
  press(hand, hit) {
    let o = hit.object;
    while (o && o.name !== 'machine') o = o.parent;
    if (o) this.key();
    return !!o;
  }
  act(t, sure) {
    this.n++;
    const stroke = Math.floor(t * 46);
    if (sure)
      this.typed = Math.max(this.typed, Math.min(this.title.length, Math.floor(this.title.length * 0.55)));
    else if (stroke !== this.was && this.was !== undefined) this.key();
    this.was = stroke;
    const beat = this.n % 80,
      idle = beat > 68;
    if (!sure && !this.hit && !this.bell && !idle && !this.fresh && !this.rest) return false;
    this.fresh = false;
    this.rest = this.hit > 0 || this.bell > 0 || idle; // and one more, for hands to come to rest in
    if (this.hit === 3 || sure || this.bell) this.paper.again();
    const down = [0, 0.35, 1, 0.7][this.hit],
      at = this.place(this.typed - 1)[1],
      ding = this.bell ? Math.sin((this.bell / 14) * Math.PI) : 0;
    this.carriage.position.x = 0.36 - at * 0.024 + (this.hit ? 0.008 : 0);
    this.carriage.rotation.z = 0.015 * ding * Math.sin(this.bell * 3);
    this.arm.rotation.x = -1.1 + 1.0 * down;
    if (this.hit) this.hit--;
    if (this.bell) this.bell--;
    const k = this.hand ?? 'L',
      other = k === 'L' ? 'R' : 'L',
      s = k === 'L' ? 1 : -1,
      reach = 0.12 + 0.3 * Math.abs(Math.sin(this.typed * 2.7));
    let b = lay(BOTCH, {
      [k]: { at: [s * reach, 0.76 - 0.2 * down, 0.84 + 0.1 * Math.sin(this.typed * 1.9)] },
      [other]: {
        at: [-s * (0.42 + 0.14 * down), 0.84 + 0.62 * down, 0.76 - 0.2 * down],
        to: down > 0.3 ? [s * 0.3, 0.5, 0.7] : [s * 0.1, -0.7, 0.7],
      },
      head: [0.24 - 0.05 * down, -s * 0.1, s * 0.05 * down],
      squash: 1 - 0.03 * down,
      look: [0.4 * Math.sin(this.typed * 2.7), -0.7],
      mouth: ['flat', 'smirk', 'whistle'][Math.floor(this.typed / 7) % 3],
      eyes: 'open',
      brows: [0.2 + 0.4 * down, 0.1],
    });
    if (idle && !this.bell)
      b = lay(
        b,
        beat < 71
          ? { eyes: 'shut', head: [0.1, 0, 0] }
          : {
              eyes: 'open',
              head: [-0.12, 0.1, 0.12],
              look: [0.8, 0.9],
              mouth: 'whistle',
              brows: [0.9, 0.2],
              R: { at: [-0.2, 1.16, 0.62], to: [0.3, 0.9, 0.2], back: [0, 0.2, 1] },
            },
      );
    if (this.bell)
      b = lay(b, {
        eyes: 'glad',
        mouth: 'grin',
        head: [-0.1, 0, 0.08 * Math.sin(this.bell * 1.6)],
        brows: [1, 0.2],
      });
    this.film.botch.pose(b);
    const read = (at / LINE) * 2 - 1,
      phone = this.film.phone;
    this.film.fetch.pose({
      at: phone ? [-1.32, 0, -1.72] : [2.32, 0, 1.55],
      turn: phone ? 0.35 : -1.15,
      size: phone ? 0.95 : 1,
      sit: phone ? 0 : 1,
      body: phone ? [-0.75, 0, 0] : [0, 0, 0],
      up: phone ? 0.12 : 0,
      head: this.bell
        ? [-0.3, phone ? 0.2 : -0.75, 0.12]
        : phone
          ? [0.3, 0.3 + read * 0.1, 0.05]
          : [0.42, 0.25 - read * 0.28, -0.08],
      look: [phone ? 0 : -read * 0.8, this.bell ? 0.6 : -0.7],
      eyes: this.bell ? 'wide' : idle && beat > 74 && beat < 77 ? 'shut' : 'open',
      ears: this.bell ? [0.9, -0.7] : [0.1 * down, 0],
      mouth: this.bell ? 'open' : 'shut',
      ...(phone
        ? {
            frontL: [0.16, 0.66, 0.6, 0],
            frontR: [-0.16, 0.66, 0.6, 0],
            backL: [0.18, 0.05, -0.2, 0],
            backR: [-0.18, 0.05, -0.16, 0],
          }
        : {}),
      tail: [Math.sin(this.n * 1.3) * (this.bell ? 0.8 : 0.2), 0.1],
    });
    return true;
  }
}
