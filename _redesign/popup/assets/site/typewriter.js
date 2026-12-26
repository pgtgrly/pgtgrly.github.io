/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing: a typewriter that works.
import { Pop, PI } from './pop.js';
import { ink, write } from './kit/strokes.js';
import { circle, rect, round } from './paper.js';
import { rng } from './kit/shape.js';
import { deckOf, keys } from './keys.js';
import { sheet } from './sheet.js';

export function type(w) {
  const p = new Pop(w, 'type'),
    mint = '#5cb8a6',
    dark = '#2d7f73';
  const paper = sheet(p);
  // platen and knobs
  p.v(-4.35, 80, [
    [round(-5.5, 2.95, 11, 0.95, 0.45), '#1f2a30', { z: 0.1, t: 0.12, edge: '#33424a' }],
    [round(-6.3, 3.1, 0.8, 0.65, 0.12), '#d8402c', { z: 0.1, t: 0.14 }],
    [round(5.5, 3.1, 0.8, 0.65, 0.12), '#d8402c', { z: 0.1, t: 0.14 }],
  ]);
  const shell = [
      [-6, 0],
      [6, 0],
      [5.9, 1.9],
      [5.1, 3.15],
      [4.2, 3.4],
      [-4.2, 3.4],
      [-5.1, 3.15],
      [-5.9, 1.9],
    ],
    b = p.v(-3.45, 80, [
      [shell, mint],
      [round(-3.1, 2.3, 6.2, 0.75, 0.12), dark, { z: 0.08 }],
      [circle(-4.5, 2.6, 0.33, 24), '#fbc64f', { z: 0.08 }],
      [circle(4.5, 2.6, 0.33, 24), '#fbc64f', { z: 0.08 }],
      ...Array.from({ length: 9 }, (_, i) => [
        rect(-2.75 + i * 0.63 + (i === 4 ? 0 : 0), 2.42, 0.46, 0.5),
        i % 2 ? '#fbf3df' : '#e8dcbd',
        { z: 0.14, t: 0.03 },
      ]).filter((_, i) => i !== 4),
    ]);
  p.lid(b, 3.4, [[deckOf(4.2, 0.85), '#6fc7b6']]);
  const made = keys(p);
  p.press = (key) => {
    const ch = key.toUpperCase(),
      k = made[ch];
    if (k) k.s.v = 11;
    if (k || ch === 'BACKSPACE' || ch === 'ENTER' || /^[0-9.,!'&+/:-]$/.test(ch)) {
      paper.type(ch);
      w.sound?.(ch === 'ENTER' ? 'bell' : 'key');
    }
  };
  const auto = 'type something';
  let n = 0,
    wait = 0.8;
  p.each((f, dt) => {
    if (p.used || n >= auto.length || f.th < PI - 0.05) return;
    wait -= dt;
    if (wait < 0) {
      wait = 0.11 + ((n * 37) % 7) * 0.02;
      p.press(auto[n++]);
    }
  });
  p.finish = () => {
    while (n < auto.length && !p.used) p.press(auto[n++]);
  };
  p.print = (x, W, H) => {
    x.fillStyle = '#eeb23f';
    x.fillRect(-W, -H, 2 * W, 2 * H);
    const q = rng(12),
      A = 'ABCDEFGHJKLMNOPRSTUVWXYZ';
    x.strokeStyle = '#f5c25c';
    for (let i = 0; i < 70; i++) {
      const s = 0.7 + q() * 1.3;
      x.save();
      x.translate((q() * 2 - 1) * W, (q() * 2 - 1) * H);
      x.rotate((q() - 0.5) * 1.4);
      ink(x, write(A[Math.floor(q() * A.length)], { height: 1 }), 0, 0, s, s, s * 0.2);
      x.restore();
    }
  };
  return p;
}
