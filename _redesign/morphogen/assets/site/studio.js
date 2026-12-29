/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's wall: a pufferfish for a bomb, Botch who lights it, Fetch who keeps watch, and the pool below.
// In the pool swim the letters of the featured app. For any other app a flounder comes in and grows that app's picture on its back.
import { apps } from './apps.js';
import { outline } from './marks.js';
import { before, after, speller } from './speller.js';
import { V3 } from './coat.js';
import { $, S, still, held, pin } from './set.js';
import { acts, who, move, regrow, wash } from './cast.js';
import { stars } from './burst.js';
import { KINDS } from './dial.js';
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
  if (flat) {
    puffer.a.kick = 1;
    wash(puffer);
    sound.play('bubble');
    return;
  }
  touched = true;
  if (still) return bang();
  if (burning >= 0 || botch?.a?.goal) return;
  if (botch?.a) botch.a.light(wick, caught);
  else caught();
}
function caught() {
  if (flat || !puffer.a.tap()) return;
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
  if (flat) return say('Every other coat on this page changed.');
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
let shown = apps.app,
  flat = !boxfish || shown !== speller;
// Use the printed puffer while the first fish is being carved. A late arrival from
// the previous selection cannot hide the new picture or show the wrong mark.
const pool = $('.pool'),
  stamp = $('.shoal .puffer > path');
function choose() {
  if (!stamp) return;
  const next = flat ? flounder : boxfish;
  for (const c of [boxfish, flounder])
    if (c) {
      c.selected = c === next;
      c.asleep = !c.selected && !c.w;
      c.drawn = null;
    }
  if (!next) return;
  if (next.ready === 2 && !next.a.away && pool.classList.contains('stocked')) return;
  stamp.setAttribute('d', outline(shown));
  pool.classList.remove('stocked');
  next.drawn = (c) => {
    if (c !== next || (flat ? c.a.in < 0.55 : c.a.off > 0.45)) return;
    pool.classList.add('stocked');
    c.drawn = null;
  };
}
choose();
// The next coat swims over the reaction, with its colour and scales intact.
// Keep the same fish and skin even when flicking through the catalogue.
if (flounder)
  flounder.arrived = (c) => {
    if (flat) c.a.paint(shown, still);
  };
apps.on(({ app }) => {
  shown = app;
  flat = !boxfish || shown !== speller;
  choose();
  sound.play('dab');
  say('');
  if (flat) {
    if (puffer?.a) puffer.a.burn = 0;
    if (botch?.a) {
      botch.a.goal = null;
      botch.a.glad = 1.3;
    }
    burning = -1;
  }
  S.dirty = true;
});
apps.onFrame(({ app }) => {
  if (flat) {
    flounder?.a?.paint(app, still);
  }
  S.dirty = true;
});
// where nothing moves, whatever has changed is there at once
function settle(c) {
  S.dirty = true;
  if (still && c?.a) for (let i = 0; i < 60; i++) move(c, 0.05);
}

/* ---------- one frame of each ---------- */
if (boxfish)
  boxfish.step = (c, dt) => {
    if (still) c.a.off = flat ? 1 : 0;
    if (flat && c.a.off === 1 && c.a.away) return;
    c.a.update(dt, c.look, c.hot, { more: whole ? 1 : 0, off: flat ? 1 : 0, snap: still });
  };
if (flounder)
  flounder.step = (c, dt) => {
    c.a.want = flat && c.ready > 1 ? 1 : 0;
    if (still) c.a.in = c.a.want;
    if (!flat && c.a.in === 0 && c.a.away) return;
    c.a.update(dt, c.look, c.hot);
  };
if (puffer) {
  puffer.arrived = () => (stars.mesh.material.envMap = puffer.env);
  puffer.step = (c, dt) => {
    // Let air out of the puffer as the flounder rises into the light.
    const size = c.a.inner.scale.x;
    const target = flat ? (S.small ? 0.94 : 0.78) : 1;
    c.a.inner.scale.setScalar(still ? target : size + (target - size) * Math.min(1, dt * 9));
    c.a.cap.visible = !flat;
    c.a.U.uReef.value = flat ? 1 : 0;
    if (!flat && c.close && !touched && pin == null && (watched += dt) > WAIT) light();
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
    for (const o of [puffer, flat ? flounder : boxfish, botch, fetch]) if (o) regrow(o, v);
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
