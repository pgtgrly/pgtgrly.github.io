/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Programs are not all that a first look costs: the shapes and pictures of a thing go to the card with its first draw, and so
// do the programs for its shadow and for whatever cuts through it. Behind the loader everything in a scene goes there, also
// what nobody can see yet. A few things at a time, each one drawn on a handful of dots.
// main: the target that the scene is drawn into, or null for the canvas itself. seen: what has been there already
import { software } from '../surface.js';
import { Vector4 } from './three.min.js';
const drawn = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite;

export async function fetched(r, scene, cam, { main = null, seen = new WeakSet(), over = () => false } = {}) {
  if (!window.loading?.spare() || software(r.getContext())) return;
  const list = [];
  scene.traverse((o) => {
    if (drawn(o) && !seen.has(o)) list.push(o);
  });
  if (!list.length) return;
  const small = main?.clone();
  small?.setSize(4, 4);
  try {
    while (list.length && window.loading.spare() && !over()) {
      const few = new Set(list.splice(0, 24));
      for (const o of few) seen.add(o);
      once(r, scene, cam, few, small);
      await new Promise((go) => setTimeout(go));
    }
  } catch (e) {
    console.info('Some things are fetched when they are first seen.', e);
  } finally {
    small?.depthTexture?.dispose();
    small?.dispose();
  }
}
function once(r, scene, cam, few, small) {
  const back = [],
    put = (o, key, value) => {
      back.push([o, key, o[key]]);
      o[key] = value;
    };
  // Lamps count only where they are lit, so that no program has to be made for another number of them
  const walk = (o, hidden) => {
    const gone = hidden || !o.visible;
    if (drawn(o) || (o.isLight && gone)) put(o.layers, 'mask', few.has(o) ? cam.layers.mask : 0);
    if (o.isLight && o.shadow) put(o.shadow, 'needsUpdate', false);
    if (few.has(o)) put(o, 'frustumCulled', false);
    if (!o.visible) put(o, 'visible', true);
    for (const c of o.children) walk(c, gone);
  };
  const target = r.getRenderTarget(),
    box = r.getViewport(new Vector4());
  try {
    walk(scene, false);
    put(r.shadowMap, 'needsUpdate', false);
    r.setRenderTarget(small ?? null);
    if (!small) r.setViewport(0, 0, 4, 4);
    r.render(scene, cam);
  } finally {
    for (const [o, key, value] of back.reverse()) o[key] = value;
    if (!small) r.setViewport(box);
    r.setRenderTarget(target);
  }
}
