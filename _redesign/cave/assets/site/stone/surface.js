/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rock itself, with whatever is painted on it, as the lamp shows it.
import * as T from '../kit/three.min.js';
import { NOISE } from './noise.js';
import { HEAD } from './bake.js';
import { LIGHT, ROCK } from './light.js';

export function surface(u, paint) {
  const wall = new T.Mesh(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      glslVersion: '300 es',
      uniforms: { ...u, paint: { value: paint }, size: { value: new T.Vector2() } },
      vertexShader:
        'uniform sampler2D big;uniform vec4 bigBox;out vec2 p;void main(){p=position.xy;float z=textureLod(big,(p-bigBox.xy)/bigBox.zw,0.).x;gl_Position=projectionMatrix*viewMatrix*vec4(p,z,1.);}',
      fragmentShader: `${HEAD}in vec2 p;out vec4 o;${NOISE}${LIGHT}${ROCK}uniform sampler2D paint;uniform vec2 size;
      void main(){
        Stone s=stone(p);vec4 st=texture(stain,(p-bigBox.xy)/bigBox.zw);
        vec3 c=rock(s,st);
        vec4 a=texture(paint,gl_FragCoord.xy/size);
        c=mix(c,vec3(.83,.75,.61)*(.82+.34*s.grain),a.z*.9);
        vec3 red=mix(vec3(.33,.070,.030),vec3(.50,.145,.055),clamp(s.grain*.8+s.skin.w*.8,0.,1.));
        vec3 gold=mix(vec3(.50,.255,.070),vec3(.66,.38,.13),s.grain);
        float earth=1.-(1.-a.x)*(1.-a.w);
        c=mix(c,mix(red,gold,a.w/max(a.x+a.w,1e-3)),earth*.93);
        c=mix(c,vec3(.022,.018,.016),a.y*.96);
        float wet=st.w*smoothstep(-.1,.35,s.skin.z)*.8*(1.-earth)*(1.-a.y);
        o=vec4(lit(s,c,wet),1.);
      }`,
    }),
  );
  wall.frustumCulled = false;
  return wall;
}
