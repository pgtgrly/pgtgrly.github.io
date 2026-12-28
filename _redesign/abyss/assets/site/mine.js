/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mine: bubbles, the fuse and what comes after it, which is never the same twice running.
import { state } from './state.js';
import { TAU } from './kit/shape.js';
import { mixed, read, tiles } from './speller.js';
import { add, sub } from './abyss.js';
import { R, T, shock } from './stage.js';
import { sound } from './scene.js';

export const bubble = (p, s) => {
  const b = state.L.bubbles[(state.L.nb = (state.L.nb + 1) % 70)];
  b.p = p;
  b.v = 0.7 + R() * 0.7;
  b.s = s;
};
// the mine goes off. What happens next is never the same twice running

const news = document.querySelector('.news'),
  say = (s) => {
    if (news) news.textContent = s;
  };
export function bang() {
  const m = state.L.mine,
    w = state.L.word;
  if (!m) return;
  m.p = [...m.o];
  shock.p = [...m.p];
  shock.r = 0.1;
  shock.k = 1;
  m.away = 11;
  const k = state.blown++ % 4;
  sound?.boom();
  if (w) {
    const far = (p) => {
      const d = sub(p, m.p),
        l = Math.hypot(...d);
      return d.map((v) => ((v / l) * T(9, 5)) / (1 + l * 0.15));
    };
    state.L.box.forEach((b) => {
      b.v = add(far(b.p), [(R() - 0.5) * 3, 0, R() * 3]);
      b.r = (R() - 0.5) * 9;
    });
    w.want = '';
    w.won = 0;
    w.next = mixed(k + 1);
    w.t = 0;
    w.back = 2.2;
    w.spell = [];
    state.L.dog.v = far(state.L.dog.p);
    state.L.dog.spin = 6;
    for (let i = 0; i < 46; i++)
      bubble(
        add(m.p, [(R() - 0.5) * 2 * m.s, (R() - 0.5) * 2 * m.s, R()]),
        (0.03 + R() * R() * 0.16) * T(1, 0.6),
      );
  }
  const back = tiles.length ? ` The letters came back as ${read(mixed(k + 1))}.` : '';
  if (k === 0 && !state.L.leviathan) {
    say('The mine burst into bubbles.' + back);
  } else if (k === 0) {
    state.L.leviathan.t = 0;
    state.L.leviathan.y = m.p[1] + T(-0.9, -0.8);
    say('Every light for miles came on. Something very large went by.' + back);
  } else if (k === 1) {
    state.L.dumbos.forEach((b, i) => {
      const a = (i / 9) * TAU;
      b.p = add(m.p, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.3]);
      b.v = [Math.cos(a) * 2.1, Math.sin(a) * 1.7, 0.8 + R()];
      b.home = add(m.p, [Math.cos(a) * T(2.0, 1.0), Math.sin(a) * T(1.5, 0.8), 0.6]);
      b.s = 0.02;
      b.full = T(0.3, 0.18) * (0.8 + R() * 0.6);
      b.age = 0;
    });
    say('The mine was full of octopuses.' + back);
  } else if (k === 2) {
    state.odds = 14;
    say('Everything glows the wrong colour now. It will pass.' + back);
  } else {
    state.turn = 0;
    say('The sea turned right over.' + back);
  }
}
