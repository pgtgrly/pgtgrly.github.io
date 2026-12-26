/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's wall: a pufferfish for a bomb, Botch who lights it, Fetch who keeps watch, and the pool below.
// In the pool swim the letters of the featured app. For any other app a flounder comes in and grows that app's picture on its back.
import { apps } from './apps.js';
import { loops } from './marks.js';
import { before, after } from './words.js';
import { V3 } from './coat.js';
import { FLAT } from './forms/index.js';
import { $, S, still, held, pin } from './set.js';
import { acts, who, move, regrow, wash } from './cast.js';
import { stars } from './burst.js';
import { turnTo, KINDS } from './knob.js';
import { sound } from './noises.js';

const { puffer, boxfish, flounder, botch, fetch } = who,
  out = $('.after'),
  fuse = $('.fuse'),
  say = (t) => {
    if (out) out.textContent = t;
  },
  wick = V3(); // where the star at the end of the fuse is just now
const WAIT = 8; // seconds the visitor looks at the bomb before Botch lights it by himself
let whole = false, // the featured app's longer word is out
  watched = 0,
  touched = false,
  burning = -1; // seconds since the fuse caught, or -1

/* ---------- strange consequences ---------- */
export function light() {
  if (!puffer?.a) return;
  touched = true;
  if (still) return bang();
  if (burning >= 0 || botch?.a?.goal) return;
  if (botch?.a) botch.a.light(wick, caught);
  else caught();
}
function caught() {
  if (!puffer.a.tap()) return;
  burning = 0;
  say('Lit.');
  sound.play('fuse');
}
export function bang() {
  burning = -1;
  S.shake = held ? 0 : 1;
  sound.play('burst');
  const at = puffer.a.group.position;
  stars.go(at.x, at.y, puffer.at.s);
  for (const c of acts) {
    if (c === puffer) continue;
    const other = KINDS.filter((v) => Math.abs(v - c.v) > 0.2);
    regrow(c, other[(Math.random() * other.length) | 0]);
  }
  for (const c of [botch, fetch])
    if (c?.a) {
      c.a.fear = 0.5;
      c.a.glad = 3.2;
    }
  document.documentElement.classList.add('banged');
  setTimeout(() => document.documentElement.classList.remove('banged'), 900);
  if (!boxfish || apps.at) return say('Every other coat on this page changed.');
  whole = !whole;
  boxfish.a?.tap();
  settle(boxfish);
  say(
    whole
      ? `${before} is ${after} now. Every other coat on this page changed too.`
      : `Back to ${before}. Every coat on this page changed.`,
  );
}

/* ---------- which app is in the pool ---------- */
const picture = (app) => ({ loops: loops(app, 2.5), ...FLAT.mark });
let shown = apps.app,
  flat = !boxfish; // the flounder is in the pool, not the letters
if (flounder) flounder.make = { picture: shown && picture(shown) };
if (!flat && flounder) flounder.asleep = true; // nobody has asked for another app yet
apps.on(({ app }) => {
  shown = app;
  flat = !boxfish || apps.at > 0;
  sound.play('dab');
  if (flat && flounder) {
    flounder.asleep = false;
    flounder.make = { picture: picture(app) };
    flounder.w?.postMessage({ t: 'picture', picture: picture(app) });
  }
  settle(boxfish);
  settle(flounder);
});
// where nothing moves, whatever has changed is there at once
function settle(c) {
  S.dirty = true;
  if (still && c?.a) for (let i = 0; i < 60; i++) move(c, 0.05);
}

/* ---------- one frame of each ---------- */
if (boxfish)
  boxfish.step = (c, dt) => c.a.update(dt, c.look, c.hot, { more: whole ? 1 : 0, off: flat ? 1 : 0 });
if (flounder)
  flounder.step = (c, dt) => {
    c.a.want = flat && c.ready > 1 ? 1 : 0;
    c.a.update(dt, c.look, c.hot);
  };
if (puffer) {
  puffer.arrived = () => (stars.mesh.material.envMap = puffer.env);
  puffer.step = (c, dt) => {
    if (c.close && !touched && pin == null && !apps.at && (watched += dt) > WAIT) light();
    if (burning >= 0) burning += dt;
    if (burning > 1.3) for (const o of [botch, fetch]) if (o?.a) o.a.fear = 0.35;
    if (c.a.update(dt, c.look, c.hot)) bang();
    c.a.star.getWorldPosition(wick);
  };
}

/* ---------- touch them ---------- */
export const taps = {
  puffer: light,
  boxfish: (c) => {
    c.a.tap();
    sound.play('bubble');
  },
  flounder: () => {
    wash(flounder);
    sound.play('water');
  },
  // another kind of coat for everybody at the studio
  botch: (c) => {
    const at = KINDS.findIndex((v) => Math.abs(v - S.now.v) < 0.17),
      v = KINDS[(at + 1) % KINDS.length];
    c.a.glad = 1.4;
    sound.play('hello');
    turnTo(v);
    for (const o of [puffer, boxfish, botch, fetch]) if (o) regrow(o, v);
  },
  // he shakes himself, and his patches come off
  fetch: (c) => {
    sound.play('bark');
    if (still) return wash(c);
    c.a.tap(() => {
      wash(c);
      sound.play('water');
    });
  },
};
fuse?.addEventListener('click', light);
export const state = () => ({ whole, flat, shown, burning }); // for photographs
