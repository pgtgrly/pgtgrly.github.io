/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The court the machine stands in: the camera, the graphics card, the stone, the wet cloth, and the sun’s shadow.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { S } from './stone.js';
import { canopy } from './air.js';
import { low, still, pin, slow } from './page.js';

export const canvas = document.querySelector('.stage'),
  $ = (s) => document.querySelector(s),
  acts = [...document.querySelectorAll('.act')],
  leaves = acts.map((a) => a.querySelector('.leaf')),
  LAST = acts.length - 1;
export const look = new Look(canvas, { still: still || pin != null }),
  r = look.r,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(36, 1, 0.1, 60),
  sunCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60),
  eye2 = new T.PerspectiveCamera(36, 1, 0.1, 60);
export const gl = r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  ),
  phone = Math.min(innerWidth, innerHeight) < 560;
look.samples = low || (soft && !still && pin == null) ? 0 : 4;
look.lens.fogSky = 9;
state.quality = pin != null || still ? 1 : soft ? (slow && phone ? 0.79 : 0.48) : low ? 0.86 : 1;
Object.assign(look.lens, {
  exposure: 1.0,
  blur: 0.3,
  grain: 0.016,
  warm: 0.1,
  vignette: 0.8,
  glow: 1.1,
  sat: 1.1,
  ao: [0.5, 0.9, 24],
  low: [0.96, 1, 1.03],
  high: [1.03, 1, 0.95],
});
// limestone, worn: shell grit, small holes, hairline cracks
const rockT = look.tile({
  size: soft ? 768 : 1024,
  bump: 0.8,
  dark: 0.9,
  height:
    'vec3 a=cells(p,6.),b=cells(p+.3,23.),d=cells(p+.11,61.);h=tf(p,8.)*.034+tf(p+.5,32.)*.013;float where=smoothstep(.45,.70,tf(p+.6,5.)),pits=smoothstep(.10+.30*b.z*b.z,.0,b.y)*step(.80,b.z)*where,fine=smoothstep(.30,.05,d.y)*step(.55,d.z)*(.25+.75*where);h-=pits*.011+fine*.0035;h-=smoothstep(.022,.0,a.x+tf(p,40.)*.03-.012)*.006*step(.62,a.z);id=vec3(a.z,pits,fine);',
  colour:
    'float n=tf(p,6.),f=tf(p+.7,40.);c=mix(vec3(.40,.355,.275),vec3(.60,.55,.45),n);c*=.80+.42*f;c=mix(c,vec3(.36,.30,.21),smoothstep(.5,.8,tf(p+.2,14.))*.35);c*=1.-.35*id.y-.12*id.z;rough=.85;',
});
S.uRock.value = rockT.c;
S.uRockN.value = rockT.n;
S.uLeafT.value = canopy();
const cloth = document.createElement('canvas');
cloth.width = 384;
cloth.height = 208;
export const cx = cloth.getContext('2d');
cx.fillStyle = '#000';
cx.fillRect(0, 0, 384, 208);
export const wipe = new T.CanvasTexture(cloth);
wipe.generateMipmaps = false;
wipe.minFilter = T.LinearFilter;
S.uWipeT.value = wipe;
// Nothing reads colour from the solar pass. Use one channel for the
// renderer's colour attachment, keeping the original shadow resolution.
export const SH = low ? 1024 : phone ? 1536 : 2048,
  sunT = new T.WebGLRenderTarget(SH, SH, {
    format: T.RedFormat,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  });
