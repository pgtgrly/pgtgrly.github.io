/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the carriages are made of: cloth, wood, linen, brass and the rest, the same all along the train.
import * as T from './kit/three.min.js';
import { paint } from './kit/geo.js';
import { stuff } from './kit/look.js';

let kept;
export const stock = (look, small) => (kept ??= make(look, small));
function make(look, small) {
  const size = small ? 512 : 1024;
  const cloth = look.tile({
    size,
    height: `vec2 q=p*96.;float w=sin(q.x*6.283)*sin(q.y*6.283);h=.010*w+tf(p,48.)*.012;vec2 g=fract(p*vec2(8.))-.5;id.x=smoothstep(.33,.30,abs(g.x)+abs(g.y))*smoothstep(.12,.15,abs(g.x)+abs(g.y));h+=id.x*.004;`,
    colour: `c=mix(vec3(.045,.150,.135),vec3(.34,.25,.11),id.x)*(.7+.7*tf(p,64.));rough=.92;`,
    bump: 0.6,
  });
  const wood = look.tile({
    size,
    height: `float g=tf(vec2(p.x,p.y+.02*tf(p,3.)),4.);float r=.5+.5*sin(g*40.+p.y*0.+tf(p*vec2(1.,1.),7.)*9.);float f=tn(vec2(p.x*8.,p.y*256.),256.);id=vec3(r,f,g);h=.004*r+.006*f;`,
    colour: `c=mix(vec3(.17,.066,.027),vec3(.40,.18,.075),id.x*.6+id.y*.4);rough=.38+.2*id.y;`,
    bump: 0.25,
  });
  const linen = look.tile({
    size: 512,
    height: `vec2 q=p*128.;h=.010*max(sin(q.x*6.283),sin(q.y*6.283))+.01*tf(p,32.);`,
    colour: `c=vec3(.62,.56,.46)*(.85+.25*tf(p,40.));rough=.95;`,
    bump: 0.5,
  });
  const plain = (color, roughness, metalness = 0, more = {}) =>
    new T.MeshStandardMaterial({ color: new T.Color(...color), roughness, metalness, ...more });
  return {
    cloth: stuff(cloth, { scale: 2.2, sheen: [0.1, 0.16, 0.14] }),
    drape: stuff(linen, { scale: 5, tint: [0.72, 0.15, 0.1], sheen: [0.2, 0.06, 0.04], side: T.DoubleSide }),
    wood: stuff(wood, { scale: 1.1, coat: 0.5 }),
    linen: stuff(linen, { scale: 5 }),
    wool: stuff(linen, { scale: 7, tint: [0.028, 0.034, 0.05], sheen: [0.03, 0.03, 0.04] }),
    scarf: stuff(linen, { scale: 7, tint: [0.05, 0.06, 0.08], sheen: [0.05, 0.05, 0.06] }),
    skin: plain([0.075, 0.038, 0.026], 0.7),
    cream: plain([0.27, 0.215, 0.14], 0.6),
    brass: plain([0.78, 0.52, 0.22], 0.28, 1),
    rubber: plain([0.012, 0.012, 0.013], 0.7),
    china: plain([0.7, 0.66, 0.58], 0.25),
    paper: plain([0.6, 0.55, 0.45], 0.9),
    leather: plain([0.16, 0.06, 0.03], 0.55),
    dark: new T.MeshStandardMaterial({ color: new T.Color(0.004, 0.006, 0.01), roughness: 0.08 }),
    shade: new T.MeshBasicMaterial({ color: new T.Color(1, 1, 1), side: T.DoubleSide }),
    bulb: new T.MeshBasicMaterial({ color: new T.Color(1, 1, 1) }),
  };
}

/* a rectangle with round corners, its middle at 0, 0 */
export const rounded = (w, h, r) => {
  const s = new T.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2).absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
  s.lineTo(w / 2, h / 2 - r).absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  s.lineTo(-w / 2 + r, h / 2).absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-w / 2, -h / 2 + r).absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
/* paint a shape in one colour, given as [red, green, blue] in linear light */
export const dye = (g, tone, ...more) =>
  paint(g, Array.isArray(tone) ? new T.Color().setRGB(...tone) : tone, ...more);
