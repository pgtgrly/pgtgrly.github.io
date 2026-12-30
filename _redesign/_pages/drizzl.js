/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// /drizzl/: the page is the sandbox. Sand pours in at the top of the screen, heaps up on the letters of the name, runs off
// them, and lies on every line, button and picture on the way down, because each of them is a wall in one long field of
// cells. Scrolling tilts it. A tap pours sand there, a tap on a heap cuts a slice through it. The last screen is a basin
// with the colours of the whole page in stripes. Listening is the point of the app, so the sound button stands by the name.
import { clamp, dice, mix } from '../_base/assets/site/toys/play.js';
import { box, clock, layer, letters, on, power, scroll, scrolled, shaped, strip, taps } from './stage.js';

const WALL = 255;
const STEP = 1 / 60;
const FALL = 3; // cells in one step
const FLOW = 3.4; // grains a step out of the mouth
const LAYER = 330; // grains of one colour, then the next
const IDLE = 25; // seconds without a touch, and it stops pouring, and then it rests
const POUR = 1.4; // seconds, after a tap
const LOW = 9; // cells: a gap between two lines that is lower than this gets no sand
const HUES = ['#53e8e3', '#f19edc', '#f1bf68', '#8f9bff', '#ff7f6e'];
const SHADES = [1, 0.9, 0.78, 1.12];
const roll = dice(11);
const $ = (q) => document.querySelector(q);
const all = (q) => [...document.querySelectorAll(q)];

const canvas = layer('sand');
canvas.dataset.pixels = '';
const c = canvas.getContext('2d');
const name = letters($('.hero h1'));

// Each grain is one number: which colour, and which of its four shades.
const inks = new Uint32Array(256);
for (const [i, hue] of HUES.entries())
  for (const [k, light] of SHADES.entries()) {
    const [r, g, b] = [1, 3, 5].map((at) =>
      Math.min(255, Math.round(parseInt(hue.slice(at, at + 2), 16) * light)),
    );
    inks[1 + i * 4 + k] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
const grain = (hue) => 1 + (hue % HUES.length) * 4 + Math.floor(roll() * 4);

let cell = 3;
let [cols, rows] = [0, 0];
let field;
let awake; // the rows in which something can move
let picture;
let dots;
let air = []; // grains that fly: { x, y, vx, vy, kind }
let pours = []; // { x, y, for, hue }
let [first, last] = [0, 0]; // the rows that are played: the screen and a little more
let floor = 0; // the row that carries the basin
let start = 0; // the first row under the page's own head
let places = []; // where the sand comes in, by section: { y, x, hue }
let mouth = 0.4;
let poured = 0;
let turns = 0;
let tilt = 0;
let quiet = 0;
let moving = 0;
let middle = 0;
let owed = 0;
let paused = false;

// --- the walls
const wall = (x, y, w, h) => {
  const [x0, x1] = [Math.max(0, Math.floor(x / cell)), Math.min(cols, Math.ceil((x + w) / cell))];
  const [y0, y1] = [
    Math.max(0, Math.floor(y / cell)),
    Math.min(rows, Math.max(Math.floor(y / cell) + 1, Math.ceil((y + h) / cell))),
  ];
  for (let j = y0; j < y1; j++) field.fill(WALL, j * cols + x0, j * cols + x1);
};

// The name is in the way with the shape of its letters.
function stamp(el) {
  const b = box(el);
  if (!b.w) return;
  const look = getComputedStyle(el);
  const [w, h] = [Math.ceil(b.w / cell) + 4, Math.ceil(b.h / cell) + 4];
  const [x0, y0] = [Math.floor(b.x / cell) - 1, Math.floor(b.y / cell) - 1];
  const small = document.createElement('canvas');
  [small.width, small.height] = [w, h];
  const s = small.getContext('2d', { willReadFrequently: true });
  s.setTransform(1 / cell, 0, 0, 1 / cell, -x0, -y0);
  s.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
  const m = s.measureText(el.textContent);
  const up = m.fontBoundingBoxAscent ?? parseFloat(look.fontSize);
  const down = m.fontBoundingBoxDescent ?? parseFloat(look.fontSize) * 0.26;
  s.fillText(el.textContent, b.x, b.y + (b.h - up - down) / 2 + up);
  const { data } = s.getImageData(0, 0, w, h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [x, y] = [x0 + i, y0 + j];
      if (data[(j * w + i) * 4 + 3] > 70 && x >= 0 && x < cols && y >= 0 && y < rows)
        field[y * cols + x] = WALL;
    }
}

function walls() {
  const range = document.createRange();
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (words.nextNode()) {
    const node = words.currentNode;
    if (!node.data.trim() || node.parentNode.closest('h1, script, style, .skip-link, .slice')) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects())
      if (r.width > 2) wall(r.left - 4, r.top + scrollY + r.height * 0.18, r.width + 8, r.height * 0.7);
  }
  for (const el of all('main a.cta-button, main button, main img')) {
    const b = box(el);
    if (b.w && !strip?.contains(el)) wall(b.x, b.y, b.w, b.h);
  }
  // The strip carries sand on its upper edge, and what runs off through the two gaps falls behind it.
  const edge = strip && box(strip);
  if (edge)
    for (const [from, to] of [
      [0, 0.29],
      [0.36, 0.64],
      [0.71, 1],
    ])
      wall(edge.x + edge.w * from, edge.y, edge.w * (to - from), cell);
  for (const el of all('.feature, .question, .experience-item')) {
    const b = box(el);
    if (el.matches('.experience-item')) wall(b.x, b.bottom - 1, b.w, 1);
    else wall(b.x, b.y, b.w, 1);
  }
  for (const el of name) stamp(el);
  // Between two lines of one text there is no room for sand.
  for (let x = 0; x < cols; x++) {
    let since = -1;
    for (let y = 0; y < rows; y++) {
      if (field[y * cols + x] !== WALL) continue;
      if (since >= 0 && y - since > 1 && y - since <= LOW)
        for (let j = since + 1; j < y; j++) field[j * cols + x] = WALL;
      since = y;
    }
  }
  const foot = box($('.site-footer'));
  floor = Math.floor(foot.y / cell);
  field.fill(WALL, floor * cols, Math.min(rows, floor + 2) * cols);
}

// Some sand lies there already: a little on everything that carries it, and the basin at the end, in stripes.
function strew() {
  for (let y = start + LOW; y < floor; y++) {
    let from = -1;
    for (let x = 0; x <= cols; x++) {
      const carries =
        x < cols &&
        field[y * cols + x] === WALL &&
        !field[(y - 1) * cols + x] &&
        !field[(y - LOW) * cols + x];
      if (carries && from < 0) from = x;
      if (carries || from < 0) continue;
      const wide = x - from;
      if (wide > 5) {
        const most = Math.min(LOW + 3, wide * 0.2) * roll.between(0.35, 1);
        const peak = from + wide * roll.between(0.15, 0.85);
        const hue = hueAt(y);
        for (let i = from; i < x; i++) {
          const high = Math.min(
            most - Math.abs(i - peak) * 0.16 + roll.between(-0.6, 0.6),
            (i - from) * 0.8,
            (x - 1 - i) * 0.8,
          );
          for (let j = 1; j <= high; j++) {
            const at = (y - j) * cols + i;
            if (field[at]) break;
            field[at] = grain(hue + (j > high * 0.55 ? 1 : 0));
          }
        }
      }
      from = -1;
    }
  }
  const b = $('.basin');
  if (!b) return;
  const top = Math.floor(box(b).y / cell);
  const deep = floor - top;
  for (let x = 0; x < cols; x++) {
    const u = (x * cell) / 390;
    const high = deep * (0.5 + 0.05 * Math.sin(u * 2.1 + 0.6) + 0.03 * Math.sin(u * 5.3));
    for (let j = 1; j < high; j++) {
      const at = (floor - j) * cols + x;
      if (field[at]) continue;
      const v = j / deep + 0.02 * Math.sin(u * 3.1 + j * 0.05) + 0.014 * Math.sin(u * 7.7 + j * 0.02);
      const band = Math.floor(v / 0.052);
      field[at] = grain([0, 2, 1, 3, 4, 0, 1, 2, 3, 0][((band % 10) + 10) % 10]);
    }
  }
}
const hueAt = (row) => {
  let hue = 1;
  for (const p of places) if (p.row <= row) hue = p.hue;
  return hue;
};

// --- one step, from the bottom up, left and right in turns
function play() {
  turns++;
  let [moved, sum] = [0, 0];
  const lean = tilt > 0 ? 1 : -1;
  const slips = Math.abs(tilt);
  const stir = (y) => {
    awake[y] = 3;
    if (y) awake[y - 1] = 3;
  };
  for (let y = last - 1; y >= first; y--) {
    if (!awake[y]) continue;
    awake[y]--;
    const back = (y + turns) & 1;
    const line = y * cols;
    for (let k = 0; k < cols; k++) {
      const x = back ? cols - 1 - k : k;
      const i = line + x;
      const kind = field[i];
      if (!kind || kind === WALL) continue;
      let to = -1;
      let row = y;
      if (!field[i + cols]) {
        to = i + cols;
        row++;
        for (let n = 1; n < FALL && row < last && !field[to + cols]; n++, row++) to += cols;
      } else {
        const s = slips > 0.12 && roll() < 0.5 + slips ? lean : (x + turns) & 1 ? 1 : -1;
        for (const side of [s, -s]) {
          const nx = x + side;
          if (nx < 0 || nx >= cols || field[i + side]) continue;
          if (!field[i + cols + side]) {
            to = i + cols + side;
            row++;
            break;
          }
          // Two along and one down, here and there: heaps are flatter than stairs.
          if (
            ((x * 7 + y * 13) & 3) === 0 &&
            nx + side >= 0 &&
            nx + side < cols &&
            !field[i + side * 2] &&
            !field[i + cols + side * 2]
          ) {
            to = i + cols + side * 2;
            row++;
            break;
          }
          if (side === lean && slips > 0.12 && roll() < slips * 0.8) {
            to = i + side;
            break;
          }
        }
      }
      if (to < 0) continue;
      field[i] = 0;
      moved++;
      sum += x;
      stir(y);
      if (row >= last && last < floor) continue; // out of sight, and on its way
      field[to] = kind;
      stir(row);
    }
  }
  moving = mix(moving, moved, 0.2);
  if (moved) middle = sum / moved / cols;
  return moved;
}

function put(x, y, kind) {
  [x, y] = [Math.round(x), Math.round(y)];
  if (x < 0 || x >= cols || y < first || y >= last) return false;
  const i = y * cols + x;
  if (field[i]) return false;
  field[i] = kind;
  awake[y] = 3;
  return true;
}

function flow(dt) {
  const here = places.filter((p) => p.row * cell < scrollY + innerHeight * 0.55).pop() ?? places[0];
  mouth += clamp(here.x + Math.sin(turns * 0.006) * 0.05 - mouth, -0.5, 0.5) * Math.min(1, dt * 2);
  const top = Math.max(first + 1, start);
  const full = scrollY + innerHeight > (floor - 8) * cell && turns % 4; // the basin is nearly full: only a trickle
  if (quiet < IDLE && !full && top * cell < scrollY + innerHeight * 0.6) {
    owed += FLOW * clamp(cols / 130, 0.6, 1.25) * clamp((IDLE - quiet) / 3);
    const n = Math.floor(poured / LAYER);
    const hue = here === places[0] ? 1 + (n % 4) : here.hue + n; // the name's second line is blue itself
    for (; owed >= 1; owed--)
      if (put(mouth * cols + (roll() + roll() - 1) * 3, top + roll() * 3, grain(hue))) poured++;
  }
  for (const p of pours) {
    p.for -= dt;
    for (let k = 0; k < 7; k++)
      put(p.x / cell + (roll() + roll() - 1) * 4, p.y / cell + roll() * 4 - 2, grain(p.hue));
  }
  pours = pours.filter((p) => p.for > 0);
}

function fly(dt) {
  air = air.filter((g) => {
    g.vy += 900 * dt;
    const [x, y] = [g.x + g.vx * dt, g.y + g.vy * dt];
    const [i, j] = [Math.floor(x / cell), Math.floor(y / cell)];
    if (i < 0 || i >= cols || j >= last || j < 0) return false;
    if (field[j * cols + i]) {
      put(g.x / cell, g.y / cell - 1, g.kind);
      return false;
    }
    [g.x, g.y] = [x, y];
    return true;
  });
}

// --- the finger
function touch(x, y) {
  y += scrollY;
  quiet = 0;
  const [i, j] = [Math.floor(x / cell), Math.floor(y / cell)];
  let sand = 0;
  for (let b = -3; b <= 3; b++)
    for (let a = -3; a <= 3; a++)
      if (field[(j + b) * cols + i + a] > 0 && field[(j + b) * cols + i + a] < WALL) sand++;
  if (sand < 14) pours.push({ x, y, for: POUR, hue: Math.floor(roll() * HUES.length) });
  else slice(i, j);
}

// A cut on a slant, right through. What was in it sprays up, and the sides come down.
function slice(i, j) {
  const slant = roll() < 0.5 ? 0.45 : -0.45;
  const half = Math.max(2, Math.round(9 / cell));
  for (let b = -70; b < 90; b++) {
    const y = j + b;
    if (y < first || y >= Math.min(last, floor)) continue;
    const at = Math.round(i + b * slant);
    for (let x = at - half; x <= at + half; x++) {
      if (x < 0 || x >= cols) continue;
      const kind = field[y * cols + x];
      if (!kind || kind === WALL) continue;
      field[y * cols + x] = 0;
      awake[y] = 3;
      if (y) awake[y - 1] = 3;
      if (roll() < 0.35 && air.length < 420)
        air.push({
          x: x * cell,
          y: Math.min(y, j) * cell - 4,
          vx: roll.between(-190, 190) - slant * 120,
          vy: -roll.between(120, 520),
          kind,
        });
    }
  }
}

// --- one picture. The canvas lies on the page, so it goes along with a scroll, and it is taller than the screen.
function draw() {
  const high = picture.height;
  const top = clamp(Math.floor((scrollY - innerHeight * 0.4) / cell / 8) * 8, 0, Math.max(0, rows - high));
  const from = top * cols;
  const many = Math.min(dots.length, field.length - from);
  for (let i = 0; i < many; i++) dots[i] = inks[field[from + i]];
  for (const g of air) {
    const [x, y] = [Math.floor(g.x / cell), Math.floor(g.y / cell) - top];
    if (y >= 0 && y < high) dots[y * cols + x] = inks[g.kind];
  }
  c.putImageData(picture, 0, 0);
  if (canvas.at !== top) canvas.style.top = `${(canvas.at = top) * cell}px`;
}

let left = 0;
function step(dt) {
  if (paused) return false;
  scrolled(dt);
  if (Math.abs(scroll.speed) > 0.02) quiet = 0;
  quiet += dt;
  tilt = clamp(scroll.speed * 0.55, -0.9, 0.9);
  const was = first;
  first = Math.max(0, Math.floor(scrollY / cell) - 6);
  last = Math.min(rows - 1, Math.ceil((scrollY + innerHeight) / cell) + 14);
  if (was !== first || Math.abs(tilt) > 0.12) awake.fill(3, first, last);
  left = Math.min(left + dt, STEP * 4);
  let moved = 0;
  for (; left >= STEP; left -= STEP) {
    flow(STEP);
    moved += play();
  }
  fly(dt);
  hiss();
  draw();
  return quiet < IDLE || moved > 0 || air.length > 0;
}

function measure() {
  cell = power.level === 'full' ? (innerWidth < 700 ? 3 : 4) : innerWidth < 700 ? 5 : 7;
  cols = Math.ceil(document.documentElement.clientWidth / cell);
  rows = Math.floor(box(document.body).h / cell); // and not one more, or the canvas would make the page longer
  field = new Uint8Array(cols * (rows + 1));
  awake = new Uint8Array(rows + 2);
  canvas.width = cols;
  canvas.height = Math.min(rows, Math.ceil((innerHeight * 1.8) / cell));
  Object.assign(canvas.style, {
    left: '0px',
    width: `${cols * cell}px`,
    height: `${canvas.height * cell}px`,
  });
  canvas.at = -1;
  picture = c.createImageData(cols, canvas.height);
  dots = new Uint32Array(picture.data.buffer);
  start = Math.ceil(box($('.site-header')).bottom / cell) + 1;
  const wide = cols * cell;
  places = all('h1, main h2, main h3, .experience-item strong, .basin')
    .filter((el) => !strip?.contains(el))
    .map((el, i) => {
      const b = box(el);
      const [x0, w] = [b.x, Math.min(b.w, wide - b.x)];
      return {
        row: Math.floor((b.y - 60) / cell),
        x: (el.matches('.basin') ? wide * 0.5 : x0 + Math.min(w * 0.5, wide * 0.4)) / wide,
        hue: i + 1,
      };
    });
  mouth = places[0].x;
  air = [];
  pours = [];
  walls();
  strew();
  first = Math.floor(scrollY / cell);
  last = Math.min(rows - 1, first + Math.ceil(innerHeight / cell));
  awake.fill(3);
  draw();
}

// --- the sound: the hiss of what is moving, from where it moves. Nothing sounds before somebody asks for it.
let sound = null;
function listen() {
  const Sound = window.AudioContext ?? window.webkitAudioContext;
  if (!Sound) return null;
  const a = new Sound();
  const noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate);
  const d = noise.getChannelData(0);
  // Single grains: many small clicks of different strength, and a little hiss between them.
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.035 ? 1 : 0.16);
  const pan = a.createStereoPanner?.() ?? a.createGain();
  pan.connect(a.destination);
  const band = (type, at, q) => {
    const source = a.createBufferSource();
    Object.assign(source, { buffer: noise, loop: true });
    source.playbackRate.value = at < 1000 ? 0.4 : 1;
    const filter = a.createBiquadFilter();
    Object.assign(filter, { type });
    filter.frequency.value = at;
    filter.Q.value = q;
    const gain = a.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(pan);
    source.start();
    return gain.gain;
  };
  return { a, pan, high: band('bandpass', 5200, 0.6), low: band('lowpass', 620, 0.4), on: true };
}
function hiss() {
  if (!sound?.on) return;
  const [t, much] = [sound.a.currentTime, moving * (130 / cols) ** 1.4];
  sound.high.setTargetAtTime(clamp(much / 900) ** 0.6 * 0.5, t, 0.06);
  sound.low.setTargetAtTime(clamp((much - 350) / 1600) * 0.9, t, 0.12);
  sound.pan.pan?.setTargetAtTime((middle - 0.5) * 1.2, t, 0.2);
}

function hush() {
  if (!sound?.on) return;
  for (const gain of [sound.high, sound.low]) gain.setTargetAtTime(0, sound.a.currentTime, 0.1);
}

// The sand lies on the words, so it can only be laid once they stand in their own typefaces. It waits for them, but not for long:
// where one comes late, the sand is there before it and is laid again.
const LATEST = 1200;
let time = null;
const wake = () => {
  quiet = 0;
  time?.wake();
};
function begin() {
  shaped(measure);
  on(measure);
  time = clock(step, null, hush);
  addEventListener(
    'scroll',
    () => {
      if (paused || power.level === 'still') draw();
      else time.wake();
    },
    { passive: true },
  );
  taps((x, y) => {
    if (paused || power.level === 'still') return;
    touch(x, y);
    wake();
  });
}
Promise.race([
  document.fonts?.load?.('800 40px Outfit').then(
    () => document.fonts.ready,
    () => {},
  ),
  new Promise((done) => setTimeout(done, LATEST)),
])
  .then(begin)
  .catch((wrong) => {
    document.documentElement.classList.remove('alive');
    throw wrong;
  });

const pause = $('.background-toggle');
pause.hidden = power.level === 'still';
pause.setAttribute('aria-pressed', 'false');
pause.addEventListener('click', () => {
  paused = !paused;
  pause.textContent = paused ? 'Play background' : 'Pause background';
  pause.setAttribute('aria-pressed', String(paused));
  if (paused) sound?.a.suspend();
  else {
    if (sound?.on) sound.a.resume();
    wake();
  }
});
const ear = $('.sound');
ear.hidden = power.level === 'still' || !(window.AudioContext ?? window.webkitAudioContext);
ear.addEventListener('click', () => {
  if (!sound) sound = listen();
  else sound.on = !sound.on;
  if (!sound) return;
  if (sound.on) sound.a.resume();
  else sound.a.suspend();
  ear.textContent = sound.on ? 'Sound off' : 'Sound on';
  ear.setAttribute('aria-pressed', String(sound.on));
  if (sound.on && !paused) wake();
});
document.addEventListener(
  'visibilitychange',
  () => sound?.on && (document.hidden ? sound.a.suspend() : sound.a.resume()),
);
