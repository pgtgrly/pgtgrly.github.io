/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the building holds: the shelves, the books that fly, whoever lives here, and the lens it is all seen through.
import * as T from './kit/three.min.js';
import { list } from './words.js';
import { build } from './hall.js';
import { botch, fetch as fetchDog } from './crew.js';
import { plan as draw } from './pics.js';
import { Stack } from './stack.js';
import { Flock } from './flock.js';
import { dust, penguin, moths, mic, lift, Beside } from './life.js';
import { $, $$, root, look } from './main.js';

// Fizz belongs to the game that has him in it
export const guest = list.some((app) => app.guest === 'fizz');

export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(50, 1, 0.06, 90),
  small = root.clientWidth < 700,
  narrow = root.clientWidth / innerHeight < 0.82,
  // the lower a phone's window, the more of the wall the words need
  raised = !narrow ? 0 : innerHeight < 780 ? 4 : 2,
  P = draw(narrow, small, raised),
  name = P.name,
  mid = name.mid;
export const hall = build(scene, P),
  stack = new Stack(scene, P),
  flock = new Flock(scene, stack),
  bot = botch(),
  dog = fetchDog(),
  motes = dust(small ? 400 : 800),
  fizz = penguin(),
  mo = moths(),
  mike = mic(),
  hoist = lift(),
  beside = new Beside(scene);

scene.add(bot.group, dog.group, motes.o, fizz, mo, mike, hoist);
P.pics.forEach((p, i) => {
  p.wave = new T.Vector4(
    ...[
      [0.02, 0.1, 7, 2],
      [0.07, 0.15, 6, 7],
      [0.05, 0.3, 4, 5],
      [0.1, 0.22, 4, 3],
      [0.075, 0.2, 7, 7],
    ][i],
  );
});
for (const a of P.ask) a.wave = new T.Vector4(0.05, 0.22, 6, 5);
export const lens = look.lens;
Object.assign(lens, {
  focus: 12.5,
  blur: 0.16,
  exposure: 1.12,
  ao: [0.4, 0.75, 34],
  fog: [0, 0, 0, 0],
  vignette: 1.05,
  grain: 0.025,
  glow: 1.15,
  sat: 1.05,
});
export const stops = $$('[data-stop]').map((el, i) => ({ el, i, box: $('.shelf', el) })),
  ans = { box: $('.answer'), i: 6, k: 0, busy: false, on: false, pic: null, p: 0, want: null };
