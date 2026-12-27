/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps: a shop on a cake stand. Botch turns the crank, the back of the shop goes by, and when the front comes round again it is
// another shop. The featured game brings tiles, and the lamp that Botch and Fetch swear is safe.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { apps } from '../apps.js';
import { head, loaded } from '../faces.js';
import { loops } from '../marks.js';
import { mechanism, prompt, Toy } from './toys.js';
import { guest, mixed, tiles } from '../words.js';
import { card } from './paint.js';
import { ease, lay, walk } from './puppets.js';

// The captions must follow the selector while the workshop is
// still making the shop, and before the stand has turned around.
const handle = document.querySelector('[data-do="fuse"]');
if (handle)
  apps.on(({ app }) => {
    const kind = mechanism(app);
    handle.textContent = kind ? prompt(kind, false) : 'Light the fuse';
  });

const TOP = 1.16,
  ROUND = 8, // poses for a turn of the stand
  CRANK = { wide: [2.02, 0.55], phone: [0.92, 1.75] },
  LESS = 0.78; // how much smaller Botch and Fetch are on a phone, so that nothing is hidden behind them
// wall, its second colour, the door, the awning. Shops take turns with these
const COATS = [
  ['#e25a1c', '#b83a10', '#1d6a68', '#c8412c'],
  ['#2b8a83', '#134f52', '#c8412c', '#e9b13c'],
  ['#e9b13c', '#b9761c', '#20303f', '#2b8a83'],
  ['#53688f', '#2c3a5c', '#e25a1c', '#efa335'],
  ['#a9354a', '#641a2c', '#e9b13c', '#2f5f86'],
];
const noon = (d, out) => out.setRGB(0.78 + 0.1 * d.y, 0.86 + 0.16 * d.y, 0.9 + 0.26 * d.y);

export class Shop {
  static set = 'shop';
  static cast = ['botch', 'fetch'];
  static tones = ['#8fc7bd', '#e25a1c', '#f3e6c6'];
  static still = 0.5;
  static data() {
    return {
      motions: apps.list.map(mechanism),
      tiles: tiles.map((t) => t.letter),
      marks: apps.list.map((a) => loops(a, 2.5)),
      guest,
    };
  }
  constructor(film, root) {
    Object.assign(this, {
      film,
      root,
      n: 0,
      on: apps.at,
      at: -1,
      d: 1,
      face: 0,
      bang: -1,
      count: 0,
      crank: 0,
    });
    const get = (name) => root.getObjectByName(name);
    this.parts = Object.fromEntries(
      ['turn', 'crank', 'sign', 'lamp', 'heart', 'lid', 'burst', 'puff', 'guest'].map((k) => [k, get(k)]),
    );
    this.marks = apps.list.map((_, i) => get(`mark${i}`));
    this.tools = apps.list.map((app) => {
      const kind = mechanism(app);
      return kind ? new Toy(get('toy-' + kind), kind) : null;
    });
    this.button = handle;
    this.tiles = tiles.map((_, i) => get(`tile${i}`));
    this.home = this.tiles.map((g) => g.position.clone());
    this.late = tiles.map((t) => t.late);
    // a paint job is a matter of what a piece of clay is made of
    this.coat = { wall: [], door: [], stripe: [] };
    root.traverse((o) => this.coat[o.userData.spec?.name]?.push(o));
    const { x, y, z } = this.parts.lamp.position;
    this.parts.burst.position.set(x, y + 0.5, z + 0.2);
    this.parts.puff.position.set(x, y + 0.2, z);
    this.wool = this.parts.puff.children.map((g) => ({ g, at: g.position.clone() }));
    this.sign = card(this.parts.sign, 1024, 192, (c, w, h) => this.write(c, w, h));
    loaded.then(() => (this.sign.again(), (this.fresh = true)));
    this.dress();
    this.off = apps.onFrame(({ d }) => this.swing(d));
  }
  gone() {
    this.off?.();
  }
  write(c, w, h) {
    c.fillStyle = '#22353f';
    c.fillRect(0, 0, w, h);
    const name = apps.list[this.on]?.name ?? '';
    let size = h * 0.7;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${size}px ${head}`;
    const wide = c.measureText(name).width;
    if (wide > w * 0.92) c.font = `800 ${(size *= (w * 0.92) / wide)}px ${head}`;
    c.fillStyle = '#c8412c';
    c.fillText(name, w / 2 + size * 0.045, h * 0.54 + size * 0.05);
    c.fillStyle = '#ffeec9';
    c.fillText(name, w / 2, h * 0.54);
  }
  // the shop for the app that is on now
  dress() {
    const [wall, second, door, stripe] = COATS[this.on % COATS.length],
      set = (o, tone, tone2) => {
        const u = o.material.uniforms;
        u.tone.value.set(tone);
        if (tone2) u.tone2.value.set(tone2);
      };
    this.coat.wall.forEach((o) => set(o, wall, second));
    this.coat.door.forEach((o) => set(o, door));
    this.coat.stripe.forEach((o) => set(o, stripe));
    this.marks.forEach((g, i) => (g.visible = i === this.on));
    const app = apps.list[this.on];
    this.tools.forEach((t) => {
      if (t) t.root.visible = false;
    });
    this.toy = this.tools[this.on];
    if (this.toy) this.toy.root.visible = true;
    const mine = !!app && !this.toy;
    if (this.button)
      this.button.textContent = this.toy
        ? prompt(this.toy.kind, this.toy.goal)
        : this.count
          ? this.button.dataset.again
          : 'Light the fuse';
    this.parts.lamp.visible = mine;
    if (this.parts.guest) this.parts.guest.visible = mine;
    this.tiles.forEach((g, i) => (g.visible = mine && (!this.late[i] || this.count > 0)));
    this.sign.again();
  }
  // Set the latest choice on the hidden side of the stand. Reversing
  // halfway through a turn should never bring a half-lit fuse with it.
  swing(d) {
    const { lamp, heart, lid, burst, puff } = this.parts;
    if (this.bang >= 0) {
      this.bang = -1;
      lamp.rotation.z = 0;
      heart.scale.setScalar(1);
      lid.position.y = 0.62;
      puff.visible = burst.visible = false;
      this.settle();
    }
    this.d = d;
    this.at = this.at < 0 ? 0 : Math.min(this.at, ROUND - this.at);
    this.started = performance.now() - this.at * 64;
    this.film.sound.play('turn');
    if (this.film.calm) {
      this.at = -1;
      this.on = apps.at;
      this.dress();
      this.fresh = true;
      this.film.redraw?.();
    }
  }
  fuse(button) {
    if (this.on !== apps.at || this.at >= 0) {
      this.on = apps.at;
      this.at = -1;
      this.dress();
    }
    if (this.toy) {
      this.toy.turn(this.film.calm);
      if (this.button) this.button.textContent = prompt(this.toy.kind, this.toy.goal);
      this.fresh = true;
      this.film.sound.play('clack');
      return;
    }
    if (this.bang >= 0 || this.at >= 0) return;
    this.button = button;
    if (this.film.calm) {
      this.again();
      this.count++;
      this.dress();
      this.settle();
      this.fresh = true;
    } else this.bang = 0;
    this.film.sound.play('fuse');
  }
  // once the smoke has gone the button offers another
  again() {
    if (this.button?.dataset.again) this.button.textContent = this.button.dataset.again;
  }
  press(hand, hit) {
    for (let o = hit.object; o; o = o.parent) {
      if (o.name === 'lamp' || o.name.startsWith('toy-'))
        return (this.fuse(document.querySelector('[data-do="fuse"]')), true);
      if (o.name === 'crank') return (apps.next(), true);
    }
    return false;
  }
  rig(phone) {
    return {
      key: {
        at: [-5.4, 8.6, 8.4],
        to: [0, 1.7, 0],
        size: 0.8,
        wide: phone ? 40 : 46,
        power: 300,
        tone: [1, 0.93, 0.8],
        far: 30,
      },
      rim: {
        at: [5.8, 5.2, -4.2],
        to: [0, 1.8, 0],
        size: 0.9,
        wide: 56,
        power: 60,
        tone: [1, 0.8, 0.6],
        far: 20,
      },
      flame: { at: [-0.42, TOP + 1.1, 0.12], soft: 0.08, power: 0.55, tone: [1, 0.62, 0.3], own: true },
      day: 1.05,
      sky: noon,
      fill: [0.05, 0.055, 0.055],
      heart: [0, 1.5, -1],
      reach: 6,
    };
  }
  view(cam, t, phone) {
    const k = smooth(0, 1, t);
    if (phone) {
      cam.fov = 38;
      cam.position.set(mix(-0.7, 0.5, k), 3.3, 15.2);
      cam.lookAt(0, 0.5, 0);
    } else {
      cam.fov = 27;
      cam.position.set(mix(-1.9, 0.3, k), mix(3.0, 2.6, k), 14.6);
      cam.lookAt(-0.85, 1.86, 0);
    }
    return { sharp: cam.position.distanceTo(new T.Vector3(0, 1.9, 0.6)), open: 0.122, band: [116, 526, 14] };
  }
  // tiles go where the last bang put them
  settle() {
    const to = this.count ? mixed(this.count - 1) : tiles.map((t) => t.i);
    to.forEach((tile, place) => this.tiles[tile].position.copy(this.home[place]));
    this.tiles.forEach((g) => g.rotation.set(0, 0, 0));
  }
  act(t, sure) {
    this.n++;
    const beat = this.n % 58,
      idle = beat > 48;
    if (sure && this.at < 0 && this.on !== apps.at) {
      this.on = apps.at;
      this.dress();
    }
    if (this.toy?.moving) {
      this.toy.step();
      this.fresh = true;
    }
    if (!sure && this.at < 0 && this.bang < 0 && !idle && !this.fresh && !this.last) return false;
    this.fresh = false;
    this.last = idle || this.at >= 0 || this.bang >= 0;
    const { turn, crank, burst, puff, lamp, heart, lid } = this.parts;
    // once round
    let a = 1;
    if (this.at >= 0) {
      this.at = Math.min(ROUND, Math.max(this.at + 1, Math.floor((performance.now() - this.started) / 64)));
      a = this.at / ROUND;
      if (a >= 0.42 && this.on !== apps.at) {
        this.on = apps.at;
        this.dress();
      }
      if (a >= 1) this.at = -1;
    }
    const q = a >= 1 ? 1 : ease.over(a) * 0.35 + ease.slow(a) * 0.65;
    turn.rotation.y = a >= 1 ? 0 : -this.d * q * Math.PI * 2;
    crank.rotation.z = a >= 1 ? 0 : -this.d * q * Math.PI * 6;
    // the bang: a shiver, a star for two poses, and cotton wool for ten
    const b = this.bang;
    if (b >= 0) {
      const shiver = b < 9 ? Math.sin(b * 2.6) * 0.02 * b : 0;
      lamp.rotation.z = shiver;
      heart.scale.setScalar(b < 9 ? 1 + b * 0.12 : 0.4 + 0.6 * clamp((b - 12) / 8));
      lid.position.y = 0.62 + (b > 8 && b < 15 ? 0.9 * Math.sin(((b - 8) / 7) * Math.PI) : 0);
      burst.visible = b === 9 || b === 10;
      burst.scale.setScalar(b === 9 ? 0.75 : 1.15);
      burst.rotation.z = b;
      const p = clamp((b - 10) / 13);
      this.wool.forEach(({ g, at }, i) => {
        g.visible = b > 10 && b < 24;
        const s = Math.sin(clamp(p * 1.1) * Math.PI) ** 0.6 * (0.7 + 0.12 * i);
        g.scale.setScalar(Math.max(0.01, s));
        g.position
          .copy(at)
          .multiplyScalar(0.5 + p * 1.1)
          .setY(at.y * (0.4 + p) + p * 0.9);
        g.rotation.z = p * 2 + i;
      });
      puff.visible = true;
      if (b === 9) {
        this.film.sound.play('bang');
        this.count++;
        this.from = this.tiles.map((g) => g.position.clone());
        this.to = [];
        mixed(this.count - 1).forEach((tile, place) => (this.to[tile] = this.home[place]));
      }
      if (b > 9) {
        const k = clamp((b - 10) / 9);
        this.tiles.forEach((g, i) => {
          const s = clamp(k * 1.25 - i * 0.04);
          g.visible = true;
          g.position.lerpVectors(this.from[i], this.to[i], ease.slow(s));
          g.position.y += Math.sin(s * Math.PI) * (0.9 + 0.2 * (i % 3));
          g.rotation.z = s < 1 ? (i % 2 ? 1 : -1) * s * 6.283 : 0;
          g.rotation.x = s < 1 ? s * 6.283 * (i % 3 ? 0 : 1) : 0;
        });
        if (b === 19) this.film.sound.play('clack');
      }
      if (++this.bang > 25) {
        this.bang = -1;
        this.settle();
        this.again();
      }
    }
    if (this.parts.guest?.visible) {
      const g = this.parts.guest,
        beside = this.film.phone
          ? (this.home[0]?.x ?? 0) - 0.2 - ((this.home[1]?.x ?? 0.34) - (this.home[0]?.x ?? 0)) / 2
          : (this.home.at(-1)?.x ?? 0) + 0.42;
      g.position.set(beside, TOP, 1.45);
      g.rotation.set(
        0,
        -0.35 + (idle ? 0.5 * Math.sin(this.n * 1.6) : 0),
        b > 9 && b < 18 ? 0.2 * Math.sin(b * 2) : 0,
      );
      if (b > 9 && b < 17) g.position.y += 0.35 * Math.sin(((b - 9) / 8) * Math.PI);
    }
    this.play(a, b, beat, idle);
    return true;
  }
  play(a, b, beat, idle) {
    const phone = this.film.phone,
      [cx, cz] = phone ? CRANK.phone : CRANK.wide,
      { crank } = this.parts;
    crank.updateMatrixWorld(true);
    const grip = new T.Vector3(0, 0.27, 0.46).applyMatrix4(crank.matrixWorld),
      busy = a < 1;
    let p = {
      at: phone ? [cx + 0.6, 0, cz + 0.42] : [cx + 1.02, 0, cz + 0.62],
      size: phone ? LESS : 1,
      turn: -0.62,
      up: 0.46 + (busy ? 0.05 * Math.sin(crank.rotation.z) : 0),
      body: [busy ? 0.14 : 0.04, 0.1, busy ? 0.08 * Math.sin(crank.rotation.z) : 0],
      head: [0.02, phone ? 0.5 : 0.35, 0.06],
      look: [-0.4, 0.3],
      eyes: 'open',
      mouth: 'smirk',
      brows: [0.5, 0],
      R: {
        at: grip.toArray(),
        set: true,
        grip: true,
        to: [-0.5, 0, -0.4],
        back: [0, 1, 0.3],
        out: [0.3, -0.7, 0.6],
      },
      L: { at: [0.5, 0.5, 0.24] },
      l: [0.24, 0.1, 0.12, 0.3],
      r: [-0.2, 0.1, -0.1, -0.1],
    };
    if (busy)
      p = lay(p, {
        mouth: a < 0.5 ? 'flat' : 'whistle',
        eyes: a < 0.3 ? 'shut' : 'open',
        brows: [-0.2, -0.4],
        squash: 0.96,
      });
    else if (b >= 0 && b < 9)
      p = lay(p, { eyes: 'wide', mouth: b < 5 ? 'grin' : 'wobble', brows: [1, 0.6], head: [0, 0.55, 0.1] });
    else if (b >= 9 && b < 17)
      p = lay(p, {
        eyes: 'shut',
        mouth: 'o',
        head: [-0.2, -0.1, -0.25],
        body: [-0.2, 0, -0.1],
        squash: 0.9,
        L: { at: [0.1, 1.15, 0.6], to: [-0.4, 0.8, 0], back: [0, 0, 1] },
      });
    else if (b >= 17)
      p = lay(p, {
        eyes: 'glad',
        mouth: 'grin',
        brows: [1, 0.2],
        L: { at: [0.6, 1.3, 0.1], to: [0.3, 1, 0], back: [0, 0, -1] },
      });
    else if (idle)
      p = lay(
        p,
        beat < 51 ? { eyes: 'shut' } : { head: [-0.12, 0.1, -0.12], look: [0.3, 0.6], mouth: 'whistle' },
      );
    this.film.botch.pose(p);
    const run = busy ? Math.sin(this.n * 1.9) : 0;
    let f = {
      at: [-2.75, 0, 1.55],
      turn: 0.85,
      body: [-0.62, 0, 0.05 * run],
      up: 0.08 + 0.03 * Math.abs(run),
      // up on two legs, paws on the plate, helping
      frontL: [0.17, 0.95, 0.62 + 0.1 * run, 0],
      frontR: [-0.17, 0.95, 0.62 - 0.1 * run, 0],
      backL: [0.17, 0.05 + 0.06 * Math.max(0, run), -0.2, 0],
      backR: [-0.17, 0.05 + 0.06 * Math.max(0, -run), -0.16, 0],
      head: [-0.16, 0.1, 0.06],
      look: [0.5, 0.5],
      eyes: 'open',
      ears: [0.2 * run, -0.3 * run],
      mouth: busy ? 'open' : 'shut',
      tail: [Math.sin(this.n * 1.5) * (idle || busy ? 0.6 : 0.2), 0.1],
    };
    // a phone has no room beside the stand: there Fetch trots along under it
    if (phone)
      f = {
        ...f,
        at: [-0.82, 0, 2.6],
        size: LESS,
        turn: 0.55,
        ...walk(this.n * (busy ? 0.17 : 0)),
        head: [-0.34, 0.1, 0.05],
      };
    if (b >= 0 && b < 9) f = lay(f, { eyes: 'wide', ears: [0.6, -0.4] });
    if (b >= 9 && b < 18)
      f = {
        ...f,
        body: [0, 0, 0],
        up: -0.12,
        frontL: [0.2, 0.05, 0.44, 0.2],
        frontR: [-0.2, 0.05, 0.44, -0.2],
        head: [0.4, 0, 0],
        eyes: 'shut',
        ears: [-0.9, 0.2],
        mouth: 'shut',
      };
    if (idle && !busy && beat > 54 && b < 0) f = lay(f, { eyes: 'shut' });
    this.film.fetch.pose(f);
  }
}
