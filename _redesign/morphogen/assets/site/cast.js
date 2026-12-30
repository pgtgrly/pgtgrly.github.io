/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The animals on this page: each is hired when the visitor comes near its wall, grown by a small pool of workers, and put in the light.
import { lowPower } from './window.js';
import { compileScene } from './linking.js';
import { whenIdle } from './visible.js';
import * as T from './kit/three.min.js';
import { fetched } from './kit/fetch.js';
import { studio, V3 } from './coat.js';
import { dial } from './dial.js';
import words from './words.js';
import { PLACES } from './places.js';
import { $$, S, r, cam, scene, pin, still, held, cv } from './set.js';
import { lay } from './layout.js';

const fetchedOnce = new WeakSet();
const LONGEST = lowPower ? 4000 : 1500; // ms to wait for the card. Some never say that they are done

/* el: its wall. a: the animal once it is carved. prepared: the card can draw it. ready: 1 carved, 2 with a coat.
   want: its coat may grow. grown: all of it has. close: the visitor is there */
export const acts = $$('[data-cast]').flatMap((el) =>
  el.dataset.cast
    .split(' ')
    .filter((k) => PLACES[k].here ?? true)
    .map((k) => ({ el, k, ...PLACES[k], ready: 0, seen: false, a: null, look: V3(), hot: false, make: {} })),
);
export const who = Object.fromEntries(acts.map((c) => [c.k, c]));
for (const c of acts) c.back = who[c.on] ?? c; // whose wall its shadow falls on
// They stand there bald until their coat grows. A still page waits for the coat
export const present = (c) => c.ready === 2 || (c.prepared && !held);

const lights = new Map();
export const colourOf = (c) => c.el.dataset.wall || getComputedStyle(c.el).getPropertyValue('--c').trim();
// the studio as it is reflected in front of a wall of this colour
export function relight(c, colour) {
  if (!lights.has(colour)) lights.set(colour, studio(r, colour));
  c.env = lights.get(colour).texture;
  // One shared reflection per wall colour currently on the page.
  for (const [key, target] of lights) {
    if (acts.some((a) => a.env === target.texture)) continue;
    lights.delete(key);
    target.dispose();
  }
  c.a.group.traverse((o) => {
    if (o.material && 'envMap' in o.material) o.material.envMap = c.env;
  });
}
function arrive(c, body) {
  c.a = new c.of(body);
  relight(c, colourOf(c));
  if (c.cut) c.plane = new T.Plane(V3(0, 1, 0), 0);
  c.a.group.traverse((o) => {
    if (!o.material || !('envMap' in o.material)) return;
    o.material.envMapIntensity = 0.78;
    if (c.plane) o.material.clippingPlanes = [c.plane];
  });
  c.hairs = c.a.b.fur?.geometry.instanceCount;
  scene.add(c.a.group);
  c.ready = 1;
  if (r.getContext().getExtension('KHR_parallel_shader_compile'))
    Promise.race([
      compileScene(r, c.a.group, cam, scene).catch(() => {}),
      new Promise((late) => setTimeout(late, LONGEST)),
    ])
      .then(() => !lowPower && fetched(r, scene, cam, { seen: fetchedOnce, over: () => closed }))
      .then(() => enter(c));
  else enter(c);
  c.arrived?.(c);
  lay();
  S.dirty = true;
  next();
}
// Bald, and only then the coat: it has to grow while somebody can see it
function enter(c) {
  c.prepared = true;
  if (c.fresh != null) c.ready = 2;
  if (c.want) grow(c);
  S.dirty = true;
  carved();
}
export function grow(c) {
  if (!c.prepared || held) return;
  if (window.loading?.on) window.loading.opened.then(() => !closed && c.w.postMessage({ t: 'grow' }));
  else c.w.postMessage({ t: 'grow' });
}
// The page opens once everybody on it is carved, or the first on a weak phone
let whole;
const all = new Promise((go) => (whole = go));
function carved() {
  const wanted = acts.filter((c) => !c.asleep && (!lowPower || c === acts[0])),
    there = wanted.filter((c) => c.prepared).length;
  if (there === wanted.length) whole();
  else window.loading?.to(there / wanted.length);
}
if (!held) window.loading?.wait(all);
function dress(c, { a, h, done }) {
  c.a.b.skin(a, h);
  // Both bytes have been copied to their permanent attributes.
  // Pass the same buffers back instead of queueing new coats in the main thread.
  c.w.postMessage({ t: 'reuse', a, h }, h ? [a.buffer, h.buffer] : [a.buffer]);
  if (c.prepared) c.ready = 2;
  c.fresh = performance.now();
  c.grown ||= done;
  S.dirty = true;
  if (still) for (let i = 0; i < 40; i++) move(c, 0.05);
}
// Each worker imports the full library of forms. Share that code, its stack
// and its scratch space across animals, with a single queue on small devices.
const hands = [];
let carving = false,
  closed = false,
  turn = 0;
function pause() {
  for (const w of hands) w.postMessage({ t: 'pause', yes: document.hidden });
}
document.addEventListener('visibilitychange', pause);
export function dismiss() {
  closed = true;
  document.removeEventListener('visibilitychange', pause);
  for (const w of hands) w.terminate();
  hands.length = 0;
}
function hand() {
  const w = new Worker('/assets/site/grow.js', { type: 'module' });
  w.onmessage = ({ data: m }) => {
    if (closed) return;
    const c = acts[m.slot];
    if (m.t === 'body') {
      carving = false;
      arrive(c, m);
    } else dress(c, m);
  };
  w.onerror = (e) => {
    console.info('grow', e.message);
    cv.dispatchEvent(new Event('growthfailed'));
  };
  hands.push(w);
}
export function hire(c) {
  // Leave at most one body at a time on the low-power hand. Once it
  // arrives visit() can choose the next visible animal, even if the
  // visitor scrolled two walls or changed apps during that first job.
  if (closed || c.w || c.asleep || document.hidden || (lowPower && carving)) return;
  const slot = acts.indexOf(c);
  const another = hands.length < (lowPower ? 1 : 3);
  try {
    if (another) hand();
  } catch {
    cv.dispatchEvent(new Event('growthfailed'));
    return;
  }
  // While the first coat grows nobody is carved on the same hand, or it would stop half way.
  // Somebody the visitor is looking at comes first.
  const { hand: taken, want, grown } = acts[0],
    others = want && !grown ? hands.filter((w) => w !== taken) : hands,
    free = others.length ? others : hands;
  if (free !== others && !c.close) return;
  const w = another ? hands.at(-1) : free[turn++ % free.length];
  if (c === acts[0]) c.hand = w;
  carving = true;
  c.w = {
    postMessage(m, move) {
      if (!closed) w.postMessage({ ...m, slot }, move);
    },
  };
  c.w.postMessage({
    t: 'make',
    name: c.of.form,
    letters: c.of.letters,
    say: (words.name || '').toUpperCase(),
    still: held,
    quality: lowPower ? (S.small ? 0.5 : 0.62) : S.small ? 0.62 : 1,
    mode: { ...dial(c.v), small: S.small },
    ...c.make,
  });
}
// the others are carved while nothing else is going on
function next() {
  if (pin != null || lowPower || closed) return;
  // all at once while the page is held: nobody has to wait for them on the way down
  if (window.loading?.on) {
    for (const o of acts) if (!o.asleep && !o.w) hire(o);
    return;
  }
  const c = acts.find(
    (o) => !o.asleep && !o.w && o.top < scrollY + S.H * 2.6 && o.top + o.high > scrollY - S.H,
  );
  if (c)
    whenIdle(
      () => {
        if (c.top < scrollY + S.H * 2.6 && c.top + c.high > scrollY - S.H) hire(c);
      },
      { timeout: 1500 },
    );
}
// one frame of one animal. Some have more to do than look and breathe: `step`
export function move(c, dt) {
  if (!c.a) return;
  if (c.step) c.step(c, dt);
  else c.a.update(dt, c.look, c.hot);
}

/* ---------- coats ---------- */
export const wash = (c) => c.w?.postMessage({ t: 'wash' });
export function regrow(c, v) {
  c.v = v;
  if (c.a?.U.uRose) c.a.U.uRose.value = v < 0.32 ? 1 : 0;
  c.w?.postMessage({ t: 'mode', mode: dial(v), wash: true });
}
// everyone who lives at the same place as c
export const near = (c) => acts.filter((o) => c.el.contains(o.el));
