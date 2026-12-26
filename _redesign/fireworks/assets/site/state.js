/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What changes from moment to moment, and is needed in more than one of the files here.
export const state = {
  pin: null,
  W: 0,
  H: 0,
  cur: -1,
  speed: 0,
  before: 0,
  shown: 0,
  clock: 0,
  train: -900,
  idle: 0,
  lastY: -1,
  touching: false,
  hot: null,
  queued: 0,
  ink: [],
};
// what fits this window: how wide it is for its height, and the places we stand
export const L = {};
