/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand can do to the plate: put something down, cut a vein, or touch somebody.
import { band, scroll, small, $, $$ } from '../page.js';
import { NEVER } from '../mould/grid.js';
import { feed } from '../mould/food.js';
import { block, cut } from '../mould/ground.js';
import { before, after } from '../../words.js';
import { plate, splash } from './plate.js';
import { solid } from './lay.js';
import { fewer, more } from './life.js';
import { dog, allow, bring, onDog, pat, startle } from './dog.js';
import { greet, oat, onRobot, toss } from './robot.js';

const MANY = 12, // oats that somebody put down
  SALTS = 5,
  SMALLEST = 16; // how far a finger has to move to cut

const busy = (x, y, r) =>
  plate.boxes.some((b) => x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r);
const what = (x, y) => {
  const { bomb, guest, given } = plate;
  if (bomb?.place === 'down' && Math.hypot(x - bomb.x, y - bomb.y) < bomb.r) return 'bomb';
  if (guest && Math.hypot(x - guest.x, y - guest.up) < guest.r * 1.1) return 'guest';
  if (onDog(x, y)) return 'dog';
  if (onRobot(x, y)) return 'robot';
  if (given.some((o) => o.ready && !o.told && Math.hypot(x - o.x, y - o.y) < Math.max(26, o.r * 1.5)))
    return 'treat';
  return '';
};
const salt = (x, y) => {
  plate.salt.push({ x, y, r: small ? 34 : 46, seed: Math.random(), end: plate.net.t + 13 });
  if (plate.salt.length > SALTS) plate.salt.shift();
  block(plate.net, plate.boxes, solid());
  if (Math.hypot(x - dog.x, y - dog.y) < dog.s) startle();
};
const act = {
  bomb: () => {
    const { bomb, net } = plate;
    if (bomb.eaten >= NEVER) bomb.eaten = net.t;
    else bomb.bad = net.t;
  },
  guest: () => (plate.word?.many === after.length ? fewer(before.length) : more()),
  dog: pat,
  robot: () => {
    greet();
    setTimeout(toss, 1900);
  },
  treat: allow,
};
export const give = (x, y) => {
  const there = what(x, y);
  if (there) return act[there]();
  if (plate.tool === 'salt') return salt(x, y);
  if (busy(x, y, 6)) return;
  const o = oat(x, y);
  plate.given.push(o);
  if (!dog.homes.length) feed(plate.net, o);
  const own = plate.given.filter((g) => !g.his && !g.gone);
  if (own.length > MANY) own[0].gone = plate.t;
};
const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
export const slash = (ax, ay, bx, by) => {
  const { net, cuts, shapes } = plate,
    A = [ax, ay],
    B = [bx, by];
  cuts.push({ l: [ax, ay, bx, by], end: net.t + 0.7 });
  const hit = cut(net, ax, ay, bx, by);
  for (const { bars } of shapes)
    for (const l of bars)
      if (side(A, B, l.a) * side(A, B, l.b) < 0 && side(l.a, l.b, A) * side(l.a, l.b, B) < 0) {
        l.hurt = net.t + 0.6;
        hit.push([(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2]);
      }
  for (const h of hit.slice(0, 8)) splash(...h);
  if (onDog((ax + bx) / 2, (ay + by) / 2)) startle();
};
// walk: while the plate is tipped up, hands belong to it
export const listen = (walking) => {
  const root = $('.front') ?? document.body;
  let from = null,
    cutting = false;
  const at = (e) => [e.clientX, e.clientY + scroll()],
    seen = (e) => (plate.ptr = { x: e.clientX, y: e.clientY, t: plate.t });
  const go = (p) => {
    const walk = walking(),
      s = scroll();
    if (walk) walk.slash(from[0], from[1] - s, p[0], p[1] - s);
    else slash(...from, ...p);
    from = p;
  };
  const moved = (e) => {
    seen(e);
    walking()?.point(e.clientX, e.clientY);
    const p = at(e);
    if (e.pointerType === 'mouse') root.classList.toggle('js-hot', !walking() && !!what(...p));
    if (!from) return;
    const dx = Math.abs(p[0] - from[0]),
      dy = Math.abs(p[1] - from[1]);
    if (Math.hypot(dx, dy) < SMALLEST || !(cutting || e.pointerType === 'mouse' || dx > dy * 1.4)) return;
    cutting = true;
    go(p);
  };
  addEventListener('pointermove', moved, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest?.('a,button,p,h2,h3')) return;
    from = at(e);
    cutting = false;
    seen(e);
    if (e.pointerType === 'mouse') e.preventDefault();
  });
  addEventListener('pointerup', (e) => {
    if (from && !cutting) {
      const p = at(e),
        walk = walking();
      if (Math.hypot(p[0] - from[0], p[1] - from[1]) < SMALLEST) {
        if (walk) walk.give(p[0], p[1] - scroll(), plate.tool);
        else give(...p);
      }
    }
    from = null;
  });
  addEventListener('pointercancel', () => (from = null));
  if (band) return;
  $$('[data-tool]').forEach((b) =>
    b.addEventListener('click', () => {
      plate.tool = b.dataset.tool;
      $$('[data-tool]').forEach((o) => o.setAttribute('aria-pressed', o === b));
    }),
  );
  $('.treat')?.addEventListener('click', allow);
  $('.again')?.addEventListener('click', () => {
    fewer(before.length);
    bring();
  });
};
