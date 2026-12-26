/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is going on this moment: where the visitor is, what they hold, what is falling. Every other module reads and writes it here.
export const root = document.documentElement;
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const query = new URLSearchParams(location.search);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = query.has('still') || calm; // the page holds still and only changes when it is asked to
export const pin = query.has('u') ? +query.get('u') : null; // a picture of one stop is being taken
export const phone = Math.min(innerWidth, innerHeight) < 560;
export const canvas = $('.stage');
export const acts = $$('.act');
export const leaves = $$('.leaf');
export const time = { value: 0 };

// the stops, in the order of the page
export const [NAME, ROCKET, STAGE, WRITER, STUDIO, LAST] = [0, 1, 2, 3, 4, 5];

export const now = {
  W: 0, // the window
  H: 0,
  tall: false, // taller than wide: the words go under the build
  u: 0, // the stop, with the way to the next one as a fraction
  live: !still,
  moved: true, // something has another place than a moment ago
  fresh: true, // the picture has to be made again
  alt: null, // the build that stands in for the stop's own, while the bricks are sorted
  far: null, // the camera further back, to see that one whole
  farK: 0,
  trip: null, // bricks on their way from where they lay to where they belong
  fall: null, // the build, or a part of it, is coming down
  held: null, // the brick in the visitor's hand
  land: null, // the brick they have just let go of
  hush: 0, // how much the words step back while everything lies about
  launch: null, // seconds since the button was pressed
  turn: 0, // how far the green plate has been turned, and with it all that stands on it
};
// what the moving parts of the builds listen to
export const state = {
  rise: 0,
  shake: 0,
  jump: 0,
  lit: 0,
  shock: 0,
  no: 0, // Botch shakes his head
  wave: 1,
  look: [0, 0], // where Botch and Fetch look: -1 to 1, right and up
  head: null, // Botch's head on its own, after the bang: { p, q }
  swap: false, // two heads have changed places
  neck: null, // where Fetch's head belongs right now
  dog: {
    x: 0,
    y: 0,
    z: 0,
    ry: 0,
    hx: 0,
    hy: 0,
    tilt: 0,
    step: 0,
    pace: 0,
    sit: 0,
    bow: 0,
    ear: 0,
    wag: 0,
    headAt: null,
  },
  key: new Float32Array(32),
  board: 'READY',
};

export const stop = () => Math.round(now.u);
export const arrived = (slack = 0.02) => Math.abs(now.u - Math.round(now.u)) < slack;
// nothing on its way, nothing falling: the visitor can touch things
export const settled = () => !now.fall && !now.trip && arrived() && now.launch == null;
