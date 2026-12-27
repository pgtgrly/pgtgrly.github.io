/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is said out loud, and the rings a touch leaves: both go straight onto the page of letters.
import { INK } from '../inks.js';
import { V } from '../place/mould.js';

const LASTS = 2.2;
const RING = 1.6;

export function says(w) {
  const { type, eyes } = w;
  const at = V();
  let said = [];
  let rings = [];
  let shown = 0;
  return {
    say(o, text, ink = INK.red, up = 4) {
      if (!text) return;
      said = said.filter((q) => q.o !== o);
      said.push({ o, text, ink, up, t: w.t });
    },
    ring(x, y, loud = 1) {
      rings.push({ x: x * w.dpr, y: (w.vh - y) * w.dpr, t: w.t, loud });
      if (rings.length > 4) rings.shift();
    },
    ringAt(p, loud) {
      const q = eyes.seen(p);
      if (q) this.ring((q[0] * type.cw) / w.dpr, (q[1] * type.ch) / w.dpr, loud);
    },
    tick() {
      said = said.filter((q) => w.t - q.t < LASTS);
      rings = rings.filter((q) => w.t - q.t < RING);
    },
    draw() {
      type.U.uRing.value.forEach((v, i) => {
        const q = rings[i];
        if (!q) return (v.w = 0);
        const t = w.t - q.t;
        v.set(q.x, q.y, t * type.Y * 0.75, q.loud * Math.exp(-t * 2.6) * 1.6);
      });
      const list = said.flatMap(({ o, text, ink, up, t }) => {
        if (!o.visible) return [];
        const q = eyes.seen(o.getWorldPosition(at).setY(at.y + up));
        return q ? [{ x: q[0], y: q[1] - (w.t - t) * 2.4, text, ink }] : [];
      });
      if (list.length || shown) type.shout(list);
      shown = list.length;
    },
  };
}
