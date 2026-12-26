/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: a fire, and somebody beside it who tells things with two hands. One shadow for each talk.
import * as T from '../kit/three.min.js';
import { HEAD } from '../stone/bake.js';
import { FIGURES, H, W, cast } from '../people/shadows.js';
import { calm, clamp } from '../page.js';
import { fire } from '../fire.js';
import { say } from '../heard.js';

const map = new T.CanvasTexture(cast(0, 1, 0));
map.minFilter = T.LinearMipmapLinearFilter;
map.generateMipmaps = true;
const SMALL = 0.24; // the hands beside their shadow
export function talks({ u, at, tall }) {
  const { pic } = at;
  const from = new T.Vector3(pic.x + (tall ? 0.16 : 0.3), pic.y + (tall ? 0.15 : 0.13), 0.62);
  const wide = Math.min(pic.w * (tall ? 1.02 : 0.9), 1.3);
  const box = [
    pic.x - wide / 2 - (tall ? -0.02 : 0.05),
    pic.y + pic.h * (tall ? 0.62 : 0.6) - (wide * H) / W / 2,
    wide,
    (wide * H) / W,
  ];
  u.hands.value = map;
  u.handsBox.value.set(...box);
  fire.position.copy(from);
  fire.scale.setScalar(tall ? 0.8 : 1);
  // the hands themselves, small, in the light of the fire
  const real = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      glslVersion: '300 es',
      uniforms: { hands: { value: map }, much: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader:
        'out vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `${HEAD}in vec2 q;out vec4 o;uniform sampler2D hands;uniform float much;
        void main(){float a=texture(hands,q).a;if(a<.02)discard;vec2 e=vec2(.012,0.);
          vec2 g=vec2(texture(hands,q+e.xy,2.5).a-texture(hands,q-e.xy,2.5).a,texture(hands,q+e.yx,2.5).a-texture(hands,q-e.yx,2.5).a);
          float low=clamp(.40+g.y*.6-g.x*1.2,0.,1.);
          o=vec4(vec3(.62,.25,.10)*(low*low*1.5+.05)*exp(-q.y*.5)*much,smoothstep(.2,.8,a)*smoothstep(0.,.12,q.y));}`,
    }),
  );
  // whoever tells it sits to the left of the fire and keeps clear of the flames
  real.position.set(from.x - (tall ? 0.29 : 0.37), from.y + 0.19, from.z + 0.05);
  real.scale.set(box[2] * SMALL, box[3] * SMALL, 1);
  real.renderOrder = 9;
  const over = (x, y) => Math.abs(x - pic.x) < wide / 2 && y > pic.y - 0.2 && y < pic.y + pic.h;
  let [k, next, up, hold, time] = [0, null, 1, 0, 0];
  const to = (i) => {
    const n = ((i % FIGURES.length) + FIGURES.length) % FIGURES.length;
    if (n !== k || next !== null) next = n;
    hold = 9;
  };
  return {
    meshes: [],
    beasts: [],
    bulges: [],
    solids: [real],
    from,
    box,
    to,
    // near: 0 far away, 1 when one stands in front of it
    step(dt, near) {
      if (!near) return;
      time += calm ? 0 : dt;
      hold -= dt;
      if (hold < 0 && !calm) to(k + 1);
      if (next !== null) {
        up = calm ? 0 : up - dt * 3.4;
        if (up <= 0) {
          [k, next, up] = [next, null, calm ? 1 : 0];
          if (near > 0.6) say('shadow', { kind: k });
        }
      } else up = clamp(up + dt * 2.6);
      cast(k, up * up * (3 - 2 * up), time);
      map.needsUpdate = true;
      real.material.uniforms.much.value = near;
    },
    over,
    tap(x, y) {
      if (!over(x, y)) return false;
      to((next ?? k) + 1);
      return true;
    },
    paint: [],
  };
}
