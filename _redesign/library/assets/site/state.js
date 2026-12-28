/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What changes from moment to moment, and is needed in more than one of the files here.
export const state = {
  W: 0,
  H: 0,
  tall: false,
  dpr: 1,
  time: 0,
  u: 0,
  last: 0,
  marked: true,
  wake: null,
  set dirty(value) {
    this.marked = value;
    if (value) this.wake?.();
  },
  get dirty() {
    return this.marked;
  },
  alive: true,
  slow: 0,
  n: 0,
  lens2: null,
  ready: false,
  bangAt: -1,
  warm: 0,
  scare: 0,
  hop: 0,
  pat: 0,
  lad: null,
  door: 0,
  doorBay: null,
  room: null,
  lib: null,
};
