/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fourth shot: the toss. The wok throws everything up through the flame, past the camera, and catches it again. Or most of it.
import * as T from '../kit/three.min.js';
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { Bits } from '../wok/bits.js';
import { WOK, inside } from '../wok/pan.js';
import { Bundle } from '../wok/strands.js';
import { steam } from '../wok/air.js';
import { makeBotch, makeFetch, towards } from '../wok/crew.js';
import { thing, ware } from '../wok/ware.js';
import { at as put, box, paint } from '../kit/geo.js';

const FLIGHT = 1; // the length of one throw on the food's own clock
const G = 150; // chosen so that a middling throw reaches the top of the picture
const SHELF = 2.3; // how high the shelf behind the stove is
const LONG = 4.6; // seconds it takes when the visitor throws
const BALL = (WOK.rim ** 2 + WOK.deep ** 2) / (2 * WOK.deep);
const ROPE = 74; // about how long the rope in the air is
const at = { x: 0, y: 0, z: 0, nx: 0, ny: 0, u: 0 };
const floorAt = (d) => BALL - WOK.deep - Math.sqrt(Math.max(BALL * BALL - d * d, 1));

export class Toss {
  constructor(stall) {
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.throwing = -1;
    this.power = 1;
    this.dip = 0; // how far the wok is pulled down, waiting
    this.landed = 9; // seconds since the food came down
    this.crew();
    this.build();
    this.group.add(
      steam({ x: 10, y: 13, z: -12, w: 60, h: 46, thick: 0.8, seed: 12, lean: 0.6 }),
      steam({ x: -18, y: 9, z: 8, w: 34, h: 34, thick: 0.35, seed: 15, lean: -0.4, scale: 1.4 }),
    );
  }
  // two who are waiting for their supper, on the shelf behind the stove
  crew() {
    const { eye } = this.stall;
    this.botch = makeBotch(eye);
    this.fetch = makeFetch(eye);
    this.botch.group.position.set(-28.5, SHELF, -9);
    this.fetch.group.position.set(-22.5, SHELF, -7);
    this.botch.group.scale.setScalar(4);
    this.fetch.group.scale.setScalar(3.6);
    this.botch.group.rotation.y = 0.75;
    this.fetch.group.rotation.y = 0.95;
    this.shelf = new T.Group().add(
      thing(
        put(paint(box(40, 1.6, 12, 0.6, 5), '#120d0a', 0.85, 0), -36, SHELF - 2.4, -9),
        ware(eye, 'plain'),
      ),
      this.botch.group,
      this.fetch.group,
    );
    this.group.add(this.shelf);
  }
  watch(dt) {
    const { botch, fetch } = this,
      hop = this.landed < 0.7 ? Math.sin((this.landed / 0.7) * Math.PI) : 0,
      food = this.mid ?? (this.mid = new T.Vector3());
    this.sweep(0.55, Math.sin(clamp(this.phase) * Math.PI), at);
    food.set(at.x, Math.max(at.y, 1), at.z);
    this.landed += dt;
    botch.pose(this.landed < 1.6 ? 'cheer' : 'wait');
    fetch.pose(hop ? 'leap' : 'watch');
    fetch.group.position.y = SHELF + hop * 2.4;
    towards(botch, food);
    towards(fetch, food);
    botch.tick(dt);
    fetch.tick(dt);
  }
  build(phone = false) {
    this.phone = phone;
    this.shelf.visible = !phone; // no room beside the wok there
    if (this.set) return;
    const { links, lite } = this.stall,
      r = rng(63),
      n = lite ? 190 : 330,
      lie = new Bundle(links);
    this.paths = [];
    for (let k = 0; k < n; k++) {
      const long = 11 + r() * 9,
        a0 = r() * 6.28,
        rad = 1.6 + r() * 7.6,
        turn = ((r() < 0.5 ? -1 : 1) * long) / rad,
        cx = (r() - 0.5) * 8,
        cz = (r() - 0.5) * 7,
        layer = r() * 4.6;
      lie.add(
        Array.from({ length: links }, (_, i) => {
          const a = a0 + (turn * i) / (links - 1),
            x = cx + Math.cos(a) * rad,
            z = cz + Math.sin(a) * rad * 0.85,
            d = Math.min(Math.hypot(x, z), 17);
          return [x, floorAt(d) + 0.3 + layer * (1 - (d / 18) ** 2), z, 0.1];
        }),
      );
      // in the air they make one great rope: each keeps its place along it, and winds round the others
      this.paths.push({
        u: r() ** 1.15,
        rad: Math.sqrt(r()) * (r() < 0.12 ? 2.1 : 1),
        a: r() * 6.28,
        late: r() * 0.1,
        wild: (r() - 0.5) * 2,
      });
    }
    this.set = lie.set();
    this.lie = this.set.goal.slice();
    this.throwBits();
  }
  throwBits() {
    this.bits?.group.removeFromParent();
    const bits = (this.bits = new Bits(this.stall.eye)),
      k = this.stall.lite ? 0.55 : 1,
      any = (loose) => (r) => {
        const a = r() * 6.28,
          d = 2 + r() * 10,
          from = [Math.cos(a) * d, floorAt(d) + 1.5 + r() * 2.4, Math.sin(a) * d],
          b = r() * 6.28,
          w = r() ** 0.7 * loose,
          go = [Math.cos(b) * w, (0.7 + r() * 0.5) * 75 * this.power, Math.sin(b) * w * 0.8 + 1],
          air = (2 * go[1]) / G,
          far = Math.hypot(from[0] + go[0] * air, from[2] + go[2] * air);
        this.total++;
        if (far < WOK.rim) this.caught++;
        return {
          from,
          go,
          land: far < WOK.rim ? floorAt(Math.min(far, 17)) + 2.2 : -90,
          spin: (r() - 0.5) * 14,
        };
      },
      loose = 16 + 10 * Math.max(0, this.power - 1) * 4;
    this.total = this.caught = 0;
    bits
      .add('sprout', Math.round(46 * k), any(loose))
      .add('pepper', Math.round(26 * k), any(loose), 4)
      .add('tofu', Math.round(16 * k), any(loose * 0.8), 5)
      .add('onion', Math.round(60 * k), any(loose * 1.3), 6)
      .add('chilli', Math.round(24 * k), any(loose * 1.3), 7)
      .add('sesame', Math.round(90 * k), any(loose * 1.5), 8);
    this.group.add(bits.group);
    this.wet?.group.removeFromParent();
    this.wet = new Bits(this.stall.eye).add(
      'oil',
      Math.round(150 * k),
      (r) => ({ ...any(loose * 1.6)(r), size: 0.05 + 0.24 * r() ** 2.2 }),
      9,
    );
    this.wet.add(
      'sauce',
      Math.round(90 * k),
      (r) => ({ ...any(loose * 1.4)(r), size: 0.08 + 0.3 * r() ** 2, spin: 0, turn: [0, 0, 1, 0] }),
      10,
    );
    this.group.add(this.wet.group);
  }
  frame(cam, phone, t) {
    const up = Math.sin(clamp(this.phase) * Math.PI);
    if (phone) {
      cam.fov = 40;
      cam.position.set(0, 3, 88);
      cam.lookAt(0, mix(8, 15, up), 0);
      return { focus: 86, open: 0.8, expose: 0.9 };
    }
    cam.fov = 38;
    cam.position.set(-8, 3.2, 57);
    cam.lookAt(-5, mix(7, 13.5, up), 0);
    return { focus: 55, open: 0.75, expose: 0.9 };
  }
  light() {
    return { at: [0, 10, 0], wide: 32, soft: 0.42 };
  }
  // the hand: pull down, let go
  press(hand) {
    this.from = hand.y;
  }
  stroke(hand) {
    if (hand.down) this.dip = clamp((this.from - hand.y) * 1.6, 0, 1);
  }
  release() {
    if (this.dip > 0.08) this.go(0.72 + this.dip * 0.75);
    this.dip = 0;
  }
  toss() {
    this.go(0.8 + Math.random() * 0.5);
  }
  go(power) {
    this.power = power;
    this.throwBits();
    this.throwing = 0;
    this.stall.sound?.play('toss', { gain: 0.6 + power * 0.4 });
    this.said = false;
  }
  // t runs the throw by hand: -0.5 lying in the wok, 0 at the top, 0.5 caught
  update(t, dt, { strands, fire }) {
    this.clock += dt;
    if (this.throwing >= 0) {
      this.throwing += dt / LONG;
      if (this.throwing > 0.86 && !this.said) {
        this.said = true;
        this.landed = 0;
        this.stall.sound?.play('land');
        const tell = document.querySelector('[data-caught]');
        if (tell)
          tell.textContent =
            this.caught === this.total
              ? 'You caught all of it.'
              : `You caught ${this.caught} of ${this.total} pieces.`;
      }
      if (this.throwing >= 1.25) this.throwing = -1;
    }
    const hand = this.throwing >= 0,
      q = hand ? clamp(this.throwing) : clamp(t + 0.5 + 0.022 * Math.sin(this.clock * 0.45)),
      air = FLIGHT * q,
      pow = hand ? this.power : 1,
      top = Math.sin(q * Math.PI),
      { goal, links } = strands;
    this.phase = q;
    for (const b of [this.bits, this.wet]) b.set({ when: air, g: G });
    fire.feed = 1.25 + top * 1.3;
    this.stall.heat = 0.2 + 0.8 * (1 - smooth(0.05, 0.5, top)); // quiet while it is all in the air
    const high = Math.pow(top, 0.8) * (0.55 + 0.45 * pow);
    for (let s = 0; s < this.set.count; s++) {
      const p = this.paths[s],
        long = this.set.rest[s] * (links - 1),
        free = smooth(p.late, p.late + 0.22, q) * smooth(1 - p.late * 0.5, 0.72, q);
      for (let i = 0; i < links; i++) {
        const f = i / (links - 1),
          k = (s * links + i) * 4;
        this.sweep(p.u + ((f - 0.5) * long * 0.94) / ROPE, high, at);
        const w = p.a + p.u * 5 + f * 1.5 + this.clock * 0.12 + q * 4,
          fat = p.rad * (1.2 + 2.6 * at.u) + 0.35 * Math.sin(f * 6 + p.a * 3);
        goal[k] = mix(this.lie[k], at.x + at.ny * Math.cos(w) * fat, free);
        goal[k + 1] = mix(this.lie[k + 1], at.y - at.nx * Math.cos(w) * fat + p.wild * f, free);
        goal[k + 2] = mix(this.lie[k + 2], at.z + Math.sin(w) * fat, free);
        goal[k + 3] = mix(0.08, 0.2, free);
      }
    }
    if (this.shelf.visible) this.watch(dt);
    // the wok dips, kicks and comes to meet what falls
    const pan = this.stall.pan;
    pan.position.y =
      -3.2 * this.dip +
      1.6 * Math.exp(-(((q - 0.05) / 0.05) ** 2)) -
      1.4 * Math.exp(-(((q - 0.95) / 0.05) ** 2));
    pan.rotation.x = 0.16 * Math.exp(-(((q - 0.09) / 0.07) ** 2)) + this.dip * 0.08;
    return { push: inside };
  }
  // a place on the rope in the air, u from the wok (0) to the loose end (1): up on the right, over the top, and down on the left like a wave
  sweep(u, high, out) {
    const v = clamp(u, -0.05, 1.08),
      a = -0.75 + v * 4.35,
      wide = this.phone ? 9.5 : 17.5,
      r = 1 - 0.1 * v;
    out.u = v;
    out.x = Math.cos(a) * wide * r * mix(0.45, 1, high) + 1.5;
    out.y = -3 + (Math.sin(a) + 0.68) * 15.5 * r * high + 3 * v * high;
    out.z = 3.5 * Math.sin(v * 5 + 0.6);
    // which way it runs, for winding strands round it
    const dx = -Math.sin(a) * wide,
      dy = Math.cos(a) * 15.5 * high,
      d = Math.hypot(dx, dy) || 1;
    out.nx = dx / d;
    out.ny = dy / d;
  }
  leave() {
    this.stall.pan.position.set(0, 0, 0);
    this.stall.pan.rotation.set(0, 0, 0);
  }
}
