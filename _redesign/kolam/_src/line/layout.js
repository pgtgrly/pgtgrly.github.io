/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lays everything out for this window: words first, then a place for each, then the line round them.
import { live } from '../live.js';
import { root, $$, $, clamp, quiet } from '../page.js';
import { phone, lamps, solids, view } from '../stage.js';
import { WAY, LONG } from '../way.js';
import { beams } from '../floor/pools.js';
import { first, rest } from '../yard.js';
import { arrange, base, widths } from './arrange.js';
import { legs, where, look1 } from './journey.js';
import { ready, line } from './line.js';
import { places } from './place.js';
import { pen } from './pour.js';
import { layFloor } from './sheets.js';
import { thread } from './thread.js';

// one more step of the plan, or all that are left
export function build(all) {
  while (!live.plan.done) {
    if (live.maker.next().done) {
      for (const q of live.plan.parts) ready(q);
      legs();
    }
    if (!all) return;
  }
}
// put something from the page at a place in its window, in dots from the middle
function lie(o, e, q, high) {
  Object.assign((typeof e === 'string' ? $(e) : e).style, {
    left: live.W / 2 + (q.x - q.w / 2) * o.p + 'px',
    top: live.H / 2 + (q.z - (q.h || 0) / 2) * o.p + 'px',
    width: q.w * o.p + 'px',
    height: high ? q.h * o.p + 'px' : '',
  });
}
// a heading as large as its longest word allows, or, if it has to stay on one line, all of it
function fit(o, e, w, most, whole) {
  const el = $(e),
    cs = getComputedStyle(el),
    room = w * o.p * 0.95;
  pen.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  const text = el.textContent.trim(),
    words = whole ? [text] : text.split(/\s+/),
    longest = Math.max(...words.map((t) => pen.measureText(t).width));
  el.style.fontSize = Math.min(most * o.p, (room / longest) * 100) + 'px';
}
// how much room the words want, in pixels
function measure(o) {
  const w = widths(o),
    high = (e, wide) => {
      lie(o, e, { x: 0, z: 0, w: wide });
      return $(e).offsetHeight;
    };
  if (o.flat) for (const e of ['.studio h2', '.draw h2']) $(e).style.fontSize = '';
  else {
    fit(o, '.studio h2', w.studio, o.tall ? 1.12 : 0.92, o.slim);
    if (o.tall) fit(o, '.draw h2', o.FW - 2.3, 1.02);
  }
  return {
    work: high('.work .say', w.work),
    talk: high('.talks h2', w.talk),
    studio: high('.studio .say', w.studio),
    leaf: high('.leaf', w.leaf),
    blog: high('.writing h2', w.blog),
    draw: high('.draw .say', w.draw),
    bowls: high('.bowls', o.tall ? o.FW - 0.6 : w.draw),
  };
}
function placeWords(o, need) {
  const w = widths(o),
    { p, tall } = o;
  lie(o, '.work .say', { x: 0, z: 0, w: w.work, h: need.work / p });
  lie(o, '.talks h2', o.talk);
  $$('.plate').forEach((e, i) => {
    const q = o.plates[i];
    if (!q) return;
    lie(o, e, { x: q.x, z: q.z, w: q.r * 2, h: q.r * 2 });
    e.style.fontSize = clamp(q.r * p * (tall ? 0.136 : 0.101), 15.2, 24) + 'px';
  });
  lie(o, '.mark', { x: o.mark.x, z: o.mark.z, w: o.mark.r * 2, h: o.mark.r * 2 }, true);
  lie(o, '.studio .say', o.say);
  for (const [who, q, w, h] of [
    ['robot', o.robot, 7.2, 12],
    ['dog', o.dog, 10.4, 9],
  ])
    lie(o, `[data-who=${who}]`, { x: q.x, z: q.z - (h / 2) * q.k, w: w * q.k, h: h * q.k }, true);
  lie(o, '.writing h2', o.blog);
  lie(o, '.leaf', o.leaf, true);
  const e = tall ? 0 : o.FW / 2 - 0.55 - w.draw / 2,
    say = tall ? o.drawn.say : { x: -e, z: 0, w: w.draw },
    bowls = tall ? o.drawn.bowls : { x: e, z: 0, w: w.draw };
  lie(o, '.draw .say', { ...say, h: need.draw / p });
  lie(o, '.bowls', { ...bowls, h: need.bowls / p });
  lie(o, '.field', { x: 0, z: o.drawn.z, w: o.M, h: o.M }, true);
}
// how large the name may be: pixels from dot to dot
function pitchOf(tall, room) {
  const [wide, high, part] = tall ? [17.05, 17.3, 0.955] : [28.9, 13.25, 0.93];
  return Math.floor(Math.min((live.W * part) / wide, room / high, tall ? 1e9 : 78) * 2) / 2;
}
// every stop is as high as nothing, at the scroll position where the eye rests on it
function placeStops() {
  for (const n of WAY) {
    const e = $(`[data-at="${n.id}"]`);
    if (e) e.style.height = 0;
  }
  $('.way').style.height = LONG * live.H + live.H + 'px';
  for (const p of places)
    if (p.el) {
      const n = WAY.find((n) => n.id === p.id);
      p.el.style.top = (n.y + n.rest * 0.5) * live.H * (n.y ? 1 : 0) + 'px';
    }
}
// the last picture: back at the name, a little further off, the links on the bare stone under it
function lastPicture(tall) {
  const e = $('.end .say'),
    { NW, NH, FH, Z, parts } = live.plan,
    { W, H, U } = live,
    foot = Math.max(...parts[0].pts.map((q) => q[1])) + 0.55,
    wide = tall ? NW * 1.24 : Math.max(NW * 1.42, (NH * 1.42 * W) / H),
    S = W / wide,
    high = e.offsetHeight,
    room = (NH / 2 + (FH - 2 * Z) / 2 - foot) * S,
    y = H / 2 + foot * S + (tall ? 10 : Math.max(0, (room - high) / 2)),
    lift = tall ? -3.4 : -1.75;
  e.style.top = y - lift * S + 'px';
  live.home = {
    x: 0,
    z: lift * U,
    w: wide * U,
    room,
    high,
    words: {
      a: ((y - H / 2) / S) * U - 0.02,
      b: ((y + high - H / 2) / S) * U + 0.05,
      w: (e.firstElementChild.offsetWidth / 2 / S) * U + 0.08,
    },
  };
}
// Lay it all out again whenever the page changes size. start: the page has only just come, and the first picture must not wait
export function layout(start) {
  live.W = root.clientWidth;
  live.H = innerHeight;
  if (!live.W || !live.H) return;
  const tall = phone(),
    o = base(live.W, live.H, tall),
    css = root.style,
    top = o.flat ? 50 : 74;
  live.U = tall ? 0.046 : 0.07;
  for (const p of live.plan?.parts || []) {
    p.geo?.g.dispose();
    p.petals?.dispose();
    p.pic?.tex.dispose();
  }
  root.classList.toggle('tall', tall);
  root.classList.toggle('flat', o.flat);
  root.classList.toggle('short', tall && live.H < 700);
  root.classList.toggle('slim', o.slim);
  css.setProperty('--p', o.p + 'px');
  css.setProperty('--bowls', $$('.bowls button').length);
  css.setProperty('--head', top + 'px');
  const need = measure(o),
    foot = $('.top .say').offsetHeight + (tall ? 118 : o.flat ? 18 : 46);
  arrange(o, need, $$('.plate').length);
  placeWords(o, need);
  const pitch = pitchOf(tall, live.H - top - foot);
  css.setProperty('--n', pitch + 'px');
  $('.name').style.height = pitch * (tall ? 17.2 : 13.2) + 'px';
  live.maker = thread(o, { pitch, top, seed: live.mornings });
  live.plan = live.maker.next().value;
  for (const p of live.plan.parts) ready(p);
  placeStops();
  layFloor(o);
  lamps.length = 0;
  solids.length = 0;
  beams.clear();
  line.drawn = 0;
  for (const p of places) {
    if (p.frame) {
      p.frame.style.transform = '';
      p.said = null;
    }
    if (p.id !== 'end') p.lay();
  }
  lastPicture(tall);
  first();
  if (!start || quiet) build('all');
  live.after = false;
  if (live.plan.done) finish();
  live.leg = where(live.u);
  look1(...live.leg, view);
}
live.after = false;
export function finish() {
  live.after = true;
  rest();
}
