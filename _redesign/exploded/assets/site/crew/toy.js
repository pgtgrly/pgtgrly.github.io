/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What both of them are: an automaton of enamel and steel, in pieces that turn on their joints and fly apart with the watch.
import * as T from '../kit/three.min.js';
import { join } from '../kit/geo.js';
import { plate, round } from '../metal.js';
import { finish, M } from '../finish.js';
import { rr } from '../parts/where.js';

const glaze = (name, color) =>
  finish(name, { color, rough: 0.16, metal: 0, coat: 1, shade: 0.45, edge: 0.05 });
export const E = {
  orange: () => glaze('glaze orange', [0.9, 0.17, 0.018]),
  ivory: () => glaze('glaze ivory', [0.84, 0.76, 0.6]),
  teal: () => glaze('glaze teal', [0.01, 0.23, 0.22]),
  pale: () => glaze('glaze pale', [0.93, 0.87, 0.74]),
  onyx: () => glaze('glaze onyx', [0.008, 0.01, 0.016]),
  coffee: () => glaze('glaze coffee', [0.05, 0.018, 0.006]),
  // the stuff that makes the hands of a watch shine in the dark
  lume: () => finish('lume', { color: [0.7, 1, 0.86], rough: 0.5, metal: 0, glow: [0.62, 0.98, 0.8] }),
  ...M,
};
export class Toy {
  constructor() {
    this.mesh = new T.Group();
    this.pieces = [];
    this.glad = 0; // seconds of smiling left
    this.blink = 0;
  }
  /** A piece that turns on its joint. shapes: [geometry or list of them, material]. fly: where it goes at the bang. */
  piece(joint, shapes, { on = this.mesh, fly = null } = {}) {
    const g = new T.Group();
    g.position.set(...joint);
    for (const [shape, material] of shapes) {
      const m = new T.Mesh(Array.isArray(shape) ? join(shape) : shape, material);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    on.add(g);
    if (fly) {
      const turn = new T.Vector3(fly[1], fly[2], fly[0]).normalize();
      this.pieces.push({ g, home: g.position.clone(), fly: new T.Vector3(...fly), turn });
    }
    return g;
  }
  /** Two eyes on a dark screen. w, h: half the screen. They look, blink and smile. */
  screen(on, [x, y, z], [w, h], eye) {
    const glass = plate(rr(w, h, Math.min(w, h) * 0.55), [], 0, 0.08, 0.03),
      rim = plate(rr(w + 0.07, h + 0.07, h * 0.6), [rr(w, h, h * 0.55)], 0, 0.1, 0.03),
      face = this.piece(
        [x, y, z],
        [
          [glass, E.onyx()],
          [rim, E.steel()],
        ],
        { on },
      );
    this.eyes = [-1, 1].map((s) => {
      const open = plate(rr(eye * 0.42, eye, eye * 0.4), [], 0.075, 0.12, 0.015),
        L = [];
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI;
        L.push([Math.cos(a) * eye * 0.86, Math.sin(a) * eye * 0.95]);
      }
      for (let i = 14; i >= 0; i--) {
        const a = (i / 14) * Math.PI;
        L.push([Math.cos(a) * eye * 0.5, Math.sin(a) * eye * 0.52]);
      }
      const g = this.piece(
        [s * w * 0.43, 0, 0],
        [
          [open, E.lume()],
          [plate(L, [], 0.075, 0.12, 0.012), E.lume()],
        ],
        {
          on: face,
        },
      );
      g.userData.x = g.position.x;
      return g;
    });
  }
  /** look: [x, y], each -1 to 1. */
  see(dt, t, look) {
    this.glad = Math.max(0, this.glad - dt);
    const smiling = this.glad > 0,
      shut = !smiling && (t * 0.37 + this.blink) % 1 < 0.045;
    for (const g of this.eyes) {
      const [open, smile] = g.children;
      open.visible = !smiling;
      smile.visible = smiling;
      open.scale.y = shut ? 0.12 : 1;
      g.position.x = g.userData.x + look[0] * 0.1;
      g.position.y = look[1] * 0.07 + (smiling ? -0.08 : 0);
    }
  }
  /** far: 0 to 1, as the watch itself flies apart. */
  scatter(far) {
    for (const { g, home, fly, turn } of this.pieces) {
      g.position.copy(home).addScaledVector(fly, far);
      if (far > 0.001) g.rotateOnAxis(turn, far * 7);
    }
  }
}
/** A joint is a ruby, as everywhere else in a watch. */
export const jewel = (x, y, z, r) => new T.SphereGeometry(r, 20, 14).translate(x, y, z);
export const disc = (r, z0, z1, hole = 0) =>
  plate(round(r, 48), hole ? [round(hole, 40)] : [], z0, z1, 0.025);
