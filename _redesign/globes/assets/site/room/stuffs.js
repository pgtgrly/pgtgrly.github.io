/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the workshop is made of. Each is a square of surface, worked out once and laid on things without a seam.
import * as T from '../kit/three.min.js';
import { stuff } from '../kit/look.js';
import { painted } from '../kit/geo.js';

const GRAIN = `
float ring(vec2 p, float n){ return tf(vec2(p.x * 1., p.y + .06 * sin(p.x * 6.283 * 2.) + .05 * tn(p * 4., 4.)), n); }`;

// long boards: the grain runs along x, n boards to a square
const boards = (n, worn, dark, pale, { gapDark = 0.25, joined = true } = {}) => ({
  size: 1024,
  head: GRAIN,
  height: `float k = floor(p.y * ${n}.), y = fract(p.y * ${n}.); float s = h21(vec2(k, 3.)); vec2 q = vec2(fract(p.x + s), p.y);
    float g = tf(vec2(q.x * 1., q.y * 1.), 8.) * .3; float lines = .5 + .5 * sin(q.y * 330. + 5. * tn(vec2(q.x * 2., q.y * 16.), 8.) + 2. * tn(vec2(q.x * 8., q.y * 64.), 32.)); lines = mix(lines, .5 + .5 * tn(vec2(q.x * 6., q.y * 420.), 32.), .6);
    float edge = ${joined ? 'smoothstep(0., .035, y) * smoothstep(0., .035, 1. - y)' : '1.'}; float joint = ${joined ? 'smoothstep(0., .003, abs(fract(p.x + s * 7.) - .5))' : '1.'}; 
    h = (.0035 * lines + .012 * g) * edge * joint - .05 * (1. - edge * joint); id = vec3(s, lines, edge * joint);`,
  colour: `float k = id.x; vec3 A = ${dark}, B = ${pale}; float m = tf(p + k, 6.); float line = id.y; c = mix(A, B, clamp(.3 + .3 * (line - .5) + .45 * m + (k - .5) * .45, 0., 1.));
    float use = smoothstep(.45, .72, tf(p * 1. + 3.1, 5.)) * ${worn}; c = mix(c, B * 1.25, use * .6); c *= mix(${gapDark}, 1., id.z); rough = mix(.72, .38, use) + .12 * tn(p * 90., 90.);`,
});

export function* materials(look, phone, spare) {
  const size = spare ? 320 : phone ? 512 : 1024;
  const bench = look.tile({
    ...boards(3, '1.', 'vec3(.115,.052,.022)', 'vec3(.34,.18,.085)'),
    size,
    bump: 1.3,
  });
  yield;
  const floor = look.tile({
    ...boards(5, '.8', 'vec3(.045,.024,.014)', 'vec3(.13,.07,.038)'),
    size,
    bump: 1.4,
  });
  yield;
  const plank = look.tile({
    ...boards(1, '.7', 'vec3(.05,.025,.013)', 'vec3(.145,.077,.04)', { joined: false }),
    size,
    bump: 1.2,
  });
  yield;
  const wall = look.tile({
    size,
    bump: 1.1,
    head: GRAIN,
    height: `float k = floor(p.x * 5.), y = fract(p.x * 5.); float bead = smoothstep(0., .03, y) * smoothstep(0., .03, 1. - y) * (1. - .7 * smoothstep(.03, .0, abs(y - .09)));
      float lines = .5 + .5 * sin(p.x * 420. + 8. * tn(vec2(p.x * 40., p.y * 5.), 40.)); float chip = smoothstep(.735, .76, tf(p + 1.7, 6.) + .05 * lines + .05 * (1. - bead)); h = .02 * bead * (1. - .16 * chip) + .0009 * lines + .0018 * tn(p * 60., 60.); id = vec3(chip, bead, h21(vec2(k, 9.)));`,
    colour: `vec3 paint = mix(vec3(.014,.047,.068), vec3(.024,.073,.1), tf(p * 1., 5.) + (id.z - .5) * .4); paint = mix(paint, paint * .55, smoothstep(.5, .8, tf(p + 7.3, 3.)) * .6); c = mix(paint, vec3(.085,.055,.036) * (.8 + .3 * tn(vec2(p.x * 90., p.y * 6.), 90.)), id.x); c *= mix(.3, 1., id.y); rough = mix(.46, .8, id.x) + .1 * tn(p * 50., 50.);`,
  });
  return {
    bench: stuff(bench, { scale: 0.115, map: 'tri', vary: 0.22, bump: 0.9 }),
    floor: stuff(floor, { scale: 0.085, vary: 0.25 }),
    wall: stuff(wall, { scale: 0.11, vary: 0.2, bump: 1, key: 'wall' }),
    trim: stuff(plank, { scale: 0.16, vary: 0.2, key: 'trim' }),
    // lacquered wood, brass, tin, paper: small things share one material and bring their colours along
    small: painted({ coat: 0.25, vary: 0.05 }),
    copper: painted({
      frag: 'float age=.5+.5*sin(vWp.x*2.3+sin(vWp.y*3.1)*1.7+sin(vWp.x*7.)*.6);diffuseColor.rgb*=mix(vec3(.42,.5,.5),vec3(1.08,1.,.96),smoothstep(.1,.75,age));pr=mix(.52,.24,smoothstep(.2,.8,age));',
      key: 'copper',
    }),
    dark: new T.MeshBasicMaterial({ color: 0x020202 }),
  };
}
