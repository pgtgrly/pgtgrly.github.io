/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is going on in the hall right now. Every module reads it, and writes only the part that is its own.
export const w = {
  t: 0, // seconds since the light came on
  time: { value: 0 }, // the same, for the shaders of the kit
  // the hour (sky/hours.js): the clock, where the sun stands, how dark it is, how much the candles are needed
  hour: 9.7,
  goal: null, // an hour it is hurrying to
  az: 0,
  el: 0,
  night: 0,
  lamp: 0,
  flow: true, // whether the hours pass by themselves
  held: false, // whether a hand is on the sun
  // the weather (sky/weather.js), each from 0 to 1
  want: 'clear',
  rain: 0,
  snow: 0,
  cloud: 0,
  pack: 0, // snow lying against the panes
  flash: 0,
  // where you stand (view/camera.js): the slab you are close to, the one you came from, how far along the way, how much can be read
  near: null,
  from: null,
  fly: 1,
  read: 0,
  // the pointer, from -1 to 1, and the slower view that follows it
  tx: 0,
  ty: 0,
  px: 0,
  py: 0,
  tool: 'out', // what a tap does to a pane: lift it out, or the name of a glass
};
