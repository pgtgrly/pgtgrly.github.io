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
function crystal(c, r, cracked) {
const [t, b, l, q, m] = [
[0, -r],
[0, r * 1.15],
[-r * 0.8, -r * 0.06],
[r * 0.8, -r * 0.06],
[0, r * 0.12],
];
for (const [ink, ...points] of [
['#f0fff5', t, m, l],
['#bff9df', t, q, m],
['#52b5ac', m, q, b],
['#79ddc1', l, m, b],
]) {
c.beginPath();
for (const at of points) c.lineTo(...at);
c.closePath();
c.fillStyle = ink;
c.fill();
}
if (!cracked) return;
c.beginPath();
for (const at of [
[-0.5, -0.4],
[-0.1, -0.05],
[-0.2, 0.3],
[0.35, 0.55],
])
c.lineTo(at[0] * r, at[1] * r);
c.lineWidth = Math.max(1.2, r * 0.12);
c.strokeStyle = '#06211f';
c.stroke();
}
return { crystal };
})();
const m3 = (() => {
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
const { clamp, dice, mix, smooth, turn } = m1;
const { crystal } = m2;
const { box, clock, layer, letters, on, over, power, scroll, scrolled, shaped, surface, taps, } = m3;
const SLOW = 0.95; // of the ring's width, each second, at the first catch
const FASTER = 0.045; // with each catch, up to
const FAST = 1.5;
const BEND = 1.1; // radians: as far as a catch near the edge of the crescent turns the line
const DASH = 1500; // points a second: the crescent waits until it has to be this quick
const TAIL = 15;
const BLAST = 1250; // points a second
const OPENS = 0.68; // of the screen: a section that comes this high is open, ball or no ball
const [MINT, DEEP, PALE, AMBER] = ['#a4f5dc', '#52b5ac', '#f0fff5', '#ffcf89'];
const roll = dice(23);
const $ = (q, from = document) => from.querySelector(q);
const canvas = layer('arena');
let c;
let ratio = 1;
let [W, H] = [innerWidth, innerHeight]; // the window. Its height changes when a phone's bars come and go
let tall = H; // and how high the canvas is
let phone = false;
let time = 0;
const ring = { x: 0, y: 0, a: 1, b: 1, n: 2 }; // |x / a|^n + |y / b|^n = 1: a circle, or the edge of the screen
const pair = (x, y, at) => ({
x,
y,
vx: 1,
vy: 0,
r: 8,
at,
push: 0,
rally: 0,
tail: [],
meet: null,
fresh: 0,
});
const pairs = [pair(0, 0, 1.2)];
let long = 60;
let rested = 0;
let flash = 0;
let blast = null;
let shards = [];
let stages = [];
let plates = [];
let gems = [];
const titles = letters($('.hero h1')).map((el) => ({
el,
hits: 0,
jolt: 0,
dx: 0,
dy: 0,
gone: 0,
is: 'letter',
}));
const far = (t) => {
const [p, q] = [Math.abs(Math.cos(t)) / ring.a, Math.abs(Math.sin(t)) / ring.b];
return (p ** ring.n + q ** ring.n) ** (-1 / ring.n);
};
const spot = (t, less = 0) => {
const r = far(t) - less;
return [ring.x + Math.cos(t) * r, ring.y + Math.sin(t) * r];
};
const outside = (x, y) => {
const [a, b] = [ring.a - 13, ring.b - 13];
return Math.abs((x - ring.x) / a) ** ring.n + Math.abs((y - ring.y) / b) ** ring.n > 1;
};
const inward = (x, y) => {
const [dx, dy] = [x - ring.x, y - ring.y];
const gx = (Math.sign(dx) * (Math.abs(dx) / ring.a) ** (ring.n - 1)) / ring.a;
const gy = (Math.sign(dy) * (Math.abs(dy) / ring.b) ** (ring.n - 1)) / ring.b;
return Math.atan2(-gy, -gx);
};
function frameNow() {
H = innerHeight;
const y = scrollY;
const [first, last] = stages;
const edge = { x: W / 2, y: H / 2, a: W / 2 - 3, b: H / 2 - 3, n: phone ? 9 : 11 };
const [open, close] = [
smooth((y - first.y * 0.25) / (H * 0.62)),
last ? smooth((y + H - (last.y - last.r) - H * 0.25) / last.way) : 0,
];
const circle = close > 0 ? last : first;
const t = power.level === 'still' ? 0 : close > 0 ? 1 - close : open;
const e = { x: circle.x, y: circle.y - y, a: circle.r, b: circle.r, n: 2 };
for (const k in ring) ring[k] = mix(e[k], edge[k], t);
ring.n = mix(2, edge.n, t ** 2.2);
return t;
}
function things() {
const out = [];
const top = scrollY;
for (const l of titles)
if (!l.gone && l.y - top > -40 && l.y - top < H + 40) out.push({ of: l, x: l.x, y: l.y - top, r: l.r });
for (const g of gems)
if (g.grown > 0.8 && g.y - top > 0 && g.y - top < H) out.push({ of: g, x: g.x, y: g.y - top, r: g.r });
return out;
}
function hit(one, a) {
if (one.is === 'solid') return;
Object.assign(one, { jolt: 1, dx: Math.cos(a) * 5, dy: Math.sin(a) * 5 });
if (++one.hits >= 2) shatter(one, a);
}
function shatter(one, from, blown) {
one.hits = 0;
if (one.is === 'letter') {
if (!blown && titles.filter((l) => l.gone).length > 2) return;
one.gone = blown ? 0.3 - titles.indexOf(one) * 0.05 : 0.01;
burst(one.x, one.y, one.r * 1.1, from, 12, one.mint ? [MINT, DEEP, PALE] : [PALE, MINT, '#ffffff']);
return;
}
Object.assign(one, { grown: 0, wait: roll.between(2.5, 5) });
burst(one.x, one.y, one.r, from, 10, [MINT, DEEP, PALE]);
const set = gems.filter((g) => g.set === one.set);
if (set.length < 4 || set.some((g) => g.grown)) return;
flash = 1;
for (const g of set) g.wait = 0.8;
}
function burst(x, y, r, from, many, inks) {
for (let k = 0; k < many; k++) {
const a = from + roll.between(-1.5, 1.5);
const v = roll.between(60, 420);
const s = r * roll.between(0.25, 0.7);
shards.push({
x: x + roll.between(-r, r) * 0.5,
y: y + roll.between(-r, r) * 0.5,
vx: Math.cos(a) * v,
vy: Math.sin(a) * v,
a: roll() * 6,
va: roll.between(-12, 12),
p: [0, -s, s * 0.6, s * 0.4, -s * 0.5, s * 0.6],
ink: inks[k % inks.length],
life: 1,
long: roll.between(0.5, 0.9),
});
}
}
function slab(el) {
const b = box(el);
const p = {
el,
x: b.x - 10,
y: b.y - 4,
w: b.w + 20,
h: b.h + 8,
open: false,
cut: [],
adds: /Add balls/.test(el.textContent),
};
const cols = Math.max(2, Math.round(p.w / 105));
const rows = Math.max(2, Math.round(p.h / 90));
const at = (i, j) => {
const side = i === 0 || i === cols;
const end = j === 0 || j === rows;
return [
((i + (side ? 0 : roll.between(-0.32, 0.32))) / cols) * p.w,
((j + (end ? 0 : roll.between(-0.32, 0.32))) / rows) * p.h,
];
};
const grid = Array.from({ length: rows + 1 }, (_, j) =>
Array.from({ length: cols + 1 }, (_, i) => at(i, j)),
);
for (let j = 0; j < rows; j++)
for (let i = 0; i < cols; i++) {
const [q, r, s, t] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
const flip = roll() < 0.5;
for (const tri of flip
? [
[q, r, s],
[q, s, t],
]
: [
[q, r, t],
[r, s, t],
])
p.cut.push({ tri, tone: facet(roll()) });
}
return p;
}
const facet = (v) =>
v > 0.93
? '#a4f5dc'
: v > 0.84
? '#4fa89f'
: `rgb(${Math.round(mix(8, 26, v))}, ${Math.round(mix(44, 96, v))}, ${Math.round(mix(50, 98, v))})`;
function breaks(p, x, y) {
if (p.open) return;
p.open = true;
if (p.adds) split();
for (const f of p.cut) {
const mx = p.x + (f.tri[0][0] + f.tri[1][0] + f.tri[2][0]) / 3;
const my = p.y + (f.tri[0][1] + f.tri[1][1] + f.tri[2][1]) / 3;
const a = Math.atan2(my - y, mx - x);
const d = Math.hypot(mx - x, my - y);
const v = 160 + 26000 / (d + 60) + roll.between(0, 130);
shards.push({
x: mx,
y: my,
vx: Math.cos(a) * v,
vy: Math.sin(a) * v - 60,
a: 0,
va: roll.between(-7, 7),
p: f.tri.flatMap(([px, py]) => [p.x + px - mx, p.y + py - my]),
ink: f.tone,
life: 1,
wait: d / 2600, // the break runs through it
long: roll.between(0.55, 1),
});
}
}
const busy = () => clamp(1.6 - rested * 0.35);
const pace = (b) =>
clamp(Math.min(ring.a, ring.b) * 2, 330, 900) *
Math.min(FAST, SLOW + b.rally * FASTER) *
mix(0.4, 1, busy()) *
(1 + b.fresh * 0.8);
function look(b) {
let { x, y } = b;
const v = Math.hypot(b.vx, b.vy) || 1;
let way = 0;
const go = 14;
while (way < 3000 && !outside(x, y)) {
x += (b.vx / v) * go;
y += (b.vy / v) * go;
way += go;
}
b.meet = { at: Math.atan2(y - ring.y, x - ring.x), way };
}
function fly(b, all, dt) {
const v = pace(b);
const now = Math.hypot(b.vx, b.vy) || 1;
b.vx *= v / now;
b.vy *= v / now;
b.tail.unshift([b.x, b.y + scrollY]);
if (b.tail.length > TAIL) b.tail.pop();
const parts = Math.max(1, Math.ceil((v * dt) / 7));
for (let k = 0; k < parts; k++) {
b.x += (b.vx * dt) / parts;
b.y += (b.vy * dt) / parts;
for (const one of all) {
const [dx, dy] = [b.x - one.x, b.y - one.y];
const d = Math.hypot(dx, dy) || 1;
const into = (b.vx * dx + b.vy * dy) / d;
if (d > one.r + b.r || into >= 0) continue;
b.vx -= (2 * into * dx) / d;
b.vy -= (2 * into * dy) / d;
hit(one.of, Math.atan2(-dy, -dx));
break;
}
for (const p of plates)
if (!p.open && b.x > p.x && b.x < p.x + p.w && b.y + scrollY > p.y && b.y + scrollY < p.y + p.h) {
breaks(p, b.x, b.y + scrollY);
b.vy *= -1;
}
if (outside(b.x, b.y)) {
caught(b, all);
break;
}
}
}
function caught(b, all) {
let a = Math.atan2(b.y - ring.y, b.x - ring.x);
let r = far(a) - b.r - 6;
while (r > 0 && outside(ring.x + Math.cos(a) * r, ring.y + Math.sin(a) * r)) r -= 2;
[b.x, b.y] = [ring.x + Math.cos(a) * r, ring.y + Math.sin(a) * r];
const straight = inward(b.x, b.y);
const next = plates.find((p) => !p.open && p.y - scrollY < H * 0.95 && p.y + p.h - scrollY > 0);
const goals = next
? [[next.x + next.w * roll.between(0.2, 0.8), Math.min(H - 20, next.y - scrollY + next.h * 0.4)]]
: all.filter((o) => o.of.is !== 'solid').map((o) => [o.x, o.y]);
if (!next && b.rally % 3 === 1)
goals.splice(0, goals.length, ...[-1, 1].map((s) => [ring.x + s * ring.a * 0.94, ring.y]));
const near = goals
.map(([x, y]) => turn(Math.atan2(y - b.y, x - b.x) - straight))
.filter((d) => Math.abs(d) < BEND);
const bend = near.length
? near[Math.floor(roll() * near.length)] + roll.between(-0.05, 0.05)
: roll.between(-0.75, 0.75);
a = straight + bend;
const v = pace(b);
Object.assign(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, push: 1 });
b.rally++;
}
function steer(b, dt) {
look(b);
const left = b.meet.way / pace(b);
const to = turn(b.meet.at - b.at);
const need = Math.abs(to * far(b.at)) / Math.max(left, dt);
if (left < dt * 1.5) b.at += to;
else if (need > DASH) b.at += (to / left) * dt;
else b.at += clamp(scroll.speed * Math.PI, -5, 5) * dt + clamp(to, -0.9, 0.9) * dt; // half a turn for a screen
b.at = turn(b.at);
b.push *= Math.exp(-dt * 9);
b.fresh *= Math.exp(-dt * 1.6);
}
function split() {
const [b] = pairs;
if (pairs.length > 1 || power.level !== 'full') return;
for (const s of [-1, 1]) {
const more = pair(b.x, b.y, b.at + s * 2.1);
const a = Math.atan2(b.vy, b.vx) + s * 0.7;
pairs.push(
Object.assign(more, { vx: Math.cos(a) * 500, vy: Math.sin(a) * 500, r: b.r * 0.85, fresh: 1 }),
);
}
}
function goBlast(x, y) {
blast = { x, y: y + scrollY, reach: 0, met: new Set() };
flash = 0.6;
}
function spread(all, dt) {
if (!blast) return;
blast.reach += BLAST * dt;
const y0 = blast.y - scrollY;
const reached = (x, y, what) => {
if (blast.met.has(what) || Math.hypot(x - blast.x, y - y0) > blast.reach) return false;
return !!blast.met.add(what);
};
for (const one of all)
if (one.of.is !== 'solid' && reached(one.x, one.y, one.of))
shatter(one.of, Math.atan2(one.y - y0, one.x - blast.x), true);
for (const b of pairs)
if (reached(b.x, b.y, b)) {
const a = Math.atan2(b.y - y0, b.x - blast.x);
Object.assign(b, { vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, fresh: 1 });
}
for (const p of plates) {
const [x, y] = [clamp(blast.x, p.x, p.x + p.w), clamp(blast.y, p.y, p.y + p.h)];
if (!p.open && p.y - scrollY < H && reached(x, y - scrollY, p)) breaks(p, blast.x, blast.y);
}
if (blast.reach > Math.hypot(W, H) * 1.1) blast = null;
}
function step(dt, now) {
time = now;
scrolled(dt);
rested = Math.abs(scroll.speed) > 0.05 || scrollY < H * 0.3 ? 0 : rested + dt;
frameNow();
const all = things();
for (const b of pairs) {
if (outside(b.x, b.y)) caught(b, all);
steer(b, dt);
fly(b, all, dt);
}
spread(all, dt);
for (const p of plates)
if (!p.open && p.y + Math.min(p.h * 0.5, 120) - scrollY < H * OPENS)
breaks(
p,
p.x + p.w * 0.5 + clamp(pairs[0].x - p.x - p.w * 0.5, -p.w / 2, p.w / 2),
clamp(pairs[0].y + scrollY, p.y, p.y + p.h),
);
flash *= Math.exp(-dt * 3);
for (const s of shards) {
if (s.wait > 0) {
s.wait -= dt;
continue;
}
s.life -= dt / s.long;
s.x += s.vx * dt;
s.y += s.vy * dt;
s.vy += 500 * dt;
s.a += s.va * dt;
}
shards = shards.filter((s) => s.life > 0);
for (const g of gems) {
g.jolt *= Math.exp(-dt * 9);
if (g.wait > 0) g.wait -= dt;
else g.grown = Math.min(1, g.grown + dt * 3);
}
for (const l of titles) {
l.jolt *= Math.exp(-dt * 8);
if (l.gone) l.gone += dt;
const back = l.gone > 1.1 ? (l.gone - 1.1) / 0.45 : 0;
if (back >= 1) l.gone = 0;
const size = l.gone
? back
? smooth(back) * (1 + Math.sin(back * Math.PI) * 0.35)
: 0
: 1 + l.jolt * 0.14;
const says =
size === 1 || (l.jolt < 0.01 && !l.gone)
? ''
: `translate(${(l.dx * l.jolt).toFixed(1)}px, ${(l.dy * l.jolt).toFixed(1)}px) rotate(${(l.jolt * 0.16 * Math.sign(l.dx || 1)).toFixed(3)}rad) scale(${size.toFixed(3)})`;
if (says !== l.says) l.el.style.transform = l.says = says;
}
picture();
}
function gemAt(x, y, r, jolt, cracked) {
c.save();
c.translate(x, y);
c.rotate(jolt * 0.4);
c.scale(1 + jolt * 0.2, 1 + jolt * 0.2);
crystal(c, r, cracked);
c.restore();
}
function picture() {
const top = scrollY;
c.setTransform(ratio, 0, 0, ratio, 0, 0);
c.clearRect(0, 0, W, tall);
c.beginPath();
for (let i = 0; i <= 96; i++) {
const [q, w] = [Math.cos((i / 48) * Math.PI), Math.sin((i / 48) * Math.PI)];
const [x, y] = [
ring.x + ring.a * Math.sign(q) * Math.abs(q) ** (2 / ring.n),
ring.y + ring.b * Math.sign(w) * Math.abs(w) ** (2 / ring.n),
];
if (i) c.lineTo(x, y);
else c.moveTo(x, y);
}
c.lineWidth = 1.5 + flash * 5;
c.strokeStyle = `rgba(164, 245, 220, ${0.3 + flash * 0.7})`;
c.stroke();
c.setTransform(ratio, 0, 0, ratio, 0, -top * ratio);
c.lineJoin = 'round';
for (const p of plates) {
if (p.open || p.y > top + H || p.y + p.h < top) continue;
const shine = ((time * 0.22 + p.y * 0.001) % 1.6) * (p.w + 200) - 100;
for (const f of p.cut) {
c.beginPath();
f.tri.forEach(([x, y], i) => (i ? c.lineTo(p.x + x, p.y + y) : c.moveTo(p.x + x, p.y + y)));
c.closePath();
const mid = (f.tri[0][0] + f.tri[1][0] + f.tri[2][0]) / 3;
c.fillStyle = f.tone;
c.fill();
const lit = clamp(1 - Math.abs(mid - shine) / 70);
if (lit > 0) {
c.fillStyle = `rgba(130, 235, 210, ${lit * 0.4})`;
c.fill();
}
const low = p.y + (f.tri[0][1] + f.tri[1][1] + f.tri[2][1]) / 3 - top;
for (const b of pairs) {
const warm = clamp(1 - Math.hypot(p.x + mid - b.x, low - b.y) / 190);
if (!warm) continue;
c.fillStyle = `rgba(255, 207, 137, ${warm * 0.55})`;
c.fill();
}
c.lineWidth = 1;
c.strokeStyle = 'rgba(196, 255, 234, .38)';
c.stroke();
}
}
for (const g of gems)
if (g.is === 'gem' && g.grown > 0 && g.y > top - 30 && g.y < top + H + 30)
gemAt(g.x + g.dx * g.jolt, g.y + g.dy * g.jolt, g.r * smooth(g.grown), g.jolt, g.hits);
for (const s of shards) {
c.save();
c.translate(s.x, s.y);
c.rotate(s.a);
c.globalAlpha = clamp(s.life * 1.6);
c.beginPath();
c.moveTo(s.p[0], s.p[1]);
c.lineTo(s.p[2], s.p[3]);
c.lineTo(s.p[4], s.p[5]);
c.closePath();
c.fillStyle = s.ink;
c.fill();
if (s.wait === undefined || s.wait <= 0) {
c.lineWidth = 1;
c.strokeStyle = 'rgba(214, 255, 240, .5)';
c.stroke();
}
c.restore();
}
for (const b of pairs)
for (let i = b.tail.length - 1; i > 0; i--) {
c.beginPath();
c.arc(b.tail[i][0], b.tail[i][1], b.r * (1 - i / TAIL) * 0.9, 0, 7);
c.fillStyle = `rgba(255, 207, 137, ${0.3 * (1 - i / TAIL)})`;
c.fill();
}
c.setTransform(ratio, 0, 0, ratio, 0, 0);
if (blast) {
const t = clamp(1 - blast.reach / Math.hypot(W, H));
for (const [less, wide, ink] of [
[0, 5, `rgba(255, 215, 138, ${t})`],
[16, 12, `rgba(164, 245, 220, ${t * 0.35})`],
]) {
c.beginPath();
c.arc(blast.x, blast.y - top, Math.max(0, blast.reach - less), 0, 7);
c.lineWidth = wide * t;
c.strokeStyle = ink;
c.stroke();
}
}
c.globalAlpha = mix(0.5, 1, busy());
for (const b of pairs) {
const wide = b.r * 5 * (1 + b.fresh);
const glow = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, wide);
glow.addColorStop(0, 'rgba(255, 207, 137, .45)');
glow.addColorStop(1, 'rgba(255, 207, 137, 0)');
c.fillStyle = glow;
c.fillRect(b.x - wide, b.y - wide, wide * 2, wide * 2);
for (const [off, r, ink] of [
[0, 1, AMBER],
[-0.25, 0.36, '#fff2cc'],
]) {
c.beginPath();
c.arc(b.x + off * b.r, b.y + off * b.r, b.r * r, 0, 7);
c.fillStyle = ink;
c.fill();
}
crescent(b);
}
c.globalAlpha = 1;
}
function crescent(b) {
const many = 22;
const out = [];
const inner = [];
let t = b.at;
const stride = (long * 2) / many;
for (let i = 0; i < many / 2; i++) t -= stride / along(t);
for (let i = 0; i <= many; i++) {
const u = (i / many) * 2 - 1;
const thick = (phone ? 11 : 15) * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + b.push * 4;
out.push(spot(t, 1.5));
inner.unshift(spot(t, 1.5 + thick));
t += stride / along(t);
}
c.beginPath();
[...out, ...inner].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
c.closePath();
c.fillStyle = b.push > 0.3 ? PALE : MINT;
c.fill();
c.lineWidth = 2;
c.strokeStyle = '#d8fff0';
c.stroke();
}
function along(t) {
const [a, b] = [spot(t - 0.02), spot(t + 0.02)];
return Math.max(30, Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04);
}
function measure() {
[W, H] = [document.documentElement.clientWidth || innerWidth, innerHeight];
phone = W <= 860;
for (const l of titles) l.el.style.transform = l.says = '';
const mark = box($('.ring'));
const end = box($('.finish'));
stages = [
{ x: mark.x + mark.w / 2, y: mark.y + mark.h / 2, r: mark.w / 2 - 6 },
{ x: end.x + end.w / 2, y: end.y + end.h / 2, r: Math.min(end.w, end.h) / 2 - 8 },
];
for (const l of titles) {
const b = box(l.el);
Object.assign(l, {
x: b.x + b.w / 2,
y: b.y + b.h * 0.52,
r: Math.max(5, Math.min(b.w, b.h) * 0.42),
mint: !!l.el.closest('em'),
});
}
stages[1].way = Math.min(
H * 0.55,
(document.documentElement.scrollHeight - (stages[1].y - stages[1].r) - H * 0.25) * 0.85,
);
for (const [i, b] of pairs.entries()) b.r = (phone ? 7 : 9) * (i ? 0.85 : 1);
long = phone ? 46 : 74;
const open = new Set(plates.filter((p) => p.open).map((p) => p.el));
plates =
power.level === 'still' ? [] : [...document.querySelectorAll('.feature, .loop-step, .callout')].map(slab);
for (const p of plates) p.open = open.has(p.el) || p.y + p.h < scrollY;
gems = [];
const gem = (x, y, r, set) =>
gems.push({ x, y, r, set, is: 'gem', grown: 1, wait: 0, hits: 0, jolt: 0, dx: 0, dy: 0 });
const [one, two] = stages;
for (const k of [-1, 0, 1])
for (const s of [-1, 1])
gem(
one.x + k * one.r * 0.36,
one.y + s * one.r * (s < 0 ? (k ? 0.52 : 0.66) : k ? 0.6 : 0.74),
one.r * 0.082,
1,
);
for (const s of [-1, 1])
for (let k = -2; k <= 2; k++)
gem(
two.x + Math.sin(k * 0.46) * two.r * 0.68,
two.y + s * Math.cos(k * 0.46) * two.r * 0.68,
two.r * 0.075,
2,
);
for (const el of document.querySelectorAll('.questions > div')) {
const b = box(el);
gem(phone ? b.right - 14 : b.x + b.w * 0.4 - 30, b.y + 42, phone ? 9 : 12, 3);
}
const btn = box($('.finish .button'));
for (let x = btn.x + btn.h / 2; x <= btn.right - btn.h / 2 + 1; x += Math.max(12, (btn.w - btn.h) / 6))
gems.push({
x,
y: btn.y + btn.h / 2,
r: btn.h / 2,
is: 'solid',
set: 9,
grown: 1,
wait: 0,
hits: 0,
jolt: 0,
dx: 0,
dy: 0,
});
paint();
}
function paint() {
tall = over(canvas)[1];
({ c, ratio } = surface(canvas, W, tall));
frameNow();
const [b] = pairs;
if (outside(b.x, b.y))
Object.assign(b, { x: ring.x + ring.a * 0.1, y: ring.y + ring.b * 0.78, at: Math.atan2(0.78, 0.1) });
if (power.level === 'still') picture();
}
shaped(measure);
on(() => (measure(), 0));
caught(pairs[0], things());
addEventListener('scroll', () => power.level === 'still' && (frameNow(), picture()), { passive: true });
document.addEventListener('focusin', (e) => {
for (const p of plates) if (p.el.contains(e.target)) breaks(p, p.x + p.w / 2, p.y + p.h / 2);
});
clock(step);
taps((x, y) => power.level !== 'still' && goBlast(x, y));
return {  };
})();
} catch (wrong) {
document.documentElement.classList.remove('alive');
throw wrong;
}
})();
