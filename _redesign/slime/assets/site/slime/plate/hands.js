/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand can do to the plate: put something down or touch somebody.
import { band, above, small, $, $$ } from '../page.js';
import { NEVER } from '../mould/grid.js';
import { feed } from '../mould/food.js';
import { block } from '../mould/ground.js';
import { before, after } from '../../speller.js';
import { plate } from './plate.js';
import { solid } from './lay.js';
import { fewer, more } from './life.js';
import { dog, allow, bring, onDog, pat, startle } from './dog.js';
import { greet, oat, onRobot, toss } from './robot.js';

const MANY = 12, // oats that somebody put down
  SALTS = 5;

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
// A scroll cancels a native tap. There is no gesture to intercept.
export const listen = (walking, changed) => {
  addEventListener('click', (e) => {
    if (e.target.closest('a,button,p,h2,h3')) return;
    const walk = walking();
    if (walk) {
      walk.point(e.clientX, e.clientY);
      walk.give(e.clientX, e.clientY, plate.tool);
    } else {
      plate.ptr = { x: e.clientX, y: e.clientY, t: plate.t };
      give(e.clientX, e.clientY + above());
    }
    changed?.();
  });
  if (band) return;
  $$('[data-tool]').forEach((b) =>
    b.addEventListener('click', () => {
      plate.tool = b.dataset.tool;
      $$('[data-tool]').forEach((o) => o.setAttribute('aria-pressed', o === b));
    }),
  );
  $('.treat')?.addEventListener('click', () => {
    allow();
    changed?.();
  });
  $('.again')?.addEventListener('click', () => {
    fewer(before.length);
    bring();
    changed?.();
  });
};
