/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What it is made of: brass, steel, lacquer, enamel. Pieces that never move are welded into one.
import { look, scene } from './workshop.js';
import { phone } from './page.js';
import { stuff } from '../kit/look.js';
import * as T from '../kit/three.min.js';
import { wood } from '../parts/dolls.js';
import { enamel } from '../parts/enamel.js';
import { mesh, join } from '../kit/geo.js';

/* The finishes live entirely in the renderer. Keep the recipes with
   their surface references so each material sees its new maps when
   Three recompiles it after a context loss. */
const recipes = new Map();
function finish(recipe) {
  const tile = look.tile(recipe);
  recipes.set(tile, recipe);
  return tile;
}
export function refire() {
  for (const [tile, recipe] of recipes) Object.assign(tile, look.tile(recipe));
}

const metal = finish({
  size: phone ? 512 : 1024,
  bump: 0.5,
  dark: 0.6,
  height:
    'h=tn(p*vec2(1.,40.)*8.,320.)*.0016+tn(p.yx*vec2(1.,34.)*8.,272.)*.0009+tf(p,6.)*.004-.004*smoothstep(.62,.75,tf(p+.3,9.));id.x=tf(p+.6,5.);id.y=tf(p+.2,14.);',
  colour:
    'c=vec3(.92+.08*id.y);float s=smoothstep(.52,.78,id.x);c*=mix(vec3(1.),vec3(.60,.52,.40),s*.75);rough=.30+.16*id.y+.26*s;',
});
const lacquer = finish({
  size: phone ? 512 : 1024,
  bump: 0.35,
  dark: 0.5,
  height:
    'h=tf(p,10.)*.003+tn(p*120.,120.)*.0004;float k=smoothstep(.70,.73,tf(p+.17,12.)*.6+tn(p*46.,46.)*.4);h-=k*.004;id.x=k;id.y=tf(p+.5,4.);',
  colour: 'c=mix(vec3(1.)*(.82+.32*id.y),vec3(.55,.42,.30),id.x);rough=mix(.30,.75,id.x);',
});
const plaster = finish({
  size: 512,
  bump: 0.8,
  height: 'h=tf(p,4.)*.02+tf(p+.3,24.)*.004;id.x=tf(p+.5,3.);',
  colour: 'c=vec3(.62,.55,.45)*(.84+.3*id.x);rough=.92;',
});
const M = (tint, rough = 1, o = {}) =>
  stuff(metal, { map: 'tri', scale: 0.42, tint, metal: 1, rough, local: true, vary: 0.12, ...o });
const BRASS = [0.93, 0.64, 0.27];
export const brass = M(BRASS, 0.74);
export const gold = M([1.0, 0.72, 0.32], 0.55);
export const rose = M([0.93, 0.5, 0.33], 0.76);
export const steel = M([0.66, 0.69, 0.73], 0.7);
export const blued = new T.MeshPhysicalMaterial({
  color: '#15308f',
  metalness: 0.92,
  roughness: 0.2,
  clearcoat: 0.6,
  clearcoatRoughness: 0.1,
  emissive: '#0a1c66',
  emissiveIntensity: 0.16,
});
export const dark = stuff(lacquer, { map: 'tri', scale: 0.2, tint: [0.018, 0.04, 0.04], rough: 1.6 });
export const green = stuff(lacquer, {
  map: 'tri',
  scale: 0.16,
  tint: [0.022, 0.115, 0.112],
  rough: 1,
  coat: 0.9,
  vary: 0.2,
});
export const wall = stuff(plaster, { map: 'tri', scale: 0.08, tint: [1.0, 0.93, 0.82], vary: 0.2 });
export const W0 = wood();
export const ruby = new T.MeshPhysicalMaterial({
  color: '#c0123a',
  roughness: 0.05,
  clearcoat: 1,
  emissive: '#5a0418',
  emissiveIntensity: 0.5,
});
export const white = enamel(null, { color: '#f3ead6' });
export const plateMat = enamel(null, { color: '#fffaf0', roughness: 0.3 });
const welds = new Map();
export const add = (g, m, x = 0, y = 0, z = 0, o) => {
  g = g.clone();
  g.translate(x, y, z);
  const k = o?.cast === false ? 'n' : 'y';
  let e = welds.get(m);
  if (!e) welds.set(m, (e = { y: [], n: [] }));
  e[k].push(g);
};
export const weld = () => {
  for (const [m, e] of welds)
    for (const k of ['y', 'n']) if (e[k].length) scene.add(mesh(join(e[k]), m, { cast: k === 'y' }));
  welds.clear();
};
