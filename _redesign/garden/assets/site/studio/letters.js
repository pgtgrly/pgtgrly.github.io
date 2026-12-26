/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured app's word on clay tiles. The first letters lie there; the others are under the sand until somebody digs them out.
import * as T from '../kit/three.min.js';
import { TAU, clamp, smooth } from '../kit/shape.js';
import { at, box, drawn, mesh } from '../kit/geo.js';
import { font } from '../faces.js';
import { tiles } from '../words.js';

const GAP = 1.13, // from one tile to the next, in tiles
  LEAN = [0.03, -0.04, 0.02, -0.02, 0.035];

const glaze = (o) =>
  new T.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.18, ...o });
const face = (letter, late) =>
  drawn(256, 256, (x, w) => {
    x.fillStyle = late ? '#c9702f' : '#efe7d5';
    x.fillRect(0, 0, w, w);
    x.fillStyle = late ? '#fff3dd' : '#1d3b3f';
    x.font = font(205, 700);
    x.textAlign = 'center';
    const m = x.measureText(letter);
    x.fillText(letter, w / 2, w / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  });

export class Letters {
  constructor(w) {
    this.w = w;
    this.group = new T.Group();
    const block = box(1, 0.42, 1, 0.16, 4),
      side = [glaze({ color: '#ece3d0' }), glaze({ color: '#bf6829' })];
    this.all = tiles.map(({ letter, late, i }) => {
      const g = new T.Group(),
        top = mesh(
          at(new T.PlaneGeometry(0.76, 0.76), 0, 0.2115, 0, -Math.PI / 2),
          glaze({ map: face(letter, late) }),
          {
            cast: false,
          },
        );
      g.add(mesh(block, side[+late]), top);
      this.group.add(g);
      return { g, late, i, out: late ? 0 : 1, hop: 0, spin: 0, t: 9, found: !late };
    });
    this.away = 0; // 1: another app is shown, so they lie under the sand
    this.sunk = 0;
  }
  // a row in this place, with so much room left at its end, in tiles
  put({ x, z, w: wide, d }, room = 0) {
    const n = this.all.length,
      s = (this.size = Math.min(wide / ((n + room) * GAP), 1.1, d / 1.4));
    this.long = n * GAP * s;
    this.x = x - ((n + room) * GAP * s) / 2 + (GAP * s) / 2;
    this.mid = this.x + this.long / 2 - (GAP * s) / 2;
    this.z = z;
    this.group.scale.setScalar(s);
    this.group.position.set(this.x, s * 0.21 + 0.02, z);
    return this;
  }
  at(i) {
    return this.x + i * GAP * this.size;
  }
  get hidden() {
    return this.all.filter((l) => !l.found);
  }
  // which one lies under the finger
  under(p) {
    if (this.away || !this.all.length || Math.abs(p.z - this.z) > this.size * 0.7) return null;
    const l = this.all[Math.round((p.x - this.x) / (GAP * this.size))];
    return l?.found ? l : null;
  }
  hop(l, high = 0.8, spin = 1, wait = 0) {
    Object.assign(l, { hop: high, spin, t: -wait });
  }
  // up it comes
  find(l) {
    l.found = true;
    this.hop(l, 1.3, 1);
  }
  all_(found) {
    for (const l of this.all) if (l.late) Object.assign(l, { found, out: +found, hop: 0 });
  }
  step(dt) {
    const { w, size } = this;
    this.sunk += (this.away - this.sunk) * (w.still ? 1 : Math.min(1, dt * 5));
    for (const l of this.all) {
      l.t += dt;
      l.out = clamp(l.out + (l.found ? dt * 5 : -1));
      const long = Math.sqrt((8 * l.hop * size) / 14),
        k = l.hop ? clamp(l.t / long) : 1,
        down = (1 - l.out) * 0.6 + smooth(0, 1, this.sunk) * 0.62;
      l.g.visible = down < 0.59;
      l.g.position.set(l.i * GAP, 4 * l.hop * k * (1 - k) - down, 0);
      l.g.rotation.set(k * l.spin * TAU, LEAN[l.i % LEAN.length], 0);
      if (l.hop && k >= 1) this.land(l);
    }
  }
  land(l) {
    const { w, size, z } = this,
      x = this.at(l.i);
    l.hop = 0;
    w.sound.play('click', { pan: x / w.span });
    w.sand.mark(x, z, 0, size * 0.85, size * 0.85, 3, 0.7, l.i);
  }
}
