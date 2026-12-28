/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page the display is on: how it was asked for, what is on it, and what plays there.
import { prepared } from './linking.js';
import { state } from './state.js';
import { Sky } from './sky.js';
import { Show } from './show.js';
import { Raft } from './raft.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

export const root = document.documentElement,
  canvas = document.querySelector('.night'),
  band = canvas.dataset.night === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still');
state.pin = q.has('u') ? +q.get('u') : null;
// how long each line of the programme has been burning when a still picture is taken of it
export const BEST = [2.6, 5.5, 3.6, 4.4, 3.2, 6.2],
  RAD = Math.PI / 180;

if (still || state.pin != null) root.classList.add('fixed');
const probe = document.createElement('canvas').getContext('webgl2'),
  info = probe.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER),
  );
probe.getExtension('WEBGL_lose_context')?.loseContext();
export const fixed = still || state.pin != null,
  phone = Math.min(innerWidth, innerHeight) < 560,
  sound = new Sound(plan),
  sky = new Sky(canvas, { soft, still: fixed, rich: !phone && !soft }),
  show = new Show(sky, sound, { mult: soft ? (fixed ? 0.78 : 0.55) : phone ? 0.8 : 1, still: fixed });
show.drip = soft ? (fixed ? 0.48 : 0.22) : phone ? 0.6 : 1;
if (!band) show.crew(new Raft(show, sky));
canvas.addEventListener('webglcontextlost', () => root.classList.remove('js', 'lit'));
await Promise.all([prepared(sky.gl), document.fonts.ready]);
export const words = [...document.querySelectorAll('.words')],
  N = band ? 1 : words.length,
  fuse = document.querySelector('.fuse'),
  stops = fuse ? [...fuse.querySelectorAll('a')] : [],
  spark = document.querySelector('.spark');
