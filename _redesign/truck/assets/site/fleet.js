/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The trucks. Each is painted the first time it is wanted. The studio's has more on it that moves: its letters, its tailgates, its bomb.
import { apps } from './apps.js';
import { whenIdle } from './visible.js';
import { KINDS, POSTS, still, STUDIO } from './page.js';
import { Letters } from './studio/letters.js';
import { odd } from './studio/odd.js';
import { ride } from './studio/ride.js';
import { tanker } from './studio/tanker.js';
import { Tailgate } from './studio/tailgate.js';
import { eyelids } from './trucks/eyelids.js';
import { shared, truck } from './trucks/truck.js';
import { PAINT_LIMIT } from './trucks/materials.js';

// the studio's truck, with what is on it that moves
function studio(w, flowers) {
  const { WD, HT, PX, tall } = w;
  const g = tanker(WD, HT * (tall ? 1.02 : 1.12), PX);
  const { planks, bh } = g.userData;
  const letters = new Letters(g, {
    wide: WD * (tall ? 0.535 : 0.66),
    most: WD * (tall ? 0.172 : 0.128),
    aside: -(tall ? 0.018 : 0.075) * WD,
    list: apps.list,
    app: apps.app,
  });
  const gate =
    planks.app &&
    new Tailgate(g, { rect: planks.app, wide: WD, high: bh, px: PX, list: apps.list, app: apps.app });
  return { g, letters, gate, odd: odd(w, { flowers, letters }), words: gate && ride(gate, { still }) };
}

/* get(i) hands you a truck and shows it alone, get(i, false) only makes sure that it is there */
export function fleet(w, flowers) {
  let made = {};
  const all = {
    studio: null, // { letters, gate, odd, words }, once that truck is there
    lids: null, // of the eyes on the back of the writing truck
    get(i, show = true) {
      if (!made[i]) {
        if (i === STUDIO) all.studio = studio(w, flowers);
        made[i] = i === STUDIO ? all.studio.g : truck(KINDS[i], w.WD, w.HT, w.PX, i % 3);
        if (i === POSTS) all.lids = eyelids(made[i], w.WD, w.HT, w.PX);
        made[i].visible = false;
        w.scene.add(made[i]);
      }
      if (show) for (const k in made) made[k].visible = Number(k) === i;
      return made[i];
    },
    // the screen has changed its shape, and a tall one has other trucks than a wide one
    scrap() {
      all.studio?.words?.dispose();
      all.studio?.letters.dispose();
      // The tyres, lamps, doors and side panels survive the change of orientation.
      const seen = shared();
      for (const g of Object.values(made)) {
        g.removeFromParent();
        g.traverse((o) => {
          if (o.isInstancedMesh) o.dispose();
          if (o.geometry && !seen.has(o.geometry)) {
            seen.add(o.geometry);
            o.geometry.dispose();
          }
          for (const m of [o.material].flat()) {
            if (!m || seen.has(m)) continue;
            seen.add(m);
            for (const t of [m.map, m.roughnessMap, m.metalnessMap, m.bumpMap, m.emissiveMap]) {
              if (!t || seen.has(t)) continue;
              seen.add(t);
              t.dispose();
            }
            m.dispose();
          }
        });
      }
      made = {};
      all.studio = all.lids = null;
    },
    // Behind the loader: every truck of the road, and what the studio's truck carries
    async whole(link, warm) {
      const linking = [];
      const n = KINDS.length + Math.min(apps.list.length, PAINT_LIMIT);
      for (let i = 0; i < n && window.loading.on && !w.signal.aborted; i++) {
        if (i < KINDS.length) linking.push(link(all.get(i, false)));
        else {
          all.studio?.gate?.ready(i - KINDS.length);
          all.studio?.letters.ready(i - KINDS.length);
        }
        window.loading.to((i + 1) / (n + 1));
        await new Promise((go) => setTimeout(go));
      }
      await Promise.allSettled(linking);
      if (window.loading.on && !w.signal.aborted) await warm();
    },
    // the others are painted while nobody is waiting for them
    rest(i = 1) {
      const k = i - KINDS.length;
      if (w.signal.aborted || k >= Math.min(apps.list.length, PAINT_LIMIT)) return;
      whenIdle(
        () => {
          if (w.signal.aborted) return;
          if (k < 0) all.get(i, false);
          else {
            all.studio?.gate?.ready(k);
            all.studio?.letters.ready(k);
          }
          all.rest(i + 1);
        },
        { timeout: 900, fallback: 80, signal: w.signal },
      );
    },
  };
  return all;
}
