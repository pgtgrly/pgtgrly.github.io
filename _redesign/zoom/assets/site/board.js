/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s board: its tiles, the bomb, and the letters that come in.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { mixed, read, tiles as letterTiles } from './speller.js';
import { calm, $, mod } from './zoom.js';
import { tall, plan } from './pages.js';
import { draw } from './draw.js';
import { boom } from './noises.js';

/* what goes on in the pictures by itself */

export const tiles = letterTiles.map(({ i, late }) => ({
    i,
    late,
    x: 0,
    y: 0,
    z: -1,
    a: 0,
    s: 0,
    tip: 0,
    go: null,
  })),
  bomb = { at: -99, spark: 1, came: 0, times: 0 },
  bug = { fly: 0, on: -99, x: 0, y: 0, a: 0, seed: 1 },
  clap = { v: 0, to: 0 },
  beam = { x: 0, y: 0, k: 0 },
  glint = { x: 0, y: 0, tx: 0, ty: 0, on: false };
const slot = (i) => {
  const L = plan[1].tiles;
  return [L.x + i * L.d, L.y + 0.012 * Math.sin(i * 2.4), 0.115, 0.1 * Math.sin(i * 3.1 + 1)];
};
// The rack belongs to the new page after a turn. Keep the chosen
// spelling, including any letters already on their way into place.
export function rack(was) {
  for (const tile of tiles) {
    if (!tile.go && tile.s === 0) continue;
    const target = tile.go?.to[0] ?? tile.x;
    const place = clamp(Math.round((target - was.x) / was.d), 0, tiles.length - 1);
    [tile.x, tile.y, tile.z, tile.a] = slot(place);
    tile.s = 1;
    tile.tip = 0;
    tile.go = null;
  }
}
export const send = (q, to, wait, hop, spin = 0) => {
  q.go = { from: [q.x, q.y, q.z, q.a], to, t: -wait, d: 0.8 + hop * 0.5, hop, spin };
};
export const deal = () => {
  for (const q of tiles.filter((l) => !l.late)) {
    [q.x, q.y, q.z, q.a] = slot(q.i);
    q.s = 1;
    q.go = null;
  }
  for (const q of tiles.filter((l) => l.late)) {
    q.s = 0;
    q.go = null;
  }
  bomb.came = 0;
  bomb.times = 0;
  bomb.at = -99;
  for (const q of tiles) q.tip = 0;
};
export const come = () => {
  const b = plan[1].u.uBomb;
  bomb.came = 1;
  tiles
    .filter((l) => l.late)
    .forEach((q, i) => {
      q.x = b[0] + 0.1 * b[2];
      q.y = b[1] - 0.05 * b[2];
      q.z = b[3] + b[2] * 0.9;
      q.s = 0.01;
      send(q, slot(q.i), i * 0.55, 0.55, 3);
    });
};
const spell = (places, hop = 0.7) =>
  places.forEach((i, k) => send(tiles[i], slot(k), k * 0.05, hop, k % 2 ? 6.283 : -6.283));
export const news = $('.news'),
  blow = () => {
    if (state.tCharm) {
      state.turnDir *= -1;
      state.twirl = 1;
      if (calm) {
        state.tilt = state.tilt ? 0 : 0.31;
        draw();
      } else state.turn = state.t;
      return;
    }
    if (state.t - bomb.at < 1.6) return;
    if (!bomb.came)
      tiles
        .filter((l) => l.late)
        .forEach((q) => {
          const b = plan[1].u.uBomb;
          q.x = b[0];
          q.y = b[1];
          q.z = 0.5;
          q.s = 1;
        });
    bomb.came = 1;
    bomb.at = state.t;
    if (!calm) state.flash = 0.5;
    const w = mixed(++bomb.times);
    spell(w, calm ? 0 : 1);
    if (calm)
      for (const q of tiles) {
        [q.x, q.y, q.z, q.a] = q.go.to;
        q.s = 1;
        q.go = null;
      }
    if (news) news.textContent = `It went off.${w.length ? ` The letters say ${read(w)} now.` : ''}`;
    boom();
    if (calm) draw();
  };
export const live = (dt) => {
  state.t += dt;
  const near = Math.abs(state.z - Math.round(state.z)) < 0.3 ? mod(Math.round(state.z)) : -1;
  if (glint.on && state.t > glint.until) {
    glint.on = false;
    glint.tx = glint.ty = 0;
  }
  glint.x += (glint.tx - glint.x) * Math.min(1, dt * 3);
  glint.y += (glint.ty - glint.y) * Math.min(1, dt * 3);
  state.flash *= Math.exp(-dt * 7);
  if (near === 1 && !state.tCharm) {
    bomb.since = (bomb.since || 0) + dt;
    if (!bomb.came && bomb.since > 3.2) come();
  } else {
    bomb.since = 0;
    if (bomb.came && near === 4) deal();
  }
  for (const q of tiles) {
    const g = q.go;
    if (!g) continue;
    g.t += dt;
    if (g.t < 0) continue;
    const k = clamp(g.t / g.d),
      e = k * k * (3 - 2 * k);
    q.x = mix(g.from[0], g.to[0], e);
    q.y = mix(g.from[1], g.to[1], e);
    q.z = mix(g.from[2], g.to[2], k) + 4 * k * (1 - k) * g.hop;
    q.a = mix(g.from[3], g.to[3], e);
    q.tip = g.spin * (1 - e) * (k < 1 ? 1 : 0);
    q.s = Math.max(q.s, smooth(0, 0.3, k));
    if (k >= 1) q.go = null;
  }
  bomb.spark =
    0.78 + 0.22 * Math.sin(state.t * 23) * Math.sin(state.t * 17.3) + 0.12 * Math.sin(state.t * 5.1);
  {
    bug.a += dt * (0.35 * Math.sin(state.t * 0.23) + 0.22 * Math.sin(state.t * 0.61));
    const lim = tall ? [0.55, 1.2] : [1.35, 0.8],
      v = bug.on > state.t - 3.2 ? 0 : 0.045;
    bug.x += Math.cos(bug.a) * v * dt;
    bug.y += Math.sin(bug.a) * v * dt;
    if (Math.abs(bug.x) > lim[0] || Math.abs(bug.y) > lim[1]) bug.a += dt * 1.4;
    if (bug.on < state.t - 3.2) {
      const o = plan[4].u,
        D = o.uDrop;
      for (let i = 0; i < 12; i++) {
        const dx = bug.x + o.uBug[0] - D[i * 4],
          dy = bug.y + o.uBug[1] - D[i * 4 + 1],
          d = Math.hypot(dx, dy),
          m = D[i * 4 + 2] + o.uBug[3] * 1.35;
        if (d < m && d > 0) {
          bug.x += (dx / d) * (m - d);
          bug.y += (dy / d) * (m - d);
          bug.a += dt * 1.6;
        }
      }
    }
    const f = state.t - bug.on;
    bug.fly = f < 3.2 ? smooth(0, 0.4, f) * (1 - smooth(2.7, 3.2, f)) : 0;
    if (f < 3.2 && f > 0.4) {
      const k = smooth(0.4, 2.7, f);
      bug.x = mix(bug.fx, bug.gx, k);
      bug.y = mix(bug.fy, bug.gy, k);
    }
  }
  clap.v += (clap.to - clap.v) * Math.min(1, dt * 2.5);
  clap.to = Math.max(0, clap.to - dt * 0.16);
  beam.k += ((glint.on ? 1 : 0.75) - beam.k) * Math.min(1, dt * 2);
  if (!glint.on) {
    beam.x = Math.sin(state.t * 0.21) * 1.1;
    beam.y = Math.cos(state.t * 0.27) * 0.6;
  }
};
