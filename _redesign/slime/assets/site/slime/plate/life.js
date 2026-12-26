/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One beat of everything on the plate that takes its time: the mould, salt that melts, oats that are used up, and the bomb.
import { NEVER } from '../mould/grid.js';
import { beat } from '../mould/mould.js';
import { feed, starve } from '../mould/food.js';
import { block, sow } from '../mould/ground.js';
import { after } from '../../words.js';
import { noise } from '../page.js';
import { plate } from './plate.js';
import { plant, touch, hollow } from './letters.js';
import { WAVE, since } from './comb.js';
import { solid } from './lay.js';
import { hold } from './dog.js';

const SWALLOW = 1.2, // seconds from the first touch to the bang
  GONE = 9.5, // seconds after the bang when the bomb itself is used up
  GRIPS = 7;

let kept = 0; // how many things it had to keep off a moment ago

// if nothing in view is alive, a spore lands where the last place was
let hungry = 0;
const alive = (dt) => {
  const { net, top, H } = plate,
    f = net.food.filter((f) => !f.kin && f.y > top + 10 && f.y < top + H - 10).sort((a, b) => a.y - b.y);
  if (!f.length || f.some((f) => f.eaten < NEVER)) return void (hungry = 0);
  hungry += dt;
  if (hungry < 0.5) return;
  hungry = 0;
  sow(net, f[0].x, f[0].y);
  sow(net, f[f.length >> 1].x, f[f.length >> 1].y);
};
// the letters that only turn up after the bang
export const more = () => {
  const { word } = plate;
  if (!word || word.many === after.length) return;
  const from = word.many;
  word.many = after.length;
  hollow();
  plant(word, from);
};
export const fewer = (many) => {
  const { word, net } = plate;
  if (!word) return;
  word.many = many;
  net.food = net.food.filter((f) => f.shape !== word || f.letter < many);
  hollow();
};
const bomb = () => {
  const { net, bomb: b, word } = plate;
  if (!b) return;
  const down = b.place === 'down';
  if (down !== b.ring.length > 0) {
    // what the mould gets hold of it by
    for (const f of b.ring) net.food = net.food.filter((o) => o !== f);
    b.ring = [];
    if (down) block(net, plate.boxes, solid());
    if (down)
      for (let i = 0; i < GRIPS; i++) {
        const a = (i / GRIPS) * 6.283 + 0.5,
          f = {
            x: b.x + Math.cos(a) * b.r * 1.2,
            y: b.y + Math.sin(a) * b.r * 1.2,
            far: 420,
            kin: 0,
            weight: 0.6,
            loud: true,
          };
        if (feed(net, f)) b.ring.push(f);
      }
    b.comb = null;
  }
  if (!down) return;
  if (b.eaten >= NEVER && b.ring.filter((f) => f.eaten < NEVER).length > 2) b.eaten = net.t;
  if (b.bad < 0 && net.t - b.eaten > SWALLOW) {
    b.bad = net.t;
    noise('splat');
  }
  const k = since();
  if (b.bad >= 0 && word && word.many < after.length) {
    const next = word.homes[word.many]?.mid;
    if (next && k * WAVE > Math.hypot(next[0] - b.x, next[1] - b.y) + 60) more();
  }
  if (b.bad >= 0 && (k < 0 || k > GONE)) b.place = 'away';
};
const oats = () => {
  const { net, given, t } = plate;
  for (const o of given) {
    if (!o.ready && !o.air && o.n === undefined && t - o.born > 2.6) feed(net, o); // he is slow today: it goes by itself
    if (o.gone && o.n !== undefined && !o.let) {
      o.let = true;
      starve(net, o);
    }
  }
  plate.given = given.filter((o) => !(o.gone && t - o.gone > 1));
};
export const live = (dt, fast) => {
  const { net, top, H } = plate;
  plate.cuts = plate.cuts.filter((c) => net.t < c.end);
  plate.salt = plate.salt.filter((s) => net.t < s.end);
  // salt melts, an oat is let go, a bomb is gone: there is new ground
  const now = solid();
  if (now.length !== kept) {
    kept = now.length;
    block(net, plate.boxes, now);
  }
  alive(dt);
  hold();
  beat(net, dt, top - 170, top + H * 1.35, fast ? 40 : 15);
  touch();
  oats();
  bomb();
};
