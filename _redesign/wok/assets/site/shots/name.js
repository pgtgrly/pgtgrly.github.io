/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// First shot: the name as real noodles, thrown up over the wok. Scrolling on lets it all fall in; the button pulls the dough again.
import * as T from '../kit/three.min.js';
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { Bits } from '../wok/bits.js';
import { throwName } from '../wok/name.js';
import { short } from '../page.js';
import { WOK, inside } from '../wok/pan.js';
import { Bundle } from '../wok/strands.js';
import { steam } from '../wok/air.js';
import words from '../words.js';

const PULL = 6.2; // seconds the dough takes, from one rope to the throw
const FOLDS = 6;
const [first, last] = words.name.toUpperCase().split(' ');
const WIDE = [
  { text: first, x: 0, y: 22.9, height: 10.4, wide: 46 },
  { text: last, x: -7.6, y: 9.7, height: 10.8, wide: 30.5 },
];
const TALL = [
  { text: first, x: 0, y: 30.6, height: 8.8, wide: 27.5 },
  { text: last, x: 0, y: 15.5, height: 11.6, wide: 24.5 },
];
const BALL = (WOK.rim ** 2 + WOK.deep ** 2) / (2 * WOK.deep);
const floorAt = (d) => BALL - WOK.deep - Math.sqrt(Math.max(BALL * BALL - d * d, 1));

export class Name {
  constructor(stall) {
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.pulling = -1;
    this.bits = new Bits(stall.eye);
    this.oil = new Bits(stall.eye);
    this.group.add(this.bits.group, this.oil.group);
    this.group.add(
      steam({ x: 14, y: 14, z: -9, w: 58, h: 52, thick: 0.8, seed: 2, lean: 0.8 }),
      steam({ x: -22, y: 12, z: -7, w: 40, h: 46, thick: 0.7, seed: 8, lean: -0.5 }),
      steam({ x: 21, y: 6, z: 7, w: 30, h: 30, thick: 0.3, seed: 5, lean: 0.4, scale: 1.6 }),
    );
  }
  // letters are made for the shape of the window, so this runs again when that changes
  build(phone) {
    if (this.phone === phone && this.air) return;
    this.phone = phone;
    const { links, lite } = this.stall,
      r = rng(21),
      air = new Bundle(links),
      pan = new Bundle(links),
      lines = phone ? TALL : WIDE;
    throwName(air, lines, { spread: lite ? 0.45 : 0.37 });
    this.letters = air.count;
    // a few that never left the wok, and some still on their way out of it
    const lying = (length, layer) => {
      const a0 = r() * 6.28,
        rad = 1.6 + r() * 8.6,
        turn = ((r() < 0.5 ? -1 : 1) * length) / rad,
        cx = (r() - 0.5) * 8,
        cz = (r() - 0.5) * 7;
      return Array.from({ length: links }, (_, i) => {
        const f = i / (links - 1),
          a = a0 + turn * f,
          x = cx + Math.cos(a) * rad,
          z = cz + Math.sin(a) * rad * 0.85,
          d = Math.min(Math.hypot(x, z), 17);
        return [x, floorAt(d) + 0.3 + layer * (1 - (d / 18) ** 2) + Math.sin(f * 7 + a0) * 0.35, z, 0.06];
      });
    };
    for (let k = 0; k < (lite ? 36 : 60); k++) air.add(lying(12 + r() * 8, r() * 2.6));
    for (let k = 0; k < 16; k++) {
      const x = (r() - 0.5) * 28 - (phone ? 0 : 6),
        z = (r() - 0.5) * 3,
        x1 = x * 0.45 + (r() - 0.5) * 4;
      air.add(
        Array.from({ length: links }, (_, i) => {
          const f = i / (links - 1);
          return [
            x1 + (x - x1) * f + Math.sin(f * 5 + k) * 1.2,
            -5 + f * (phone ? 4 : 9) + Math.sin(f * 9 + k * 2) * 0.5,
            z + Math.cos(f * 4 + k) * 1.5,
            f < 0.3 ? 0.1 : 0.03,
          ];
        }),
      );
    }
    this.air = air.set();
    for (let s = 0; s < air.count; s++)
      pan.add(lying(this.air.rest[s] * (links - 1), s < this.letters ? r() * 6 : r() * 2));
    this.pan = pan.set();
    this.set = { ...this.air, goal: this.air.goal.slice() };
    this.wait = Float32Array.from({ length: air.count }, (_, s) => {
      const y = this.air.goal[(s * links + (links >> 1)) * 4 + 1];
      return clamp(y / 60) * 0.7 + r() * 0.16;
    });
    this.lot = Float32Array.from({ length: air.count * 4 }, () => r());
    this.sky = phone ? 42 : 34;
    this.scatter(phone);
  }
  scatter(phone) {
    this.bits.group.clear();
    this.oil.group.clear();
    const w = phone ? 32 : 60,
      h = this.sky - 2,
      where = (r) => [(r() - 0.5) * w, 1 + r() * h, (r() - 0.5) * 14 + 2],
      fall = (r) => {
        const from = where(r),
          hit = Math.hypot(from[0], from[2]) < 17;
        return {
          from,
          land: hit ? floorAt(Math.hypot(from[0], from[2])) + 3 + r() * 2 : -60,
          go: [(r() - 0.5) * 0.24, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2],
          spin: (r() - 0.5) * 0.5,
        };
      },
      drops = (r) => ({ ...fall(r), size: 0.04 + 0.22 * r() ** 2.5 });
    const k = phone ? 0.6 : 1;
    this.bits
      .add('onion', Math.round(30 * k), fall)
      .add('white', Math.round(10 * k), fall, 5)
      .add('chilli', Math.round(15 * k), fall, 8)
      .add('sesame', Math.round(60 * k), fall, 9);
    this.oil.add('oil', Math.round(230 * k), drops, 12);
  }
  // the camera. far: how much further back a narrow window needs it
  frame(cam, phone) {
    cam.fov = 32.4;
    if (phone) {
      const s = short(cam.aspect); // words take more of a short screen, and leave less of it to the name
      cam.position.set(0, 17.5 + s * 1.6, 118 + s * 10);
      cam.lookAt(0, 14.2 + s * 1.6, 0);
      return { focus: 117 + s * 10, open: 0.9 };
    }
    const far = Math.max(1, 1.6 / cam.aspect);
    cam.position.set(0, 15.4, 65 * far);
    cam.lookAt(0, 13.6, 0);
    return { focus: 64.4 * far };
  }
  light() {
    return { at: [0, this.phone ? 18 : 12, 0], wide: this.phone ? 38 : 34, soft: 0.42 };
  }
  pull() {
    this.pulling = 0;
    this.stall.sound?.play('dough');
  }
  // t: 0 in the air, 0.5 all in the wok
  update(t, dt, { strands }) {
    this.clock += dt;
    const fall = clamp(t * 2.1),
      { air, pan, wait, set } = this,
      { links } = strands,
      goal = strands.goal;
    this.bits.set({ when: this.clock, drop: 110 * fall * fall });
    this.oil.set({ when: this.clock, drop: 130 * fall * fall });
    this.stall.fire.feed = 1.35 + fall * 1.1;
    if (this.pulling >= 0) {
      const was = this.pulling;
      this.pulling += dt / PULL;
      if (Math.floor(was * (FOLDS + 1)) !== Math.floor(this.pulling * (FOLDS + 1)))
        this.stall.sound?.play(this.pulling > 0.85 ? 'throw' : 'slap');
      if (this.pulling >= 1) this.pulling = -1;
    }
    for (let s = 0; s < set.count; s++) {
      const p = smooth(wait[s], wait[s] + 0.3, fall),
        o = s * links * 4;
      for (let k = o; k < o + links * 4; k += 4) {
        goal[k] = mix(air.goal[k], pan.goal[k], p);
        goal[k + 1] = mix(air.goal[k + 1], pan.goal[k + 1], p * p);
        goal[k + 2] = mix(air.goal[k + 2], pan.goal[k + 2], p);
        goal[k + 3] = mix(air.goal[k + 3], p > 0.9 ? 0.05 : 0.16, Math.min(1, p * 4));
      }
    }
    if (this.pulling >= 0) this.dough(this.pulling, strands);
    this.stall.heat = 0.25 + 0.6 * smooth(0.5, 1, fall);
    strands.gravity = -60;
    return { push: inside };
  }
  // one rope, two, four … each fold doubles them; then up it goes
  dough(q, { goal, links }) {
    const beat = q * (FOLDS + 1),
      n = Math.min(FOLDS, Math.floor(beat)),
      f = beat - Math.floor(beat),
      up = smooth(0.86, 1, q),
      span = this.phone ? 13 : 23,
      stretch = n >= FOLDS ? 1 : 0.42 + 0.58 * smooth(0.1, 0.75, f),
      ropes = 2 ** n,
      y0 = this.sky * 0.62 + Math.sin(f * 3.14) * 3,
      sag = 9 * stretch + 5 * (1 - stretch);
    for (let s = 0; s < this.letters; s++) {
      const L = this.lot,
        rope = Math.floor(L[s * 4] * ropes),
        row = ((rope + 0.5) / ropes - 0.5) * Math.min(9, ropes * 1.1),
        thick = 2.6 / Math.sqrt(ropes),
        a = L[s * 4 + 1] * 6.28,
        rad = Math.sqrt(L[s * 4 + 2]) * thick,
        long = this.air.rest[s] * (links - 1),
        from = (L[s * 4 + 3] * 2 - 1) * span * stretch,
        way = s & 1 ? 1 : -1;
      for (let i = 0; i < links; i++) {
        // along the rope, and back again where it is folded over the hand
        let x = from + way * long * (i / (links - 1));
        const end = span * stretch;
        if (Math.abs(x) > end) x = Math.sign(x) * (2 * end - Math.abs(x));
        const u = x / end,
          tw = a + x * 0.22,
          k = (s * links + i) * 4;
        goal[k] = mix(x, goal[k], up);
        goal[k + 1] = mix(y0 + sag * u * u - sag * 0.6 + Math.sin(tw) * rad + row * 0.35, goal[k + 1], up);
        goal[k + 2] = mix(Math.cos(tw) * rad + row, goal[k + 2], up);
        goal[k + 3] = mix(0.11, 0.2, up);
      }
    }
  }
}
