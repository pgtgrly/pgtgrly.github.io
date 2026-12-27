/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's stop. For the featured game the mark hangs large, with the bomb in it, and the letters lie under it. For any other app the tube
// is given a turn: the words go, the stones tumble, and come to rest as that app's picture.
import { apps } from '../apps.js';
import { game, tiles } from '../words.js';
import { notch } from '../tube/mirrors.js';
import { lay } from './mosaic.js';

const STOP = 2;
export const studio = (w) => w.cur === STOP;

export function showing(w) {
  const pick = (what) => w.T.filter(what),
    mark = w.T.find((t) => t.pic === 'mark'),
    letters = pick((t) => t.set === 'tile'),
    stones = pick((t) => (t.set === 'gem' && t.gem !== 6) || t.set === 'bead').slice(0, 72);
  const spelled = () => !apps.app || (apps.app === game && tiles.length > 0);

  const hang = (at, size) => {
    mark.home = { x: at.x, y: at.y };
    mark.size = size;
    mark.keep = true;
  };
  // the first word in the middle; when the bang has brought the rest they all close up
  const spell = (row) => {
    const shown = tiles.filter((t) => !t.late || w.er > 0).length,
      wide = Math.min(row.w / shown, row.h);
    for (const t of letters) {
      if (t.slot >= shown) {
        t.home = null;
        continue;
      }
      t.size = wide * 0.565;
      t.home = { x: row.x + (t.slot - (shown - 1) / 2) * wide, y: row.y };
    }
  };

  // every frame at the studio: the words may have moved
  w.settleStudio = () => {
    const { mark: big, tiles: row } = w.homes;
    if (!big) return;
    if (spelled() || !row) {
      const gap = innerWidth <= 640 ? Math.min(16, big.h * 0.13) : 0;
      hang({ ...big, y: big.y - gap * 0.5 }, (Math.min(big.w, big.h) - gap) / 2);
      if (row) spell(row);
      return;
    }
    hang(row, Math.min(row.h * 1.1, row.w) / 2);
    for (const t of letters) if (t.home) Object.assign(t, { home: null, size: t.base * w.U });
    lay(
      stones.filter((t) => t.in && !t.grab),
      apps.app,
      { x: big.x, y: big.y, size: Math.min(big.w, big.h) * 1.12 },
    );
  };
  const freed = () => {
    for (const t of stones) Object.assign(t, { home: null, size: t.base * w.U });
  };

  const gone = () =>
    new Promise((done) => {
      const from = performance.now(),
        look = () =>
          w.shown < 0.05 || performance.now() - from > 900 ? done() : requestAnimationFrame(look);
      look();
    });
  apps.on(() => {
    w.er = 0;
    if (!studio(w)) return;
    freed();
    w.noise('turn');
  });
  apps.words = async (old, now, d) => {
    if (!w.still && studio(w)) {
      now.style.opacity = '0';
      w.turn(d * notch(w));
      await gone();
    }
    old.removeAttribute('data-going');
    now.style.opacity = '';
    if (!studio(w)) return;
    w.words.read(STOP);
    if (w.still) {
      w.settle(90);
      w.redraw();
    }
  };
  // the bomb is only live when the mark hangs large
  w.ready = async () => {
    if (!spelled()) await apps.go(0);
  };
}
