/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first plate: ten living things on a black ground, standing so that they spell the name.
import { Body } from '../folio/body.js';
import { coil, octopus, prawn, squid } from '../folio/letters/sea.js';
import { beetle, bigbill, mantis, moth, snake, tern } from '../folio/letters/land.js';
import { cloud } from '../folio/smoke.js';
import { runaway } from '../folio/runaway.js';

// one maker for each letter of the name, and two different animals where a letter comes twice
const CAST = {
  P: [coil],
  R: [mantis, bigbill],
  A: [beetle, moth, squid],
  N: [snake],
  V: [tern],
  G: [octopus, prawn],
};
const NOTES = {
  coil: 0,
  mantis: 5,
  beetle: 2,
  snake: 1,
  moth: 7,
  tern: 9,
  octopus: 0,
  squid: 3,
  bigbill: 4,
  prawn: 6,
};
const ROWS = { wide: [6, 4], narrow: [3, 3, 4] };
const GAP = 0.07; // between two letters, as a part of their height

export const PHONE = 1.29; // how high the plate is on a phone, for its width

export default function (press, words) {
  const count = {};
  const cast = [...words.name.toUpperCase().replace(/[^A-Z]/g, '')].map((c) => {
    const who = CAST[c][(count[c] = (count[c] ?? -1) + 1) % CAST[c].length];
    return { who: who.name, make: who };
  });
  const smoke = { make: () => cloud({ seed: 4, puffs: 12, dye: '#6d6a72' }) };
  const gone = { make: runaway };
  return {
    dark: 0.97,
    needs: [...cast, smoke, gone].map((a) => () => (a.body = new Body(press.gl, a.make()))),
    guard: false,
    lay(w, h, phone) {
      const pad = phone ? [w * 0.035, h * 0.035] : [w * 0.03, h * 0.04];
      const sets = [];
      let from = 0;
      for (const n of phone ? ROWS.narrow : ROWS.wide) sets.push(cast.slice(from, (from += n)));
      const tall = (h - pad[1] * 2) / sets.length;
      const items = [];
      sets.forEach((set, row) => {
        const wide = set.reduce((s, a) => s + a.body.wide, 0) + GAP * (set.length - 1);
        const s = Math.min((w - pad[0] * 2) / wide, tall * 0.9);
        let x = (w - wide * s) / 2;
        for (const { who, body } of set) {
          const y = pad[1] + tall * (row + 0.5);
          items.push({
            name: `${who}${items.length}`,
            who,
            body,
            c: [body.wide / 2, 0.5, 0],
            put: [x + (body.wide * s) / 2, y, s, 0.9],
            box: [x - s * 0.04, y - s * 0.54, (body.wide + 0.08) * s, s * 1.08],
            delay: 0.08 * items.length,
            note: NOTES[who],
            t: 3 + items.length * 1.7,
            holds: true,
          });
          x += (body.wide + GAP) * s;
        }
      });
      // the squid leaves by its own cloud
      const squid1 = items.find((a) => a.who === 'squid');
      if (squid1) {
        const [x, y, s] = squid1.put;
        const puff = {
          name: 'cloud',
          body: smoke.body,
          still: true,
          bare: false,
          put: [x, y + s * 0.18, s * 0.8, 0.5],
          box: [x - s * 0.6, y - s * 0.4, s * 1.2, s * 1.1],
          long: 2.6,
          hidden: true,
        };
        items.push(puff);
        squid1.touched = (sheet) => {
          puff.hidden = false;
          puff.since = 0;
          sheet.squid = puff;
        };
      }
      // somebody has got out of the picture: only an empty outline is left
      const k = phone ? w * 0.13 : Math.min(w * 0.085, 110);
      const [ox, oy] = phone ? [w * 0.86, h - k * 0.36] : [w - k * 0.92, h - k * 0.72];
      items.push({
        name: 'gone',
        body: gone.body,
        hollow: true,
        still: true,
        rot: [0, 0, phone ? 0.16 : 0.5],
        put: [ox, oy, k * 1.35, 0.5],
        box: [ox - k, oy - k, k * 2, k * 2],
      });
      return items;
    },
    tick(dt, sheet) {
      const p = sheet.squid;
      if (p && !p.hidden && p.act <= 0 && p.since > 1) p.hidden = true;
      return false;
    },
  };
}
