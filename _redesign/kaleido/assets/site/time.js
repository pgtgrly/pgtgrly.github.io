/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a moment does: the tube turns, the words fade in when it comes to rest, and everything in the cap moves on.
import { band, still, pinned, $ } from './page.js';
import { clamp, mix, smooth, TAU } from './tools.js';
import { extent, mirrors, mirrorsAt, notch, sideways } from './tube/mirrors.js';
import { place } from './tube/places.js';
import { studio } from './studio/showing.js';

const ease = (dt, rate) => Math.min(1, dt * rate);
// scrolling from one stop to the next goes once round, slowly at both ends
const byScroll = (u) => {
  const i = Math.floor(u),
    k = u - i,
    drift = k < 0.36 ? k : k > 0.64 ? k - 1 : mix(0.36, -0.36, (k - 0.36) / 0.28);
  return TAU * (i + smooth(0.36, 0.64, k)) + 0.22 * drift;
};
export const stopOf = (w) => (band ? 0 : clamp(scrollY / w.stopH, 0, w.secs.length - 1));

export function clockwork(w) {
  const waver = () => (still ? 0 : 0.018 * Math.sin(w.t * 0.31));
  let was = null; // which stop it was

  function arrive(c) {
    if (was !== null && c !== was && w.picked >= 0) {
      w.picked = -1;
      $('[data-n]').forEach((b) => b.setAttribute('aria-pressed', false));
    }
    was = w.cur = c;
    w.er = 0;
    place(w, c);
    if (band) return;
    w.secs.forEach((s, i) => {
      s.classList.toggle('now', i === c);
      if (i !== c) w.ins[i].style.opacity = 0;
    });
    w.words.read(c);
    if (studio(w)) w.settleStudio();
    w.M0 = mirrors(w, c);
    w.crew.arrive();
    if (still)
      for (const t of w.T) {
        t.s = t.k * t.size;
        if (t.home) Object.assign(t, { x: t.home.x, y: t.home.y, a: t.home.a || 0, vx: 0, vy: 0, w: 0 });
      }
    w.sound?.mood(c);
  }
  // one mirror more, knocked in by the bang, that is pushed out again
  function withExtra(m) {
    if (!(w.extra > 0) || m.round) return m;
    const [a, b] = extent(m.walls),
      far = Math.min(a, b) * (1.02 - 0.3 * smooth(9, 8, w.extra) * smooth(0, 1, w.extra));
    return { ...m, walls: [...m.walls.slice(0, 7), [Math.cos(0.5), Math.sin(0.5), far]] };
  }
  function turn(u, dt) {
    const step = notch(w);
    // let go, and it falls into the next notch
    w.dragTo += (Math.round(w.dragTo / step) * step - w.dragTo) * ease(dt, w.idle > 0.25 ? 3.2 : 0);
    w.drag += (w.dragTo - w.drag) * ease(dt, 7);
    const phi = (band ? 0 : byScroll(u)) + w.drag + waver(),
      speed = clamp((phi - w.phi) / Math.max(dt, 1e-3), -7, 7);
    w.om += (speed - w.om) * (dt > 0 ? ease(dt, 14) : 0);
    w.phi = phi;
    // left alone at either end, it turns a little by itself
    const alone = !still && !pinned && !band && w.idle > 17 && w.aim === 0;
    if (alone && (w.cur === 0 || w.cur === w.secs.length - 1)) {
      w.idle = 0;
      w.auto = TAU / 2;
    }
    if (w.auto > 0) {
      const s = Math.min(w.auto, dt * 1.35);
      w.auto -= s;
      w.dragTo += s;
      w.idle = Math.min(w.idle, 0.2);
    }
  }
  function showWords(k) {
    const step = notch(w),
      at = w.phi - waver(),
      off = Math.abs(at - Math.round(at / step) * step),
      there = (1 - w.open) * (w.aim ? 0 : 1);
    w.shown = still ? there : band ? 1 : there * smooth(0.42, 0.36, Math.abs(k)) * smooth(0.3, 0.12, off);
    if (band) return;
    if (w.cur || (Math.abs(w.dragTo) > 1.2 && w.auto <= 0)) w.hint?.classList.add('gone');
    const el = w.ins[w.cur],
      v = w.shown.toFixed(3);
    if (el.style.opacity === v) return;
    el.style.opacity = v;
    el.classList.toggle('off', w.shown < 0.5);
  }
  function wearOff(dt) {
    w.open += (w.openTo - w.open) * ease(dt, 3.4);
    sideways(w);
    w.flash = Math.max(0, w.flash - dt * 2.6);
    w.crack = Math.max(0, w.crack - dt * 0.13 * (w.crack > 0.85 ? 0.5 : 1.6));
    w.updown = Math.max(0, w.updown - dt);
    w.extra = Math.max(0, w.extra - dt);
    if (!still) w.er = Math.max(0, w.er - dt);
    if (w.fuse > 0 && (w.fuse -= dt) <= 0) w.blow();
  }
  function inTheCap(dt, stir) {
    const [c, s] = [Math.cos(w.phi), Math.sin(w.phi)],
      near = 1 - w.rush * 0.44;
    w.walls = w.M0.walls.map(([x, y, d]) => [x * c - y * s, x * s + y * c, d * near]);
    w.crew?.step(dt);
    const steps = dt > 0.034 ? 2 : 1;
    for (let i = 0; i < steps; i++)
      w.cap.step(dt / steps, {
        walls: w.walls,
        round: w.M0.round * near,
        boxes: w.shown > 0.3 || still ? w.boxes : [],
        om: w.om,
        pull: w.rush,
        down: w.updown > 0 ? -1.6 : 1,
        stir,
      });
    w.crew?.settle();
    if (w.cap.knock > 90) w.noise('chime', { gain: clamp(w.cap.knock / 700, 0.08, 0.7), gap: 0.05 });
  }

  return function advance(dt) {
    w.t += dt;
    w.idle += dt;
    const u = stopOf(w),
      c = Math.round(u);
    w.fraction = u;
    if (c !== was || !w.M0) arrive(c);
    w.M0 = withExtra(mirrors(w, w.cur, mirrorsAt(w, w.cur)));
    turn(u, dt);
    showWords(u - c);
    wearOff(dt);
    if (studio(w)) w.settleStudio();
    w.rush = band || still ? 0 : smooth(0.36, 0.5, Math.abs(u - c)); // half way to the next stop things are drawn in
    w.lamp += dt * 0.1;
    inTheCap(dt, null);
  };
}
