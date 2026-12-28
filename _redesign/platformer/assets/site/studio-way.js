/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the studio: over the phone to the ladder, up on the bomb to light it, down again and into the game, then out past the notepad.
import { GREY } from './pen.js';
import { before, tiles } from './speller.js';
const { hypot } = Math;

const PAUSE = 1.4;
export function through({ L, z, tall, art, ledge, topOf, coin, P, at, ph, lad, crown, crownAt, cap }) {
  const { cx, note, phone, card } = at,
    { ground, top, s, X } = phone,
    right = X + 7.8 * s,
    home = ph.x1 - P(1.5, 1.0),
    shut = P(cx - 2.6, cx + 5.4),
    // the ladders past the pad, and the way on to the next part
    up = cx + 0.88,
    down = card.x[1] - 0.42,
    out = -5.9;
  const lead = art(z, 8, 0.33),
    rungs = (x, y0, y1, w) => {
      for (const k of [-1, 1]) lead.rule(x + k * w, y0, x + k * w * 0.96, y1 + 0.3, { w: 0.07, ink: GREY });
      for (let y = y0 + 0.35; y < y1 + 0.1; y += 0.5) lead.rule(x - w, y, x + w, y + 0.03, { w: 0.06 });
      L.ladders.push({ x, y0, y1, zone: z });
    };
  if (tall) {
    ledge(z, topOf(cx + 5.9, cx + 8.6, ground - 0.4), { z: 0.05 });
    L.K3 = [cx + 6.6, ground - 0.4];
  } else {
    ledge(z, topOf(up - 0.4, note.x + note.w + 0.1, note.y), { z: 0.4 });
    ledge(z, topOf(right - 0.2, note.x, ground), { z: 0.33 });
    lead.rule(right + 0.1, ground, note.x - 0.1, ground, { w: 0.08 });
    rungs(up, ground, note.y, 0.3);
    rungs(down, out, note.y, 0.26);
    ledge(z, topOf(note.x + note.w + 0.05, cx + 20.2, out), { z: 0.07 });
    art(z, 9, 0.072).rule(card.x[1] + 0.1, out, cx + 19.6, out, { w: 0.08, wob: 0.04 });
    L.K3 = [cx + 19.4, out];
  }
  const step = tall ? coin(z, cx - 8.1, 0.1, 1, 0.8) : null;
  // through the game: take the short word, and jump where its letters end; or wait, and walk over the long one
  const spelt = (p) => {
    const shore = ph.left - 1.2 * s,
      { size, end } = ph.set,
      last = ph.left + (before.length - 0.4) * size,
      gap = end - ph.left - before.length * size;
    p.mark('now').do('look', 1.2, { f: -1, cue: 'now' });
    if (gap > 0.1) p.walk(end + 0.45, ground, 5).jump(last, ground, 0.5 + gap * 0.22);
    p.walk(shore, ground, 4.8)
      .mark('pose')
      .do('cheer', PAUSE, { f: 1, cue: 'flash' })
      .mark('later')
      .do('look', 3.6, { f: 1, cue: 'later' })
      .walk(home, ground, 5)
      .do('cheer', 1.6, { f: -1, cue: 'flash' });
  };
  const drawn = (p) =>
    p
      .do('look', 1.5, { f: -1 })
      .walk(ph.x0 + 1.4 * s, ground, 4.4)
      .mark('pose')
      .do('cheer', PAUSE, { f: 1 })
      .do('look', 2.4, { f: 1 })
      .walk(home, ground, 4.4);
  z.path = (p) => {
    p.from(...L.K1());
    if (tall) p.jump(step[0], step[1], 0.7);
    p.jump(X - 7.8 * s + P(0.5, 0.3), top, 0.8)
      .walk(lad.x, top)
      .climb(lad.y, 4.4)
      .mark('climbed')
      .jump(crownAt[3][0] + 0.1, crown, 0.4)
      .walk(crownAt[9][0], crown, 3)
      .jump(cap[0] - 0.1, cap[1] + 0.05, 0.35)
      .do('light', 1.0, { f: 1, cue: 'lit' })
      .jump(shut, top, 0.5)
      .do('ears', 1.0, { f: -1 })
      .do('cheer', PAUSE, { f: -1 })
      .jump(home, ground, 0.3)
      .mark('go');
    (tiles.length ? spelt : drawn)(p);
    p.mark('end').do('look', 0.3, { f: 1 });
    if (tall) return p.walk(ph.x1 + 0.1, ground, 6.4).jump(...L.K3, 0.4);
    p.jump(up, ground, 0.25)
      .climb(note.y + 0.05, 5.4)
      .walk(down - 0.55, note.y, 6.4)
      .jump(down, note.y - 0.4, 0.25)
      .slide(out, 9)
      .walk(L.K3[0], out, 6.4);
  };
  return {
    cue: (what) => (what === 'flash' ? ph.flash() : ph.spell(what === 'later')),
    // a button: Botch goes and does it
    act(what, G) {
      const t = z.route.marks[what],
        { A, hero } = G;
      if (t == null || !ph.playing()) return;
      if (G.still) {
        ph.spell(what === 'later');
        return ph.settle();
      }
      if (A.i !== z.i) return;
      A.mode = 'auto';
      A.run = null;
      const p = z.route.at(t),
        go = () => (A.t = t);
      if (hypot(hero.x - p.x, hero.y - p.y) > 0.3) G.hop(p.x, p.y, go);
      else go();
    },
  };
}
