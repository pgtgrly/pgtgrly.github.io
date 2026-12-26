/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a grain can be. Heavier things have bigger numbers, so "who sinks" is just a comparison.
export const M = {
  air: 0,
  fire: 1,
  steam: 2,
  smoke: 3,
  oil: 4,
  melt: 5,
  water: 6,
  acid: 7,
  lava: 8,
  ash: 9,
  snow: 10,
  seed: 11,
  powder: 12,
  sand: 13,
  gold: 14,
  rubble: 15,
  scrap: 16,
  rock: 17, // from here on things stay where they are
  wood: 18,
  ice: 19,
  glass: 20,
  wax: 21,
  plant: 22,
  petal: 23,
  stone: 24,
  iron: 25,
  charge: 26,
  drift: 27,
  pack: 28,
  spout: 29,
  bone: 30,
  drain: 31,
  body: 32, // a grain of somebody who walks about: it looks like the stuff in its third number
  pict: 33, // coloured sand that is stuck in a picture
  glow: 34, // the light in somebody's eyes, only ever inside a body
};

// How deep each colour of water stains the light that goes through it.
export const DYE = [
  [0.055, 0.02, 0.012],
  [0.012, 0.075, 0.085],
  [0.07, 0.05, 0.01],
  [0.01, 0.035, 0.09],
  [0.075, 0.012, 0.035],
  [0.02, 0.06, 0.02],
  [0.03, 0.015, 0.075],
];

// One cell of the page is four small numbers: r what it is, g its own shade, b how long it has left (or how long it will burn),
// a something it carries (which way a liquid is running and its dye, the colour of sand, how tall a plant may grow).
export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2D;
${Object.entries(M)
  .map(([k, v]) => `const uint ${k.toUpperCase()}=${v}u;`)
  .join('')}
uvec3 pcg(uvec3 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  return v;
}
vec3 rnd(ivec2 p,int t){ return vec3(pcg(uvec3(p,t)))*2.3283064e-10; }
`;
