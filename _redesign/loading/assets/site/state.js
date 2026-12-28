/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What changes from moment to moment, and is needed in more than one of the files here.
export const lowPower = document.documentElement.hasAttribute('data-low-power');
export const state = {
  pin: null,
  now: 40,
  step: 0, // page position in stops
  at: 0, // position along the glass
  p: 0, // how full the tube is: the same, but for the top of the page
  w: 0,
  h: 0,
  side: false, // read beside the glass or in a column below it
  stack: false,
  pages: null,
  cam: undefined,
  taps: [],
  told: [],
  closer: false,
  queued: 0,
};
