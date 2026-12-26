/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Fetch does with his pencil. Every errand is told as it happens: it goes on a little at every step of the clock.
import { clamp, mix } from './kit/shape.js';
import { hero, dog, Z, marks, D } from './stage.js';
import { A, keys } from './runner.js';
const { sin, cos, abs, max, min, hypot, PI } = Math;

const step = () => D.dt;
export const heightAt = (x, y) => {
  const z = Z[A.i];
  return z.height ? z.height(x, y) : x < Z[0].right || z.i > 0 ? z.z : 0.02;
};
// one leap, from where he is to somewhere else
export function* leap(x, y, high = 0.9) {
  const x0 = dog.x,
    y0 = dog.y,
    far = hypot(x - x0, y - y0);
  if (far < 0.1) return;
  const T = clamp(far / 15, 0.2, 0.62),
    up = high * clamp(far / 3, 0.35, 1.3);
  dog.face = Math.sign(x - x0) || dog.face;
  for (let t = 0; t < T; t += step()) {
    const k = min(1, t / T);
    dog.x = mix(x0, x, k);
    dog.y = mix(y0, y, k) + sin(k * PI) * up;
    dog.pose = k < 0.55 ? 'leap' : 'fall';
    dog.v = 0;
    yield;
  }
  dog.x = x;
  dog.y = y;
}
export function* joy(secs, pose = 'proud') {
  for (let t = 0; t < secs; t += step()) {
    dog.pose = pose;
    dog.v = 0;
    yield;
  }
}
// brings the point of his pencil to a place, without ever going below the ground he stands on
const nib = ([x, y], ground, k) => {
  const [a, b] = dog.point();
  dog.x += (x - a) * k;
  dog.y = max(ground, dog.y + (y - b) * k);
};

// Botch is drawn again, from the feet up. When it gets too high to reach, Fetch draws himself a box to stand on
const BOX = 0.72;
export function* drawBotch() {
  const ground = hero.y,
    side = dog.x <= hero.x ? -1 : 1,
    near = 0.74 * dog.hs;
  yield* leap(hero.x + side * 1.05 * dog.hs, ground);
  dog.face = -side;
  dog.stand = ground; // there is a box under him as long as he is higher than this
  let box = 0,
    reach = false;
  while (hero.made < 1) {
    hero.made = min(1, max(0.002, hero.made) + step() / (keys.left || keys.right || keys.up ? 0.9 : 1.9));
    const tip = hero.at(),
      high = (tip[1] - ground) / dog.hs;
    if (high > 1) box = BOX;
    const over = high - box;
    reach = over > (reach ? 0.45 : 0.72);
    dog.pose = reach ? 'reach' : 'draw';
    dog.v = 0;
    dog.y += (ground + box * dog.hs - dog.y) * (1 - Math.exp(-step() * 20));
    // the point of the pencil goes where the line goes; he shifts his feet as little as he can
    const go = tip[0] - dog.point()[0];
    dog.x += go * (1 - Math.exp(-step() * 9));
    dog.x = hero.x + side * clamp((dog.x - hero.x) * side, near, near + 0.5 * dog.hs);
    yield;
  }
  A.gone = dog.stand = null;
  hero.act = { pose: 'cheer', t: 1.1, f: side, stay: true };
  yield* leap(hero.x + side * 1.35 * dog.hs, ground, 0.5);
  dog.face = -side;
  yield* joy(0.7);
}
// the thing he stands on: a few quick strokes that are gone again when he gets down
export const stool = () => {
  if (dog.stand == null || dog.y - dog.stand < 0.12) return;
  marks.z = dog.z;
  const x = dog.x - 0.05 * dog.face,
    w = 0.42 * dog.hs,
    g = dog.stand;
  marks.poly(
    [
      [x - w, g],
      [x + w, g],
      [x + w, dog.y],
      [x - w, dog.y],
    ],
    { w: 0.075, press: 1.2 },
  );
  marks.rule(x - w, g, x + w, dog.y, { w: 0.05, press: 0.8 });
};

// the way across a gap: he runs out on the line he is drawing, waits on the other side, and looks back
export function* bridge(line) {
  const all = line.full,
    d = Math.sign(all.at(-1)[0] - all[0][0]) || 1;
  yield* leap(...all[0]);
  dog.face = d;
  for (let k = 0; k < 1; k = min(1, k + (step() * 9) / max(1, abs(all.at(-1)[0] - all[0][0])))) {
    const n = max(2, Math.ceil(k * all.length)),
      p = all[n - 1];
    line.grow(n);
    dog.pose = 'run';
    dog.v = 9 * d;
    dog.x = p[0] - 0.5 * d;
    dog.y = p[1];
    yield;
  }
  line.grow(all.length);
  dog.x = all.at(-1)[0];
  dog.y = all.at(-1)[1];
  dog.face = -d;
  for (let t = 0; t < 14 && abs(hero.x - dog.x) > 1.5 && abs(hero.x - dog.x) < 16; t += step()) {
    dog.pose = 'sit';
    dog.v = 0;
    yield;
  }
}
// a line of the visitor's: he runs along it first, to see whether it holds
export function* tryOut(line, then) {
  const near = abs(line.x0 - dog.x) <= abs(line.x1 - dog.x),
    from = near ? line.x0 + 0.2 : line.x1 - 0.2,
    to = near ? line.x1 - 0.3 : line.x0 + 0.3,
    d = Math.sign(to - from) || 1;
  yield* leap(from, line.at(from));
  dog.face = d;
  let told = false;
  for (let x = from; (to - x) * d > 0; x += d * 9.5 * step()) {
    dog.x = x;
    dog.y = line.at(x);
    dog.v = 9 * d;
    dog.pose = 'run';
    if (!told && abs(x - from) > abs(to - from) * 0.55) {
      told = true;
      then?.();
    }
    yield;
  }
  if (!told) then?.();
  dog.face = -d;
  yield* joy(0.7);
}
// round something, drawing it as he goes: at(k) is the place, k from 0 to 1, and out is which way his feet point
export function* round(at, secs, tell) {
  const [x, y] = at(0);
  yield* leap(x, y, 1.6);
  for (let t = 0; t < secs; t += step()) {
    const k = t / secs,
      [a, b, turn] = at(k);
    dog.x = a;
    dog.y = b;
    dog.spin = turn;
    dog.face = -1;
    dog.pose = 'run';
    dog.v = 11;
    tell(k);
    yield;
  }
  dog.spin = 0;
  tell(1);
}
// a place that was rubbed out: he scribbles it back
export function* mend(wound) {
  const [x, y] = wound.pts[0];
  yield* leap(x - 0.9 * dog.hs, y - 0.4);
  dog.face = 1;
  while (wound.heal < 1) {
    wound.heal = min(1, wound.heal + step() / 1.4);
    const p = wound.pts[min(wound.pts.length - 1, Math.floor(wound.heal * wound.pts.length))];
    dog.pose = 'draw';
    dog.v = 0;
    nib([p[0] + sin(D.t * 34) * 0.2, p[1] + cos(D.t * 29) * 0.26], -1e9, 0.4);
    yield;
  }
  wound.heal = 1.1;
}
// a crumpled sheet rolls away: he goes after it and brings it to Botch, who has other ideas
export function* chase(ball) {
  dog.stub = false;
  dog.face = Math.sign(ball.home[0] - dog.x) || 1;
  yield* joy(0.42, 'stand');
  const { from, to, floor } = ball;
  yield* leap(mix(from, to, 0.32), floor, 1.4); // just behind it
  for (let t = 0; t < 3; t += step()) {
    const d = Math.sign(ball.x - dog.x) || 1,
      gap = abs(ball.x - dog.x) - 0.72 * dog.hs;
    dog.face = d;
    dog.y = floor;
    dog.x += d * min(max(0, gap), step() * 10.5);
    dog.v = gap > 0.05 ? 10 * d : 0;
    dog.pose = 'run';
    yield;
    if (gap < 0.12 && t > 0.45) break;
  }
  ball.taken = true;
  yield* joy(0.4);
  const side = Math.sign(dog.x - hero.x) || 1;
  yield* leap(hero.x + side * 1.75 * dog.hs, hero.y, 1.2);
  dog.face = -side;
  yield* joy(0.3);
  // Botch kicks it off the desk
  if (!A.gone) hero.act = { pose: 'kick', t: 0.55, f: side };
  yield* joy(0.16, 'sit');
  ball.kick(side);
  ball.after = false;
  dog.stub = true;
  dog.face = side;
  yield* joy(0.7, 'stand');
}
