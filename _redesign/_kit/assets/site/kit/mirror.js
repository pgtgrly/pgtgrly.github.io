/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What brass, china and wet things reflect: a scene seen all round from one place, blurred for every roughness. A world with
// several rooms makes several of these behind the loader. The programs for it are the same each time, so they are made once.
import { PMREMGenerator } from './three.min.js';
const makers = new WeakMap();
function maker(r) {
  let one = makers.get(r);
  if (!one) {
    one = new PMREMGenerator(r);
    makers.set(r, one);
  }
  return one;
}
function release(r) {
  makers.get(r)?.dispose();
  makers.delete(r);
}
const waiting = new WeakSet();
// The same as PMREMGenerator.fromScene
export function reflection(r, scene, ...how) {
  const { shadowMap } = r,
    { autoUpdate } = shadowMap;
  // Nothing moves between its six pictures, so the shadows are drawn for the first one only
  shadowMap.autoUpdate = false;
  shadowMap.needsUpdate = true;
  try {
    return maker(r).fromScene(scene, ...how);
  } finally {
    shadowMap.autoUpdate = autoUpdate;
    if (!window.loading?.on) release(r);
    else if (!waiting.has(r)) {
      waiting.add(r);
      window.loading.opened.then(() => release(r));
    }
  }
}
