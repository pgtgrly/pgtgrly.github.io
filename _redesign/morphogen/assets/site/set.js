/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part of the page shares: the canvas that rides along with the scroll, one camera, one lamp, and where things stand.
// The canvas is a little taller than the window, so the animals never slip against the words.
import { options, lowPower } from './window.js';
import * as T from './kit/three.min.js';
import { paper, lamp } from './coat.js';

export const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  cv = $('.set');
const q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pin = q.has('u') ? +q.get('u') : null, // one fixed place on the page, for photographs
  warm = +(q.get('warm') || 20),
  still = q.has('still') || calm, // no motion: every coat is there at once
  held = still || pin != null;
export const VIEW = 7, // how many units fit in the height of the window
  FAR = 18, // from the camera to the animals
  OVER = 0.14; // how much taller the canvas is, at the top and at the foot
let dirty = true;
export const S = {
  W: 0,
  H: 0,
  U: 100, // screen pixels in a unit
  dpr: 1, // turned down when the machine is slow
  small: false,
  t: 0,
  shake: 0,
  moved: true, // the canvas has to be put in its place again
  get dirty() {
    return dirty;
  },
  set dirty(pending) {
    dirty = pending;
    if (pending) S.request?.();
  },
  now: null, // the animal in the middle of the window
};
export const px = (v) => v / S.U; // screen lengths to the units the animals are measured in

let renderer = null;
try {
  const context = cv.getContext('webgl2', options);
  if (!context) throw 0;
  renderer = new T.WebGLRenderer({ canvas: cv, context, ...options });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setClearColor(0, 0);
  renderer.localClippingEnabled = true;
  renderer.info.autoReset = false;
  renderer.autoClear = false;
} catch {
  root.classList.remove('js');
  console.info('No WebGL here, so the page stays flat.');
}
export const r = renderer,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(22, 1, 1, 60),
  key = lamp(-5, 7.5, 10, 2.5, 7, lowPower ? 640 : 1024, 6),
  wall = paper(1, 1, -2.6, 0.38);
cam.position.z = FAR;
scene.add(key, key.target, wall);
