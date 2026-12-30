/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
(() => {
'use strict';
try {
const m1 = (() => {
const STEP = 1 / 30;
const NUMBERS = 8;
const SWEEP = 0.6; // seconds in which the leftovers of another toy are gone
const LATEST = 0.25; // a picture that took longer than this is not caught up with
const LEFT = 90; // leftovers, at most
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (v) => (v = clamp(v)) * v * (3 - 2 * v);
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // the short way round
function dice(seed = 1) {
let s = (seed * 2654435761) >>> 0 || 1;
const roll = () => {
s = (s + 0x6d2b79f5) >>> 0;
let t = Math.imul(s ^ (s >>> 15), 1 | s);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
roll.between = (a, b) => a + (b - a) * roll();
return roll;
}
const BUCKETS = 512;
const first = new Int32Array(BUCKETS);
let after = new Int32Array(256);
function apart(x, y, n, gap, firm = 0.5, free = null) {
if (after.length < n) after = new Int32Array(n * 2);
first.fill(-1);
const at = (cx, cy) => ((cx * 73856093) ^ (cy * 19349663)) & (BUCKETS - 1);
for (let i = 0; i < n; i++) {
if (free && !free(i)) continue;
const b = at(Math.floor(x[i] / gap), Math.floor(y[i] / gap));
after[i] = first[b];
first[b] = i;
}
for (let i = 0; i < n; i++) {
if (free && !free(i)) continue;
const cx = Math.floor(x[i] / gap);
const cy = Math.floor(y[i] / gap);
for (let gx = cx - 1; gx <= cx + 1; gx++)
for (let gy = cy - 1; gy <= cy + 1; gy++)
for (let j = first[at(gx, gy)]; j >= 0; j = after[j]) {
if (j <= i) continue;
const dx = x[j] - x[i];
const dy = y[j] - y[i];
const d2 = dx * dx + dy * dy;
if (d2 >= gap * gap) continue;
const d = Math.sqrt(d2) || 1e-6;
const push = ((gap - d) / d) * 0.5 * firm;
const px = d2 ? dx * push : gap * 0.1 * (i % 2 ? 1 : -1);
const py = d2 ? dy * push : gap * 0.1;
x[i] -= px;
y[i] -= py;
x[j] += px;
y[j] += py;
}
}
}
class Toy {
constructor({ room = [1, 1], level = 'full', seed = 1, most = 240, after: old = null } = {}) {
this.level = level;
this.roll = dice(seed);
this.most = most;
this.now = new Float32Array(most * NUMBERS); // a place for each body, kept as long as it lives. No size: nobody there
this.was = new Float32Array(most * NUMBERS);
this.shown = new Float32Array(most * NUMBERS);
this.order = new Uint16Array(most);
this.bodies = this.shown.subarray(0, 0);
this.who = this.order.subarray(0, 0);
this.events = [];
this.heard = []; // said between two steps, by a tap
this.inside = false;
this.force = null;
this.rest = 0;
this.age = 0; // seconds of play
this.progress = 0;
this.speed = 0;
this.fit(room);
this.take(old);
}
fit([w, h]) {
this.wide = w / h || 1; // the width of the room in its heights
}
go(progress, speed = 0) {
this.progress = clamp(progress);
this.speed = clamp(speed, -6, 6);
}
say(what, x, y, power = 1) {
(this.inside ? this.events : this.heard).push({ what, x, y, power });
}
step(dt) {
this.events = this.heard;
this.heard = [];
this.inside = true;
this.rest += clamp(dt, 0, LATEST);
while (this.rest >= STEP) {
this.rest -= STEP;
this.beat();
}
this.inside = false;
this.show(this.rest / STEP);
}
settle(n = this.telling ?? 60) {
this.inside = true;
for (let i = 0; i < n; i++) this.beat();
this.inside = false;
this.events = [];
this.rest = 0;
this.show(1);
}
beat() {
this.was.set(this.now);
this.age += STEP;
if (this.leftFor > 0) this.clear();
this.tick();
}
put(i, x, y, angle, size, kind, life = 1, vx = 0, vy = 0) {
const at = i * NUMBERS;
const n = this.now;
const fresh = !n[at + 3] || n[at + 4] !== kind;
n[at] = x / this.wide;
n[at + 1] = y;
n[at + 2] = angle;
n[at + 3] = size;
n[at + 4] = kind;
n[at + 5] = life;
n[at + 6] = vx / this.wide;
n[at + 7] = vy;
if (fresh) this.was.set(n.subarray(at, at + NUMBERS), at);
}
drop(i) {
this.now[i * NUMBERS + 3] = 0;
}
show(t) {
const { now, was, shown, order } = this;
let n = 0;
for (let i = 0; i < this.most; i++) if (now[i * NUMBERS + 3] > 0) order[n++] = i;
this.who = order.subarray(0, n);
this.sort?.(this.who);
for (let k = 0; k < n; k++) {
const a = order[k] * NUMBERS;
const b = k * NUMBERS;
for (let j = 0; j < NUMBERS; j++) shown[b + j] = was[a + j] + (now[a + j] - was[a + j]) * t;
shown[b + 4] = now[a + 4];
}
this.bodies = shown.subarray(0, n * NUMBERS);
}
remains() {
return this.bodies;
}
take(old) {
const had = old ? old.remains() : [];
const every = Math.max(1, Math.ceil(had.length / NUMBERS / LEFT));
const kept = [];
for (let i = 0; i < had.length; i += NUMBERS * every) kept.push(...had.slice(i, i + NUMBERS));
this.left = Float32Array.from(kept);
this.leftSize = this.left.filter((_, i) => i % NUMBERS === 3);
this.leftKind = old?.name ?? '';
this.leftFor = kept.length ? SWEEP : 0;
}
clear() {
this.leftFor = Math.max(0, this.leftFor - STEP);
const part = this.leftFor / SWEEP;
const b = this.left;
for (let i = 0; i < b.length; i += NUMBERS) {
this.sweep(b, i, 1 - part);
b[i] += b[i + 6] * STEP;
b[i + 1] += b[i + 7] * STEP;
b[i + 2] += (i % 16 ? 5 : -5) * STEP;
b[i + 3] = this.leftSize[i / NUMBERS] * smooth(part * 2.5);
b[i + 5] = part;
}
if (!this.leftFor) this.left = new Float32Array(0);
}
sweep(b, i) {
b[i + 7] += 2.2 * STEP;
}
}
return { STEP, NUMBERS, clamp, mix, smooth, turn, dice, apart, Toy };
})();
const m2 = (() => {
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LATE = { full: 24, light: 45 }; // milliseconds between two pictures. More than that, too often, and it gets lighter
const heard = [];
const power = { level: guess() };
const on = (tell) => heard.push(tell);
function guess() {
const asked = new URLSearchParams(location.search).get('quality');
if (asked === 'still' || calm.matches) return 'still';
if (asked) return asked === 'low' ? 'light' : 'full';
if (root.dataset.level) return root.dataset.level;
if (root.hasAttribute('data-low-power')) return 'light';
return navigator.connection?.saveData || navigator.deviceMemory <= 2 ? 'light' : 'full';
}
function lighter(to) {
if (to === power.level) return;
power.level = to;
root.dataset.level = to;
for (const tell of heard) tell(to);
}
calm.addEventListener('change', () => lighter(guess()));
let gaps = [];
let failed = [];
function drawn(gap) {
if (gap > 300) return; // the tab was away, or the page was busy with something else once
gaps.push(gap);
if (gaps.reduce((a, b) => a + b, 0) < 500) return;
const middle = gaps.sort((a, b) => a - b)[gaps.length >> 1];
gaps = [];
failed = [...failed, middle > LATE[power.level]].slice(-4);
if (failed.filter(Boolean).length < 3) return;
failed = [];
lighter(power.level === 'full' ? 'light' : 'still');
}
const strip = document.querySelector('.slice');
function clock(step, target = null, hush = null) {
let frame = 0;
let last = 0;
let seen = !target;
let awake = true;
const tick = (now) => {
frame = 0;
const gap = now - last;
if (gap >= (power.level === 'light' ? 30 : 12)) {
if (last) drawn(gap);
const go = step(Math.min(0.1, last ? gap / 1000 : 1 / 60), now / 1000);
last = now;
if (go === false) {
awake = false;
last = 0;
return;
}
}
ask();
};
const ask = () => {
if (!frame && seen && awake && !document.hidden && power.level !== 'still')
frame = requestAnimationFrame(tick);
};
const rest = () => {
cancelAnimationFrame(frame);
frame = 0;
last = 0;
};
document.addEventListener('visibilitychange', () => (document.hidden ? rest() : ask()));
if (target)
new IntersectionObserver(([entry]) => {
seen = entry.isIntersecting;
if (seen) ask();
else rest();
}).observe(target);
else if (strip) {
const look = () => {
const r = strip.getBoundingClientRect();
if (seen === (r.top > 0 || r.bottom < innerHeight)) return;
seen = !seen;
if (seen) ask();
else {
rest();
hush?.();
}
};
addEventListener('scroll', look, { passive: true });
addEventListener('resize', look);
}
on((now) => (now === 'still' ? rest() : ask()));
ask();
return {
wake() {
awake = true;
ask();
},
get rests() {
return !frame;
},
};
}
const scroll = { y: scrollY, speed: 0 };
function scrolled(dt) {
const y = scrollY;
const now = (y - scroll.y) / innerHeight / Math.max(dt, 1 / 120);
scroll.speed += (Math.max(-6, Math.min(6, now)) - scroll.speed) * Math.min(1, dt * 12);
if (Math.abs(scroll.speed) < 0.002) scroll.speed = 0;
scroll.y = y;
return scroll;
}
function taps(tell, target = document) {
let down = null;
let last = -1e4;
const told = (e) => {
if (e.target.closest?.('a, button, summary, input, label, [role="button"], .slice')) return;
if (String(getSelection() ?? '')) return;
last = performance.now();
tell(e.clientX, e.clientY, e);
};
target.addEventListener(
'pointerdown',
(e) => (down = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, at: performance.now() } : null),
);
target.addEventListener('pointercancel', () => (down = null));
target.addEventListener('pointerup', (e) => {
if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && performance.now() - down.at < 600)
told(e);
down = null;
});
target.addEventListener('click', (e) => performance.now() - last > 900 && !window.PointerEvent && told(e));
}
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect)
CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
this.rect(x, y, w, h);
};
function surface(canvas, wide, high, most = 3e6) {
const cap = power.level === 'full' ? most : 460000;
const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(cap / Math.max(1, wide * high)));
canvas.width = Math.max(1, Math.round(wide * ratio));
canvas.height = Math.max(1, Math.round(high * ratio));
const c = canvas.getContext('2d');
c.setTransform(ratio, 0, 0, ratio, 0, 0);
return { c, ratio };
}
const over = (canvas) => [
canvas.offsetWidth || document.documentElement.clientWidth,
Math.max(canvas.offsetHeight, innerHeight),
];
function layer(className, before = null) {
const canvas = document.createElement('canvas');
canvas.className = className;
canvas.setAttribute('aria-hidden', 'true');
if (before) before.before(canvas);
else document.body.append(canvas);
return canvas;
}
function box(el) {
const r = el.getBoundingClientRect();
return {
x: r.left + scrollX,
y: r.top + scrollY,
w: r.width,
h: r.height,
right: r.right + scrollX,
bottom: r.bottom + scrollY,
};
}
function shaped(tell) {
let wait = 0;
let was = '';
const look = () => {
clearTimeout(wait);
wait = setTimeout(() => {
const now = [innerWidth, document.body.scrollHeight].join();
if (now === was) return;
was = now;
tell();
}, 60);
};
addEventListener('resize', look);
new ResizeObserver(look).observe(document.body);
document.fonts?.ready.then(look);
was = [innerWidth, document.body.scrollHeight].join();
tell();
}
function letters(el) {
const out = [];
const split = (node) => {
for (const child of [...node.childNodes]) {
if (child.nodeType === 1) split(child);
if (child.nodeType !== 3) continue;
const parts = document.createDocumentFragment();
for (const word of child.data.split(/(\s+)/)) {
if (!word.trim()) {
parts.append(word ? ' ' : '');
continue;
}
const whole = document.createElement('x-word');
whole.className = 'whole'; // a word never breaks
for (const letter of word) {
const one = document.createElement('x-letter');
one.className = 'letter';
one.textContent = letter;
whole.append(one);
out.push(one);
}
parts.append(whole);
}
child.replaceWith(parts);
}
};
const says = el.textContent.replace(/\s+/g, ' ').trim();
const inner = document.createElement('x-all');
inner.setAttribute('aria-hidden', 'true');
inner.append(...el.childNodes);
split(inner);
const plain = document.createElement('x-said');
plain.className = 'said';
plain.textContent = says;
el.append(plain, inner);
return out;
}
return { power, on, strip, clock, scroll, scrolled, taps, surface, over, layer, box, shaped, letters };
})();
const m0 = (() => {
const { clamp, dice, mix } = m1;
const { box, clock, layer, letters, on, power, scroll, scrolled, shaped, strip, taps } = m2;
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
const wall = (x, y, w, h) => {
const [x0, x1] = [Math.max(0, Math.floor(x / cell)), Math.min(cols, Math.ceil((x + w) / cell))];
const [y0, y1] = [
Math.max(0, Math.floor(y / cell)),
Math.min(rows, Math.max(Math.floor(y / cell) + 1, Math.ceil((y + h) / cell))),
];
for (let j = y0; j < y1; j++) field.fill(WALL, j * cols + x0, j * cols + x1);
};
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
let sound = null;
function listen() {
const Sound = window.AudioContext ?? window.webkitAudioContext;
if (!Sound) return null;
const a = new Sound();
const noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate);
const d = noise.getChannelData(0);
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
return {  };
})();
} catch (wrong) {
document.documentElement.classList.remove('alive');
throw wrong;
}
})();
