/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { lowPower } from '../surface.js';
// What the trucks are made of: enamel over wood, chrome, rubber, and lamps that light up.
import * as T from '../kit/three.min.js';
import { painted } from '../kit/geo.js';

// Every board has a single owner and is painted only once. On a
// rotating phone a board can retire before it has ever come into view.
// Either way, release the 2D copy once the driver has its own copy.
// A lost context retires the renderer and reverts to the HTML boards.
function dry(t) {
  t.onUpdate = null;
  t.removeEventListener('dispose', unused);
  t.image.width = t.image.height = 1;
}
function unused({ target }) {
  dry(target);
}
export const tex = (cv, srgb) => {
  const t = new T.CanvasTexture(cv);
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  t.anisotropy = lowPower ? 2 : 8;
  t.onUpdate = dry;
  t.addEventListener('dispose', unused);
  return t;
};
// Keep only a short run of tailgates and roof signs already painted.
export const PAINT_LIMIT = 4;
export function strip(enamel) {
  // The three surface channels use the same mask.
  for (const t of [enamel.map, enamel.roughnessMap]) t.dispose();
  enamel.dispose();
}
// a lamp close by must not burn a hole in the paint
export const calm = (sh) => {
  sh.fragmentShader = sh.fragmentShader.replace(
    '#include <lights_fragment_end>',
    '#include <lights_fragment_end>\nclearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.55));reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.9));',
  );
};
// enamel over wood: thick, glossy, a little uneven, and in the real light of the hour
export const enamel = (b, o = {}) => {
  const mask = tex(b.mask, false);
  return new T.MeshPhysicalMaterial({
    map: tex(b.paint, true),
    roughnessMap: mask,
    metalnessMap: mask,
    bumpMap: mask,
    bumpScale: 1.6,
    roughness: 1,
    metalness: 1,
    clearcoat: 0.8,
    clearcoatRoughness: 0.09,
    ...o,
    onBeforeCompile: calm,
    customProgramCacheKey: () => 'enamel',
  });
};
export const chromeM = new T.MeshPhysicalMaterial({ color: '#e8ecf0', roughness: 0.07, metalness: 1 }),
  rubber = new T.MeshStandardMaterial({ color: '#15151a', roughness: 0.82 }),
  solidM = painted({ coat: 0.4 }),
  dark = new T.MeshStandardMaterial({ color: '#1c1a1b', roughness: 0.7, metalness: 0.3 });

export const lampM = new T.MeshPhysicalMaterial({
    color: '#a00808',
    roughness: 0.12,
    clearcoat: 1,
    emissive: '#ff1608',
    emissiveIntensity: 0.25,
  }),
  amberM = new T.MeshPhysicalMaterial({
    color: '#d86a08',
    roughness: 0.12,
    clearcoat: 1,
    emissive: '#ff8a10',
    emissiveIntensity: 0,
  }),
  headM = new T.MeshPhysicalMaterial({
    color: '#fff7dc',
    roughness: 0.1,
    clearcoat: 1,
    emissive: '#ffe2a0',
    emissiveIntensity: 0.2,
  }),
  bulbs = [0, 1, 2, 3].map(
    (i) =>
      new T.MeshStandardMaterial({
        color: ['#ff3b1f', '#ffd23a', '#3bd06a', '#4aa8ff'][i],
        roughness: 0.25,
        emissive: ['#ff2a10', '#ffb514', '#1fe060', '#2a86ff'][i],
        emissiveIntensity: 0.3,
      }),
  );
