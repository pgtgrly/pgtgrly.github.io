/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, at dusk in the yard. Four letters hold up a ruler and six more stand on it, and at the two ends, where there is
// nothing under it, Botch and Fetch help. Press on a letter: it gives, and everything above it has to cope.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { card, dusk } from './paint.js';
import { score } from './puppets.js';

const GIVE = [0.84, 0.66, 0.6, 0.62, 0.86, 1.1, 1.13, 1.02, 0.96, 0.98, 1.01, 1]; // how tall a pressed letter is, pose by pose
const DOWN = 8; // blur and shadows need to know how far the set goes
// how the ruler tips while the page scrolls
const TIP = score([
  [0, { tip: 0, sink: 0 }],
  [0.16, { tip: 0.012 }],
  [0.3, { tip: -0.05, sink: 0.1 }, 'slow'],
  [0.42, { tip: 0.055, sink: 0.04 }, 'over'],
  [0.56, { tip: -0.022, sink: 0.02 }, 'over'],
  [0.7, { tip: 0, sink: 0 }, 'over'],
  [1, { tip: 0, sink: 0 }],
]);
const evening = (d, out) => {
  const up = clamp(d.y),
    west = clamp(-d.z * 0.8 + 0.1) * (1 - up);
  return out.setRGB(
    0.12 + 0.75 * west + 0.1 * up,
    0.17 + 0.4 * west + 0.18 * up,
    0.32 + 0.22 * west + 0.36 * up,
  );
};

export class Yard {
  static set = 'yard';
  static cast = ['botch', 'fetch'];
  static tones = ['#e25a1c', '#efa335', '#2b8a83'];
  static still = 0;
  static data() {
    return {
      rows: document.querySelector('h1').textContent.trim().toUpperCase().split(/\s+/),
      high: 0,
    };
  }
  constructor(film, root) {
    Object.assign(this, { film, root, n: 0, idle: 0 });
    this.plank = root.getObjectByName('plank');
    this.moon = root.getObjectByName('moon');
    this.letters = [];
    for (let i = 0, g; (g = root.getObjectByName(`letter${i}`)); i++) {
      this.letters.push({ g, x: g.position.x, y: g.position.y, low: g.position.y < 0.5, at: null, give: 1 });
      g.traverse((o) => ((o.userData.letter = i), o.layers.set(2)));
    }
    this.plank.traverse((o) => o.layers.set(o.userData.ghost ? 1 : 2));
    this.high = this.plank.position.y - 0.065;
    this.stacked = this.high > 2.3;
    this.side = this.plank.children[0].geometry.boundingBox ?? null;
    card(root.getObjectByName('sky'), 1024, 640, dusk);
    this.plank.children[0].geometry.computeBoundingBox();
    this.side = this.plank.children[0].geometry.boundingBox.max.x - 0.72;
    this.stand = this.stacked ? 1.65 : 0; // Botch and Fetch are too short to help, so they stand on tins
    this.box = this.stacked ? 2.18 : 0.53;
  }
  rig() {
    return {
      key: {
        at: [-7.5, 8.5, 11],
        to: [0, 1.8, 0],
        size: 1.3,
        wide: 48,
        power: 330,
        tone: [1, 0.76, 0.5],
        far: 40,
      },
      rim: {
        at: [-3.5, 9, -9],
        to: [0.5, 1.8, 0],
        size: 1,
        wide: 66,
        power: 130,
        tone: [1, 0.7, 0.62],
        far: 34,
      },
      flame: { at: [4.6, 1.75, -6.2], soft: 0.06, power: 5, tone: [1, 0.52, 0.18] },
      day: 0.95,
      sky: evening,
      fill: [0.02, 0.024, 0.04],
      heart: [0, 1.6, -3],
      reach: DOWN,
    };
  }
  view(cam, t, phone) {
    const k = smooth(0, 1, t);
    if (phone) {
      cam.fov = 35.2;
      cam.position.set(mix(-0.7, 0.5, k), mix(2.9, 2.5, k), 28);
      // the front edge of the lawn always comes to the same height
      const up = Math.atan2(-cam.position.y, 23.4) + Math.atan(0.439 * Math.tan((17.6 * Math.PI) / 180));
      cam.lookAt(0.05, cam.position.y + 28 * Math.tan(up), 0);
    } else {
      cam.fov = 27;
      cam.position.set(mix(-2.2, 1.6, k), mix(1.75, 2.3, k), 16.6);
      cam.lookAt(mix(-0.1, 0.1, k), 2.15, 0);
    }
    this.moon.visible = phone ? innerHeight / innerWidth > 1.95 : innerHeight > 480; // in a short window it would hang behind the links
    return { sharp: cam.position.distanceTo(new T.Vector3(0, 2, 0.2)), open: 0.3, band: [211, 624, 98] };
  }
  squash() {
    const n = (this.last = ((this.last ?? 1) + 3) % this.letters.length);
    this.give(n);
  }
  // the one that is pressed goes right down, and it runs along the row to the others
  give(n) {
    const { x, low } = this.letters[n];
    for (const l of this.letters) {
      const far = Math.abs(l.x - x);
      if (l.low === low && far && l.at === null)
        Object.assign(l, { at: -1 - Math.ceil(far / 1.6), hard: 0.8 / (1 + far * 0.45) });
    }
    Object.assign(this.letters[n], { at: 0, hard: 1 });
    this.film.sound.play('squash', { pan: this.letters[n].x * 0.1 });
  }
  press(hand, hit) {
    const n = hit.object.userData.letter;
    if (n === undefined) return false;
    this.film.dent(hit, 0.19, 0.1);
    this.give(n);
    return true;
  }
  act(t, sure) {
    const tk = Math.round(t * 48) / 48;
    let moved = sure || tk !== this.t;
    this.t = tk;
    this.n++;
    for (const l of this.letters) {
      if (l.at === null) continue;
      l.give = 1 + ((GIVE[l.at] ?? 1) - 1) * l.hard;
      if (++l.at >= GIVE.length) l.at = null;
      moved = true;
    }
    // now and then somebody's knees give a little
    if (++this.idle > 52) {
      moved = true;
      if (this.idle > 62) this.idle = 0;
    }
    const shake =
      this.idle > 52 ? Math.sin((this.idle - 52) * 1.5) * 0.5 ** ((this.idle - 52) / 4) * 0.014 : 0;
    if (!moved) return false;
    // what is under the ruler decides how it lies
    const low = this.letters.filter((l) => l.low),
      wide = low.reduce((s, l) => s + l.x * l.x, 0),
      drop = low.map((l) => this.high * (1 - l.give)),
      s = TIP(tk),
      top = this.letters.filter((l) => !l.low), // the row that stands on it presses too, where it is pressed
      press = top.reduce((a, l) => a + 1 - l.give, 0),
      lean = top.reduce((a, l) => a + (1 - l.give) * l.x, 0) * -0.03,
      tip = s.tip + shake + lean + (low.reduce((a, l, i) => a + drop[i] * l.x, 0) / wide) * -0.55,
      sink = s.sink + (drop.reduce((a, d) => a + d, 0) / low.length) * 0.8 + press * 0.16,
      y = this.high + 0.065 - sink;
    this.plank.position.y = y;
    this.plank.rotation.z = tip;
    const on = (x) => y + Math.tan(tip) * x;
    for (const l of this.letters) {
      if (l.low) {
        const h = clamp((on(l.x) - 0.065) / this.high, 0.5, 1.2);
        l.g.scale.set(1 / Math.sqrt(h), h, 1 / Math.sqrt(h));
        l.g.rotation.z = tip * -0.3;
      } else {
        const g = l.give;
        l.g.position.set(l.x - tip * 1.2, on(l.x) + 0.06, 0);
        l.g.scale.set(1 / Math.sqrt(g), g, 1 / Math.sqrt(g));
        l.g.rotation.z = tip * 1.5;
      }
    }
    this.hold(on, tip, sink);
    return true;
  }
  // the two at the ends, each with a hand or a head under the ruler
  hold(on, tip, sink) {
    const { botch, fetch } = this.film,
      x = this.side,
      left = on(-x) - 0.065,
      right = on(x) - 0.065,
      up = left - this.stand - 1.665,
      hard = clamp((0.315 - up) * 7 + Math.abs(tip) * 6),
      soft = clamp((up - 0.36) * 9);
    botch.pose({
      at: [-x, this.stand, 0.1],
      turn: 0.16,
      up: clamp(up, 0.16, 0.5),
      body: [0, 0, -0.05],
      head: [-0.02, 0.1, tip * 1.2],
      squash: clamp(1 - hard * 0.06, 0.8, 1),
      eyes: hard > 0.75 ? 'shut' : soft > 0.5 ? 'wide' : 'open',
      look: [0.5, 0.7],
      brows: hard > 0.45 ? [-0.6, -0.9] : [0.5, 0.5],
      mouth: hard > 0.75 ? 'frown' : hard > 0.2 || soft > 0.5 ? 'wobble' : 'smirk',
      L: {
        at: [-x + 0.78, on(-x + 0.78) - 0.1, 0.18],
        to: [0.5, 0.1, 0.85],
        back: [0, -1, 0.1],
        out: [1, -0.4, -0.2],
        set: true,
      },
      R: {
        at: [-x - 0.7, on(-x - 0.7) - 0.1, 0.2],
        to: [-0.5, 0.1, 0.85],
        back: [0, -1, 0.1],
        out: [-1, -0.4, -0.2],
        set: true,
      },
      l: [0.26, 0.1, 0.1, 0.4],
      r: [-0.26, 0.1, 0.08, -0.4],
    });
    const free = right - this.box - 1.335;
    fetch.pose({
      at: [x + 0.05, this.box, 0.12],
      turn: -0.62,
      up: clamp(free, -0.16, 0.1),
      head: [-0.06, 0.12, 0.06 + tip],
      eyes: free < -0.09 ? 'shut' : 'open',
      look: [-0.4, 0.8],
      ears: [0.5, -0.3],
      mouth: free < -0.05 ? 'open' : 'shut',
      frontL: [0.15, 0.05, 0.2, 0.1],
      frontR: [-0.15, 0.05, 0.24, -0.1],
      backL: [0.17, 0.05, -0.2, 0.1],
      backR: [-0.17, 0.05, -0.16, -0.1],
      tail: [Math.sin(this.n * 0.9) * (sink > 0.05 ? 0.2 : 0.6), 0.1],
    });
  }
}
