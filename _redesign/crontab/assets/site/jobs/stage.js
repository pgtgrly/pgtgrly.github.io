/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The damaged job. Fetch brings the letters that are missing, Botch pushes the bomb, and it cannot wait.
// When the visitor goes on to another app the stage is cleared, the cloth winds on, and Botch lets its picture down on ropes.
import { mix, smooth } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { apps } from '../apps.js';
import { speller } from '../words.js';
import { Botch } from '../crew/botch.js';
import { Fetch } from '../crew/fetch.js';
import { it } from '../clock/it.js';
import { nameL } from '../clock/name.js';
import { knock } from '../clock/works.js';
import { band, pinned, r, still, tall, w } from '../clock/page.js';
import { play, playAt } from '../clock/sound.js';
import { tellLate } from '../clock/time.js';
import { AT, R, Z, body, burst, cart, charge, drum, fizzle, ropes, star, winch } from './set.js';
import { blow, busy, loaded, restart, right, sort, swap, tray, tug, watch } from './letters.js';
import { hangs, lower, nudge, unroll, wind, sign as prepare } from './signs.js';

const calm = still || pinned; // nothing happens by itself
const botch = new Botch(0.94);
const fetch = new Fetch(0.86);
R.g.add(botch.g, fetch.g);

// phase: 'in' (the train comes and the fuse burns), 'gone' (after the bang); t: how long it has been that
// away: 0 with the word game's things on the stage, 1 with all of them off it
const now = {
  phase: 'in',
  t: 0,
  fuse: 3.6,
  away: apps.app && apps.app !== speller ? 1 : 0,
  other: apps.app === speller ? null : apps.app,
  dog: 9,
  face: 0,
};
it.chaos = 0;

export function bang(quiet) {
  if (now.phase === 'gone' || now.other) return;
  Object.assign(now, { phase: 'gone', t: 0 });
  burst();
  it.flash = it.shake = it.chaos = 1;
  knock();
  for (const l of nameL) {
    l.userData.vz += (r() - 0.5) * 3.2;
    l.userData.vy += (r() - 0.5) * 3;
  }
  botch.pop(1.5);
  fetch.flip();
  if (!quiet) {
    play('bang');
    playAt('boing', R.x + AT.bomb, { wait: 0.25 });
  }
  tellLate();
  blow();
}
R.enter = () => {
  Object.assign(now, {
    phase: 'in',
    t: calm ? 2 : 0,
    fuse: calm ? 1e9 : 3.6,
    dog: calm ? AT.fetch : AT.from - 0.7,
  });
  restart();
};

/* ---- one step ---- */
const back = V();
const walkTo = (x, to, speed, dt) => {
  const d = to - x;
  return Math.abs(d) < speed * dt ? to : x + Math.sign(d) * speed * dt;
};
// the bomb, its cart, and whoever pushes it. Gives back where the cart is and how fast Botch walks
function train(t, dt) {
  const lean = 1 - (1 - smooth(0, 1.7, now.t)) ** 3;
  const hot = now.phase === 'in' ? smooth(1.6, now.fuse, now.t) : 0;
  const gone = now.phase === 'gone';
  const leave = Math.max(gone ? smooth(0.9, 2.3, now.t) : 0, smooth(0, 0.5, now.away));
  const x = mix(gone ? AT.bomb : mix(AT.from, AT.bomb, lean), AT.from + 0.4, leave);
  charge.visible = !now.other && !gone && x < R.w / 2 + 0.4;
  charge.position.set(
    x + (hot > 0 && !calm ? Math.sin(now.t * 60) * 0.012 * hot : 0),
    AT.ty + 0.32 + AT.S * 0.98,
    Z,
  );
  body.scale.setScalar(1 + (calm ? 0 : hot * 0.09 * (1 + Math.sin(now.t * 23))));
  body.rotation.z = calm ? 0 : Math.sin(now.t * 7) * 0.05;
  star.material.emissiveIntensity = 1.4 + hot * 4 + Math.sin(t * 40) * 0.6;
  cart.visible = x < R.w / 2 + 0.4;
  cart.position.set(x, AT.ty, Z);
  if (charge.visible && now.away < 0.1) fizzle(calm ? 1 : 2);
  return { x, hot, gone };
}
function pushes(t, dt, { x, hot, gone }) {
  const inn = now.phase === 'in' && now.t < 1.7;
  const out = gone && now.t > 0.9 && now.t < 2.3;
  const scared = gone ? 1 - smooth(0.7, 1, now.t) : calm ? 0 : smooth(0.7, 1, hot);
  botch.g.position.set(x + AT.botch + scared * 0.14, AT.ty + 0.14, Z);
  // side on while he pushes; he turns to us once it is there
  const turn = inn || out ? 1 : calm ? 0.42 : 0.55;
  botch.g.rotation.y = -Math.PI * 0.5 * turn;
  const arms = mix(inn || out ? -1.45 : -0.35, -2.7, scared);
  botch.L.rotation.set(arms, 0, scared * -0.4);
  botch.R.rotation.set(
    inn || out ? arms : mix(-1.3 + Math.sin(t * 2.1) * 0.12, arms, scared),
    0,
    scared * 0.4,
  );
  botch.update(t, dt, {
    walk: (inn || out) && !calm ? 0.8 : 0,
    look: inn || out ? 0 : Math.sin(t * 0.7) * 0.3,
    wind: inn ? 2 : 1,
  });
}
// Fetch trots ahead with the letters on his back, and sits down by the rack
function follows(t, dt) {
  const spot = now.other ? (tall ? -1.05 : AT.sign[0] + 1.56) : AT.fetch;
  const was = now.dog;
  now.dog = still || (calm && now.dog > 8) ? spot : walkTo(now.dog, spot, now.other ? 1.7 : 1.9, dt);
  const going = Math.abs(now.dog - was) > 1e-4;
  const left = going ? now.dog < was : !now.other || !tall;
  const to = left ? Math.PI : 0;
  now.face += (to - now.face) * (still ? 1 : Math.min(1, dt * 9));
  fetch.g.position.set(now.dog, AT.ty + (tall ? 0.14 : 0), tall ? Z : AT.fetchZ);
  fetch.g.rotation.y = now.face - (going ? 0 : left ? 0.45 : -0.45);
  fetch.update(t, dt, {
    walk: going ? 1.1 : 0,
    sit: !going && !loaded() && fetch.flips > 1.1 ? 1 : 0,
    nod: now.other && !going ? 0.35 : 0.08,
    wag: 1,
    tilt: now.other ? Math.sin(t * 0.8) * 0.2 : 0,
  });
  back.set(
    now.dog + 0.03,
    fetch.g.position.y + (0.33 + 0.26) * fetch.size + Math.abs(Math.sin(fetch.step)) * 0.02,
    fetch.g.position.z,
  );
}
// the windlass comes in once the bomb is out of the way, and he turns its crank
function winds(t, dt, sign) {
  const inn = smooth(0.5, 1, now.away);
  const x = mix(AT.from + 0.4, AT.winch, inn);
  winch.visible = now.away > 0.45;
  winch.position.set(x, AT.ty, Z);
  drum.rotation.z = -sign.k * 14;
  if (!winch.visible) return;
  const turns = Math.abs(sign.going) > 0.05;
  botch.g.position.set(x + 0.5, AT.ty + 0.14, Z + 0.12);
  botch.g.rotation.y = -Math.PI * (inn < 1 ? 0.5 : 0.36);
  const a = drum.rotation.z;
  botch.R.rotation.set(-1.35 + Math.sin(a) * 0.42, 0, 0.1);
  botch.L.rotation.set(
    inn < 1 ? -1.4 : turns ? -1.1 + Math.cos(a) * 0.35 : -0.3 + Math.sin(t * 1.2) * 0.1,
    0,
    0,
  );
  botch.update(t, dt, {
    walk: inn < 1 && inn > 0 ? 0.9 : 0,
    look: turns || inn < 1 ? 0 : 0.5 + Math.sin(t * 0.7) * 0.25,
    wind: turns ? 3 : 1,
  });
}
const lay = (k, ax, ay, bx, by, z) => {
  k.position.set((ax + bx) / 2, (ay + by) / 2, z);
  k.scale.y = Math.hypot(bx - ax, by - ay);
  k.rotation.z = Math.atan2(bx - ax, ay - by);
};
function hang(sign) {
  const seen = sign.k > 0.02 && winch.visible;
  for (const k of ropes) k.visible = seen;
  if (!seen) return;
  const [x, y, size] = AT.sign;
  const top = R.h - 0.02;
  const ears = y + size / 2 + 0.08 + (1 - sign.k) * (R.h - y + size * 0.6);
  [-1, 1].forEach((s, i) =>
    lay(ropes[i], x + s * size * 0.3, Math.min(ears, top), x + s * size * 0.3, top, -0.37),
  );
  lay(ropes[2], winch.position.x - 0.08, AT.ty + 0.78, x + size * 0.3, top, -0.6);
}

R.act = (since, dt) => {
  now.t += dt;
  const t = w.t;
  const other = now.other;
  // the stage is cleared for another app and set again for the word game
  now.away = still ? (other ? 1 : 0) : Math.max(0, Math.min(1, now.away + (other ? dt : -dt) * 3.8));
  if (!other && !calm) {
    if (now.phase === 'in' && now.t > now.fuse) bang();
    else if (now.phase === 'gone' && now.t > 4.6 && !busy())
      Object.assign(now, { phase: 'in', t: 0, fuse: 3.4 + r() * 7 });
  }
  unroll(dt);
  const sign = lower(other, now.away > 0.34, dt);
  if (!band && !now.primed) primeNeighbour(1);
  const seen = train(t, dt);
  follows(t, dt);
  if (now.away < 0.5) pushes(t, dt, seen);
  winds(t, dt, sign);
  hang(sign);
  // only one of him at a time: he is on the roof until the visitor is down here
  botch.g.visible = fetch.g.visible = band || it.u > 0.5;
  tray.position.x = -smooth(0, 0.6, now.away) * (R.w + 1.2);
  tray.visible = !other && now.away < 0.62;
  // Fetch carries the late letters over the winding socket.
  fetch.key.visible = !tray.visible || !loaded();
  // until they come, the late letters wait where Fetch will stand
  if (!fetch.g.visible) back.y = fetch.g.position.y;
  sort(dt, back, fetch.step, still);
  watch(t, now.phase === 'gone' && now.t < 0.8, now.phase === 'in' && now.t < 2.6);
};

/* ---- a click ---- */
R.tap = (x, y) => {
  const near = (o, wide, high) =>
    Math.abs(x - o.g.position.x) < wide && y > o.g.position.y && y < o.g.position.y + high;
  if (near(botch, 0.32, 1.25)) {
    botch.pop(0.75);
    playAt('hello', R.x + x);
  } else if (near(fetch, 0.42, 0.75)) {
    if (!loaded() && !still) fetch.flip();
    fetch.bark();
    playAt('bark', R.x + x);
  } else if (hangs()) {
    nudge(x < AT.sign[0] ? 4 : -4);
    playAt('creak', R.x + x);
  } else if (still) swap();
  else if (tall ? y < AT.ty : x < right) tug();
  else bang();
};

/* ---- another app ---- */
// Cut the next plate while the stage is idle. A quick change of mind
// cancels the old request. The word game already has its own cast.
let job = 0;
function primeNeighbour(d) {
  now.primed = true;
  if (!window.requestIdleCallback || apps.list.length < 2) return;
  if (job) cancelIdleCallback(job);
  const count = apps.list.length;
  const i = (apps.at + (d < 0 ? -1 : 1) + count) % count;
  if (apps.list[i] !== speller)
    job = window.requestIdleCallback(() => {
      job = 0;
      if (!document.hidden) prepare(apps.list[i]);
    });
}
apps.onFrame(({ app, d }) => {
  const first = app === speller;
  now.other = first ? null : app;
  primeNeighbour(d);
  wind(app, d, first);
  if (!still) {
    play('cloth');
    if (!first) play('crank', { wait: 0.16 });
  }
  if (first) R.enter();
});
