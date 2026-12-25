// What changes from moment to moment, and is needed in more than one of the files here.
export const state = {
  pin: null,
  now: 40,
  at: 0, // how far down the page
  p: 0, // how full the tube is: the same, but for the top of the page
  w: 0,
  h: 0,
  cam: undefined,
  taps: [],
  told: [],
  closer: false,
  queued: 0,
};
