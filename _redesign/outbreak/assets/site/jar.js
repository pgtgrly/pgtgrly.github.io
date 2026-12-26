/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The jam jar on the desk, and who ends up in it: a round, blinking thing made of the very windows it opened, holding a sign.
import * as T from './kit/three.min.js';
import { box, mesh, join, at, pipe } from './kit/geo.js';
import { rng, mix, clamp } from './kit/shape.js';
import { dye, turned } from './matter.js';
import { ink } from './hues.js';

export const PLACE = new T.Vector3(-2.62, 0, -0.35); // where the jar stands
export const SIGN = { x: 0, y: 0.21, z: 0.215, w: 0.62, h: 0.31 }; // the card it holds, from the foot of the jar
export const LABEL = { y: 0.8, w: 0.5, h: 0.15 }; // the paper on the glass
const BODY = { r: 0.15, y: 0.5 }; // the thing itself
const WINDOWS = 150;
const LEAP = 1.5; // seconds from the jar to the screen

export class Jar {
  constructor(matter, tube) {
    this.group = new T.Group();
    this.group.position.copy(PLACE);
    this.tube = tube;
    this.glass(matter);
    this.creature(matter);
    // a little light of its own, so that the papers can be read
    this.lamp = new T.PointLight(new T.Color(1, 0.86, 0.66), 0, 3.2, 1.6);
    this.lamp.position.set(0.55, 1.05, 1.35);
    this.group.add(this.lamp);
    this.caught = 0; // 1 in the jar, 0 at large
    this.leap = null;
    this.nextBlink = 2.7;
    this.look = [0, 0];
    this.pose(1);
  }

  glass(matter) {
    const out = [
      [0, 0.02],
      [0.3, 0.0],
      [0.38, 0.03],
      [0.42, 0.1],
      [0.425, 0.3],
      [0.425, 0.86],
      [0.41, 0.95],
      [0.35, 1.02],
      [0.33, 1.06],
      [0.33, 1.16],
    ];
    const inside = [
      [0.3, 1.16],
      [0.3, 1.05],
      [0.375, 0.93],
      [0.392, 0.84],
      [0.392, 0.14],
      [0.35, 0.08],
      [0, 0.09],
    ];
    const quiet = { cast: false, receive: false };
    this.front = mesh(turned(out, { smooth: 60 }), matter.glass, quiet);
    this.front.renderOrder = 5;
    const back = mesh(turned(inside, { smooth: 50 }), matter.glass, quiet);
    back.renderOrder = 4;
    // the lid, with holes so that it can breathe
    const tin = [0.72, 0.13, 0.09];
    const holes = [];
    for (let i = 0; i < 7; i++) {
      const a = i ? (i / 6) * Math.PI * 2 : 0;
      holes.push(
        dye(
          at(
            new T.CylinderGeometry(0.02, 0.02, 0.004, 14),
            i ? Math.cos(a) * 0.15 : 0,
            0.116,
            i ? Math.sin(a) * 0.15 : 0,
          ),
          [0.02, 0.01, 0.01],
          { rough: 1 },
        ),
      );
    }
    this.lid = mesh(
      join([
        dye(
          turned([
            [0, 0.112],
            [0.32, 0.112],
            [0.345, 0.12],
            [0.37, 0.1],
            [0.375, 0.02],
            [0.365, 0],
            [0.35, 0.02],
            [0.34, 0.08],
            [0, 0.08],
          ]),
          tin,
          { rough: 0.3, metal: 0.35 },
        ),
        ...holes,
      ]),
      matter.coat,
    );
    this.lid.position.set(0, 1.07, 0);
    // a strip of paper round the front
    const paper = new T.CylinderGeometry(0.43, 0.43, LABEL.h, 40, 1, true, -LABEL.w / 0.86, LABEL.w / 0.43);
    this.label = mesh(dye(paper, [0.86, 0.8, 0.66], { rough: 0.85 }), matter.paint);
    this.label.position.y = LABEL.y;
    this.group.add(back, this.front, this.lid, this.label);
  }

  creature(matter) {
    const g = (this.thing = new T.Group());
    const R = rng(23);
    const parts = [dye(new T.IcosahedronGeometry(BODY.r * 0.86, 4), [0.16, 0.07, 0.24], { rough: 0.5 })];
    const to = new T.Matrix4();
    const from = new T.Vector3();
    const up = new T.Vector3(0, 1, 0);
    const middle = new T.Vector3();
    for (let i = 0; i < WINDOWS; i++) {
      const y = 1 - ((i + 0.5) / WINDOWS) * 2;
      const a = i * 2.39996;
      const flat = Math.sqrt(1 - y * y);
      const d = new T.Vector3(Math.cos(a) * flat, y, Math.sin(a) * flat);
      if (d.z > 0.72 && Math.abs(d.y - 0.2) < 0.36 && Math.abs(d.x) < 0.66) continue; // room for its eyes
      const far = BODY.r * (0.93 + R() * 0.16);
      const w = 0.058 + R() * 0.026;
      const h = w * 0.76;
      to.lookAt(from.copy(d), middle, up).multiply(new T.Matrix4().makeRotationZ((R() - 0.5) * 0.5));
      to.setPosition(d.x * far, d.y * far, d.z * far);
      const tint = ink(0.5 + d.x * 0.32 + d.y * 0.2).map((v) => v ** 2.2);
      parts.push(dye(box(w, h, 0.012, 0.003), [0.8, 0.74, 0.62], { rough: 0.4 }).applyMatrix4(to));
      parts.push(
        dye(at(box(w * 0.92, h * 0.27, 0.014, 0.002), 0, h * 0.32, 0.001), tint, { rough: 0.3 }).applyMatrix4(
          to,
        ),
      );
    }
    const body = mesh(join(parts), matter.paint);
    g.add(body);
    // eyes that look about and blink
    this.eyes = [-1, 1].map((side) => {
      const eye = new T.Group();
      eye.position.set(side * 0.057, 0.03, BODY.r * 0.93);
      const white = mesh(
        dye(new T.SphereGeometry(0.052, 28, 20), [0.92, 0.89, 0.82], { rough: 0.12, glow: 0.16 }),
        matter.coat,
      );
      white.scale.z = 0.6;
      const dark = new T.Group();
      const pupil = mesh(
        dye(new T.SphereGeometry(0.029, 20, 14), [0.02, 0.012, 0.03], { rough: 0.1 }),
        matter.coat,
      );
      pupil.scale.z = 0.5;
      const spark = mesh(
        dye(at(new T.SphereGeometry(0.008, 10, 8), 0.01, 0.012, 0.013), [1, 1, 1], { glow: 1.6 }),
        matter.paint,
      );
      dark.add(pupil, spark);
      dark.position.z = 0.024;
      eye.add(white, dark);
      eye.dark = dark;
      g.add(eye);
      return eye;
    });
    g.position.y = BODY.y;

    // two thin arms, two feet, and the card
    const skin = [0.1, 0.06, 0.18];
    const top = SIGN.y + SIGN.h / 2 - BODY.y;
    const arm = (s) =>
      dye(
        pipe(
          [
            [s * 0.13, -0.02, 0.05],
            [s * 0.26, -0.03, 0.13],
            [s * SIGN.w * 0.44, top - 0.012, SIGN.z + 0.02],
          ],
          0.011,
          10,
          24,
        ),
        skin,
        { rough: 0.5 },
      );
    const foot = (s) =>
      dye(
        at(new T.SphereGeometry(0.045, 16, 12), s * 0.07, 0.115 - BODY.y, 0.02, 0, 0, 0, [1, 0.6, 1.3]),
        skin,
        { rough: 0.5 },
      );
    const leg = (s) =>
      dye(
        pipe(
          [
            [s * 0.05, -0.1, 0],
            [s * 0.07, -0.3, 0],
          ],
          0.012,
          8,
          8,
        ),
        skin,
      );
    this.limbs = mesh(join([arm(-1), arm(1), leg(-1), leg(1), foot(-1), foot(1)]), matter.paint);
    g.add(this.limbs);
    this.card = mesh(
      join([
        dye(box(SIGN.w, SIGN.h, 0.012, 0.004), [0.88, 0.82, 0.68], { rough: 0.8 }),
        dye(at(box(0.05, 0.022, 0.03, 0.008), -SIGN.w * 0.44, SIGN.h / 2, 0.004), skin),
        dye(at(box(0.05, 0.022, 0.03, 0.008), SIGN.w * 0.44, SIGN.h / 2, 0.004), skin),
      ]),
      matter.paint,
    );
    this.card.position.set(SIGN.x, SIGN.y, SIGN.z);
    this.group.add(g, this.card);
  }

  // the two papers that carry words of the page: for each, the element and its top left and bottom right corners in the room
  papers() {
    const corners = (x, y, z, w, h) =>
      [
        [x - w / 2, y + h / 2, z],
        [x + w / 2, y - h / 2, z],
      ].map(([a, b, c]) => [a + PLACE.x, b + PLACE.y, c + PLACE.z]);
    return [
      [document.querySelector('.label'), corners(0.01, LABEL.y, 0.42, LABEL.w * 0.94, LABEL.h)],
      [document.querySelector('.sign'), corners(SIGN.x, SIGN.y, SIGN.z + 0.01, SIGN.w, SIGN.h)],
    ];
  }

  // out it goes: the lid flips, it jumps, and the screen has it again. Answers how far along it is, 0 to 1
  release(done) {
    if (this.leap || !this.caught) return;
    this.leap = { t: 0, done };
  }
  // and in again, the other way round
  catch(done) {
    if (this.leap || this.caught) return;
    this.leap = { t: 1, back: true, done };
  }
  // at once, one way or the other
  set(caught) {
    this.leap = null;
    this.caught = caught;
    this.pose(caught ? 0 : 1);
  }
  pose(t) {
    const g = this.thing;
    const lift = clamp(t * 3);
    this.lid.position.set(-0.12 * lift, 1.07 + 0.34 * Math.sin(lift * Math.PI * 0.5), 0.05 * lift);
    this.lid.rotation.z = lift * 0.9;
    this.card.rotation.x = -clamp(t * 4) * 1.35;
    this.card.position.y = mix(SIGN.y, 0.11, clamp(t * 4));
    const k = clamp((t - 0.16) / 0.84);
    this.limbs.visible = k === 0;
    const rise = clamp(k * 2.2);
    const over = clamp((k - 0.4) / 0.6);
    g.position.set(over * 1.9, BODY.y + rise * 1.15 + Math.sin(over * Math.PI) * 0.7, over * 0.05);
    g.rotation.z = -over * 7;
    g.scale.setScalar(mix(1, 0.25, clamp(over * 1.6 - 0.6)));
    g.visible = over < 1;
  }

  // how near the visitor is, 0 to 1
  near(k) {
    this.lamp.intensity = 0.5 + 2.6 * k;
  }
  // `gaze` is where the visitor points, -1 to 1 each way
  tick(time, dt, gaze) {
    if (this.leap) {
      const { leap } = this;
      leap.t = clamp(leap.t + (leap.back ? -dt : dt) / LEAP);
      this.pose(leap.t);
      if (leap.t === (leap.back ? 0 : 1)) {
        this.set(leap.back ? 1 : 0);
        leap.done?.();
      }
      return;
    }
    if (!this.caught) return;
    this.nextBlink -= dt;
    if (this.nextBlink < -0.16) this.nextBlink = 1.6 + ((time * 7.3) % 1) * 2.6;
    const shut = this.nextBlink < 0 ? Math.sin((-this.nextBlink / 0.16) * Math.PI) : 0;
    for (let i = 0; i < 2; i++) this.look[i] += (clamp(gaze[i], -1, 1) - this.look[i]) * Math.min(1, dt * 5);
    for (const eye of this.eyes) {
      eye.scale.y = 1 - shut * 0.92;
      eye.dark.position.x = this.look[0] * 0.02;
      eye.dark.position.y = -this.look[1] * 0.018;
    }
    this.thing.position.y = BODY.y + Math.abs(Math.sin(time * 2.1)) * 0.012;
    this.thing.rotation.set(this.look[1] * 0.12, this.look[0] * 0.22, Math.sin(time * 1.3) * 0.03);
  }
}
