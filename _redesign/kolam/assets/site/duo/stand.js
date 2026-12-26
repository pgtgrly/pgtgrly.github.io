/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the two of them hold themselves just now, and drawing them so, twelve times a second or twice that when something is going on.
import { every, flour, time } from '../stage.js';
import { live } from '../live.js';
import { still, clamp, ease, mix } from '../page.js';
import { sound } from '../voice.js';
import { CUP } from './botch.js';
import { crew, grow, inDog, inRobot } from './crew.js';
import { leap, leaping } from './leap.js';
import { carryOn, work, EACH } from './work.js';

const SLOW = 1 / 12, // seconds from one drawing to the next
  FAST = 1 / 24;
const GREETS = { robot: 1.6, dog: 1.2 }; // how long they are glad to be touched
let clock = 0;
// what they do in every part of their work. job: the drawing they are at
const ROBOT = {
  dots(job, toward) {
    const q = inRobot(job.dots[Math.min(job.dots.length - 1, job.n)]),
      dip = Math.abs(Math.sin((job.t / EACH) * Math.PI)) * 0.35;
    return { hand: [q[0], q[1] + dip], look: toward(q), tilt: -0.07, stretch: true };
  },
  line: (job, toward) => ({ look: toward(inRobot(job.tip || job.dots[0])) }),
  cheer({ t }) {
    const h = Math.abs(Math.sin(t * 6.3));
    return {
      hop: h * 0.7,
      hand: [2.9, 6.9 + h * 0.4],
      eyes: 'happy',
      sway: Math.sin(t * 12),
      tilt: 0.05 * Math.sin(t * 6.3),
    };
  },
  // a sip of coffee
  rest({ t }) {
    const k = ease(0.5, 1.2, t) * (1 - ease(2.6, 3.2, t));
    return {
      cup: [mix(CUP[0], -1.5, k), mix(CUP[1], 5.6, k)],
      tip: -0.55 * k,
      tilt: 0.06 * k,
      ...(k > 0.8 && { eyes: 'shut' }),
    };
  },
};
const DOG = {
  dots: (job, t) => ({ look: [-0.9, 0.2], nod: 0.06, wag: Math.sin(t * 9) }),
  line: (job, t) => ({ to: job.tip && inDog(job.tip), look: [-0.7, 0.3], nod: 0.1 + 0.04 * Math.sin(t * 4) }),
  cheer(job, t) {
    const h = Math.abs(Math.sin(job.t * 7.4 + 0.6));
    return { hop: h * 0.8, eyes: 'happy', wag: Math.sin(t * 22), flop: h * 0.8 };
  },
  shake: (job, t) => ({ shake: 1, step: t, eyes: 'shut', flop: Math.sin(t * 30), wag: Math.sin(t * 26) }),
};
const toward = (q) => [clamp(q[0] / 6, -1, 1), clamp((q[1] - 8) / 6, -1, 1)];
function robotNow(t) {
  const { job } = work,
    { told } = crew.robot,
    pose = {
      sway: Math.sin(t * 1.7) * 0.5,
      bob: 0.06 + 0.06 * Math.sin(t * 2.2),
      eyes: t % 3.7 < 0.13 ? 'shut' : 'open',
      look: [0.15, 0],
      ...(job && ROBOT[job.part]?.(job, toward)),
    };
  if (told < GREETS.robot)
    Object.assign(pose, {
      hop: Math.abs(Math.sin(told * 5.9)) * 0.9 * (1 - told / GREETS.robot),
      eyes: 'happy',
      hand: [3.4 + Math.sin(told * 14) * 0.7, 6.6],
      look: [0, 0],
      stretch: false,
    });
  if (crew.apart.k > 0.12) pose.eyes = 'wide';
  return pose;
}
function dogNow(t) {
  const { job } = work,
    { told } = crew.dog,
    pose = {
      wag: Math.sin(t * 5) * 0.6,
      bob: 0.05 * Math.sin(t * 2.6 + 1),
      eyes: (t + 1.3) % 4.3 < 0.13 ? 'shut' : 'open',
      look: [0, 0],
      ...(job && DOG[job.part]?.(job, t)),
    };
  if (told < GREETS.dog) {
    const h = Math.abs(Math.sin(told * 5.3));
    Object.assign(pose, {
      hop: h * 1.1,
      eyes: 'happy',
      nod: 0.22 * h,
      flop: h,
      wag: Math.sin(t * 24),
      to: null,
    });
  }
  if (crew.apart.k > 0.12) pose.eyes = 'wide';
  return pose;
}
// after the bang every dot flies off, and the line stays with all of them; then they find their way back
function strew(body, from) {
  if (crew.apart.k < 0.004) return;
  body.g.dots.forEach((d, i) => {
    const w = (crew.apart.way[from + i] ||= [(Math.random() - 0.5) * 9, (Math.random() - 0.35) * 8]);
    d[0] += w[0] * crew.apart.k;
    d[1] += w[1] * crew.apart.k;
  });
}
// from dots in the window to metres, and never off the part of the floor that there is a copy of
const onFloor = (x, z) => {
  const { p, U, o } = crew,
    { x0, x1, z0, z1 } = o.yard;
  return [p.x + clamp(x, x0 - 0.3, x1 + 0.2) * U, p.y + clamp(z, z0 - 1.3, z1 + 0.4) * U];
};
// put back what was under them, and draw them again
function draw() {
  const { sheet, copy, robot, dog, U, o, k, dk, dogX } = crew,
    t = still ? 0.6 : time.value;
  for (const { box } of [robot.sketch, dog.sketch]) if (box) flour.copy(copy, sheet, box);
  robot.body.pose(robotNow(t));
  strew(robot.body, 0);
  const at = (x, y) => onFloor(o.robot.x + x * k, o.robot.z - y * k);
  robot.body.draw(robot.sketch, at, k * U * 0.075, t);
  robot.sketch.pour(sheet);
  const { way, turn, up, over } = leap(dog.body, dogNow(t)),
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    [mx, my] = [0.3, 3.6]; // the middle of the dog, round which it turns
  strew(dog.body, 60);
  const there = (x, y) => {
    const u = (x - mx) * way,
      v = y - my;
    return onFloor(dogX + over + (mx + u * c - v * s) * dk, o.dog.z - (my + u * s + v * c) * dk - up);
  };
  dog.body.draw(dog.sketch, there, dk * U * 0.08);
  dog.sketch.pour(sheet);
}
// who: 'robot' or 'dog', when somebody touches one of them
export function say(who) {
  crew[who].told = 0;
  sound.play(who === 'dog' ? 'bark' : 'hello');
  if (still) draw();
}
// the blast throws every one of their dots apart
export function scatter() {
  crew.apart.v = 7;
  work.job = null;
}
export function lengthen(by) {
  grow(by);
  work.job = null;
  if (still) draw();
}
every.push((dt) => {
  const { robot, dog, apart } = crew;
  if (!crew.on) return;
  if (Math.abs(live.us - 4) > 0.45) {
    // out of sight they stand still. But whoever has gone past them sees the whole floor from high up, and both of them on it
    if (live.us < 4 || robot.sketch.box) return;
    apart.k = 0;
    draw();
    return;
  }
  if (still) {
    if (!robot.sketch.box) draw();
    return;
  }
  robot.told += dt;
  dog.told += dt;
  apart.v -= (apart.k * 60 + apart.v * 9) * dt;
  apart.k = Math.max(0, apart.k + apart.v * dt);
  clock += dt;
  const away = leaping() || apart.k > 0.02 || robot.told < GREETS.robot || dog.told < GREETS.dog;
  if (!away) carryOn(dt);
  const quick = away || work.job?.part === 'line' || work.job?.part === 'cheer';
  if (clock < (quick ? FAST : SLOW)) return;
  clock = 0;
  draw();
});
