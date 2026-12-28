/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The capacitor that goes bang, and what is strange afterwards.
import { state } from './state.js';
import { HUES } from './board.js';
import { U } from './shade.js';
import { after } from './speller.js';
import { r, B, S, E, ptr, cam } from './stage.js';
import { say, ODD, reads, modules } from './modules.js';
import { jump } from './scene.js';

export function bang() {
  state.over = null;
  if (!S.radio) S.letters(after);
  const c = S.can.position;
  state.shake = 1;
  E.fuse = 0;
  E.kick.fill(0);
  U.uFlash.value.set(c.x, 16, c.z, 9000);
  S.spark(c.x, 14, c.z, 90, 150);
  S.spark(c.x, 14, c.z, 40, 90, [7, 6, 4]);
  state.sound?.boom();
  for (const p of B.parts) {
    const d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d < 130 && p !== ptr.part) {
      p.vy = (1100 / (d + 16)) * (0.7 + r() * 0.6);
      p.wx = (r() - 0.5) * 9;
      p.wz = (r() - 0.5) * 9;
      p.late = d / 420;
    }
  }
  modules(!state.whole);
  S.crew.forEach((o, i) => (o.w = i ? -6 : 7));
  jump(130);
  const f = B.parts.find((p) => p.kind === 'fuse');
  S.spark(f.x, 4, f.z, 24, 60);
  setTimeout(() => {
    E.fuse = 1;
    for (const n of B.nets) if (n.bus >= 0) n.front = 0;
  }, 1300);
  let o = ODD[state.turn++ % ODD.length];
  if (S.radio && o[0] === 'spell') o = ODD[state.turn++ % ODD.length];
  state.odd = o[0];
  state.oddT = 0;
  say(`Bang. ${reads()} ${o[1]}`.replace('  ', ' '));
  if (state.odd === 'hue')
    for (const p of B.parts)
      if (/led/.test(p.kind)) S.tint(p, HUES[(HUES.indexOf(p.hue) + 1 + ((r() * 7) | 0)) % HUES.length]);
}
export function strange(dt) {
  if (!state.odd) return;
  state.oddT += dt;
  if (state.odd === 'lost') {
    const near = B.nets.filter(
      (n) => n.bus < 0 && Math.abs(n.pts[0][0] - cam.x) < 90 && Math.abs(n.pts[0][1] - cam.z) < 80,
    );
    if (state.oddT < 5) {
      if ((strange.n = (strange.n || 0) + dt) > 0.09) {
        strange.n = 0;
        const n = near[(r() * near.length) | 0];
        if (n) {
          B.route(n, 1 + r() * 6);
          n.lost = true;
          state.wires = true;
        }
      }
    } else {
      const n = B.nets.find((q) => q.lost);
      if (n) {
        n.lost = false;
        B.route(n);
        n.front = 0;
        state.wires = true;
      } else state.odd = null;
    }
  } else if (state.odd === 'float') {
    if (state.oddT > 7) state.odd = null;
  } else if (state.odd === 'back') {
    state.back = state.oddT < 8 ? -1 : 1;
    if (state.oddT > 8) state.odd = null;
  } else if (state.odd === 'spell') {
    if ((state.spellT += dt) > 0.11) {
      state.spellT = 0;
      const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        k = Math.floor((state.oddT - 1.6) / 0.75);
      S.letters([...after].map((c, i) => (i < k ? c : A[(r() * A.length) | 0])).join(''));
      if (k >= after.length) {
        if (!S.radio) S.letters(after);
        state.odd = null;
      }
    }
  } else if (state.odd === 'dance') {
    const b = Math.floor(state.oddT * 3.2);
    if (b !== strange.b) {
      strange.b = b;
      for (const p of B.parts)
        if ((p.id + b) % 3 === 0 && !p.up && p.y < 0.1) {
          p.vy = 30 + r() * 16;
          p.wx = (r() - 0.5) * 3;
          p.wz = (r() - 0.5) * 3;
        }
    }
    if (state.oddT > 6) state.odd = null;
  } else if (state.oddT > 6) state.odd = null;
}
