/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the missing page: a piece of the map behind the title, and at the foot of the window
// Fetch, who has come as far as the visitor has read. At the end he reaches Botch.
import { whileVisible } from './visible.js';
import { Px, hex, clamp } from './px/px.js';
import { GRASS, EARTH, CREAM } from './px/land.js';
import { nap, pup, zed } from './px/mini.js';
import * as World from './px/world.js';

const VIEW = { lost: [262, 232], other: [400, 262] }; // what the title stands in front of, on the map
const PHONE = 700,
  WIDE = 470,
  NARROW = 195; // as on the front page: how many pixels the picture is wide
const BAR = 25,
  GROUND = 18,
  MARGIN = 14; // the strip: its height, where the ground is, and how far from the edges the two may stand
const FRAME = 110; // milliseconds between two pictures of the map: nothing on it is in a hurry
const PANEL = hex('#141c4c'),
  GLOW = hex('#dcffd4'),
  EYES = hex('#101424');

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mast = document.querySelector('.mast');
const lost = document.body.classList.contains('lost');

// a canvas whose pixels are whole pixels of the screen
function screen(name, parent) {
  const c = document.createElement('canvas');
  c.className = name;
  c.setAttribute('aria-hidden', 'true');
  parent.prepend(c);
  const ctx = c.getContext('2d');
  let p = null;
  let img = null;
  return {
    size(w, h, k) {
      const dpr = devicePixelRatio || 1;
      p = new Px(Math.ceil((w * dpr) / k), Math.ceil((h * dpr) / k));
      c.width = p.w;
      c.height = p.h;
      c.style.width = `${(p.w * k) / dpr}px`;
      c.style.height = `${(p.h * k) / dpr}px`;
      img = ctx.createImageData(p.w, p.h);
      return p;
    },
    show() {
      new Uint32Array(img.data.buffer).set(p.d);
      ctx.putImageData(img, 0, 0);
    },
    get picture() {
      return p;
    },
  };
}
const view = screen('view', mast);
const strip = lost ? null : screen('strip', document.body);

function drawMap(t) {
  const p = view.picture;
  const [x, y] = lost ? VIEW.lost : VIEW.other;
  const at = (v, size, all) => clamp(Math.round(v - size / 2), 0, all - size);
  const wide = p.w > 340;
  World.draw(p, World.get(), t, {
    cx: at(x + World.OX - (wide ? p.w * 0.16 : 0), p.w, World.W),
    cy: at(y + World.OY + (wide ? 0 : p.h * 0.16), p.h, World.H),
    done: 9,
    secret: 1,
    dog: lost ? { x: x + 4 + World.OX, y: y + 2 + World.OY, dig: true } : null,
  });
  view.show();
}

const read = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
function drawStrip(t) {
  const p = strip.picture;
  const far = read();
  const there = far > 0.985;
  p.d.fill(PANEL);
  for (let x = 0; x < p.w; x++) {
    const blade = Math.round(0.9 * Math.abs(Math.sin(x * 0.7)) + 0.9 * Math.abs(Math.sin(x * 0.31 + 1)));
    p.rect(x, GROUND - blade, 1, 3 + blade, GRASS[4]).rect(x, GROUND + 2, 1, 2, GRASS[2]);
    p.rect(x, GROUND + 4, 1, p.h, Math.sin(x * 0.12) > 0 ? CREAM[2] : EARTH[2]);
  }
  const botch = p.w - MARGIN - nap.w;
  p.blit(nap, botch, GROUND + 1 - nap.h);
  if (there)
    for (const x of [6, 11])
      p.rect(botch + x - 1, GROUND - nap.h + 7, 4, 5, EYES).rect(botch + x, GROUND - nap.h + 7, 2, 4, GLOW);
  else {
    const k = still ? 0.4 : (t * 0.35) % 1;
    p.blit(zed, botch + 20 + k * 5, GROUND - nap.h + 1 - k * 5);
  }
  const x = MARGIN + far * (botch - pup[0].w - MARGIN - 4);
  p.blit(pup[Math.floor(x / 5) & 1], x, GROUND + 1 - pup[0].h);
  strip.show();
}

function size() {
  const dpr = devicePixelRatio || 1;
  const narrow = innerWidth <= PHONE;
  const k = Math.max(1, Math.round((innerWidth / (narrow ? NARROW : WIDE)) * dpr));
  document.documentElement.style.setProperty('--px', `${k / dpr}px`);
  view.size(mast.clientWidth, mast.clientHeight, k);
  strip?.size(innerWidth, (BAR * k) / dpr, k);
}
function settle() {
  drawMap(still ? 4.2 : performance.now() / 1000);
  if (strip) drawStrip(0);
}
function sizeAndPaint() {
  size();
  settle();
}
sizeAndPaint();
addEventListener('resize', sizeAndPaint);
document.documentElement.classList.add('lit');
if (strip) {
  addEventListener('scroll', () => drawStrip(still ? 0 : performance.now() / 1000), { passive: true });
  // The little reader stays fixed along the foot. At the last line the dog has arrived.
  if (!still)
    whileVisible(
      (now) => {
        if (read() <= 0.985) drawStrip(now / 1000);
      },
      { interval: FRAME },
    );
}
if (!still) whileVisible((now) => drawMap(now / 1000), { interval: FRAME, target: mast });
