/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A still painting is made one strip at a time. Its two neighbours reach
// across the seams. All the other mountains and clouds can be put away.
import { World } from '../world.js';
import { Steed } from '../steed.js';
import { PLACES } from '../places.js';
import { Plain } from './plain.js';

const quiet = () => {};
export class Printer {
  constructor(plan) {
    this.plan = plan;
    this.world = new World({ width: plan.width }, { calm: true, Panel: Plain });
    this.world.panel.cam.w = plan.stops[0].w;
    this.steed = new Steed(this.world, quiet);
  }
  nearby(i) {
    const { world } = this;
    const keep = world.places.filter((p) => Math.abs(p.index - i) <= 1);
    if (keep.length === world.places.length) return;
    const spans = new Set(keep.map((p) => p.span));
    const moving = new Set([...world.free, ...keep.flatMap((p) => p.live)].map((it) => it.sheet));
    world.panel.sheets = world.panel.sheets.filter((s) => (s.live ? moving.has(s) : spans.has(s.span)));
    // The software painter reads colour straight from the brush and
    // never looks up a piece by its texture index.
    world.pieces = world.pieces.filter((v) => !v.place || keep.includes(v.place));
    world.places = keep;
  }
  make(i, which, path) {
    const { world, plan } = this;
    const spec = plan.stops[i];
    if (!spec) return;
    const present = world.places.find((p) => p.index === i);
    const app = plan.list[which] ?? null;
    if (present) {
      if (present.turn && present.selection !== which) {
        present.turn(app, which, path);
        present.selection = which;
      }
      return present;
    }
    const p = world.place(PLACES[spec.stop], {
      ...spec,
      calm: true,
      says: quiet,
      selection: which,
      apps: { list: plan.list, app, at: which },
      speller: plan.list[plan.spell] ?? null,
      path,
    });
    p.still?.();
    return p;
  }
  paint({ i, which, path, words }) {
    this.nearby(i);
    const { world, steed, plan } = this;
    const { panel } = world;
    const p = this.make(i, which, path);
    this.make(i - 1, which, path);
    this.make(i + 1, which, path);
    const { top, h } = p;
    Object.assign(panel.cam, { x: 0, y: top + h / 2, h: h / 2 });
    panel.keep(words, plan.pageWidth, h * plan.unit, plan.soft);
    const home = typeof p.home === 'function' ? p.home(h / 2) : p.home;
    const [x, y, s, r] = home ?? [0, 4, 0.7];
    steed.put(p.stable ?? [x, top + (i ? Math.max(1.6, Math.min(y, h - 1.6)) : y), s, r]);
    world.draw();
    const image = panel.image;
    panel.image = null;
    return image;
  }
}
