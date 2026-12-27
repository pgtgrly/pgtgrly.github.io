/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How big everything is on this screen, and how finely it can be drawn on this machine.
import { clamp } from '../kit/shape.js';
import { $, canvas, PIN, still } from '../page.js';
import { fov } from './eye.js';

const WIDE = { wide: 3.1, high: 1.95, fine: 640 }; // a truck's back board in metres, and dots to the metre
const TALL = { wide: 2.5, high: 3.3, fine: 560 };

// drawing without a graphics card
export function software(gl) {
  const context = gl.getContext();
  const card = context.getExtension('WEBGL_debug_renderer_info');
  const name = context.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : context.RENDERER);
  return /swiftshader|llvmpipe|software|basic render/i.test(name);
}
export function shapes(soft) {
  const tall = innerWidth / innerHeight < 0.85;
  const { wide, high, fine } = tall ? TALL : WIDE;
  return {
    tall,
    WD: wide,
    HT: high,
    PX: Math.min(2048, Math.round(wide * fine)),
    FOV: fov(tall),
    low: tall || (soft && !PIN && !still),
  };
}
export function measure(w) {
  w.vw = canvas.clientWidth || innerWidth;
  w.vh = canvas.clientHeight || innerHeight;
  w.short = !w.tall && w.vh < 480; // a phone held sideways: sit closer and look a little lower
  const lower = w.short ? 0.11 : 0;
  w.dashH = clamp(($('.dash').offsetHeight || 130) / w.vh, 0.1, 0.4) - lower;
  const horn = $('[data-horn]').getBoundingClientRect();
  // the middle of the wheel is the horn: across and up from the middle of the picture, and how big
  w.hub = [
    ((horn.left + horn.width / 2) / w.vw) * 2 - 1,
    1 - ((horn.top + horn.height / 2) / w.vh + lower) * 2,
    ((w.tall ? 118 : 150) / w.vh) * 2,
  ];
  w.look.size(w.vw, w.vh, Math.min(devicePixelRatio || 1, w.tall ? 2 : 1.6));
  w.cam.fov = w.FOV;
  w.cam.aspect = w.vw / w.vh;
  if (lower) w.cam.setViewOffset(w.vw, w.vh, 0, w.vh * lower, w.vw, w.vh);
  else w.cam.clearViewOffset();
  w.cam.updateProjectionMatrix();
}
