/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A shield with a raised gold edge and a new glass inlay for every app.
import { draw } from './marks.js';
import {
  stones,
  roundel,
  pale,
  night,
  pomp,
  madder,
  gold,
  saffron,
  surf,
  ink,
  pool,
  shell,
  lapis,
} from './stones.js';
import { flutes } from './borders.js';
import { plate, lay, gemstone } from './artisan.js';
import { sin, cos, PI, TAU, abs, oval, brush, wash, place, paper } from './paintbox.js';

const glazes = {
  pop: ['#fff2a7', '#f99a41', '#e94127', '#ac2e1d'],
  orbit: ['#fff0bd', '#ecaaff', '#c86feb', '#a34c80'],
  attract: ['#f9e9ae', '#fff5d9', '#e9452d', '#b72d27'],
  pour: ['#ebffce', '#a3efd8', '#39cccb', '#169bd0'],
};
const bronze = ['#fff4b2', '#ffd55c', '#ea9c44', '#944628'];

function rim(p, c) {
  roundel(p, 234, (i) => (i % 5 === 1 ? lapis : ink), 13, night, 0.15);
  flutes(p, 228, 54, 19, saffron, madder);
  p.arc(221, 234, gold, 89);
  p.arc(206, 221, (i) => (i % 5 === 0 ? gold : pomp), 80);
  p.arc(196, 206, pale);
  p.arc(190, 196, madder);
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    gemstone(c, 214 * cos(a), 214 * sin(a), 11.2, i % 2 ? surf : gold, i % 2 ? pool : pomp);
  }
}

// The same transparent layer of grooves and polished facets can be cut
// to the next contour without keeping a volume of one-off images.
function facets(c) {
  const p = stones(c, 38);
  const rng = p.r;
  for (let i = -1; i < 29; i++) {
    const x0 = i * 13;
    c.beginPath();
    let edge = 0;
    for (let j = 0; j < 28; j++) {
      const x = j * 13;
      const y = x0 + 3 * sin(j * 0.42 + i * 0.17);
      const z = j === 27 ? 366 : x + 13;
      const a = z + 2 * (rng() - 0.5);
      const h = y + 13;
      if (!j) edge = x;
      c.fillStyle = rng() > 0.48 ? '#0f202e18' : '#fff4ce13';
      c.beginPath();
      c.moveTo(edge, y);
      c.lineTo(a, y);
      c.lineTo(z, h);
      c.lineTo(x, h);
      c.closePath();
      c.fill();
      c.lineWidth = 1.68;
      c.strokeStyle = '#321317b8';
      c.stroke();
      c.strokeStyle = '#fff5bb99';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 2, y + 2);
      c.lineTo(z - 2, y + 2);
      c.stroke();
      edge = a;
    }
  }
}

function inlay(f, app) {
  if (f.ready && f.chosen === app) return;
  f.ready = true;
  f.chosen = app;
  const c = f.seal.getContext('2d');
  const w = f.seal.width;
  c.save();
  c.setTransform(w / 360, 0, 0, w / 360, 0, 0);
  c.clearRect(0, 0, 360, 360);
  if (app) {
    const d = app.motion === 'pour' ? 300 : 320;
    c.fillStyle = wash(c, 23, 6, 78, 98, ...(glazes[app.motion] || bronze));
    draw(c, app, 180, 180, d);
    c.globalCompositeOperation = 'source-atop';
    c.drawImage(f.cracks, 0, 0, 360, 360);
    c.globalCompositeOperation = 'destination-over';
    c.fillStyle = '#fff4bd';
    draw(c, app, 180, 183, d + 8);
    c.fillStyle = '#723223';
    draw(c, app, 180, 188, d + 12);
    c.fillStyle = night;
    draw(c, app, 180, 191, d + 16);
  } else {
    // The central boss stays polished while the studio has no listing.
    gemstone(c, 180, 180, 111, gold, madder);
    gemstone(c, 180, 180, 68, surf, lapis);
  }
  c.restore();
}

export function shield(rate) {
  return {
    rim: plate(-252, -252, 504, 504, rate, rim),
    cracks: paper(360, 360, facets, rate),
    seal: paper(360, 360, () => {}, rate),
    chosen: undefined,
  };
}

// Separate embellishments have distinct rhythms. Two jets of iron filings,
// orbiting drops of gold, an arc of bouncing stones or a fresh stream.
function gems(c, motion, t, force, alt) {
  const colour = alt ? surf : gold;
  if (motion === 'attract') {
    for (let j = 0; j < 24; j++) {
      const side = j % 2 ? 1 : -1;
      const n = (j * 0.071 + t * 0.49) % 1;
      const x = side * (79 + 16 * cos(j + n * 4) + 74 * (1 - n));
      const y = -121 - 66 * (1 - n) - force * 38 * (1 - n);
      place(c, x, y, side * 0.36 - t + n, 0.68 + n * 0.42, () => {
        brush(c, 'M-6 -7L7 -7L5 7L-6 9Z', j % 3 ? shell : colour, night, 2.2);
      });
    }
  } else if (motion === 'pour') {
    for (let j = 0; j < 18; j++) {
      const n = (j * 0.231 + t * 0.42) % 1,
        side = j % 2 ? 1 : -1;
      const x = side * (118 + 46 * sin(n * PI) + (j % 5) * 5),
        y = -117 + n * 257 - force * 38;
      oval(c, x, y, 3.2 + (j % 4), 6.4 + (j % 6), j % 4 ? surf : colour, side * 0.2, lapis, 1.5);
      oval(c, x - 1.4, y - 3, 1.8, 3, shell);
    }
  } else {
    const n = motion === 'orbit' ? 6 : 11;
    for (let j = 0; j < n; j++) {
      const a = (TAU * j) / n + t * (n === 6 ? 0.94 : 0.23);
      const d = 153 + 32 * abs(sin(a * 2 + t * 1.7)) + force * 18 * sin(t + j);
      gemstone(c, d * cos(a), d * sin(a), n === 6 ? 9 : 4.5, j % 3 ? colour : shell, madder);
    }
  }
}

export function present(c, f, t, app, action) {
  const { flash, dir, long } = action;
  inlay(f, app);
  const a = t * 0.055 + dir * flash * 1.6;
  lay(c, f.rim, 0, 0, a);
  const squeeze = 1 - 0.18 * flash;
  c.save();
  c.rotate(dir * flash * 0.29 + (long ? 0.069 : -0.045) + 0.027 * sin(t * 1.3));
  c.scale(squeeze, 1 - 0.05 * flash);
  c.drawImage(f.seal, -180, -180, 360, 360);
  c.restore();
  gems(c, app?.motion, t, flash, long);
}
