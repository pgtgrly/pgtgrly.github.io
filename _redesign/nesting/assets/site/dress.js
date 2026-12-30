/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is not painted on a doll but stuck to her: glass eyes, Botch's lights and his antenna, spectacles, the gilded frame of
// the hollow in her belly and what goes on in there.
import { clip, ease, mix, sin, abs, PI } from './paintbox.js';
import { sheet, SKIN } from './lathe.js';
import { turn, at, wide, on, rod } from './place.js';
import { LAYERS } from './skins.js';
import { WHITE } from './atlas.js';
import { SCREEN } from './sisters.js';

export const blinks = (t, each) => (abs(((t * each) % 1) - 0.5) < 0.05 * each ? 0.1 : 1);
const BRASS = [0.94, 0.64, 0.2];

export function dresser(b, crew, toys, stage) {
  const { parts } = crew,
    face = b.shape(sheet(SKIN, false, 1));

  // two tall lights behind glass, and what is left of an antenna
  function botch(line, m, plain, s, eyes, finger) {
    const h = line.head,
      dx = finger ? 0.13 * finger[0] : 0.05 * sin(s.t * 0.6),
      dy = finger ? 0.13 * finger[1] : 0;
    for (const q of [-1, 1]) {
      const e = line.spot('head', (q * 0.3 + dx) * h, (SCREEN.y - 0.02 + dy) * h),
        spot = (k) => turn(e.at[0] * k, e.at[1] - line.seam, e.at[2] * k, h, e.turn);
      b.thin(face, on(m, wide(spot(1.03), 0.6, 0.9, 1)), { dye: [0.3, 0.75, 0.66], much: 0.5 * eyes, kind: 1, add: 1 }); // prettier-ignore
      b.put(parts.ball, on(m, wide(spot(1), 0.2, 0.44 * eyes, 0.1)), { ...plain, dye: [0.8, 1, 0.93], glow: 0.8 }); // prettier-ignore
    }
    const y = -line.seam,
      way = [[0, y - 0.03 * h, 0], [0.13 * h, y + 0.26 * h, 0], [-0.06 * h, y + 0.44 * h, 0]]; // prettier-ignore
    for (let k = 0; k < 2; k++)
      b.put(parts.peg, on(m, rod(way[k], way[k + 1], 0.055 * h)), { ...plain, dye: BRASS });
    b.put(parts.ball, on(m, at(way[2][0], way[2][1] + 0.05 * h, 0, 0.17 * h)), {
      ...plain,
      dye: [1, 0.86, 0.46],
      glow: 0.55 + 0.12 * sin(s.t * 3),
    });
  }
  // two lenses, a bridge, and what goes over her ears
  function spectacles(line, m, gold) {
    const h = line.head,
      ends = [];
    for (const q of [-1, 1]) {
      const { at: e, turn: a } = line.spot('head', q * 0.27 * h, 1.52 * h),
        y = e[1] - line.seam;
      const lens = on(turn(e[0] * 1.02, y, e[2] + 0.1 * h, 1, a * 0.7), turn(0, 0, 0, 1, 0, 0, PI / 2));
      b.put(parts.ring, on(m, wide(lens, 0.45 * h, 0.24 * h, 0.45 * h)), gold);
      ends.push([e[0] * 0.3, y + 0.05 * h, e[2] + 0.14 * h]);
      const ear = [q * 0.98 * h, y + 0.12 * h, 0.1 * h];
      b.put(parts.peg, on(m, rod([e[0] * 1.9, y + 0.05 * h, e[2] - 0.02 * h], ear, 0.03 * h)), gold);
    }
    b.put(parts.peg, on(m, rod(...ends, 0.045 * h)), gold);
  }
  // the hollow with its frame, and the lamp that all of it is lit by
  function belly(i, { line, niche, frame, thread, hollow }, m, plain, inner) {
    const { high } = niche,
      gold = { ...plain, dye: BRASS };
    b.put(frame, m, gold);
    b.put(thread, on(m, at(0, 0, 0.026 * line.belly)), { ...plain, dye: i === 1 ? [0.62, 0.2, 0.08] : [0.36, 0.2, 0.62] }); // prettier-ignore
    b.put(hollow, m, {
      layer: LAYERS.wood,
      wood: i === 1 ? [1, 0.74, 0.5] : [0.42, 0.4, 0.8],
      shine: 0.4,
      ...inner,
    });
    const y = niche.top - line.seam - 0.02 * high,
      z = mix(niche.back, niche.front, 0.62);
    b.put(parts.bell, on(m, wide(at(0, y - 0.1 * high, z), 0.17 * high, 0.12 * high, 0.17 * high)), gold);
    b.put(parts.ball, on(m, at(0, y - 0.11 * high, z, 0.075 * high)), {
      ...plain,
      dye: [1, 0.9, 0.66],
      glow: 0.85,
    });
    b.thin(face, on(m, at(0, y - 0.12 * high, z + 4, 0.9 * high)), { dye: [1, 0.74, 0.38], much: 0.36, kind: 1, add: 1 }); // prettier-ignore
  }
  // m: where her upper half is. woken: seconds since somebody knocked at her
  return function dress(i, d, m, look, s, { woken, finger }) {
    const plain = { layer: LAYERS.crew, cell: WHITE, shine: 1.4, ...look },
      eyes = blinks(s.t + i * 1.7, 0.23);
    if (i === 1) botch(d.line, m, plain, s, eyes, finger);
    else if (i === 3) {
      const up = clip(woken * 5) * clip((9 - woken) * 2);
      if (up > 0.05) crew.beads(m, d.line, look, { x: 0.24, y: 1.5, r: 0.062, eyes: up * eyes });
      spectacles(d.line, m, { ...plain, dye: BRASS });
    } else crew.beads(m, d.line, look, { x: 0.24, y: 1.46, r: 0.072, eyes });
    if (!d.niche) return;
    const inner = { hall: 4 + look.hall };
    belly(i, d, m, plain, inner);
    if (i === 1) toys.draw(m, inner, face);
    else stage.draw(m, inner, face, { t: s.t, open: ease((s.u - 1.55) / 0.4), woken });
  };
}
// where the lamp in a belly hangs, when her seam is at `seam` px below the window's upper edge
export function lampOf(d, seam) {
  if (!d?.niche) return [0, 0, 0, 1];
  const { niche, line } = d;
  return [0, niche.top - line.seam - 0.16 * niche.high - seam, mix(niche.back, niche.front, 0.8) - d.R, niche.high * 0.95]; // prettier-ignore
}
