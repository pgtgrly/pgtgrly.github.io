// One valley in every year at once. The page is a tide of time: scrolling brings the next age in, and a tap drops a stone into it.
import * as T from './kit/three.min.js';
import { start } from './kit/world.js';
import { smooth, clamp, mix, rng, TAU } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Time, year } from './time.js';
import { build, SPOT } from './land.js';

const TALL = innerWidth < innerHeight * .9, away = k => { const f = TALL ? { 1: 1.2, 2: 1.36, 3: 1.15, 4: 1.35, 5: 2.12 }[Math.round(k[0])] || 1 : 1; k[1] = k[1].map((v, i) => k[2][i] + (v - k[2][i]) * f); return k; }; // a tall screen stands further back
const WAYS = [[-.5, 1], [1, .3], [-1, -.35], [.3, 1], [.1, -1]], r = rng(5), labels = [...document.querySelectorAll('.label')];
let time, land, odd = [0, 0, 0], fuse = 9, next = 2.4, age = 1, asked = 0, kind = 0, trail = null, boomAt = -9;
const drop = (x, z, a, rad) => time.drop(x, z, a, rad);
function boom(w) { boomAt = w.t; fuse = 16; drop(SPOT.bomb[0], SPOT.bomb[1], 1.9, 9); w.shake = Math.min(1, w.shake + .7); odd = [0, 0, 0]; const k = kind++ % 3; if (k === 0) setTimeout(() => { for (let i = 0; i < 9; i++) drop(SPOT.bomb[0] + Math.cos(i / 9 * TAU) * 24, SPOT.bomb[1] + Math.sin(i / 9 * TAU) * 24, 1.2, 5); }, 700); else odd[k === 1 ? 0 : 2] = 1; }

start({
  seed: 3, far: 1500, shift: 0, settle: 24, sway: .7,
  at: p => p <= 4 ? p : 4 + Math.min(1, (p - 4) / .55), page: u => u <= 4 ? u : 4 + (u - 4) * .55, // the last stop holds two ages: the sea comes back at the very end
  routes: [{ keys: [
    [-.2, [0, 74, 52], [0, 0, 3], 32, .12, 1.02, 58], [0, [0, 72, 50], [0, 0, 3], 32, .12, 1.02, 58], [.45, [-20, 40, 50], [-8, 0, 0], 33, .2, 1.02, 50],
    [1, [-46, 21, 42], [-17, 4, -4], 34, .3, 1.02, 44], [1.4, [-10, 17, 46], [12, 5, -4], 34, .3, 1.02, 44],
    [2, [39, 19, 56], [52.6, 3.6, 11.5], 34, .35, 1.12, 36], [2.35, [58, 16.5, 53], [53, 3.6, 11.5], 34, .35, 1.12, 36],
    [3, [34, 34, 45], [4, 0, -3], 35, .2, .96, 56], [3.45, [14, 24, 47], [2, 2, 0], 35, .25, .96, 50],
    [4, [-27, 16, 43], [-6, 5, -2], 35, .32, 1.06, 42], [4.45, [-12, 34, 50], [0, 1, 0], 34, .2, 1.06, 54], [5, [0, 72, 47], [0, 0, 3], 32, .12, 1.1, 58]].map(away) }],
  light: [
    [0, { sun: [300, 40], sunC: [1, .86, .66], sunI: 4.6, zen: [.12, .3, .56], hor: [.98, .84, .66], low: [.12, .15, .06], glow: [.6, .35, .18], cloud: [.5, .8, .004, 1], cloudC: [1.2, 1.02, .9], cloudD: [.55, .45, .5], fog: [.88, .80, .64, .0015], fogFall: .03, sunFog: [1.3, .9, .55], env: .8, ao: [.8, 1.1, 90], sat: 1.12 }],
    [1, { sun: [290, 34], sunC: [1, .82, .6], hor: [1, .8, .6] }],
    [2, { sun: [250, 24], sunC: [.5, .62, 1], sunI: 1.5, zen: [.02, .04, .12], hor: [.2, .14, .24], low: [.03, .03, .05], glow: [.2, .1, .1], cloudC: [.2, .16, .26], cloudD: [.03, .04, .09], stars: .7, disc: [.6, .6, .8], fog: [.1, .08, .16, .002], fogSun: .15, env: .6, bloom: 1.5, sat: 1.12 }],
    [3, { sun: [70, 30], sunC: [1, .9, .82], sunI: 4.4, zen: [.18, .42, .72], hor: [.82, .9, .98], low: [.3, .42, .5], glow: [.4, .4, .4], stars: 0, disc: [12, 11, 9], cloudC: [1.2, 1.2, 1.2], cloudD: [.5, .6, .72], fog: [.78, .87, .95, .0024], fogSun: .5, env: .85, bloom: 1, sat: 1.04 }],
    [4, { sun: [40, 26], sunC: [1, .7, .74], sunI: 3.8, zen: [.2, .22, .5], hor: [.95, .66, .72], low: [.26, .14, .3], glow: [.8, .4, .4], cloudC: [1.2, .8, .9], cloudD: [.4, .3, .5], fog: [.78, .55, .7, .0024], env: .9, bloom: 1.25, sat: 1.12 }],
    [5, { sun: [200, 34], sunC: [.5, .75, 1], sunI: 1.2, zen: [.01, .04, .08], hor: [.06, .16, .2], low: [.01, .03, .04], glow: [.1, .2, .2], disc: [.8, .9, 1], stars: 1, cloudC: [.1, .16, .2], cloudD: [.02, .04, .06], fog: [.03, .09, .12, .002], env: .8, bloom: 1.6, sat: 1.15 }]],
  title: w => ({ w: land.box.w, h: land.box.h * .82 }),
  offset: (w, u, tall) => { let k = 0; for (const l of labels) k = Math.max(k, (l._up || 0) * ((l._h ||= l.offsetHeight) + 46)); return [0, Math.max(0, Math.min(.27, k / innerHeight * .5) - (tall ? .17 * Math.min(1, u) : 0))]; }, // the view moves up as the words rise

  *build(w) {
    time = new Time(w.look, 256, w.phone ? 512 : 768); land = build(w, time); w.time_ = time; w.land = land; w.boom = () => boom(w); time.set(0, WAYS); yield;
    for (const [x, z, a, s] of TALL ? [[14, -34, 1.35, 7], [-13, 34, 1.3, 7], [31, 0, -1, 6]] : [[31, -12, 1.3, 7], [-34, 17, 1.15, 7], [2, -2, 1.7, 6]]) drop(x, z, a, s); yield 'open';
  },
  tick(w, dt, u) {
    const t = w.t; time.uni.uT.value = t; if (dt) time.step(dt); time.set(u, WAYS); land.size.value = w.H * w.look.scale * 1.5; for (let i = 0; i < 3; i++) odd[i] *= Math.exp(-dt * .16); if (t - boomAt > 9) odd = odd.map(v => v * Math.exp(-dt * 2)); time.uni.uOdd.value.set(odd[0], odd[1], odd[2], 0);
    // stones that nobody threw, and the wake of your pointer
    next -= dt; if (next < 0) { next = 3.4 + r() * 4; const a = r() * TAU; drop(w.A.x + Math.cos(a) * 26, w.A.z + Math.sin(a) * 15, (r() < .3 ? -1 : 1) * (.7 + r() * .5), 5.5 + r() * 2.5); }
    if (Math.abs(u - 2) < .4) { fuse -= dt; if (fuse < 0) boom(w); }
    if (w.pointing()) { const p = w.floor(w.ray(), 0); if (p) { if (trail && Math.hypot(p.x - trail.x, p.z - trail.z) > 3.2) { drop(p.x, p.z, .17, 3.2); trail = p.clone(); } trail ||= p.clone(); if (w.mouse.held) drop(p.x, p.z, .16, 4); if ((asked -= dt) < 0) { asked = .14; time.read(p.x, p.z).then(a => { if (a != null) age = a; }); } } } else trail = null;
    // they are above all this
    land.mantas.forEach((m, i) => { const a = t * (.05 + i * .008) + i * 2.1, R = 40 + i * 13; m.position.set(Math.cos(a) * R * 1.25, 17 + i * 3 + Math.sin(t * .3 + i) * 1.6, Math.sin(a * 1.3) * R * .62 - 8); const b = a + .02; m.rotation.set(0, Math.atan2(m.position.x - Math.cos(b) * R * 1.25, m.position.z - (Math.sin(b * 1.3) * R * .62 - 8)), Math.sin(a * 1.3) * .3); });
    // the words come and go like water
    const k = Math.round(Math.min(4, u)); labels.forEach((l, i) => { const v = i + 1 === k ? smooth(.62, .3, Math.abs(Math.min(4, u) - k)) : 0, up = l._up = w.still ? v > .4 ? 1 : 0 : (l._up || 0) + (v - (l._up || 0)) * Math.min(1, dt * 7); l.style.setProperty('--up', up.toFixed(3)); l.classList.toggle('in', up > .02); });
  },
  tap(w, ray, u) { const p = w.floor(ray, 0); if (!p) return; if (Math.abs(u - 2) < .5 && Math.hypot(p.x - SPOT.bomb[0], p.z - SPOT.bomb[1] + 3) < 9) return boom(w); drop(p.x, p.z, 1.45, 7.5); w.shake = Math.min(1, w.shake + .12); },
  log(w, u) { return w.pointing() ? [year(age), 'where you are pointing'] : ['', '']; }
});
addEventListener('resize', () => labels.forEach(l => { l._h = 0; }));
document.addEventListener('focusin', e => { const s = e.target.closest?.('.stop'); if (s && window.world?.scrollFor) scrollTo({ top: world.scrollFor([...document.querySelectorAll('.stop')].indexOf(s)), behavior: 'instant' }); });
