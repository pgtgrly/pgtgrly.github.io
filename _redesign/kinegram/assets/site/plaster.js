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
// Once the pieces of a pose have been joined, its plaster is immutable.
// Preserve every position. Normals and paint can use normalized integer
// attributes. The backing arrays stay valid even after a context loss.
function glaze(g, name, signed = false) {
  const old = g.attributes[name];
  if (!old || old.normalized) return;
  const a = old.array;
  if (!signed) for (let i = 0; i < a.length; i++) if (a[i] < 0 || a[i] > 1) return; // a glowing spark
  const paint = name === 'aM';
  const values = signed
    ? new Int16Array(a.length)
    : paint
      ? new Uint8Array(a.length)
      : new Uint16Array(a.length);
  const m = signed ? 32767 : paint ? 255 : 65535;
  for (let i = 0; i < a.length; i++)
    values[i] = Math.round((signed ? Math.max(-1, Math.min(1, a[i])) : a[i]) * m);
  g.setAttribute(name, new T.BufferAttribute(values, old.itemSize, true));
}
export function fired(g) {
  const index = g.index;
  if (index?.array instanceof Uint32Array && g.attributes.position.count < 65535)
    g.setIndex(new T.BufferAttribute(new Uint16Array(index.array), 1));
  // Plaster uses object space for the chalk grain. Only the separate
  // lettered rim of a disc needs texture coordinates.
  g.deleteAttribute('uv');
  glaze(g, 'normal', true);
  glaze(g, 'color');
  glaze(g, 'aM');
  return g;
}
