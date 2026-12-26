/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tour: where the camera goes, what light there is, and what gets built when. The things themselves are in things.js
// and crew.js. One unit is about a metre.
//
// CHANGE FIRST: the world. What is this place made of, and what happens in it that no other world has? Then the light:
// it does more for a scene than anything else.
import { start } from './kit/world.js';
import { ending, floor, name, talks, writing } from './things.js';
import { crew } from './crew.js';

const FAR = 9; // how far one stop is from the next, along x

// The hours of the day, one for each stop: [stop, { sun: [round, up], its colour and strength, the sky }]. Each builds on
// the one before. All the settings, and what they do, are at the top of kit/world.js.
const light = [
  [
    0,
    {
      sun: [30, 38],
      sunC: [1, 0.93, 0.82],
      sunI: 3.6,
      zen: [0.62, 0.68, 0.72],
      hor: [0.9, 0.86, 0.78],
      low: [0.5, 0.45, 0.38],
      env: 0.75,
      fog: [0.9, 0.86, 0.78, 0.006],
      cloud: [0, 1, 0.004, 1],
      disc: [0, 0, 0],
    },
  ],
  [2, { sun: [15, 26], sunC: [1, 0.86, 0.68] }],
  [3, { sun: [-10, 17], sunC: [1, 0.7, 0.45], hor: [0.93, 0.74, 0.58], fog: [0.93, 0.74, 0.58, 0.01] }],
  [
    4,
    {
      sun: [-25, 11],
      sunC: [1, 0.55, 0.32],
      sunI: 3.2,
      zen: [0.36, 0.38, 0.52],
      hor: [0.9, 0.6, 0.45],
      fog: [0.86, 0.58, 0.46, 0.012],
    },
  ],
];

// The way of the camera: [stop, where it stands, what it looks at, how wide it sees (degrees), how soft the far things are].
const keys = [0, 1, 2, 3, 4].map((stop) => {
  const x = stop * FAR;
  return stop ? [stop, [x + 0.6, 2.1, 7.4], [x, 1, 0], 32, 0.4] : [0, [0, 1.7, 9.5], [0, 1.05, 0], 32, 0.4];
});

let world, letters, two;

start({
  routes: [{ keys }],
  light,
  shift: 0.17, // how far the picture moves aside for the words
  // on a phone the words stand below the picture: the camera steps back, and the picture moves up
  camera: (w, stand, target, u) => w.narrow && u > 0.5 && stand.sub(target).multiplyScalar(1.3).add(target),
  offset: (w, u, tall) => [0, tall && u > 0.5 ? 0.1 : 0],
  title: () => letters.box, // stand far enough back to read the whole name, on any screen
  *build(w) {
    world = w;
    w.scene.add(floor());
    letters = name(w, 0);
    yield 'open'; // the first picture can be shown now; the rest is made while somebody looks at it
    talks(w, FAR);
    yield 1;
    two = crew(w, 2 * FAR);
    yield 2;
    writing(w, 3 * FAR);
    yield 3;
    ending(w, 4 * FAR);
  },
  tick(w, dt) {
    letters.tick(dt);
  },
  tap(w, ray, u) {
    if (u < 0.5) letters.touch(ray);
  },
});

document.querySelector('[data-bang]').addEventListener('click', () => {
  two?.bang();
  if (world.still) world.run(30);
});
