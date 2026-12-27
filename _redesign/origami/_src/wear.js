/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the paper remembers: every fold up to here, those of earlier models fainter, and the visitor's own.
import { clamp } from './page.js';

const OLD = 0.42, // how clear the creases of the models before this one still are
  LAST = 0.3; // the last step of a model only opens it, and hardly leaves a crease

export class Wear {
  constructor({ light, stops, models, shop }) {
    Object.assign(this, { light, stops, models, shop });
    this.key = '';
    this.met = {}; // how far the models at the stop with the apps have ever been folded
  }
  // u: where the visitor is. now: see way.js. own: the creases the visitor made
  tick(u, now, own) {
    const { met, stops, models, shop } = this,
      done = Math.floor(u + 1e-6),
      going = now.m && now.which > done ? now.p : 0;
    if (now.which === shop && now.m) met[now.name] = Math.max(met[now.name] ?? 0, now.p);
    const apps = Object.entries(met),
      far = apps.map(([, v]) => Math.floor(v * 60)),
      key = [done, now.name, Math.floor(going * 200), far, own.length, Object.keys(models).length].join();
    if (key === this.key) return;
    this.key = key;
    this.out = [];
    stops.names.forEach((_, i) => {
      const name = stops.model(i);
      if (name && i <= done) this.#all(name, 1, now);
      else if (name && name === now.name) this.#all(name, going, now);
    });
    if (shop >= 0 && done >= shop - 1) for (const [name, v] of apps) this.#all(name, v, now);
    for (const c of own) this.#add(c, 1);
    this.light.crease(this.out);
  }
  // the creases of a model that has been folded this far
  #all(name, far, now) {
    const m = this.models[name];
    if (!m) return;
    for (const c of m.creases) {
      const w = clamp(far * m.steps - c.step);
      if (w > 0) this.#add(c, w * (c.step === m.steps - 1 ? LAST : 1) * (name === now.name ? 1 : OLD));
    }
  }
  #add(c, w) {
    const { out } = this;
    out.push(c.a[0], c.a[1], c.b[0], c.b[1], c.hill, w, (out.length / 8 + 1) * 0.37 + 1, 0); // the last but one makes each a little different
  }
}
