/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything here is cast in: a little chalky, a little uneven, with the odd speck.
import * as T from './kit/three.min.js';
import { painted } from './kit/geo.js';

const head = `
float n3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
  return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),
             mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);
}`;
const frag = `
float g1=n3(vO*6.),g2=n3(vO*38.),g3=n3(vO*90.);
diffuseColor.rgb*=.93+.09*g1+.07*(g2-.5)+.05*(g3-.5);
diffuseColor.rgb*=1.-.16*smoothstep(.86,.95,g2)*step(.6,g3);
pr=clamp(pr+.14*(g2-.5)+.08*(g1-.5),.05,1.);`;

export const plaster = painted({ head, frag, key: 'plaster' }),
  thin = painted({ head, frag, side: T.DoubleSide, key: 'thin' }); // petals are seen from both sides
