/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The app's plank on the studio's truck. It is a tailgate: the latch knocks, it drops on its chains, slides away under the floor,
// and the next app's plank is standing behind it.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import { clamp, mix, smooth as ease } from '../kit/shape.js';
import * as A from '../paint.js';
import { draw } from '../marks.js';
import { plank } from '../boards/plank.js';
import { chromeM, dark, enamel, PAINT_LIMIT, strip } from '../trucks/materials.js';
import { plane } from '../trucks/shapes.js';

const LINKS = 15;
const OUT = 0.04; // how far it stands out from the board
const BEHIND = 0.026; // and the next one behind it
export const TIME = 1.5; // seconds for the whole of it
// light, so the dark blue words read the same on all of them
const COATS = [
  ['#eaf8ff', A.COB, '#bfe2f5'],
  ['#fff1cf', A.RED, '#f3d79a'],
  ['#e8f8df', A.GRN, '#bfe3b0'],
  ['#fdeaf4', A.MAG, '#f2c2dc'],
];

function paper(app, i, w, h, px, back) {
  const [col, edge, faint] = COATS[i % COATS.length];
  const b = A.board(w, h, px, back ? A.NAVY : col, 21 + i);
  if (back) {
    A.rays(w / 2, h, w * 1.2, 24, '#0c2f8e', '#1242b0');
    A.surround('stripes', 0, 0, w, h, 7, A.K, A.YEL, A.YEL);
    A.ctx().fillStyle = A.YEL;
    draw(A.ctx(), app, w / 2, h / 2, Math.min(w, h) * 0.5);
    return b;
  }
  plank(3, 3, w - 6, h - 6, col, edge, 3);
  // its picture, very pale, behind the words
  A.ctx().fillStyle = faint;
  A.ctx().globalAlpha = 0.45;
  draw(A.ctx(), app, w / 2, h / 2, Math.min(w, h) * 0.78);
  A.ctx().globalAlpha = 1;
  for (const [x, y, a] of [
    [7, 7, 0.78],
    [w - 7, 7, Math.PI - 0.78],
  ]) {
    for (const q of [-0.6, 0.6]) A.leaf(x, y, a + q, 9, A.GRN, 0.26);
    A.rose(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 3.8, edge, 0, 0.3);
  }
  return b;
}

export class Tailgate {
  // rect: the opening, [x, y, w, h] in cm on the board; wide and high: the board itself, in metres
  constructor(truck, { rect, wide, high, px, list, app }) {
    const [x, y, w, h] = rect;
    Object.assign(this, { list, px, w: w / 100, h: h / 100, planks: new Map(), at: app, t: TIME });
    this.hinge = new T.Group();
    this.surface = plane(this.w, this.h);
    this.wood = box(this.w, this.h, 0.036);
    this.link = new T.Matrix4();
    this.twist = new T.Matrix4();
    this.hinge.position.set(x / 100 + this.w / 2 - wide / 2, truck.userData.y0 + high - (y + h) / 100, OUT);
    truck.add(this.hinge);
    this.links = new T.InstancedMesh(new T.TorusGeometry(0.017, 0.0055, 6, 10), chromeM, LINKS * 2);
    this.links.frustumCulled = false;
    this.links.castShadow = true;
    this.links.visible = false;
    this.hinge.add(this.links);
    if (this.at) this.#plank(this.at).visible = true;
  }
  #plank(app) {
    if (!this.planks.has(app)) {
      const i = this.list.indexOf(app);
      const [w, h, px] = [this.w, this.h, Math.min(640, Math.round(this.px * (this.w / 2.5)))];
      const g = new T.Group();
      const front = new T.Mesh(this.surface, enamel(paper(app, i, w * 100, h * 100, px, false)));
      const back = new T.Mesh(this.surface, enamel(paper(app, i, w * 100, h * 100, px >> 1, true)));
      const wood = new T.Mesh(this.wood, dark);
      back.rotation.y = Math.PI;
      back.position.z = -0.039;
      wood.position.z = -0.0195;
      for (const o of [front, back, wood]) {
        o.position.y = h / 2;
        o.castShadow = o.receiveShadow = true;
      }
      g.add(front, back, wood);
      g.visible = false;
      this.hinge.add(g);
      this.planks.set(app, g);
      if (this.planks.size > PAINT_LIMIT) {
        for (const [key, old] of this.planks) {
          if (key === this.at || key === this.old || key === app) continue;
          old.removeFromParent();
          this.planks.delete(key);
          // Their wooden cores and the geometry on both faces are shared.
          for (const mesh of old.children) if (mesh.material !== dark) strip(mesh.material);
          break;
        }
      }
    }
    return this.planks.get(app);
  }
  // Warm the first few before anyone asks, one at a time.
  ready(i) {
    if (this.list[i]) this.#plank(this.list[i]);
  }
  rest() {
    this.#finish();
  }
  // a promise that is kept when the new plank can be read
  to(app, { still = false } = {}) {
    this.#finish();
    if (app === this.at) return;
    [this.old, this.at] = [this.at, app];
    const next = this.#plank(app);
    next.visible = true;
    next.position.z = -BEHIND;
    this.t = 0;
    return new Promise((done) => {
      this.done = done;
      if (still) this.#finish();
    });
  }
  #finish() {
    this.t = TIME;
    if (this.old) this.#rest(this.#plank(this.old), false);
    if (this.at) this.#rest(this.#plank(this.at), true);
    this.old = null;
    this.links.visible = false;
    this.done?.();
    this.done = null;
  }
  #rest(g, seen) {
    g.visible = seen;
    g.position.set(0, 0, 0);
    g.rotation.x = 0;
  }
  get busy() {
    return this.t < TIME;
  }
  // the one that is coming down, until it has slid away
  get falling() {
    return this.busy && this.old ? this.#plank(this.old) : null;
  }
  tick(dt) {
    if (!this.busy) return;
    this.t += dt;
    if (!this.busy) return this.#finish();
    const k = this.t / TIME;
    const g = this.#plank(this.old);
    // a knock, the drop, a bounce on the chains, then in under the floor
    const fall = clamp((k - 0.05) / 0.37);
    const bounce = k > 0.42 ? Math.abs(Math.sin((k - 0.42) * 30)) * 0.16 * Math.exp(-(k - 0.42) * 14) : 0;
    const angle = fall ** 2.2 * 1.62 - bounce + (k < 0.05 ? Math.sin(k * 90) * 0.02 : 0);
    const slide = ease(0.66, 0.98, k);
    g.rotation.x = angle;
    g.position.set(0, -0.02 * fall, 0.03 - slide * (this.h + 0.08));
    this.#plank(this.at).position.z = -BEHIND * (1 - slide);
    if (k > 0.51) {
      this.done?.();
      this.done = null;
    }
    this.#chains(g, angle, slide);
  }
  #chains(g, angle, slide) {
    const m = this.link,
      turn = this.twist;
    this.links.visible = slide < 0.2;
    if (!this.links.visible) return;
    const y = Math.cos(angle) * this.h * 0.86;
    const z = Math.sin(angle) * this.h * 0.86 + g.position.z;
    const slack = Math.max(0, 1.2 - angle) * 0.12;
    for (let i = 0; i < LINKS; i++) {
      const t = (i + 0.5) / LINKS;
      for (const s of [-1, 1]) {
        turn.makeRotationY(i % 2 ? Math.PI / 2 : 0);
        m.makeRotationX(-Math.PI / 2 + Math.atan2(this.h * 0.86 - y, z || 0.01)).multiply(turn);
        m.setPosition(
          s * (this.w / 2 - 0.05),
          mix(this.h * 0.86, y, t) - Math.sin(t * Math.PI) * slack,
          mix(0.03, z, t),
        );
        this.links.setMatrixAt(i * 2 + (s > 0), m);
      }
    }
    this.links.instanceMatrix.needsUpdate = true;
  }
}
