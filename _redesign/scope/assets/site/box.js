/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The machine: the tube in its box, the sheets of words over it, and what every channel may ask for.
import { state } from './state.js';
import { q, still, canvas, band, root, FIGS } from './page.js';
import { Tube } from './tube.js';

state.pin = q.has('u') ? +q.get('u') : null;
if (still || state.pin != null) canvas.style.transition = 'none';
const probe = document.createElement('canvas').getContext('webgl2');
const info = probe.getExtension('WEBGL_debug_renderer_info');
const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER),
);
probe.getExtension('WEBGL_lose_context')?.loseContext();
export const phone = Math.min(innerWidth, innerHeight) < 560;
const live = !still && state.pin == null;
export const NN = band ? 9000 : phone ? 12000 : soft && live ? 13000 : 18000;
export const tube = new Tube(canvas, { still: still || state.pin != null, soft: soft && live, phone, N: NN });
export const { u } = tube;
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
export const sheets = [...document.querySelectorAll('.glass')];
export const N = band ? 1 : FIGS.length;
const titles = [...document.querySelectorAll('[data-wave]')].map((a) => a.textContent);
export const w = {
  t: 0,
  dt: 0.016,
  level: 0,
  pick: null,
  notes: [2, 3],
  titles,
  talks: document.querySelectorAll('.c-radar .list li').length,
  still,
  wide: 11,
  nameGlow: 0.05,
};
export const S = FIGS.map(() => ({ hit: 0 }));
state.buzz = 0;
state.L = {};
state.W = 0;
state.H = 0;
state.ver = 0;
state.current = -1;
state.warmup = still || state.pin != null ? 1 : 0;
state.boom = 0;
state.off = 0;
state.tall = false;
Object.assign(S[4], { ph: 0.6 });
export const knob = { width: 1, height: 1, turn: 0, sweep: 0, focus: 0, glow: 0.35, volume: 0.5, channel: 0 };
export const rest = { ...knob };
export const seen = { ...knob };
