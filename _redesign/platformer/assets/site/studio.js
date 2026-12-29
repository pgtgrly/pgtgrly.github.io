/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third part: the studio. A dark card with its badge, a phone with one of its games on it, and a notepad that says what it is.
import * as T from './kit/three.min.js';
import { GREY } from './pen.js';
import { badge } from './badge.js';
import { bomb } from './bomb.js';
import { fuse } from './fuse.js';
import { phone } from './phone.js';
import { pad } from './pad.js';
import { apps } from './apps.js';
import { list } from './words.js';
import { pinned } from './page.js';
import { through } from './studio-way.js';
const { hypot } = Math;

const CARD = 0.3; // how thick the things are that lie on each other, in centimetres
const TOP = CARD + 0.42;
const layout = (P) => {
  const cx = P(63.3, 33),
    R = P(4.95, 2.75),
    s = P(1, 0.8),
    X = P(cx - 7.6, cx),
    Y = P(-5.15, 0.55),
    note = P(
      { x: cx + 1.55, y: 0.95, w: 13.9, low: -8.85, lift: 0.7 },
      { x: cx - 6.4, y: -3.1, w: 12.8, low: -11.6, lift: 0.5 },
    );
  return {
    cx,
    R,
    u: R / 31.5, // the badge is drawn on 63 by 63
    badge: P([cx - 10.2, 3.95], [cx - 3.5, 7.75]),
    card: { x: [cx - P(16.2, 6.55), cx + P(16.2, 6.55)], y: P([-9.3, 9.4], [-12.6, 12.9]) },
    // the ground of the level on the screen is a little below its middle
    phone: { X, Y, s, H: CARD + 0.84 * s, ground: Y - 6.8 * s * 0.26, top: Y + 3.85 * s },
    note,
    roll: P(
      { from: cx + 9.5, to: cx - 3.5, floor: -10.15, r: 0.78 },
      { from: cx + 3.6, to: cx - 4.6, floor: -3.15, r: 0.7 },
    ),
    cable: P(
      [
        [cx - 15.6, Y, 0.68],
        [cx - 16.7, Y - 0.1, 0.62],
        [cx - 17.9, Y - 1.6, 0.2],
        [cx - 17.4, Y - 4.4, 0.18],
        [cx - 18.6, Y - 9, 0.18],
      ],
      [
        [cx - 6.34, Y, 0.6],
        [cx - 7.2, Y - 0.2, 0.5],
        [cx - 7.5, Y - 3, 0.2],
        [cx - 7.1, -9, 0.18],
        [cx - 7.8, -18, 0.18],
      ],
    ),
  };
};
// a ladder in chalk from the phone up to the bomb, and on over the badge in pencil
const ladder = ({ L, z, art, x, y0, y1, cx, cy, R }) => {
  const chalk = art(z, 6, z.z + 0.005),
    lead = art(z, 7, TOP + 0.008);
  chalk.speed = 70;
  for (const k of [-1, 1]) {
    chalk.rule(x + k * 0.32, y0, x + k * 0.3, y1 + 0.3, { w: 0.07, ink: GREY });
    lead.rule(x + k * 0.32, cy - R * 0.55, x + k * 0.3, y1 + 0.3, { w: 0.07 });
  }
  for (let y = y0 + 0.4; y < y1 + 0.2; y += 0.5) {
    chalk.rule(x - 0.32, y, x + 0.32, y + 0.03, { w: 0.06 });
    if (hypot(x - cx, y - cy) < R) lead.rule(x - 0.32, y, x + 0.32, y + 0.03, { w: 0.06 });
  }
  L.ladders.push({ x, y0, y1, zone: z });
};

export function studio({ L, D, scene, tall, soft, art, ledge, zone, boxed, P, topOf, coin }) {
  const at = layout(P),
    { cx, R, u, card, note } = at,
    [X, Y] = at.badge,
    z = zone(cx, 0, P(33, 13.4), P(20.2, 27.4), { z: CARD });
  z.floor = P(-10.6, -13);
  z.rest = P([cx + 11, -10.3], [cx + 3, -13.55]);
  const dark = D.paper([0.043, 0.058, 0.09], { dark: 1, raw: 1, cell: 0.09, rough: 0.9 }),
    block = D.block(card.x[0], card.y[0], card.x[1], card.y[1], CARD, dark, 0.28);
  block.children[1].material = new T.MeshStandardMaterial({ color: '#12151d', roughness: 0.9 });
  const face = badge({ scene, D, X, Y, R, u, top: TOP }),
    b = bomb({ art, z, X, Y, u, top: TOP }),
    ph = phone({ D, z, scene, soft, ledge, topOf, cable: at.cable, ...at.phone }),
    fire = fuse({ D, z, face, bomb: b, X, Y, R, top: TOP, bang: () => ph.bang() }),
    lad = { x: X - R * 0.8, y: Y - 0.5 };
  ladder({ L, z, art, x: lad.x, y0: at.phone.top, y1: lad.y, cx: X, cy: Y, R });
  ledge(z, topOf(lad.x - 0.5, lad.x + 0.5, lad.y), { z: TOP });
  const crown = ledge(z, b.crown, { z: TOP });
  let landed = -9; // when somebody last came down on the cap of the bomb
  ledge(z, topOf(b.cap[0] - 0.62, b.cap[0] + 0.5, b.cap[1] + 0.05), { z: TOP, land: () => (landed = D.t) });

  boxed(z, '.b-studio', P(cx - 3.7, cx - 6.15), P(8.75, 12.35), P(19.2, 12.5), {
    wait: 0.2,
    fs: P(41, 36),
    h: P(7.1, 8.8),
  });
  let notes = null;
  if (list.length) {
    notes = pad({ D, scene, z, ...note, roll: at.roll });
    boxed(z, '.b-pop', note.x + P(0.7, 0.5), note.y - P(0.6, 0.45), note.w - P(1.3, 0.9), {
      z: 0.366,
      fs: P(35, 36),
      h: note.y - note.low - 0.9,
    });
  }
  const way = through({
    L,
    z,
    tall,
    art,
    ledge,
    topOf,
    coin,
    P,
    at,
    ph,
    lad,
    crown,
    crownAt: b.crown,
    cap: b.cap,
  });
  const handle = document.querySelector('[data-do="bomb"]');
  const isPin = () => !!apps.app && !ph.playing();
  function select(app, first = false) {
    const held = pinned.at != null;
    if (!first) ph.show(app, held);
    fire.reset();
    face.select(app, first || held);
    if (handle)
      (handle.querySelector('.pr') ?? handle).textContent = isPin() ? 'Flip badge' : 'Light the fuse';
  }
  select(apps.app, true);
  apps.on(({ app }) => select(app));
  z.turn = () => {
    // A held picture has no next frame to carry the old sheet away.
    if (pinned.at == null) notes?.tear();
  };
  z.picture = ph.picture;

  // how high a figure lies at x, y
  const { H, s, ground } = at.phone;
  z.height = (x, y) => {
    if (Math.abs(x - at.phone.X) < 7.8 * s + 0.2 && y < ground + 0.4 && y > ground - 7.7 * s - 0.8)
      return H + 0.01;
    if (hypot(x - X, y - Y) < R + 0.2 && y > ground + 0.6) return TOP;
    return x > card.x[0] - 0.3 && x < card.x[1] + 0.2 ? CARD + 0.07 : 0.07;
  };
  z.onwords = (box, G) => box.sel === '.b-pop' && notes?.written(box, G);
  z.clockOf = (d) => (d === b.d ? b.d.t0 : undefined);
  z.act = (what, G) => {
    if (what === 'sketch') return ph.action();
    if (what !== 'bomb') return way.act(what, G);
    if (isPin()) return face.flip();
    if (!G.still) return fire.light();
    G.setStyle((G.style() + 1) % 6);
    ph.bang();
  };
  z.cue = (what, G) => ph.playing() && (what === 'lit' ? fire.light() : way.cue(what, G));
  z.enter = () => ph.enter();
  z.settle = (G) => {
    z.still = G?.still;
    ph.settle();
  };
  z.tap = (x, y, G) => (hypot(x - X, y - Y) < R ? z.act('bomb', G) : ph.tap(x, y));
  z.tick = (dt, G) => {
    ph.tick(dt);
    notes?.tick(dt);
    const { hero, A } = G;
    if (A.mode === 'play' && D.t - landed < 1 && hypot(hero.x - b.cap[0], hero.y - b.cap[1]) < 0.8) {
      landed = -9;
      if (!isPin()) fire.light();
    }
    b.d.covered = face.pose();
    if (!isPin()) fire.tick(dt, G);
  };
  z.marks2 = (m) => !isPin() && fire.draw(m);
}
