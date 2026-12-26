/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pages of the blog. At the top one still from the dark: the list has its posts hanging on the wires, where there is no page the two stand at the sea and look at nothing. Beside a post hangs a small visor whose mirror goes exactly as fast as you read: line by line it puts together a picture, and at the last word you see who it is.
import { Tube, LINES } from './tube.js';
import { eyeAt, turned } from './eye.js';
import { LIGHT, RED } from './visor.js';
import { net, stars, shine } from './ground.js';
import { bomb } from './bomb.js';
import { draw } from './crew.js';
import { Writing } from './places/writing.js';
import { End } from './places/end.js';

const LAMP = { strip: [2, 3], small: [2, 3] }; // device pixels, across and down
const SHARP = Math.min(2, Math.ceil(devicePixelRatio));
const SMALL = 190; // columns of the small visor
const ROOM = 270; // pixels beside the text that it needs
const TRAIL = 22; // columns behind the line that are a little brighter
const HELD = 0.62; // how bright it stays after that
const DARK = 0.02;

const text = (e) => e?.textContent.trim() ?? '';
const body = document.body.classList;
const mast = document.querySelector('.mast');
const sheet = document.querySelector('.sheet');
const title = text(document.querySelector('h1'));

/** Lamps as dots with a gap between the lines. weight: how much of a column's light there is. */
function paint(canvas, { lamps, w }, [across, down], weight = () => 1) {
  [canvas.width, canvas.height] = [w * across, LINES * down];
  const c = canvas.getContext('2d');
  const image = c.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < image.data.length / 4; i++) {
    const [x, y] = [i % canvas.width, Math.floor(i / canvas.width)];
    const column = Math.floor(x / across);
    const light = LIGHT[lamps[Math.floor(y / down) * w + column]] * weight(column);
    const gap = y % down === down - 1 ? 0.28 : 1;
    RED.forEach((v, n) => (image.data[i * 4 + n] = v * light * gap));
    image.data[i * 4 + 3] = 255;
  }
  c.putImageData(image, 0, 0);
}

/* ---- the strip at the top ---- */

const lost = body.contains('lost');

/** The place that belongs to this page. */
function place() {
  if (lost) return new End(false, { name: { letterings() {} } });
  const listed = [...document.querySelectorAll('.posts li')].map((li) => ({
    title: text(li.querySelector('a')),
    date: `${text(li.querySelector('time'))} ${text(li.closest('ul').previousElementSibling)}`,
  }));
  const own = { title, date: text(document.querySelector('.meta time')) };
  return new Writing(false, { posts: listed.length ? listed.slice(0, 9) : [own] });
}

const still = place();
const strip = Object.assign(document.createElement('canvas'), { className: 'strip', ariaHidden: 'true' });
mast.prepend(strip);
function top() {
  // on a phone the lamps are half the size, so that a whole hanging page fits under the words
  const phone = matchMedia('(max-width: 48rem)').matches;
  const [across, down] = LAMP.strip.map((v) => Math.round(v * SHARP * (phone ? 0.5 : 1)));
  const tube = new Tube(Math.ceil((mast.clientWidth * SHARP) / across));
  const eye = still.eye([0, 0]);
  const at = { ...eye, way: turned(eye.yaw, eye.pitch), columns: tube.w, ratio: across / down };
  // the picture is made for a window: beside words its middle is further to the right, and Botch and Fetch stand to the right already
  tube.begin(eyeAt({ ...at, push: (phone ? 0 : 0.22) - (lost ? 0.25 : 0) }), DARK);
  shine(tube, stars(260, 3));
  still.draw(tube, { time: 0 });
  paint(strip, tube, [across, down]);
  strip.style.height = `${(LINES * down) / SHARP}px`;
}

/* ---- the small visor beside a post ---- */

const small = Object.assign(document.createElement('canvas'), { className: 'small', ariaHidden: 'true' });
const seen = new Tube(SMALL);

/** Who will be in it: the same one for the same post. */
function portrait() {
  const which = [...title].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  const [across, down] = LAMP.small;
  seen.begin(
    eyeAt({ at: [0, 1.1, -5.2], way: turned(), lens: 0.44, columns: SMALL, ratio: across / down }),
    DARK,
  );
  shine(seen, stars(120, 8));
  net(seen, { from: [-30, -2], to: [30, 40], step: 1.5, high: () => -1.6, level: 1.9, fine: 1 });
  if (which === 0) bomb(seen, { at: [-0.1, 0.9, 0.4], r: 1.15, turn: 0.2 });
  if (which === 1)
    draw(seen, 'botch', { at: [0, -0.9, 0], way: turned(0.35), grow: 1.25 }, { armR: [0, 0, 2.5] });
  if (which === 2)
    draw(seen, 'fetch', { at: [0.15, -0.8, -0.6], way: turned(-0.55), grow: 1.7 }, { head: [0.3, 0, 0.1] });
}

/** The line stands where the reader is, and what it has passed stays. */
function read() {
  const b = sheet.getBoundingClientRect();
  small.hidden = b.top > innerHeight * 0.3; // first the title, then the visor
  const k = Math.max(
    0.03,
    Math.min(1, (innerHeight * 0.4 - b.top) / Math.max(1, b.height - innerHeight * 0.6)),
  );
  const line = Math.round(k * SMALL);
  paint(small, seen, LAMP.small, (x) =>
    x > line ? 0 : k >= 1 ? 1 : HELD + (1 - HELD) * Math.exp((x - line) / TRAIL),
  );
  if (k >= 1) return;
  const c = small.getContext('2d');
  const [across, down] = LAMP.small;
  c.fillStyle = `rgb(${RED})`;
  for (let y = 0; y < LINES; y++) c.fillRect(line * across, y * down, across, down - 1);
}
function beside() {
  const prose = sheet.querySelector('.prose');
  const free = prose ? innerWidth - prose.getBoundingClientRect().right : 0;
  if (free < ROOM) return small.remove();
  sheet.append(small);
  read();
}

let asked = false;
addEventListener(
  'scroll',
  () => {
    if (asked || !small.isConnected) return;
    asked = true;
    requestAnimationFrame(() => {
      asked = false;
      read();
    });
  },
  { passive: true },
);
let later = 0;
addEventListener('resize', () => {
  clearTimeout(later);
  later = setTimeout(() => (top(), beside()), 150);
});
portrait();
top();
beside();
