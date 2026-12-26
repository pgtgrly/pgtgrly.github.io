/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What you can do to a pane: lift it out and lean it on the step, give it another colour, put it back.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { clamp, mix, smooth, rng, TAU } from '../kit/shape.js';
import { SHELF } from '../drawing/shelf.js';
import { known, say } from '../page.js';
import { w } from '../world.js';
import { LOOSE, PLACE } from './shaders.js';

const LEAN = 0.3; // how a pane rests on the step

export class Loose {
  constructor(sheet) {
    this.sheet = sheet;
    this.out = [];
    this.busy = new Set();
    this.meshes = []; // for the shadows, which they do not throw
  }
  // the first free place along the step
  #slot(p) {
    let n = 0;
    while (this.out.some((q) => q !== p && q.slot === n)) n++;
    return n;
  }
  #rest({ slot }) {
    const { tall } = w.pl,
      row = tall ? 8 : 20;
    return V(
      mix(-1, 1, ((slot % row) + 0.5) / row) * (tall ? 1.55 : 4.9),
      tall ? 0 : 0.17,
      1.42 + (Math.floor(slot / row) % 4) * 0.16,
    );
  }
  #cut(p) {
    const { pl } = w,
      [x0, y0, x1, y1] = p.box,
      edge = 0.02,
      [wide, high] = [x1 - x0 + edge * 2, y1 - y0 + edge * 2],
      g = new T.PlaneGeometry(wide, high),
      uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, (x0 - edge + uv.getX(k) * wide + pl.half) / pl.W, (y0 - edge + uv.getY(k) * high) / pl.H);
    p.mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        vertexShader: PLACE,
        fragmentShader: LOOSE,
        uniforms: {
          ...w.glassy,
          ...this.sheet.uniforms,
          uMe: { value: p.id },
          uMine: { value: V(...p.rgb) },
        },
      }),
    );
    p.home = V((x0 + x1) / 2, (y0 + y1) / 2 + pl.sill, 0.05);
    p.high = (y1 - y0) / 2;
    p.k = 0;
    this.meshes.push(p.mesh);
  }
  isOut(p) {
    return this.out.includes(p);
  }
  // out, or back in if it is out already
  lift(p, { quiet = false, wait = 0 } = {}) {
    if (p.busy) return;
    if (!quiet) w.ring(p);
    const i = this.out.indexOf(p);
    if (i >= 0) {
      this.out.splice(i, 1);
      p.go = -1;
    } else {
      this.out.push(p);
      p.slot = this.#slot(p);
      p.go = 1;
      if (!p.mesh) this.#cut(p);
      p.mesh.material.uniforms.uMine.value.set(...p.rgb);
      w.scene.add(p.mesh);
      p.in = 0;
      this.sheet.ink(p);
      glitter(p, 5);
    }
    p.wait = wait;
    p.busy = true;
    this.busy.add(p);
    known();
  }
  stain(p, name, sheet = this.sheet) {
    const r = rng(p.id + name.length * 7),
      l = 1 + (r() - 0.5) * 0.3;
    p.first ??= { rgb: p.rgb, c: p.c };
    p.c = name;
    this.#turn(
      p,
      SHELF[name].map((v) => clamp(v * l * (1 + (r() - 0.5) * 0.12), 0.002, 1)),
      sheet,
    );
    w.ring(p);
    if (sheet === this.sheet) glitter(p, 8);
    known();
  }
  #turn(p, rgb, sheet) {
    Object.assign(p, { old: [...p.rgb], new: rgb, turned: 0, sheet });
    this.busy.add(p);
  }
  mend(sheets) {
    [...this.out].forEach((p, i) => {
      p.busy = false;
      this.lift(p, { quiet: i > 6, wait: i * 0.03 });
    });
    for (const sheet of sheets)
      for (const p of sheet.car.panes) {
        if (!p?.first) continue;
        p.c = p.first.c;
        this.#turn(p, p.first.rgb, sheet);
        p.first = null;
      }
    say('Every pane is back where it was.');
  }

  tick(dt) {
    for (const p of this.busy) {
      if (p.go) this.#carry(p, dt);
      if (p.new) this.#fade(p, dt);
      if (!p.go && !p.new) this.busy.delete(p);
    }
  }
  #carry(p, dt) {
    if (p.wait > 0) {
      p.wait -= dt;
      return;
    }
    p.k = clamp(p.k + (p.go * dt) / 1.15);
    const k = smooth(0, 1, p.k),
      to = this.#rest(p),
      arc = Math.sin(k * Math.PI),
      { position, rotation } = p.mesh;
    position.set(
      mix(p.home.x, to.x, k),
      mix(p.home.y, to.y + p.high * Math.cos(LEAN) + 0.01, k * k) + arc * 0.1,
      mix(p.home.z, to.z - Math.sin(LEAN) * p.high * 0.2, Math.min(1, k * 1.6)) + arc * 0.9,
    );
    rotation.set(
      -LEAN * k,
      arc * 0.9 * (p.id % 2 ? 1 : -1),
      arc * 0.5 * ((p.id % 3) - 1) + k * (((p.id * 7) % 11) / 11 - 0.5) * 0.12,
    );
    if (p.go > 0 ? p.k < 1 : p.k > 0) return;
    if (p.go < 0) {
      p.in = 1;
      w.scene.remove(p.mesh);
      this.sheet.ink(p);
      glitter(p, 4);
    }
    p.go = 0;
    p.busy = false;
  }
  #fade(p, dt) {
    p.turned = clamp(p.turned + dt / 0.5);
    p.rgb = p.old.map((v, i) => mix(v, p.new[i], p.turned));
    p.mesh?.material.uniforms.uMine.value.set(...p.rgb);
    p.sheet.ink(p);
    if (p.turned >= 1) p.new = null;
  }
}

// a few sparks of a pane's own colour
export function glitter({ x, y, rgb }, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      [c, s] = [Math.cos(a), Math.sin(a)],
      v = 0.2 + Math.random() * 0.8;
    w.sparks.add(
      x + c * 0.08,
      y + w.pl.sill + s * 0.08,
      0.12,
      c * v,
      s * v + 0.3,
      0.5 + Math.random(),
      0.5 + Math.random() * 0.5,
      0.01 + Math.random() * 0.008,
      ...rgb.map((q) => q * 3 + 0.3),
    );
  }
}
