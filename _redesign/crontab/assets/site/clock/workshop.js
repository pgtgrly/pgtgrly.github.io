/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop the clock stands in: the camera, the lamps, and what the brass has to reflect by day and by night.
import { Look } from '../kit/look.js';
import { canvas, still, pinned, phone } from './page.js';
import * as T from '../kit/three.min.js';

export const look = new Look(canvas, { still });
export const scene = new T.Scene();
export const cam = new T.PerspectiveCamera(22, 1, 1, 160);
const gl = look.r.getContext();
const card = gl.getExtension('WEBGL_debug_renderer_info');
export const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
);
if (soft && !still && !pinned) look.scale = 0.42;
look.samples = soft && !still ? 0 : phone ? 2 : 4;
canvas.addEventListener('webglcontextrestored', () => location.reload());
// what the brass has to reflect: a window, a door ajar, lamps
export const day = { value: 1 };
export const warm = { value: 0 };
look.sky({
  uniforms: { uDay: day, uWarm: warm },
  head: 'uniform float uDay,uWarm;',
  extra: `
c=mix(vec3(.05,.035,.025),vec3(.40,.36,.31),uDay)*(.55+.45*d.y);if(d.y<0.)c=mix(vec3(.05,.025,.012),vec3(.26,.16,.09),uDay)*(1.+d.y*.4);
vec3 W=mix(vec3(9.,10.5,12.5),vec3(14.,7.,3.),uWarm)*uDay;
if(d.z>.05){vec2 p=d.xy/d.z;vec2 a=(p-vec2(-2.5,.15))/vec2(1.9,1.9);if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){vec2 f=abs(fract(a*vec2(3.,4.))-.5);c=mix(vec3(.12,.09,.06),W,step(max(f.x,f.y),.455));}
c+=vec3(1.,.95,.88)*uDay*1.5*smoothstep(.5,.3,abs(p.x-2.3))*smoothstep(1.6,1.2,abs(p.y-.7));
vec2 b=p-vec2(.9,1.25);c+=vec3(14.,8.,3.4)*(1.-uDay*.7)*smoothstep(.30,.24,length(b));b=p-vec2(-1.3,1.0);c+=vec3(12.,6.6,2.7)*(1.-uDay*.8)*smoothstep(.24,.18,length(b));}
if(d.y>.1){vec2 p=d.xz/d.y;c+=mix(vec3(2.6,1.5,.75),vec3(2.4,2.5,2.7),uDay)*smoothstep(1.5,1.3,abs(p.x))*smoothstep(.45,.3,abs(p.y-.75));}`,
});
export const sun = new T.DirectionalLight('#fff', 4);
export const aim = new T.Object3D();
sun.castShadow = true;
const SM = phone ? 1024 : 2048;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
sun.target = aim;
scene.add(sun, aim);
export const lamp = new T.PointLight('#ffc78c', 0, 40, 1.6);
scene.add(lamp);
export const stageLight = new T.PointLight('#ffe2b4', 0, 5, 1.4);
scene.add(stageLight);
