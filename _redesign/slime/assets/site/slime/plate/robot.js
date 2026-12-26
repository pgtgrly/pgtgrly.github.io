/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the robot does: he looks after the feeding. He throws an oat now and then, waves when he is touched, and never saw that bomb coming.
import { clamp, mix, smooth } from '../../kit/shape.js';
import { still, small, noise } from '../page.js';
import { plate } from './plate.js';
import { robotParts, lip } from './robot-shape.js';
import { place } from './figure.js';
import { comb } from './comb.js';
import { dog, tremble } from './dog.js';

const THROW = 1.15, // seconds
  GO = 0.52, // when the oat leaves the mug, as a share of that
  FLIGHT = 0.85,
  EVERY = 7.5, // seconds between two throws
  MANY = 5; // as many of his oats may lie about

export const robot = {
  x: 0,
  y: 0,
  s: 0, // his height in pixels; 0 while there is no place for him
  act: null, // { what, t }
  next: 3,
  p: {
    breath: 0,
    nod: 0,
    look: [0, 0],
    shut: 0,
    glad: false,
    wide: 0,
    arm: 0,
    mug: 0.6,
    wave: 0,
    step: 0,
    bend: 0,
    sway: 0,
    drop: 0,
    time: 0,
  },
  drop: { x: 0, v: 0 },
};
const p = robot.p;

// a free place for an oat, not on a word, a letter or a face
const spot = () => {
  const { W, H, top, boxes, shapes, given, guards } = plate,
    free = (x, y) =>
      x > 40 &&
      x < W - 40 &&
      y > top + 70 &&
      y < top + H - 50 &&
      !boxes.some((b) => x > b[0] - 34 && x < b[2] + 34 && y > b[1] - 34 && y < b[3] + 34) &&
      !shapes.some(
        ({ on, rect: r }) => on && x > r.x - 30 && x < r.x + r.w + 30 && y > r.y - 30 && y < r.y + r.h + 30,
      ) &&
      !guards().some((o) => Math.hypot(x - o[0], y - o[1]) < o[2] + 46) &&
      !given.some((o) => Math.hypot(x - o.x, y - o.y) < 90);
  for (let i = 0; i < 60; i++) {
    const x = robot.x + (Math.random() - 0.35) * W * 0.7,
      y = robot.y + (Math.random() - 0.72) * H * 0.62;
    if (free(x, y)) return [x, y];
  }
  return null;
};
export const oat = (x, y, extra = {}) => ({
  x,
  y,
  r: small ? 13 : 17,
  seed: Math.random(),
  far: 460,
  kin: 0,
  born: plate.t,
  loud: true,
  eaten: 1e9,
  ...extra,
});
export const toss = (to = spot()) => {
  if (!to || robot.act?.what === 'throw' || plate.air) return;
  robot.act = { what: 'throw', t: 0, to };
};
export const greet = () => {
  robot.act = { what: 'wave', t: 0 };
  noise('hello');
};
const mug = () => {
  const [x, y] = lip(p);
  return [robot.x + x * robot.s, robot.y - y * robot.s];
};
const fly = (dt) => {
  const a = plate.air;
  if (!a) return;
  a.k += dt / FLIGHT;
  const k = clamp(a.k);
  a.x = mix(a.from[0], a.oat.x, k);
  a.y = mix(a.from[1], a.oat.y, k) - 4 * k * (1 - k) * a.up;
  a.z = 1 + Math.sin(k * Math.PI) * 0.5;
  a.spin += dt * 9;
  if (k < 1) return;
  plate.air = null;
  a.oat.air = false;
  a.oat.born = plate.t;
  noise('plop');
};
const act = (dt) => {
  const a = robot.act;
  if (!a) return;
  a.t += dt;
  if (a.what === 'throw' && !a.gone && a.t > THROW * GO) {
    a.gone = true;
    const o = oat(...a.to, { his: true, air: true }),
      from = mug();
    plate.given.push(o);
    plate.air = {
      oat: o,
      from,
      x: from[0],
      y: from[1],
      z: 1,
      k: 0,
      spin: 0,
      up: 90 + Math.abs(o.x - from[0]) * 0.25,
    };
    const his = plate.given.filter((g) => g.his && !g.gone);
    if (his.length > MANY) his[0].gone = plate.t;
  }
  if (a.t > (a.what === 'throw' ? THROW : 1.9)) robot.act = null;
};
export const live = (dt, seen) => {
  if (!robot.s) return;
  const { t, ptr, bomb } = plate;
  fly(dt);
  act(dt);
  if (seen && !still) {
    robot.next -= dt;
    if (robot.next < 0 && !dog.goal && dog.mode === 'home' && !(bomb && bomb.place !== 'away')) {
      robot.next = EVERY;
      toss();
    }
  }
  const ease = (k) => 1 - Math.exp(-dt * k),
    a = robot.act,
    k = a ? a.t / (a.what === 'throw' ? THROW : 1.9) : 0,
    shook = bomb ? comb(Math.hypot(robot.x - bomb.x, robot.y - bomb.y)) : 0,
    danger = bomb && (bomb.place === 'down' || bomb.place === 'carried') && bomb.bad < 0;
  let arm = 0;
  if (a?.what === 'throw')
    arm = k < 0.35 ? -0.35 * smooth(0, 0.35, k) : mix(-0.35, 1, smooth(0.35, GO, k)) * smooth(1, 0.72, k);
  p.arm = mix(p.arm, arm, ease(26));
  p.wave = mix(p.wave, a?.what === 'wave' ? 1 : 0, ease(9));
  p.glad = a?.what === 'wave' || (dog.p.glad && !danger && !shook);
  p.wide = mix(p.wide, danger || shook > 0.1 ? 1 : 0, ease(10));
  p.bend = mix(
    p.bend,
    shook > 0.1 ? 0.8 : danger ? 0.35 : a?.what === 'throw' && k < 0.35 ? 0.4 : 0,
    ease(9),
  );
  p.mug = mix(p.mug, danger ? 0 : 0.6 + 0.12 * Math.sin(t * 0.9), ease(4));
  p.breath = Math.sin(t * 1.8);
  p.sway = Math.sin(t * 0.6) * 0.7;
  p.step = shook > 0.1 ? Math.sin(t * 16) * 0.8 : 0;
  p.time = t;
  p.shut = (t * 0.21) % 1 < 0.028 ? 1 : 0;
  const to = plate.air
      ? [plate.air.x, plate.air.y]
      : danger
        ? [bomb.x, bomb.y]
        : ptr && t - ptr.t < 3
          ? [ptr.x, plate.top + ptr.y]
          : [dog.x, dog.y - dog.s * 0.6],
    lx = clamp((to[0] - robot.x) / (robot.s * 1.3), -1, 1),
    ly = clamp((robot.y - robot.s * 0.7 - to[1]) / robot.s, -1, 1);
  p.look = [mix(p.look[0], lx, ease(9)), mix(p.look[1], ly, ease(9))];
  const was = p.nod;
  p.nod = mix(p.nod, lx * 0.8, ease(5));
  // the drop on his head swings after him
  const d = robot.drop;
  d.v += (-d.x * 90 - d.v * 5 - (p.nod - was) * 260 - (p.bend > 0.3 ? 2 : 0)) * Math.min(dt, 0.05);
  d.x += d.v * Math.min(dt, 0.05);
  p.drop = clamp(d.x, -1.6, 1.6);
};
export const robotBars = () =>
  robot.s && robot.y > plate.top - 40 && robot.y < plate.top + plate.H + robot.s * 1.3
    ? place(robotParts(p), { x: robot.x + tremble(robot), y: robot.y, s: robot.s })
    : [];
// the oats he still has, for the light to lay on the mug: x, y, how big
export const inMug = () => {
  const [x, y] = mug(),
    s = robot.s;
  return [
    [x - s * 0.035, y - s * 0.012, s * 0.034],
    [x + s * 0.03, y - s * 0.008, s * 0.032],
    [x - s * 0.002, y - s * 0.03, s * 0.033],
  ];
};
export const onRobot = (x, y) =>
  robot.s && Math.abs(x - robot.x) < robot.s * 0.5 && y < robot.y + 10 && y > robot.y - robot.s * 1.15;
