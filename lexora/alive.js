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
return navigator.connection?.saveData || navigator.deviceMemory <= 4 ? 'light' : 'full';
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
const { clamp, dice, mix, smooth } = m1;
const { box, clock, on, power, shaped, surface, taps } = m2;
const SAYS = {
mnemonic: 'a memory tip',
etymology: 'where a word comes from',
adaptive: 'changes with your answers',
isolation: 'apart from everything else',
curated: 'chosen with care',
};
const PLACES = [
['.hero', 'before', 'mnemonic'],
['.study-overview', 'after', 'etymology', 'mnemonic'],
['#practice', 'after', 'adaptive', 'etymology'],
['#guides', 'after', 'isolation', 'adaptive', 'mnemonic'],
['.download', 'after', 'curated', 'isolation', 'etymology'],
['#questions', 'after', 'mnemonic', 'etymology', 'adaptive', 'isolation', 'curated'],
];
const WEIGHT = [0, 300, 500, 720, 900];
const HOLD = [0, 1.5, 3.2];
const FADE = [0, 2.6, 4.4];
const AGAIN = 1.1; // seconds, after it has gone, if somebody is still here
const FLY = 0.72;
const APART = 0.05; // between one letter and the next
const SPAN = [0, 1, 2.2, 4.4, 8]; // how long the line is, for each time
const roll = dice(41);
const met = Object.fromEntries(Object.keys(SAYS).map((word) => [word, 0]));
const make = (name, className, parent, text) => {
const el = document.createElement(name);
if (className) el.className = className;
if (text) el.textContent = text;
parent?.append(el);
return el;
};
const rows = [];
const turns = {};
for (const [near, side, ...words] of PLACES) {
const spot = make(
'div',
`container again${side === 'before' ? ' first' : ''}${words.length === 5 ? ' last' : ''}`,
);
spot.setAttribute('aria-hidden', 'true');
for (const word of words) {
const holder = make('div', 'row', spot);
const big = make('div', 'big', holder);
const all = [...word].map((letter) => ({
el: make('x-letter', 'letter', big, letter),
soft: 'aeiouy'.includes(letter),
seen: -1,
}));
const line = make('canvas', 'line', holder);
const says = make('div', 'says', holder, SAYS[word]);
turns[word] = (turns[word] ?? 0) + 1;
rows.push({
turn: turns[word],
word,
holder,
big,
says,
line,
all,
last: words.length === 5,
is: 'away',
t: 0,
n: 0,
weight: 0,
near: false,
});
}
if (words.length === 5) make('p', 'check', spot, 'Tap a word to check it.');
document.querySelector(near)[side](spot);
}
const found = Object.fromEntries(Object.keys(SAYS).map((word) => [word, []]));
for (const el of document.querySelectorAll('main p, main li')) {
if (el.closest('.again')) continue;
for (const node of [...el.childNodes]) {
if (node.nodeType !== 3) continue;
const parts = node.data.split(/\b((?:mnemonic|etymology|adaptive|isolation|curated)\w*)/i);
if (parts.length < 2) continue;
node.replaceWith(
...parts.map((part, i) => {
if (i % 2 === 0) return part;
const mark = make('x-met', 'met', null, part);
found[Object.keys(SAYS).find((word) => part.toLowerCase().startsWith(word))].push(mark);
return mark;
}),
);
}
}
function letters(word) {
const want = new Set(word);
const out = Object.fromEntries([...want].map((letter) => [letter, []]));
const range = document.createRange();
for (const el of document.querySelectorAll('main h1, main h2, main h3, main p, main li, .brand')) {
if (el.closest('.again')) continue;
const r = el.getBoundingClientRect();
if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
const size = parseFloat(getComputedStyle(el).fontSize) || 16;
for (const node of el.childNodes) {
if (node.nodeType !== 3) continue;
const from = Math.floor(roll() * 24);
for (let i = from; i < node.data.length; i++) {
const letter = node.data[i].toLowerCase();
if (!want.has(letter) || out[letter].length > 7) continue;
range.setStart(node, i);
range.setEnd(node, i + 1);
const at = range.getBoundingClientRect();
if (at.width && at.top > 0 && at.top < innerHeight)
out[letter].push({ x: at.left + at.width / 2, y: at.top + at.height / 2 + scrollY, size });
}
}
}
return out;
}
function call(row) {
met[row.word]++;
row.n = row.last ? 4 : Math.min(4, Math.max(met[row.word], 1));
Object.assign(row, { is: 'comes', t: 0, checked: false });
weigh(row, WEIGHT[row.n]);
const from = letters(row.word);
for (const [i, l] of row.all.entries()) {
const b = box(l.el);
const at = from[l.el.textContent][Math.floor(roll() * from[l.el.textContent].length)] ?? {
x: roll() * innerWidth,
y: scrollY + innerHeight * roll.between(0.6, 1.05),
size: 18,
};
Object.assign(l, {
dx: at.x - b.x - b.w / 2,
dy: at.y - b.y - b.h / 2,
s: clamp(at.size / row.size, 0.08, 0.6),
wait: i * APART + roll() * 0.08,
turns: roll.between(-0.9, 0.9),
bow: roll.between(-90, -30),
});
}
for (const mark of found[row.word]) mark.classList.add('lit');
}
function weigh(row, weight) {
weight = Math.round(weight / 20) * 20;
if (weight !== row.weight) row.big.style.fontWeight = row.weight = weight;
}
const put = (l, x, y, a, s, seen) => {
const says = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a.toFixed(3)}rad) scale(${s.toFixed(3)})`;
if (says !== l.says) l.el.style.transform = l.says = says;
seen = Math.round(seen * 50) / 50;
if (seen !== l.seen) l.el.style.opacity = l.seen = seen;
};
const tell = (row, much) => {
much = Math.round(much * 25) / 25;
if (much !== row.told) row.says.style.opacity = row.told = much;
};
const known = (row) => {
if (row.is === 'comes') return smooth(row.t / 0.8);
if (row.is === 'holds') return row.n >= 3 ? 1 : mix(1, 0.8, clamp(row.t / HOLD[row.n]));
if (row.is === 'goes') return mix(0.8, 0.16, smooth(row.t / FADE[row.n]));
return 0.16;
};
function play(row, dt) {
row.t += dt;
const { n, t } = row;
if (row.is === 'comes') {
let busy = false;
for (const l of row.all) {
const p = clamp((t - l.wait) / FLY);
if (p < 1) busy = true;
const e = 1 - (1 - p) ** 3;
const land = p > 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) * 0.05 : 0;
put(
l,
l.dx * (1 - e),
l.dy * (1 - e) + Math.sin(p * Math.PI) * l.bow,
l.turns * Math.sin(p * Math.PI),
mix(l.s, 1, e) + land,
p > 0 ? 1 : 0,
);
}
if (!row.last) tell(row, clamp((t - (n === 1 ? 0.9 : 2.1)) * 3));
if (!busy && t > (n === 1 ? 1.3 : 2.5)) Object.assign(row, { is: 'holds', t: 0 });
} else if (row.is === 'holds') {
if (n >= 3) return false;
if (t > HOLD[n]) Object.assign(row, { is: 'goes', t: 0 });
} else if (row.is === 'goes') {
const p = clamp(t / FADE[n]);
weigh(row, mix(WEIGHT[n], 100, smooth(p)));
for (const [i, l] of row.all.entries()) {
const q = clamp((p - (l.soft ? 0.3 : 0.45) - (i % 3) * 0.06) / 0.42);
put(
l,
0,
l.soft ? q * q * row.size * 0.22 : 0,
l.soft ? q * 0.12 * (i % 2 ? 1 : -1) : 0,
1,
mix(1, l.soft ? 0 : 0.24, q),
);
}
tell(row, 1 - clamp(p * 2.4));
if (p === 1) Object.assign(row, { is: 'gone', t: 0 });
} else if (row.is === 'gone') {
if (row.near && t > AGAIN) call(row);
return row.near;
} else if (row.is === 'thrown') {
const p = clamp(t / 0.34);
for (const l of row.all) put(l, l.fx * p, l.fy * p + 300 * p * p, l.turns * p, 1 - p * 0.4, 1 - p);
if (p === 1) call(row);
} else return false;
return true;
}
function toss(row) {
if (row.is === 'thrown') return;
for (const l of row.all)
Object.assign(l, {
fx: roll.between(-120, 120),
fy: roll.between(-190, -40),
turns: roll.between(-1.6, 1.6),
});
Object.assign(row, { is: 'thrown', t: 0 });
}
function line(row) {
const { c, w, h } = row;
if (!c) return;
const times = row.is === 'away' ? Math.min(3, met[row.word]) : row.n;
const now = Math.round(known(row) * 90);
const drawn = `${times},${now},${w}`;
if (drawn === row.drawn) return;
row.drawn = drawn;
c.clearRect(0, 0, w, h);
if (!times) return;
const y = (v) => h - 4 - v * (h - 9);
c.lineWidth = 2;
c.lineJoin = 'round';
c.strokeStyle = '#315d57';
c.beginPath();
c.moveTo(5, y(0));
const all = SPAN.reduce((a, b) => a + b) - 1;
let x = 5;
let [ex, ey] = [0, 0];
for (let k = 1; k <= times; k++) {
const live = k === times && row.is !== 'away';
const wide = (SPAN[k] / all) * (w - 10);
const low = k >= 3 ? 0.86 : 0.16;
const part = live
? k >= 3
? smooth((row.is === 'comes' ? row.t : 9) / 2.2)
: clamp((1 - known(row)) / 0.84)
: 1;
const top = live && row.is === 'comes' ? known(row) : 1;
c.lineTo(x, y(top));
for (let i = 1; i <= 12; i++) {
const u = (i / 12) * part;
[ex, ey] = [x + u * wide, y(top * (low + (1 - low) * Math.exp(-u * 3.2)) - low * Math.exp(-3.2) * u)];
c.lineTo(ex, ey);
}
x += wide;
}
c.stroke();
c.beginPath();
c.arc(ex, ey, 4, 0, 7);
c.fillStyle = '#95602e';
c.fill();
}
function step(dt) {
let busy = false;
for (const row of rows) {
const top = row.top - scrollY;
const low = top + row.high;
row.near = low > innerHeight * 0.06 && top < innerHeight * 0.8;
if (row.near && (row.is === 'away' || (row.is === 'gone' && row.t > 60))) call(row);
if ((low < -60 || top > innerHeight + 60) && row.is !== 'away' && row.n < 3) rest(row);
if (row.is !== 'away' && low > -60 && top < innerHeight + 60) {
if (play(row, dt)) busy = true;
line(row);
}
}
return busy;
}
function rest(row) {
Object.assign(row, { is: 'away', t: 0 });
weigh(row, 100);
for (const l of row.all) put(l, 0, 0, 0, 1, met[row.word] && !l.soft ? 0.16 : 0);
tell(row, 0);
line(row);
}
function measure() {
for (const row of rows) {
const c = row.line.getContext('2d');
const face = getComputedStyle(row.big).fontFamily || '"Lexora Fraunces"';
const wide = box(row.holder.parentNode).w;
const many = row.holder.parentNode.querySelectorAll('.row').length;
const high = innerHeight * (wide > 760 ? [0, 0.3, 0.2, 0.16, 0, 0.13][many] : 0.3);
c.setTransform(1, 0, 0, 1, 0, 0);
row.size = 90;
for (let k = 0; k < 3; k++) {
c.font = `900 ${row.size}px ${face}`;
const across = [...row.word].reduce((sum, letter) => sum + c.measureText(letter).width, 0);
row.size = Math.max(20, Math.floor(Math.min(((wide * 0.985) / across) * row.size, high)));
}
row.big.style.fontSize = `${row.size}px`;
}
for (const row of rows) {
const b = box(row.holder);
[row.top, row.high] = [b.y, b.h];
const at = box(row.line);
[row.w, row.h] = [at.w, at.h];
row.drawn = '';
row.c = at.w ? surface(row.line, at.w, at.h).c : null;
if (power.level === 'still') {
Object.assign(row, {
is: 'holds',
n: row.last ? 4 : row.turn,
t: 0,
});
weigh(row, WEIGHT[row.n]);
for (const l of row.all) put(l, 0, 0, 0, 1, 1);
tell(row, 1);
} else if (row.is === 'away') rest(row);
line(row);
}
}
shaped(measure);
on(measure);
document.fonts?.load?.('900 100px "Lexora Fraunces"').then(measure, () => {});
const time = clock(step);
addEventListener('scroll', time.wake, { passive: true });
taps((x, y) => {
if (power.level === 'still') return;
const here = rows.filter((row) => row.near && row.is !== 'away');
const how = (row) => Math.max(0, row.top - scrollY - y, y - (row.top - scrollY + row.high));
const row = here.sort((a, b) => how(a) - how(b))[0];
if (!row) return;
toss(row);
if (row.last) tell(row, 1);
time.wake();
});
return {  };
})();
} catch (wrong) {
document.documentElement.classList.remove('alive');
throw wrong;
}
})();
