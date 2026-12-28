/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The animals on this page: each is hired when the visitor comes near its wall, grown by a worker of its own, and put in the light.
import { lowPower } from './window.js';
import { compileScene } from './linking.js';
import { whenIdle } from './visible.js';
import * as T from './kit/three.min.js';
import { studio, V3 } from './coat.js';
import { dial } from './dial.js';
import words from './words.js';
import { PLACES } from './places.js';
import { $$, S, r, cam, scene, pin, still, held } from './set.js';
import { lay } from './layout.js';

/* el: its wall. a: the animal once it is carved. ready: 1 carved, 2 with a coat. want: its coat may grow. close: the visitor is there */
export const acts = $$('[data-cast]').flatMap((el) =>
  el.dataset.cast
    .split(' ')
    .filter((k) => PLACES[k].here ?? true)
    .map((k) => ({ el, k, ...PLACES[k], ready: 0, seen: false, a: null, look: V3(), hot: false, make: {} })),
);
export const who = Object.fromEntries(acts.map((c) => [c.k, c]));
for (const c of acts) c.back = who[c.on] ?? c; // whose wall its shadow falls on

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
  // The worker can grow its pattern while the card prepares the lighting.
  c.prepared = true;
  if (r.getContext().getExtension('KHR_parallel_shader_compile')) {
    c.prepared = false;
    compileScene(r, c.a.group, cam, scene)
      .catch(() => {})
      .then(() => {
        c.prepared = true;
        if (c.fresh != null) c.ready = 2;
        S.dirty = true;
      });
  }

  c.ready = 1;
  c.arrived?.(c);
  lay();
  if (c.want && c !== acts[0]) c.w.postMessage({ t: 'grow' });
  S.dirty = true;
  next();
}
function dress(c, { a, h }) {
  c.a.b.skin(a, h);
  // Both bytes have been copied to their permanent attributes.
  // Pass the same buffers back instead of queueing new coats in the main thread.
  c.w.postMessage({ t: 'reuse', a, h }, h ? [a.buffer, h.buffer] : [a.buffer]);
  if (c.fresh == null && c === acts[0] && !held) c.w.postMessage({ t: 'resume', still: false });
  if (c.prepared) c.ready = 2;
  c.fresh = performance.now();
  S.dirty = true;
  if (still) for (let i = 0; i < 40; i++) move(c, 0.05);
}
export function hire(c) {
  if (c.w) return;
  c.w = new Worker('/assets/site/grow.js', { type: 'module' });
  c.w.onmessage = ({ data: m }) => (m.t === 'body' ? arrive(c, m) : dress(c, m));
  c.w.onerror = (e) => console.info('grow', e.message);
  c.w.postMessage({
    t: 'make',
    name: c.of.form,
    letters: c.of.letters,
    say: (words.name || '').toUpperCase(),
    // For the first visit the leopard needs its entire coat and lettering.
    still: held || c === acts[0],
    quality: lowPower ? (S.small ? 0.5 : 0.62) : S.small ? 0.62 : 1,
    mode: { ...dial(c.v), small: S.small },
    ...c.make,
  });
}
// the others are carved while nothing else is going on
function next() {
  if (pin != null) return;
  const c = acts.find((o) => !o.w && o.top < scrollY + S.H * 2.6 && o.top + o.high > scrollY - S.H);
  if (c) whenIdle(() => hire(c), { timeout: 1500 });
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
