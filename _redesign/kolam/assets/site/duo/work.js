/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two of them do all night: Botch drops the dots, Fetch draws the line round them with the tip of a tail, it is filled with
// powder and admired, and then it is shaken off and begun again.
import { flour } from '../stage.js';
import { clamp, mix } from '../page.js';
import * as K from '../line/knot.js';
import { Line, pinch } from '../floor/flour.js';
import { stencil, shake, radial } from '../line/pour.js';
import { noises, sound } from '../voice.js';
import { crew, dust } from './crew.js';

export const EACH = 0.24; // seconds from one dot to the next
const ROUND = 6.5; // and for the whole line
const COLOURS = [
  ['yellow', 'orange'],
  ['pink', 'violet'],
  ['sky', 'blue'],
  ['yellow', 'green'],
  ['orange', 'red'],
];
export const work = { job: null }; // what they are drawing just now
let round = 0;
function begin() {
  const { o, U, p, k } = crew,
    r = Math.min(1.05, k * 2.4),
    x = p.x + (o.beside ? o.dog.x - 1.6 * crew.dk : o.robot.x + 3.9 * k + r) * U, // over the back of the dog
    z = p.y + (o.yard.z1 - Math.max(4.3 * crew.dk + r + 0.1, 5.2 * k)) * U,
    u = (r / 2.6) * U,
    far = r * U * 1.35,
    g = K.pattern(5, 11 + round * 7, { ways: 8, cut: 3, loose: 0.3, tries: 20 }),
    dots = g.dots.map(([a, b]) => [x + a * u, z - b * u]).sort((a, b) => a[1] - b[1] || a[0] - b[0]),
    lines = K.draw(g, { step: 0.12 }).map(({ pts }, i) => {
      const path = [];
      for (let j = 0; j < pts.length; j += 2) path.push(x + pts[j] * u, z - pts[j + 1] * u);
      return { path, line: new Line(path, { w: u * 0.24, seed: 5 + i }) };
    });
  work.job = {
    part: 'dots', // dots, line, cheer, rest, shake
    t: 0, // seconds since that began
    dots,
    n: 0, // how many of them are there
    lines,
    len: lines.reduce((s, l) => s + l.line.len, 0),
    s: 0, // how much of it is drawn
    tip: null,
    u,
    box: [x - far, z - far, x + far, z + far],
    colour: COLOURS[round++ % COLOURS.length],
  };
}
const next = (job, part) => Object.assign(job, { part, t: 0 });
const DO = {
  dots(job) {
    const want = Math.min(job.dots.length, Math.floor(job.t / EACH));
    if (want > job.n) {
      flour.to();
      for (; job.n < want; job.n++) pinch(flour, ...job.dots[job.n], job.u * 0.17, undefined, 60);
      flour.send();
      sound.play('dot', { pitch: 1 + 0.07 * (job.n % 5) });
    }
    if (job.t > job.dots.length * EACH + 0.5) next(job, 'line');
  },
  line(job, dt) {
    const from = job.s;
    let begun = 0;
    job.s = Math.min(job.len, job.s + (dt * job.len) / ROUND);
    flour.to();
    for (const { line } of job.lines) {
      const a = clamp(from - begun, 0, line.len),
        b = clamp(job.s - begun, 0, line.len);
      if (b > a) {
        line.pour(flour, a, b);
        job.tip = line.at(b).slice(0, 2);
      }
      begun += line.len;
    }
    flour.send();
    noises.pour(0.01);
    if (job.s < job.len) return;
    powder(job);
    sound.play('swish', { gain: 0.7 });
    next(job, 'cheer');
  },
  cheer: (job) => job.t > 1.5 && next(job, 'rest'),
  rest(job) {
    if (job.t < 4) return;
    sound.play('swish');
    next(job, 'shake');
  },
  shake(job, dt) {
    const [x0, z0, x1, z1] = job.box;
    flour.to(true);
    for (let i = 0; i < 10000 * dt; i++)
      flour.add(mix(x0, x1, Math.random()), mix(z0, z1, Math.random()), 9, 0.7, 1, 1, 1);
    flour.send();
    dust((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, 12);
    if (job.t < 1) return;
    flour.wipe(...job.box);
    work.job = null;
  },
};
// two colours, shaken into every closed shape of the line
function powder({ box: [x0, z0, x1, z1], lines, colour, u }) {
  const box = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, h: z1 - z0 },
    shape = new Path2D(),
    colours = radial(...colour);
  for (const { path } of lines) {
    for (let i = 0; i < path.length; i += 2) shape[i ? 'lineTo' : 'moveTo'](path[i], path[i + 1]);
    shape.closePath();
  }
  const draw = (x) => {
    x.fillStyle = colours(x, box);
    x.fill(shape, 'evenodd');
    x.globalCompositeOperation = 'destination-out';
    x.lineWidth = u * 0.2;
    x.stroke(shape);
  };
  crew.p.start(shake(stencil(box, draw), { time: 0.8, seed: round, loose: 0.5 }));
}
// one step of it, when nothing else is going on
let idle = 0;
export function carryOn(dt) {
  const { job } = work;
  if (!job) {
    idle += dt;
    if (idle > 1) begin();
    return;
  }
  idle = 0;
  job.t += dt;
  DO[job.part](job, dt);
}
