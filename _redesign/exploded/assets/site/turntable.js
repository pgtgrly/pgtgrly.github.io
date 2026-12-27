/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letter disc has two sides. The front spells the featured app's word; the other side is enamelled with the picture of whichever app is being shown.
import * as T from './kit/three.min.js';
import { mix, smooth as ease, TAU } from './kit/shape.js';
import { drawn } from './kit/geo.js';
import { plate, round, spin, teeth } from './metal.js';
import { M, finish } from './finish.js';
import { loops } from './marks.js';
import { game, tiles } from './words.js';
import { apps } from './apps.js';

const LASTS = 0.61, // seconds to turn over
  WIDE = 9.6, // millimetres across the picture
  MARK = 6.24, // and across the app's mark on it
  ENAMEL = [
    ['#c33a1c', '#5a0f0a'],
    ['#0f7a68', '#04322f'],
    ['#6b3aa6', '#25104a'],
    ['#c98a16', '#5e3403'],
    ['#1c56c0', '#07184f'],
  ];
const up = new T.Vector3(0, 1, 0),
  q = new T.Quaternion();

/** An app's mark in pale enamel, with a gold wire round every shape. n picks the colour of the ground. */
export const enamel = (app, n) =>
  drawn(1024, 1024, (c, w) => {
    const k = w / WIDE,
      [light, dark] = ENAMEL[n % ENAMEL.length],
      ground = c.createRadialGradient(0, 0, 0, 0, 0, 4.8 * k);
    c.translate(w / 2, w / 2);
    ground.addColorStop(0, light);
    ground.addColorStop(1, dark);
    c.fillStyle = ground;
    c.fillRect(-w / 2, -w / 2, w, w);
    // rays under the enamel
    c.lineWidth = 0.035 * k;
    c.strokeStyle = 'rgba(255,255,255,.16)';
    for (let i = 0; i < 96; i++) {
      c.beginPath();
      for (let j = 0; j <= 24; j++) {
        const r = mix(0.6, 4.1, j / 24) * k,
          a = (i / 96) * TAU + Math.sin(j * 0.9) * 0.028;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.stroke();
    }
    const gold = '#f3c46b';
    c.strokeStyle = gold;
    for (const [r, thick] of [
      [4.22, 0.09],
      [3.98, 0.035],
    ]) {
      c.lineWidth = thick * k;
      c.beginPath();
      c.arc(0, 0, r * k, 0, TAU);
      c.stroke();
    }
    // Gold minute pips stand above a second, cross-cut ring in the enamel.
    for (let i = 0; i < 60; i++) {
      const a = (TAU * i) / 60,
        r = 3.72 * k;
      c.beginPath();
      c.arc(r * Math.cos(a), r * Math.sin(a), k * (i % 5 ? 0.033 : 0.093), 0, TAU);
      c.fillStyle = i % 5 ? '#e8c173' : '#fff4cf';
      c.fill();
    }
    c.beginPath();
    for (const L of loops(app, 1.5)) {
      L.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * MARK * k, -y * MARK * k));
      c.closePath();
    }
    const pale = c.createLinearGradient(0, -2.8 * k, 0, 2.8 * k);
    pale.addColorStop(0, '#fffdf4');
    pale.addColorStop(1, '#ead9b4');
    c.fillStyle = pale;
    c.fill('evenodd');
    c.lineJoin = 'round';
    c.lineWidth = 0.085 * k;
    c.strokeStyle = gold;
    c.stroke();
  });

export class Turntable {
  constructor(w) {
    this.w = w;
    // the picture is on the back of whichever disc is the last one
    const disc = (this.disc = w.by('more') ?? w.by('letters'));
    this.pivot = new T.Vector3();
    this.a = this.to = this.turned ? Math.PI : 0; // how far it has turned over
    this.pictures = new Map();
    const g = plate(round(4.42, 90), [], -0.5, -0.34, 0.03),
      { uv, position: p } = g.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 - p.getX(i) / WIDE, p.getY(i) / WIDE + 0.5);
    this.other = new T.Mesh(
      g,
      finish('reverse', {
        color: [1, 1, 1],
        rough: 0.24,
        metal: 0,
        coat: 1,
        map: this.picture(apps.app),
        shade: 0.5,
      }),
    );
    const rim = new T.Mesh(
      spin(
        [
          [4.4, -0.62],
          [4.62, -0.66],
          [4.86, -0.52],
          [4.86, -0.2],
          [4.4, -0.2],
          [4.4, -0.62],
        ],
        120,
      ),
      M.gold(),
    );
    for (const m of [this.other, rim]) {
      m.castShadow = m.receiveShadow = true;
      m.userData.part = disc;
      disc.mesh.add(m);
    }
    // A pierced winding wheel takes the place of the fuse when the enamel face is showing.
    const shell = w.fuse.bomb.mesh;
    this.black = { geometry: shell.geometry, material: shell.material };
    this.gear = {
      geometry: plate(
        teeth(22, 0.12),
        [
          round(0.16, 20),
          ...Array.from({ length: 6 }, (_, i) => {
            const a = (TAU * i) / 6;
            return round(0.282, 28, 0.71 * Math.cos(a), 0.71 * Math.sin(a));
          }),
        ],
        -0.23,
        0.22,
        0.055,
      ),
      material: M.gold(),
    };
    this.mount();
  }
  mount() {
    const { fuse } = this.w;
    const shell = fuse.bomb.mesh;
    fuse.out();
    Object.assign(shell, this.turned ? this.gear : this.black);
    shell.children.forEach((c) => (c.visible = !this.turned));
    if (!this.turned) fuse.fresh();
  }
  picture(app) {
    const n = Math.max(0, apps.list.indexOf(app));
    if (!this.pictures.has(n)) {
      if (this.pictures.size >= 5) {
        for (const [j, t] of this.pictures)
          if (t !== this.other?.material.map) {
            t.dispose();
            this.pictures.delete(j);
            break;
          }
      }
      this.pictures.set(n, enamel(app, n));
    }
    return this.pictures.get(n);
  }
  /** Is it the featured app that is being shown? With no apps at all there is nothing else to show. */
  get featured() {
    return !apps.app || apps.app === game;
  }
  // an app without a word to spell has its picture shown from the start
  get turned() {
    return !!apps.app && !(this.featured && tiles.length);
  }
  /** Another app has been asked for. */
  show(app, d) {
    this.mount();
    const other = this.turned,
      from = this.a;
    // half a turn from one side to the other; from one picture to the next, half a turn as well, and nobody sees the change
    this.from = from;
    this.to = other ? Math.PI : 0;
    this.d = d < 0 ? -1 : 1;
    this.next = other ? this.picture(app) : null;
    this.same = Math.abs(this.to - from) < 1e-3;
    this.clock = 0;
  }
  step(dt) {
    this.other.rotation.z = -this.w.clockwork.turn(this.disc.turn); // the picture stays upright
    if (this.clock === undefined) return;
    this.clock += dt;
    const k = ease(0, 1, this.clock / LASTS),
      edge = k > 0.5; // it is edge on, so this is the moment to change the picture
    if (edge && this.next) {
      this.other.material.map = this.next;
      this.next = null;
    }
    this.a = this.same ? this.to + this.d * (edge ? k - 1 : k) * Math.PI : mix(this.from, this.to, k);
    if (k < 1) return;
    this.a = this.to;
    this.clock = undefined;
  }
  /** How fast it is turning over, 0 to 1. */
  get hurry() {
    return this.clock === undefined ? 0 : Math.sin(Math.min(1, this.clock / LASTS) * Math.PI);
  }
  /** Takes a part that is on the disc round with it. much: 0 to 1, all of that when the watch is open and none when it is shut. */
  carry(p, much) {
    const o = p.mesh,
      { pivot } = this;
    if (p.kind === 'letters') pivot.copy(o.position);
    const a = this.a * (this.turned ? 1 : much);
    if (!a) return;
    const x = o.position.x - pivot.x,
      z = o.position.z - pivot.z + 0.25;
    o.position.x = pivot.x + x * Math.cos(a) + z * Math.sin(a);
    o.position.z = pivot.z - 0.25 - x * Math.sin(a) + z * Math.cos(a);
    o.quaternion.premultiply(q.setFromAxisAngle(up, a));
  }
}
