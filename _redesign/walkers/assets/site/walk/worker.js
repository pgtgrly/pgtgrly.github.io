/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lessons happen here, off to one side, so that the picture never waits for them.
import { plan } from './body.js';
import { School } from './learn.js';
const class_ = new Map();
let on = true,
  timer = 0;
function turn() {
  timer = 0;
  if (!on) return;
  let pick = null,
    low = 1e9;
  for (const c of class_.values()) {
    const v = c.wait ? 1e9 : (c.s.gen + 1) / c.keen;
    if (c.s.gen < c.most && v < low) {
      low = v;
      pick = c;
    }
  }
  if (!pick) return;
  const t = performance.now(),
    tries = pick.s.next(pick.how, pick.secs),
    best = pick.s.best.slice(0, 3).map((b) => ({ g: b.g, far: b.far, score: b.score, fell: b.fell }));
  postMessage({
    id: pick.id,
    gen: pick.s.gen,
    best,
    tries: pick.crowd ? tries.map((t) => ({ g: t.g, far: t.far })) : null,
  });
  timer = setTimeout(turn, Math.max(16, (performance.now() - t) * 0.8));
}
onmessage = ({ data: m }) => {
  if (m.on !== undefined) on = m.on;
  if (m.drop) class_.clear();
  for (const w of m.want || []) {
    const c = class_.get(w.id);
    if (c && !w.anew) {
      c.keen = w.keen ?? c.keen;
      c.wait = w.wait;
      c.crowd = w.crowd ?? c.crowd;
      continue;
    }
    class_.set(w.id, {
      id: w.id,
      how: w.how?.steps
        ? {
            ...w.how,
            ground: (x) => (Math.abs(((((x / 1.6 + 0.5) % 1) + 1) % 1) * 1.6 - 0.8) < 0.13 ? w.how.steps : 0),
          }
        : w.how || {},
      secs: w.secs || 5,
      most: w.most || 120,
      keen: w.keen || 1,
      crowd: w.crowd,
      wait: w.wait,
      s: new School(plan(w.letter), w.seed, w.saved),
    });
  }
  if (!on) {
    clearTimeout(timer);
    timer = 0;
  } else if (!timer) timer = setTimeout(turn, 0);
};
