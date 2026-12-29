/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tube holds a central cabochon between the two charms. The tiles below it
// break into a moving chain of cut stones when the rest of the studio comes by.
import { apps } from '../apps.js';
import { speller, tiles } from '../speller.js';
import { still, $ } from '../page.js';
import { enamel } from './mosaic.js';

const STOP = 2;
export const studio = (w) => w.cur === STOP;
export function showing(w) {
  const mark = w.T.find((t) => t.pic === 'mark'),
    letters = w.T.filter((t) => t.set === 'tile'),
    pieces = w.T.filter((t) => t.set === 'tile' || t.pic === 'bomb'),
    chain = w.T.filter((t) => t.set === 'gem' && t.gem !== 6).slice(0, 13),
    button = $('[data-do="fuse"]')[0],
    short = tiles.filter((t) => !t.late).length;
  w.enamel = enamel(
    w.g,
    w.signal,
    apps.list.filter((app) => app !== speller),
  );
  let phase = 0,
    turned = 0,
    which = -1;
  function label() {
    if (!button) return;
    const next = which
      ? 'Ring the gems'
      : still && w.er
        ? tiles.length
          ? 'Set them back'
          : 'Start again'
        : 'Light the fuse';
    if (button.textContent !== next) button.textContent = next;
  }
  function point(t, x, y, size) {
    const at = (t.home ??= {});
    at.x = x;
    at.y = y;
    t.size = size;
    if (still) {
      t.x = x;
      t.y = y;
      t.vx = t.vy = 0;
      t.s = size;
      t.k = 1;
    }
  }
  function place(row) {
    const n = w.er > 0 ? tiles.length : short;
    const wide = Math.min(row.w / Math.max(1, n), row.h);
    for (const t of letters) {
      if (t.slot >= n) {
        t.home = null;
        if (still) {
          t.in = false;
          t.k = t.s = 0;
        }
        continue;
      }
      // A tile brought out from behind a mirror can start upside down.
      // Stand it upright now when the visitor has asked for still poses.
      if (still) t.a = t.w = 0;
      t.in = true;
      point(t, row.x + (t.slot - (n - 1) / 2) * wide, row.y, wide * 0.565);
    }
  }
  function chainAt(row, app, t) {
    const gap = row.w / (chain.length + 1),
      s = Math.min(gap * 0.52, row.h * 0.29);
    for (let i = 0; i < chain.length; i++) {
      const stone = chain[i];
      if (stone.grab) continue;
      const d = i - (chain.length - 1) / 2,
        orbit = app.motion === 'orbit',
        mag = app.motion === 'attract',
        a = (mag ? Math.abs(d) : d) * 0.69 - t * 3,
        k = Math.cos(a);
      const x = row.x + gap * (d + (orbit ? 0.34 * k : mag ? -0.13 * d * k : 0)),
        y = row.y + row.h * (orbit ? 0.26 : 0.19) * Math.sin(a);
      point(stone, x, y, s * (1 + 0.15 * k));
      stone.lit = 1.07 + 0.42 * (1 + k);
    }
  }
  function select() {
    which = !!apps.app && apps.app !== speller;
    if (which) w.enamel.choose(apps.app);
    mark.pic = which ? 'app' : 'mark';
    mark.a = mark.w = 0;
    for (const t of pieces) {
      t.in = !which;
      t.k = which ? 0 : 1;
      t.s = which ? 0 : t.base * w.U;
      t.home = null;
      t.loose = 0;
    }
    for (const t of chain) {
      t.home = null;
      t.size = t.base * w.U;
      t.lit = 1;
      t.loose = 0;
    }
    w.er = w.flash = w.fuse = w.updown = w.extra = w.crack = 0;
    label();
    if (studio(w)) {
      w.say('');
      w.words.read(STOP);
      w.crew.welcome();
    }
  }
  // In a still picture both faces of the row are useful. Snap each letter
  // to the new row and clear the sockets we have just left.
  w.flip = () => {
    if (!still || which || !studio(w)) return false;
    w.er = w.er ? 0 : 16;
    // An empty tray has no letters to shake down. Bring an extra mirror
    // into the still picture and let a second press take it away.
    if (!tiles.length) {
      w.extra = w.er ? 7 : 0;
      w.say(w.er ? 'One more mirror.' : '');
    }
    w.noise(w.er ? 'bang' : 'turn');
    w.settleStudio();
    w.redraw?.(4);
    return true;
  };
  w.settleStudio = () => {
    const { mark: big, tiles: row } = w.homes;
    if (!big) return;
    if (still) label();
    const gap = innerWidth <= 640 ? Math.min(16, big.h * 0.13) : 0,
      size = (Math.min(big.w, big.h) - gap) / 2,
      t = phase + (still ? 0 : w.t),
      wave = still ? 0 : Math.sin(t * 1.7);
    mark.keep = true;
    point(mark, big.x, big.y - gap * 0.5, size * (which ? 1.15 + wave * 0.036 : 1));
    if (!row) return;
    if (!which) {
      place(row);
      return;
    }
    mark.a = wave * (apps.app.motion === 'orbit' ? 0.13 : 0.054);
    chainAt(row, apps.app, t);
  };
  const ring = () => {
    if (!which) return false;
    phase += 1.05;
    w.noise('chime', { gain: 0.85 });
    if (still) {
      w.settleStudio();
      w.redraw?.();
      return true;
    }
    for (let i = 0; i < chain.length; i++) {
      const stone = chain[i];
      stone.vy = -225 + 70 * Math.sin(phase + i * 0.75);
      stone.w += 5;
      stone.loose = 0.12;
    }
    mark.vy = -105;
    return true;
  };
  w.ring = ring;
  select();
  const off = apps.onFrame(({ d }) => {
    select();
    if (!studio(w)) return;
    turned += d;
    phase = turned * 0.8;
    w.noise('turn');
    w.settleStudio();
    if (still) {
      w.redraw?.();
      return;
    }
    mark.w = d * 2.5;
    mark.s *= 0.57;
  });
  w.signal.addEventListener('abort', off, { once: true });
}
