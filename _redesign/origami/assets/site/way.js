/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way from one stop to the next: the model comes undone, the sheet turns over, and the next model is folded. This says how far all that is.
import { TAU, clamp, mix, ss } from './page.js';
import { about, back, between, both, degrees } from './turn.js';
import { sideUp, start } from './stops.js';

const FLAT = degrees(-5, 5, 0), // how the sheet lies on its way from one model to the next
  TOSSED = degrees(-20, 20, 30), // and after a bang
  AXIS = [0.25, 1, 0],
  LOW = 0.035; // how high above the page the loose sheet lies
export const LIFT = 0.42, // and a model
  LOWER = 0.62; // on a phone everything is nearer to the page

export class Way {
  // scene: see scene.js
  constructor(scene) {
    this.scene = scene;
  }
  // u: 0 at the first stop, 1 at the second, and anything between
  at(u) {
    const { scene } = this,
      { stops, models } = scene,
      i = Math.min(stops.last - 1, Math.floor(u)),
      f = u - i,
      hero = i === 0,
      end = i === stops.last - 1,
      flat0 = hero ? 0 : 0.4,
      flat1 = end ? 1 : hero ? 0.24 : 0.57,
      now = { i, f, hero, end, flat0, flat1, A: stops.places[i], B: stops.places[i + 1] };
    Object.assign(now, { name: null, p: 0, which: i, tossed: 0, flutter: 0 });
    if (!hero && f < flat0) {
      now.name = scene.model(i);
      now.p = 1 - ss(0.05, 0.4, f);
    } else if (!end && f > flat1) {
      now.which = i + 1;
      now.name = scene.model(i + 1);
      now.p = clamp(hero ? (f - 0.24) / 0.7 : (f - 0.57) / 0.37);
    }
    this.#lie(now);
    if (now.which === scene.studio) now.p *= 1 - scene.duo.undone;
    if (now.which === scene.shop) this.#toss(now);
    if (now.name && (now.p <= 0 || !models[now.name])) {
      now.paper = both(now.Q, start(now.name));
      now.p = 0;
    }
    now.m = now.p > 0 ? models[now.name] : null;
    this.#stand(now);
    return now;
  }
  // the paper's own turn while it is flat: over to the other side, or right round when the same side stays up
  #lie(now) {
    const { scene } = this,
      { i, f, A, B, hero, end, flat0, flat1, which, name } = now,
      [a, b] = [scene.model(i), scene.model(i + 1)],
      g = ss(flat0 - 0.01, Math.min(0.6, flat1 + 0.02), f),
      same = sideUp(a) === sideUp(b) && !hero,
      half = hero ? ss(0, 0.26, f) : end ? ss(0.4, 0.95, f) : g;
    let paper = between(both(FLAT, start(a)), both(FLAT, start(b)), half);
    if (same) paper = both(about(...AXIS, TAU * (end ? ss(0.42, 0.92, f) : g)), paper);
    if (hero) paper = between(both(A.q, start(a)), paper, ss(0, 0.24, f));
    if (end) paper = between(paper, both(B.q, start(b)), ss(0.8, 1, f));
    now.paper = paper;
    now.mid = (flat0 + Math.min(0.6, flat1)) / 2;
    if (!name || !now.p) now.Q = both(paper, back(start(scene.model(which))));
    else now.Q = which === i ? between(A.q, FLAT, ss(0.05, 0.36, f)) : between(FLAT, B.q, ss(0.6, 0.97, f));
  }
  // the apps change, or the bomb goes off
  #toss(now) {
    const { show } = this.scene,
      o = now.name && show.pose(now.Q, both(TOSSED, FLAT));
    if (!o) return;
    now.p *= 1 - o.loose;
    Object.assign(now, { name: show.model, Q: o.Q, tossed: o.loose, flutter: o.flutter });
  }
  // where it is, and how big. wave: a penguin that waves needs room for his wing
  #stand(now) {
    const { stops, moves } = this.scene,
      { f, A, B, hero, end, flat0, tossed } = now,
      { wave } = moves,
      e = ss(0.16, 0.84, f),
      after = end ? 0.95 : 0.62,
      flying = hero ? 0 : Math.sin(Math.PI * clamp((f - flat0) / (after - flat0))),
      high = hero ? mix(LOW, 0.5, ss(0.02, 0.5, f)) : end ? mix(LIFT, LOW, ss(0.75, 1, f)) : LIFT,
      small =
        1 - (hero ? 0.12 : 0.36) * Math.sin(Math.PI * clamp(hero ? (f - 0.2) / 0.6 : (f - 0.06) / 0.88)) ** 2;
    now.flying = flying + now.flutter * 0.8;
    now.s = mix(A.s, B.s, e) * small * (1 - tossed * 0.42) * (1 - 0.12 * wave);
    now.at = [
      mix(A.x, B.x, e) - (stops.tall ? 0.03 : 0.12) * wave,
      mix(A.y, B.y, e) + Math.sin(Math.PI * e) * 0.06,
      (high + flying * 0.6 + tossed * 0.7) * (stops.tall ? LOWER : 1) * mix(A.z ?? 1, B.z ?? 1, e),
    ];
  }
}
