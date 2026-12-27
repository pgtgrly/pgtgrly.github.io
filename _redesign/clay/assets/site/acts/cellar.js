/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The job: a cellar with thousands of jars and a light in one of them. The visitor holds the torch, and Fetch has the nose.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { lay, score, tween, walk } from './puppets.js';
import { cloudy } from './paint.js';

const JAR = [1.66, 1.69, -1.35];
// where the torch points as long as the visitor leaves it to us
const BEAM = score([
  [0, { to: [-1.45, 2.6, -4.5] }],
  [0.12, { to: [-1.45, 1.4, -2.6] }],
  [0.26, { to: [0.1, 0.2, -3.6] }],
  [0.4, { to: [0.95, 1.75, -2.3] }],
  [0.5, { to: [0.6, 1.4, -1.9] }],
  [1, { to: [0.55, 1.35, -1.8] }],
]);
const BOTCH = score([
  [
    0,
    {
      at: [-0.62, 0, -2.5],
      turn: 0.25,
      up: 0.44,
      head: [0.28, 0.1, 0.12],
      eyes: 'open',
      look: [0.2, -0.7],
      mouth: 'o',
      brows: [0.4, 0.3],
      L: { at: [0.36, 0.86, 0.5], to: [-0.2, 0.9, 0.3], back: [1, 0, 0.4], grip: true },
      R: { at: [-0.2, 0.62, 0.52], to: [0.8, 0.1, 0.5], back: [0, -1, 0.3] },
    },
  ],
  [0.3, { head: [0.3, 0.2, -0.1], mouth: 'flat' }],
  [
    0.44,
    { head: [0, 0.75, 0], turn: 0.5, look: [0.5, 0.1], eyes: 'wide', mouth: 'o', brows: [1, 0.4] },
    'snap',
  ],
  [0.52, { head: [-0.05, 0.7, 0.12], eyes: 'glad', mouth: 'grin', brows: [1, 0.2], up: 0.5 }, 'over'],
  [1, { head: [0.02, 0.6, -0.08] }],
]);
const FOUND = {
  turn: 1.35,
  at: [0.62, 0, -1.42],
  body: [-0.72, 0, 0],
  up: 0.1,
  frontL: [0.16, 0.92, 0.72, 0],
  frontR: [-0.16, 0.92, 0.72, 0],
  backL: [0.18, 0.05, -0.26, 0],
  backR: [-0.18, 0.05, -0.2, 0],
  head: [-0.04, 0.1, 0.1],
  neck: [0, -0.02, 0.02],
  eyes: 'glad',
  mouth: 'open',
  ears: [0.5, -0.2],
  look: [0, 0.4],
};

export class Cellar {
  static set = 'cellar';
  static cast = ['botch', 'fetch'];
  static tones = ['#2d5057', '#7a3b1c', '#53301f'];
  static still = 0.6;
  constructor(film, root) {
    Object.assign(this, {
      film,
      root,
      n: 0,
      push: 0,
      hunt: 0,
      flare: 0,
      beam: new T.Vector3(-1.4, 2, -4),
      aim: new T.Vector3(),
      power: 1,
    });
    this.core = root.getObjectByName('core');
    this.held = root.getObjectByName('held');
    root.getObjectByName('one').traverse((o) => o.isMesh && (o.userData.one = true));
  }
  rig() {
    return {
      key: {
        at: [-1.05, 2.3, 4.2],
        to: this.beam.toArray(),
        size: 0.16,
        wide: 50,
        power: 60,
        tone: [1, 0.84, 0.62],
        far: 28,
      },
      rim: {
        at: [0, 3.3, -17.5],
        to: [0, 0.6, 0],
        size: 0.7,
        wide: 34,
        power: 75,
        tone: [0.42, 0.66, 1],
        far: 26,
      },
      flame: { at: JAR, soft: 0.02, power: 0.05, tone: [1, 0.55, 0.2], own: true },
      day: 0.42,
      sky: cloudy,
      fill: [0.03, 0.026, 0.028],
      heart: [0, 1.7, -2.4],
      reach: 4.6,
    };
  }
  view(cam, t, phone) {
    const k = smooth(0, 1, t);
    cam.fov = phone ? 48 : 31;
    if (phone) {
      cam.position.set(mix(0.1, -0.15, k), mix(1.75, 1.6, k), mix(6.6, 5.9, k));
      cam.lookAt(0.42, 1.12, -2);
    } else {
      cam.position.set(mix(-0.2, -0.45, k), mix(1.7, 1.5, k), mix(6.1, 4.6, k));
      cam.lookAt(mix(-0.75, -0.62, k), 1.42, -2);
    }
    return {
      sharp: cam.position.distanceTo(new T.Vector3(0.4, 1.2, -1.4)),
      open: 0.085,
      band: [240, 600, 130],
    };
  }
  // a tap lights the nearest wall, then the search continues
  shine({ ray }) {
    const { origin: o, direction: d } = ray.ray;
    let near = 1e9;
    for (const [axis, at] of [
      ['x', -1.45],
      ['x', 1.45],
      ['y', 0],
      ['z', -14],
    ]) {
      const l = (at - o[axis]) / d[axis];
      if (l > 0 && l < near) near = l;
    }
    this.aim.copy(o).addScaledVector(d, near);
    this.hunt = 40; // poses until it goes back to our own plan
  }
  press(hand, hit) {
    this.shine(hand);
    if (hit?.object.userData.one || hand.ray.ray.distanceToPoint(new T.Vector3(...JAR)) < 0.3) {
      this.flare = 9;
      this.film.sound.play('glow');
      return true;
    }
    return false;
  }
  nudge() {
    this.film.sound.play('step');
    if (this.was < 60) this.push = Math.min(1, this.push + 0.045);
    else {
      // he is there already: he cannot believe it either
      this.n = 46;
      this.flare = 9;
      this.film.sound.play('glow');
    }
  }
  act(t, sure) {
    this.n++;
    if (t < 0.03) this.push = 0;
    const p = clamp(t / 0.5 + this.push),
      want = this.hunt > 0 ? this.aim : new T.Vector3(...BEAM(p * 0.5).to);
    this.hunt--;
    const gap = want.distanceTo(this.beam),
      swing = gap > 0.05;
    if (swing) this.beam.lerp(want, sure ? 1 : gap < 0.12 ? 1 : 0.45);
    const pose = Math.round(p * 60);
    let moved = sure || swing || pose !== this.was || this.flare > 0;
    this.was = pose;
    // the light in the jar comes up when it is found, and it is never quite steady
    const found = smooth(0.84, 1, p);
    if (this.flare > 0) this.flare--;
    const beat = this.n % 64,
      take = found === 1 && beat > 46 ? beat - 46 : 0; // a double take, now and then
    if (take) moved = true;
    if (!moved) return false;
    const glow = 0.1 + 0.9 * found + (this.flare ? 1.4 * Math.sin((this.flare / 9) * Math.PI) : 0);
    this.core.children[0].material.uniforms.glow.value.setRGB(13 * glow, 7.6 * glow, 2.6 * glow);
    if (this.film.lamps.rig && !sure) {
      this.film.lamps.rig.flame.power = 0.05 + 1.5 * glow;
      if (swing) {
        const { x, y } = this.beam;
        this.film.lamps.swing(
          this.beam.toArray(),
          y < 0.1 ? [0, 1, 0] : [x > 0 ? -1 : 1, 0, 0.2],
          [0.05, 0.03, 0.018],
        );
      }
      this.film.lamps.power();
    }
    const b = BOTCH(p * 0.5),
      dazzled = this.hunt > 0 && this.beam.distanceTo(new T.Vector3(-0.62, 1.5, -2.5)) < 1.1;
    this.film.botch.pose(
      dazzled
        ? lay(b, { eyes: 'shut', mouth: 'wobble', head: [0.1, -0.5, 0.1] })
        : take > 5 && take < 15
          ? lay(b, { eyes: 'wide', mouth: 'o', brows: [1, 0.3], squash: take < 8 ? 0.93 : 1.03 })
          : b,
    );
    // the jar goes wherever Botch's hands are
    const { root, parts } = this.film.botch;
    root.updateMatrixWorld(true);
    this.held.position.set(0.12, 0.92, 0.66).applyMatrix4(root.matrixWorld);
    this.held.rotation.set(0.35, 0.3, 0.12);
    void parts;
    const d = p * 6.6,
      z = mix(-7.6, -1.42, smooth(0, 0.8, p)),
      sniff = {
        at: [0.35, 0, z],
        turn: 0,
        ...walk(d),
        head: [0.5 + 0.1 * Math.sin(d * 9), 0.25 * Math.sin(d * 2.2), 0],
        neck: [0, -0.24, 0.1],
        look: [0, -0.6],
        ears: [0.25 * Math.sin(d * 12), 0],
        tail: [Math.sin(d * 5) * 0.4, 0],
      },
      up = smooth(0.74, 0.96, p);
    let f = up
      ? tween(
          { ...sniff, eyes: 'open', mouth: 'shut' },
          { ...FOUND, tail: [Math.sin(this.n * 1.4) * found, 0] },
          up,
        )
      : sniff;
    if (take)
      f = lay(
        f,
        take < 5
          ? { head: [0.05, -1.5, 0], eyes: 'open', mouth: 'shut' }
          : take < 7
            ? { head: [0, -0.6, 0], eyes: 'shut', mouth: 'shut' }
            : take < 14
              ? {
                  head: [-0.1, 0.12, 0.05],
                  eyes: 'wide',
                  mouth: 'open',
                  ears: [0.9, -0.6],
                  neck: [0, 0.05, -0.05],
                }
              : {},
      );
    this.film.fetch.pose(f);
    return true;
  }
}
