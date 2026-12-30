/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
(() => {
'use strict';
try {
const m1 = (() => {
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
const m4 = (() => {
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
const m3 = (() => {
const { STEP, Toy, apart, clamp, mix, smooth } = m4;
const RUNNER = 0;
const COIN = 1;
const GATE = 2;
const HIGH = 1 / 14; // of the room: a figure in front
const DEEP = 6; // at the back he is 1 / (1 + DEEP) of that
const HORIZON = 0.07; // where the road would end, if it went on for ever
const CAMERA = 1.3; // the road is DEEP times this long, in heights of the room
const APART = 0.55; // of a figure: the distance they keep
const PACE = 0.2; // of the road, each second, when nobody scrolls
const PULL = 0.8; // seconds until all hang in the ball
const HANG = 0.8; // and how long it holds without another tap
const FLING = 1.6; // rooms a second
const AGAIN = 0.24; // of the road between one group and the next
const CROWDED = 0.3; // of their pace, where the road ends at your feet
const BIG = 0.64; // of the stop: here the magnet comes by itself
const COINS = 9;
const PANEL = 0.17; // a gate in front, in heights of the room
function after(text, n) {
const by = Number(String(text).slice(1)) || 0;
const how = String(text)[0];
if (how === '+') return n + by;
if (how === 'x' || how === '×') return n * by;
if (how === '-' || how === '−') return Math.max(1, n - by);
return how === '÷' || how === '/' ? Math.max(1, Math.floor(n / (by || 1))) : n;
}
const worse = (text) => (text[0] === '+' ? `−${Math.max(2, Math.round(Number(text.slice(1)) * 0.8))}` : '+2');
class Crowd extends Toy {
name = 'crowd';
constructor({ gates = ['+10', 'x3'], start = 3, ...options } = {}) {
const most = (options.level ?? 'full') === 'full' ? 240 - COINS - 4 : 90;
super({ ...options, most: most + COINS + 4 });
this.start = start;
this.people = most;
this.telling = 210; // three, thirteen and thirty-nine are all to be seen
this.gates = [].concat(
...gates.slice(0, 2).map((g, row) => {
const [good, bad] = Array.isArray(g) ? g : [String(g), worse(String(g))];
const far = gates.length > 1 ? [0.4, 0.13][row] : 0.25;
const side = row % 2 ? 1 : -1;
return [
{ text: good, good: true, side, far, row, lit: 0 },
{ text: bad, good: false, side: -side, far, row, lit: 0 },
];
}),
);
this.rows = this.gates.filter((g) => g.good);
const blank = () => new Float32Array(most);
Object.assign(this, {
x: blank(),
z: blank(),
ax: blank(),
ay: blank(),
avx: blank(),
avy: blank(),
spin: blank(),
size: blank(),
});
this.group = new Int16Array(most).fill(-1); // -1: nobody
this.groups = [];
this.pulling = 0;
this.flying = 0;
this.coins = Array.from({ length: COINS }, (_, i) => ({
side: this.roll.between(-0.9, 0.9),
far: 0.05 + i * 0.09,
back: 0,
life: 1,
}));
for (const far of [0.46, 0.7, 0.94]) this.send(far); // the first ones are at the gate within a second
}
fit(room) {
super.fit(room);
this.half = Math.min(this.wide * 0.46, 0.5); // half the road in front, in heights of the room
}
at(side, far, up = 0) {
const scale = 1 / (1 + DEEP * far);
return [
0.5 + (side * this.half * scale) / this.wide,
HORIZON + (1 - HORIZON) * scale - up * scale,
scale,
];
}
get whole() {
return this.rows.reduce((n, g) => after(g.text, n), this.start);
}
send(far = 1) {
const g = { far, says: this.start, row: 0, side: 0, n: 0, made: 0, left: 0 };
this.groups.push(g);
for (let i = 0; i < this.start; i++)
this.add(g, this.roll.between(-0.05, 0.05), far * DEEP * CAMERA + this.roll.between(0, 0.09));
g.side = this.rows.length ? -this.rows[0].side : 0; // they set out for the wrong one
}
add(g, x, z) {
const i = this.group.indexOf(-1);
if (i < 0) return -1;
this.group[i] = this.groups.indexOf(g);
this.x[i] = x;
this.z[i] = z;
this.size[i] = 0;
g.n++;
return i;
}
tap(x, y) {
if (this.pulling && this.pulling < PULL + HANG)
this.pulling = Math.max(this.pulling, PULL + HANG); // let go
else this.pull(x, y);
}
pull(x, y) {
this.pulling = STEP;
this.flying = 0;
this.force = { what: 'magnet', x, y: clamp(y, 0.16, 0.8), reach: 0.9, power: 0 };
this.say('pull', x, y, 1);
for (let i = 0; i < this.people; i++) {
if (this.group[i] < 0) continue;
const [sx, sy, scale] = this.at(this.x[i] / this.half, this.z[i] / (DEEP * CAMERA));
this.ax[i] = sx * this.wide;
this.ay[i] = sy - HIGH * scale * 0.5;
this.avx[i] = this.avy[i] = 0;
this.spin[i] = 0;
}
}
tick() {
if (this.progress < 0.3) this.done = false;
if (this.progress >= BIG && this.progress < 0.95 && !this.done && !this.pulling) {
this.done = true;
this.pull(0.5, 0.42);
}
if (this.pulling) this.hang();
else if (this.flying) this.fly();
else this.run();
for (const g of this.gates) g.lit *= 0.9;
this.draw();
}
run() {
const long = DEEP * CAMERA;
const pace = Math.max(0.05, PACE + this.speed * 0.3) * long * STEP;
for (const g of this.groups) {
let sum = 0;
for (let i = 0; i < this.people; i++) if (this.groups[this.group[i]] === g) sum += this.z[i];
g.z = g.n ? sum / g.n : -9;
const gate = this.rows[g.row];
const away = gate ? g.z / long - gate.far : 1;
const goal = !gate
? 0
: away < 0.075
? gate.side * 0.5
: -gate.side * 0.45 * smooth((0.35 - away) / 0.2);
g.side += (goal - g.side) * (away < 0.075 ? 0.3 : 0.08);
}
for (let i = 0; i < this.people; i++) {
const g = this.groups[this.group[i]];
if (!g) continue;
const before = this.z[i] / long;
const behind = this.z[i] - g.z;
const front = this.rows[g.row] ? 1 : mix(CROWDED, 1, clamp(before / 0.12)); // in front they pile up
this.z[i] -= pace * front * clamp(1 + behind * 1.2, 0.6, 1.6);
const room = Math.min(0.03 + g.n * 0.009, this.half * 0.92);
const lane = (((i * 0.618) % 1) * 2 - 1) * room;
const goal = clamp(g.side * this.half + lane, -this.half * 0.94, this.half * 0.94);
this.x[i] += (goal - this.x[i]) * (this.rows[g.row] ? 0.13 : 0.07);
this.size[i] = Math.min(1, this.size[i] + 0.16);
this.pass(i, g, before);
if (this.z[i] < -0.09 * long) this.leave(i, g); // out below the picture
}
apart(this.x, this.z, this.people, HIGH * APART, 0.7, (i) => this.group[i] >= 0);
const edge = this.half * 0.96;
for (let i = 0; i < this.people; i++) {
if (this.group[i] < 0) continue;
this.x[i] = clamp(this.x[i], -edge, edge);
this.squeeze(i);
}
const last = this.groups[this.groups.length - 1];
if (
(!last || last.z / long < 1 - AGAIN) &&
this.group.filter((g) => g < 0).length >= this.owed() + this.whole
)
this.send();
while (this.groups.length && !this.groups[0].n && this.groups[0].row >= this.rows.length) {
this.groups.shift();
for (let i = 0; i < this.people; i++) if (this.group[i] >= 0) this.group[i]--;
}
}
owed() {
let n = 0;
for (const g of this.groups)
n +=
this.rows.slice(g.row + (g.through ? 1 : 0)).reduce((k, gate) => after(gate.text, k), g.says) -
g.n -
(g.gone ?? 0);
return n;
}
squeeze(i) {
const body = HIGH * 0.3;
for (const gate of this.rows) {
const away = this.z[i] / (DEEP * CAMERA) - gate.far;
if (away < -0.035 || away > 0.045) continue;
const [a, b] = gate.side > 0 ? [body, this.half - body] : [body - this.half, -body];
this.x[i] = mix(clamp(this.x[i], a, b), this.x[i], away < 0.018 ? 0 : 0.55);
}
}
pass(i, g, before) {
const gate = this.rows[g.row];
if (!gate || before < gate.far || this.z[i] / (DEEP * CAMERA) >= gate.far) return;
const long = DEEP * CAMERA;
if (!g.through) {
g.through = 0;
g.from = g.says;
g.says = after(gate.text, g.from);
const [x, y] = this.at(gate.side * 0.5, gate.far);
this.say('gate', x, y, g.says);
}
g.through++;
gate.lit = 1;
const more = g.says - g.from;
const share = Math.round((more * g.through) / g.from) - Math.round((more * (g.through - 1)) / g.from);
for (let k = 0; k < share; k++) {
const x = clamp(
this.x[i] + this.roll.between(-0.1, 0.1),
Math.min(gate.side, 0) * this.half + 0.03,
Math.max(gate.side, 0) * this.half - 0.03,
);
this.add(g, x, gate.far * long - this.roll.between(0.002, 0.12));
}
for (let k = 0; k > share; k--) if (k === 0) this.leave(i, g, true);
if (g.through < g.from) return;
g.row++;
g.through = 0;
}
leave(i, g, taken = false) {
this.group[i] = -1;
this.drop(i);
g.n--;
if (!taken) g.gone = (g.gone ?? 0) + 1;
}
hang() {
const f = this.force;
this.pulling += STEP;
f.power = smooth(this.pulling / 0.2);
const mx = f.x * this.wide;
for (let i = 0; i < this.people; i++) {
if (this.group[i] < 0) continue;
const dx = mx - this.ax[i];
const dy = f.y - this.ay[i];
const d = Math.hypot(dx, dy) || 1e-3;
const force = Math.min(26, 3.4 / d) * f.power;
this.avx[i] = (this.avx[i] + (dx / d) * force * STEP) * 0.86;
this.avy[i] = (this.avy[i] + (dy / d) * force * STEP) * 0.86;
const late = smooth((this.pulling - 0.25) / (PULL - 0.25)) * 0.14;
this.ax[i] += this.avx[i] * STEP + dx * late;
this.ay[i] += this.avy[i] * STEP + dy * late;
this.spin[i] += (i % 2 ? 1 : -1) * Math.min(0.5, 0.06 / d) * f.power;
}
for (let k = 0; k < 2; k++)
apart(this.ax, this.ay, this.people, HIGH * 0.62, 0.8, (i) => this.group[i] >= 0);
if (this.pulling < PULL + HANG) return;
this.pulling = 0;
this.flying = STEP;
this.say('fling', f.x, f.y, 1);
this.force = { what: 'blast', x: f.x, y: f.y, reach: 0, power: 1 };
for (let i = 0; i < this.people; i++) {
if (this.group[i] < 0) continue;
const [tx, ty] = this.at(this.x[i] / this.half, this.z[i] / (DEEP * CAMERA));
this.avx[i] = this.ax[i];
this.avy[i] = this.ay[i];
this.size[i] = clamp(
Math.hypot(tx * this.wide - this.ax[i], ty - this.ay[i]) / FLING + 0.22,
0.32,
0.95,
); // seconds in the air
this.spin[i] = this.spin[i] % (2 * Math.PI);
}
}
fly() {
this.flying += STEP;
const f = this.force;
if (f) {
f.reach += FLING * STEP;
f.power = clamp(1 - f.reach / 1.3);
if (!f.power) this.force = null;
}
let up = 0;
for (let i = 0; i < this.people; i++) if (this.group[i] >= 0 && this.flying < this.size[i]) up++;
if (up) return;
this.flying = 0;
this.force = null;
this.size.fill(1);
this.say('land', 0.5, 0.8, 1);
}
draw() {
const long = DEEP * CAMERA;
for (let i = 0; i < this.people; i++) {
if (this.group[i] < 0) {
this.drop(i);
continue;
}
const side = this.x[i] / this.half;
const [x, y, scale] = this.at(side, this.z[i] / long);
const high = HIGH * scale;
if (this.pulling) {
const t = smooth(this.pulling / PULL);
this.put(
i,
this.ax[i],
this.ay[i],
this.spin[i],
mix(high, HIGH * 0.72, t),
RUNNER,
1,
this.avx[i],
this.avy[i],
);
} else if (this.flying && this.flying < this.size[i]) {
const t = this.flying / this.size[i];
const out = 1 - (1 - t) ** 1.6;
const px = mix(this.avx[i], x * this.wide, out);
const py = mix(this.avy[i], y - high / 2, out) - 0.5 * t * (1 - t);
this.put(
i,
px,
py,
mix(this.spin[i], 2 * Math.PI * (i % 2 ? 1 : -1), t),
mix(HIGH * 0.72, high, t),
RUNNER,
);
} else {
const lean = this.groups[this.group[i]] ? (this.groups[this.group[i]].side - side) * 0.12 : 0;
const bob = Math.abs(Math.sin(this.age * 9 + i * 1.7)) * 0.09;
this.put(
i,
x * this.wide,
y - high * (0.5 + bob),
clamp(lean, -0.2, 0.2),
high * (this.flying ? 1 : smooth(this.size[i])),
RUNNER,
1,
0,
0,
);
}
}
this.coins.forEach((c, k) => this.money(c, this.people + k));
this.gates.forEach((g, k) => {
const [x, y, scale] = this.at(g.side * 0.5, g.far);
g.wide = (this.half * scale * 0.94) / this.wide;
this.put(
this.people + COINS + k,
x * this.wide,
y - (PANEL * scale) / 2,
0,
PANEL * scale,
GATE,
g.lit,
);
});
}
money(c, slot) {
const [x, y, scale] = this.at(c.side, c.far);
const px = x * this.wide;
const py = y - HIGH * scale * 0.45;
const f = this.pulling ? this.force : null;
if (c.back > 0) {
if ((c.back -= STEP) <= 0) Object.assign(c, { life: 1, gone: 0, side: this.roll.between(-0.9, 0.9) });
return this.drop(slot);
}
if (f || c.gone) c.gone = Math.min(1, (c.gone ?? 0) + STEP * 1.8);
else
for (let i = 0; i < this.people && !c.gone; i++)
if (
this.group[i] >= 0 &&
Math.abs(this.z[i] / (DEEP * CAMERA) - c.far) < 0.012 &&
Math.abs(this.x[i] / this.half - c.side) < 0.1
)
c.gone = STEP;
const t = smooth(c.gone ?? 0);
if (t >= 1) c.back = this.roll.between(1.5, 4);
const to = f ? [f.x * this.wide, f.y] : [px, py - 0.16 * scale];
this.put(
slot,
mix(px, to[0], t),
mix(py, to[1], t),
this.age * 4 + slot,
HIGH * 0.6 * scale * (1 - t * 0.6),
COIN,
1 - t,
);
}
sort(who) {
const n = this.now;
const foot = (i) => n[i * 8 + 1] + n[i * 8 + 3] / 2;
who.sort((a, b) => foot(a) - foot(b));
for (let k = 0; k < who.length; k++)
if (who[k] >= this.people + COINS) this.gates[who[k] - this.people - COINS].who = who[k];
}
sweep(b, i, t) {
b[i + 6] += ((0.5 - b[i]) * 30 - b[i + 6] * 7) * STEP;
b[i + 7] += ((0.45 - b[i + 1]) * 30 - b[i + 7] * 7) * STEP;
if (t > 0.5) b[i] += (0.5 - b[i]) * 0.2;
}
}
return { RUNNER, COIN, GATE, after, Crowd };
})();
const m5 = (() => {
const { STEP, Toy, clamp, smooth, turn } = m4;
const BALL = 0;
const TRAIL = 1;
const PADDLE = 2;
const CRYSTAL = 3;
const SHARD = 4;
const SLOW = 0.9; // rooms a second at the first catch
const FAST = 1.6;
const FASTER = 0.05; // with each catch
const BEND = 1.05; // radians: as far as an edge catch turns the line
const HALF = 0.36; // radians: half of the crescent
const DASH = 4.6; // radians a second: the crescent waits until it has to be this quick
const TAIL = 14;
const PIECES = 10;
const LIVES = 0.7;
const BLAST = 1.9; // rooms a second
const BIG = 0.64; // of the stop: here Blast comes by itself, and it takes everything
const ALL = 9; // crystals, at most
const round = (n, r, from = 0) => Array.from({ length: n }, (_, i) => [r, from + i / n]);
const PATTERNS = [
round(6, 0.42),
[...round(3, 0.2, 0.25), ...round(6, 0.55)],
[[0, 0], ...round(7, 0.48, 0.25)],
[...round(4, 0.3, 0.125), ...round(4, 0.58)],
[...round(3, 0.56, 0.75), ...round(3, 0.56, 0.68), ...round(3, 0.56, 0.82)],
];
class Rim extends Toy {
name = 'rim';
constructor({ mark = '', ...options } = {}) {
super({ ...options, most: 1 + TAIL + 1 + ALL + ALL * PIECES });
this.mark = mark;
this.telling = 96;
this.paddle = { angle: this.roll.between(0.4, 2.6), half: HALF };
this.ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0 };
this.tail = [];
this.shards = [];
this.flash = 0;
this.rally = 0;
this.set = Math.floor(this.roll() * PATTERNS.length);
this.grow();
const a = this.paddle.angle;
this.ball.x = Math.cos(a) * this.reach;
this.ball.y = Math.sin(a) * this.reach;
this.pick(a, this.crystals);
this.aim(a);
}
fit(room) {
super.fit(room);
const was = this.ring?.r;
this.ring = { x: 0.5, y: 0.5, r: 0.46 * Math.min(1, this.wide) };
this.fat = this.ring.r * 0.055; // the ball
this.reach = this.ring.r - this.fat * 1.6; // as far out as its middle gets
if (!was) return;
for (const one of [this.ball, ...this.crystals, ...this.shards])
((one.x *= this.ring.r / was), (one.y *= this.ring.r / was));
this.look();
}
grow() {
this.set = (this.set + 1 + Math.floor(this.roll() * (PATTERNS.length - 1))) % PATTERNS.length;
const by = this.roll() * 2 * Math.PI;
this.crystals = PATTERNS[this.set].map(([out, at]) => {
const a = at * 2 * Math.PI + by;
return {
x: Math.cos(a) * out * this.ring.r,
y: Math.sin(a) * out * this.ring.r,
r: this.ring.r * 0.105,
a: a + this.roll(),
hits: 0,
size: 0,
jolt: 0,
};
});
}
aim(a) {
this.head(a + Math.PI + this.bend);
}
pick(a, crystals) {
const x = Math.cos(a) * this.reach;
const y = Math.sin(a) * this.reach;
const near = crystals
.map((c) => turn(Math.atan2(c.y - y, c.x - x) - a - Math.PI))
.filter((d) => Math.abs(d) < BEND);
const to = near.length
? near[Math.floor(this.roll() * near.length)] + this.roll.between(-0.07, 0.07)
: this.roll.between(-0.8, 0.8);
this.bend = clamp(to, -BEND, BEND);
this.off = (-this.bend / BEND) * 0.85 * HALF;
}
head(a) {
const v = Math.min(FAST, SLOW + this.rally * FASTER);
Object.assign(this.ball, { a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v });
this.look();
}
look() {
const b = { ...this.ball };
const hits = new Map();
const go = this.ring.r * 0.012;
let way = 0;
let long = 0;
this.line = []; // pieces: { long, hit: the crystal at its end or null, vx, vy after it }
while (way < 20 && Math.hypot(b.x, b.y) < this.reach + 1e-6) {
b.x += (b.vx / b.v) * go;
b.y += (b.vy / b.v) * go;
way += go;
long += go;
const hit = this.crystals.find((c) => c.hits + (hits.get(c) ?? 0) < 2 && this.knock(b, c));
if (!hit) continue;
hits.set(hit, (hits.get(hit) ?? 0) + 1);
this.line.push({ long, hit, vx: b.vx, vy: b.vy });
long = 0;
}
this.line.push({ long, hit: null });
this.way = way;
this.meet = Math.atan2(b.y, b.x);
this.pick(
this.meet,
this.crystals.filter((c) => c.hits + (hits.get(c) ?? 0) < 2),
);
}
knock(b, c) {
const dx = b.x - c.x;
const dy = b.y - c.y;
const near = c.r + this.fat;
const d = Math.hypot(dx, dy) || 1e-6;
const into = (b.vx * dx + b.vy * dy) / d;
if (d > near || into >= 0) return false;
b.vx -= (2 * into * dx) / d;
b.vy -= (2 * into * dy) / d;
return true;
}
crack(c, all = false) {
c.hits = all ? 2 : c.hits + 1;
c.jolt = 1;
if (c.hits < 2) return this.say('bounce', ...this.spot(c), 0.4);
this.say('shatter', ...this.spot(c), 1);
const from = Math.atan2(c.y - this.ball.y, c.x - this.ball.x);
for (let k = 0; k < PIECES; k++) {
const a = from + this.roll.between(-1.6, 1.6);
const v = this.roll.between(0.15, 0.95) * this.ring.r * 2;
this.shards.push({
x: c.x,
y: c.y,
vx: Math.cos(a) * v,
vy: Math.sin(a) * v,
a: this.roll() * 6,
spin: this.roll.between(-12, 12),
size: c.r * this.roll.between(0.35, 0.95),
life: 1,
});
}
while (this.shards.length > ALL * PIECES) this.shards.shift();
}
spot(p) {
return [0.5 + p.x / this.wide, 0.5 + p.y];
}
tap() {
this.blast(false);
}
blast(all) {
const [x, y] = this.spot(this.ball);
this.force = {
what: 'blast',
x,
y,
reach: 0,
power: 1,
all,
from: { x: this.ball.x, y: this.ball.y },
met: new Set(),
};
this.say('pop', x, y, all ? 4 : 2);
}
tick() {
if (this.progress < 0.3) this.done = false;
if (this.progress >= BIG && this.progress < 0.95 && !this.done) {
this.done = true;
this.blast(true);
}
this.fly();
this.spread();
this.flash *= 0.93;
for (const c of this.crystals) {
c.size += (1 - c.size) * 0.25;
c.jolt *= 0.8;
}
this.shards = this.shards.filter((s) => (s.life -= STEP / LIVES) > 0);
for (const s of this.shards) {
s.x += s.vx * STEP;
s.y += s.vy * STEP;
s.vx *= 0.96;
s.vy *= 0.96;
s.a += s.spin * STEP;
}
this.draw();
}
fly() {
const b = this.ball;
const quick = 1 + Math.min(0.5, Math.abs(this.speed) * 0.3);
let go = b.v * quick * STEP;
this.tail.unshift([b.x, b.y]);
if (this.tail.length > TAIL) this.tail.pop();
this.steer(go);
while (go > 0) {
const piece = this.line[0];
const part = Math.min(go, piece.long);
b.x += (b.vx / b.v) * part;
b.y += (b.vy / b.v) * part;
go -= part;
piece.long -= part;
this.way -= part;
if (piece.long > 1e-7) continue;
this.line.shift();
if (!piece.hit) {
this.caught();
continue;
}
Object.assign(b, { vx: piece.vx, vy: piece.vy, a: Math.atan2(piece.vy, piece.vx) });
this.crack(piece.hit);
}
this.sweepUp();
}
steer(go) {
const p = this.paddle;
const left = (this.way / go) * STEP; // seconds
const to = turn(this.meet - this.off - p.angle);
if (left < STEP * 1.05) p.angle += to;
else if (Math.abs(to) / left > DASH) p.angle += (to / left) * STEP;
else p.angle += clamp(this.speed * Math.PI, -DASH, DASH) * STEP + clamp(to, -0.8, 0.8) * STEP; // half a turn for a screen
p.angle = turn(p.angle);
}
caught() {
const b = this.ball;
const a = Math.atan2(b.y, b.x);
b.x = Math.cos(a) * this.reach;
b.y = Math.sin(a) * this.reach;
this.paddle.angle = turn(a - this.off); // it is there already, but for a hair
this.say('bounce', ...this.spot(b), 1);
this.rally++;
if (!this.crystals.length) this.grow();
this.aim(a);
}
sweepUp() {
if (!this.crystals.length) return;
this.crystals = this.crystals.filter((c) => c.hits < 2);
if (this.crystals.length) return;
this.flash = 1;
this.rally = 0;
}
spread() {
const f = this.force;
if (!f) return;
f.reach += BLAST * STEP;
f.power = clamp(1.15 - f.reach / (this.ring.r * 2.2));
let changed = false;
for (const c of this.crystals) {
if (f.met.has(c) || Math.hypot(c.x - f.from.x, c.y - f.from.y) > f.reach) continue;
f.met.add(c);
this.crack(c, f.all || c.hits > 0);
changed = true;
}
if (changed) {
this.sweepUp();
this.look();
}
if (!f.power) this.force = null;
}
draw() {
const cx = this.wide / 2;
const { ball: b, paddle: p, ring } = this;
const bodies = [];
for (const c of this.crystals)
bodies.push([
c.x,
c.y,
c.a + c.jolt * 0.3,
c.r * 2 * smooth(c.size) * (1 + c.jolt * 0.15),
CRYSTAL,
c.hits ? 0.5 : 1,
0,
0,
]);
for (let i = 0; i < ALL; i++) this.set8(i, bodies[i], cx);
const at = ALL;
for (let i = 0; i < ALL * PIECES; i++) {
const s = this.shards[i];
this.set8(at + i, s && [s.x, s.y, s.a, s.size, SHARD, s.life, s.vx, s.vy], cx);
}
const next = at + ALL * PIECES;
for (let i = 0; i < TAIL; i++) {
const t = this.tail[TAIL - 1 - i];
const life = (i + 1) / (TAIL + 1);
this.set8(next + i, t && [t[0], t[1], b.a, this.fat * 2 * (0.3 + 0.6 * life), TRAIL, life, 0, 0], cx);
}
this.set8(
next + TAIL,
[Math.cos(p.angle) * ring.r, Math.sin(p.angle) * ring.r, p.angle, 2 * p.half * ring.r, PADDLE, 1, 0, 0],
cx,
);
this.set8(next + TAIL + 1, [b.x, b.y, b.a, this.fat * 2, BALL, 1, b.vx, b.vy], cx);
}
set8(i, body, cx) {
if (!body) return this.drop(i);
this.put(i, cx + body[0], 0.5 + body[1], ...body.slice(2));
}
sweep(b, i, t) {
if (t > 0.12) return;
const a = Math.atan2(b[i + 1] - 0.5, b[i] - 0.5) + ((i % 40) - 20) * 0.02;
b[i + 6] = Math.cos(a) * 1.5;
b[i + 7] = Math.sin(a) * 1.5;
}
}
return { BALL, TRAIL, PADDLE, CRYSTAL, SHARD, Rim };
})();
const m6 = (() => {
const INK = '#070d24';
const STAND = 6;
const CHEER = 7;
const BACK = 8;
const FRAMES = 14;
const TALL = 100; // a figure is drawn on a box this high, with room around it
const BOX = 150;
const COATS = {
blue: {
coat: '#4a7dff',
dark: '#2a51c4',
trim: '#ffc93c',
skin: '#ffd7ad',
steel: '#c9d8ff',
steelDark: '#8ea6e6',
plume: '#ffc93c',
},
red: {
coat: '#f0504f',
dark: '#a92b33',
trim: '#3a1016',
skin: '#fff3df',
steel: '#8b2430',
steelDark: '#5e141f',
plume: '#1c0a10',
},
};
const blob = (c, fill, path, line = 5) => {
c.beginPath();
path(c);
c.lineWidth = line * 2;
c.strokeStyle = INK;
c.stroke();
c.fillStyle = fill;
c.fill();
};
function figure(c, kind, frame) {
const k = COATS[kind];
const back = frame >= BACK;
const f = back ? frame - BACK : frame;
const runs = f < 6;
const swing = runs ? Math.sin((f / 6) * 2 * Math.PI) : 0;
const up = runs ? Math.abs(Math.cos((f / 6) * 2 * Math.PI)) * 5 : 0;
c.lineJoin = 'round';
c.lineCap = 'round';
c.fillStyle = 'rgba(4, 8, 26, .38)';
c.beginPath();
c.ellipse(0, 0, 27 - up * 0.6, 8, 0, 0, 7);
c.fill();
for (const side of [-1, 1]) {
const lift = runs ? Math.max(0, swing * side) * 13 : 0;
blob(c, k.dark, (p) => p.roundRect(side * 10 - 7, -24 - up * 0.4, 14, 23 - lift + up * 0.4, 6));
}
c.save();
c.translate(0, -up);
for (const side of [-1, 1]) {
const lift = f === CHEER ? -34 : runs ? -swing * side * 8 : 0;
blob(c, k.coat, (p) =>
p.ellipse(side * 25, -40 + lift, 7.5, 10, side * (f === CHEER ? 0.3 : -0.25), 0, 7),
);
}
blob(c, k.coat, (p) => {
p.moveTo(-17, -58);
p.quadraticCurveTo(-25, -30, -23, -17);
p.quadraticCurveTo(0, -9, 23, -17);
p.quadraticCurveTo(25, -30, 17, -58);
p.closePath();
});
c.fillStyle = k.dark;
c.beginPath();
c.moveTo(-23, -22);
c.quadraticCurveTo(0, -14, 23, -22);
c.lineTo(23, -17);
c.quadraticCurveTo(0, -9, -23, -17);
c.fill();
c.fillStyle = k.trim;
c.fillRect(-21.5, -31, 43, 5);
if (kind === 'red') {
c.fillStyle = k.skin;
for (const y of [-49, -42]) c.fillRect(-10, y, 20, 3.4);
} else if (!back) {
c.beginPath();
c.arc(0, -42, 5.5, 0, 7);
c.fill();
}
blob(c, k.skin, (p) => p.ellipse(0, -73, 19, 18, 0, 0, 7));
if (!back) {
c.fillStyle = INK;
const size = kind === 'red' ? 5.2 : 3;
for (const side of [-1, 1]) {
c.beginPath();
c.ellipse(side * 7, -70, size, size * 1.25, 0, 0, 7);
c.fill();
}
if (kind === 'red') c.fillRect(-6, -61, 12, 2.6);
else {
c.fillStyle = 'rgba(240, 100, 80, .55)';
for (const side of [-1, 1]) {
c.beginPath();
c.arc(side * 12.5, -64.5, 3, 0, 7);
c.fill();
}
}
}
blob(c, k.plume, (p) => {
p.moveTo(-3, -92);
p.quadraticCurveTo(-10 - swing * 4, -108, 8 - swing * 5, -106);
p.quadraticCurveTo(4, -100, 4, -92);
p.closePath();
});
blob(c, k.steel, (p) => {
if (back) p.ellipse(0, -76, 20.5, 18, 0, 0, 7);
else {
p.moveTo(-20.5, -75);
p.quadraticCurveTo(-20, -96, 0, -96);
p.quadraticCurveTo(20, -96, 20.5, -75);
p.quadraticCurveTo(0, -83, -20.5, -75);
p.closePath();
}
});
c.fillStyle = k.steelDark;
c.beginPath();
if (back) c.ellipse(4, -72, 15, 13, 0.3, 0, 7);
else {
c.moveTo(6, -95);
c.quadraticCurveTo(20, -93, 20.5, -75);
c.quadraticCurveTo(14, -78, 9, -79);
c.quadraticCurveTo(12, -88, 6, -95);
}
c.fill();
c.restore();
}
function coin(c, r, turn) {
const wide = Math.max(0.16, Math.abs(Math.cos(turn)));
c.save();
c.scale(wide, 1);
c.beginPath();
c.arc(0, 0, r, 0, 7);
c.fillStyle = '#d98f12';
c.fill();
c.lineWidth = r * 0.28;
c.strokeStyle = INK;
c.stroke();
c.beginPath();
c.arc(0, 0, r * 0.72, 0, 7);
c.fillStyle = '#ffd35a';
c.fill();
c.fillStyle = '#fff1bd';
c.fillRect(-r * 0.14, -r * 0.4, r * 0.28, r * 0.8);
c.restore();
}
function magnet(c, size) {
c.save();
c.scale(size / 100, size / 100);
c.lineCap = 'butt';
c.lineJoin = 'round';
const bow = () => {
c.beginPath();
c.moveTo(-32, 44);
c.lineTo(-32, -6);
c.arc(0, -6, 32, Math.PI, 0);
c.lineTo(32, 44);
};
const half = (side, colour) => {
c.beginPath();
c.moveTo(side * 32, 44);
c.lineTo(side * 32, -6);
c.arc(0, -6, 32, side < 0 ? Math.PI : 0, -Math.PI / 2, side > 0);
c.lineWidth = 24;
c.strokeStyle = colour;
c.stroke();
};
bow();
c.lineWidth = 36;
c.strokeStyle = INK;
c.stroke();
half(-1, '#4a7dff');
half(1, '#f0504f');
c.fillStyle = '#f4f7ff';
c.fillRect(-44, 28, 24, 16);
c.fillRect(20, 28, 24, 16);
c.beginPath();
c.arc(0, -6, 38, Math.PI * 1.1, Math.PI * 1.45);
c.lineWidth = 5;
c.strokeStyle = 'rgba(255, 255, 255, .7)';
c.stroke();
c.restore();
}
function gate(c, x, y, wide, high, text, good, lit = 0, t = 0) {
const main = good ? '74, 125, 255' : '240, 80, 79';
const glow = c.createLinearGradient(0, y - high, 0, y);
glow.addColorStop(0, `rgba(${main}, ${0.5 + lit * 0.35})`);
glow.addColorStop(1, `rgba(${main}, ${0.16 + lit * 0.4})`);
c.fillStyle = glow;
c.fillRect(x - wide / 2, y - high, wide, high);
c.fillStyle = `rgba(255, 255, 255, ${0.1 + lit * 0.25})`;
const run = ((t * 0.35) % 1) * (wide + high);
c.save();
c.beginPath();
c.rect(x - wide / 2, y - high, wide, high);
c.clip();
c.beginPath();
c.moveTo(x - wide / 2 + run - high, y);
c.lineTo(x - wide / 2 + run, y - high);
c.lineTo(x - wide / 2 + run + high * 0.3, y - high);
c.lineTo(x - wide / 2 + run - high * 0.7, y);
c.fill();
c.restore();
c.fillStyle = good ? '#9db7ff' : '#ff9d9b';
c.fillRect(x - wide / 2, y - high, wide, Math.max(2, high * 0.035));
const size = Math.min(high * 0.62, wide * 0.42) * (1 + lit * 0.22);
c.font = `400 ${size}px "Alfa Slab One", Rockwell, Georgia, serif`;
c.textAlign = 'center';
c.textBaseline = 'middle';
c.lineJoin = 'round';
c.lineWidth = size * 0.16;
c.strokeStyle = INK;
c.strokeText(text, x, y - high * 0.5);
c.fillStyle = '#fff6e2';
c.fillText(text, x, y - high * 0.5);
}
function post(c, x, y, high, wide = high * 0.09) {
c.fillStyle = 'rgba(4, 8, 26, .4)';
c.beginPath();
c.ellipse(x, y, wide * 1.3, wide * 0.5, 0, 0, 7);
c.fill();
blob(c, '#ffc93c', (p) => p.roundRect(x - wide / 2, y - high * 1.12, wide, high * 1.12, wide * 0.4), 2.5);
c.fillStyle = '#d98f12';
c.fillRect(x + wide * 0.1, y - high * 1.06, wide * 0.3, high * 1.02);
}
function troop(
size,
ratio = 1,
kinds = ['blue', 'red'],
make = () => document.createElement('canvas'),
) {
const cell = Math.ceil((size * ratio * BOX) / TALL);
const sheet = make();
sheet.width = cell * FRAMES;
sheet.height = cell * kinds.length;
const c = sheet.getContext('2d');
kinds.forEach((kind, row) => {
for (let f = 0; f < FRAMES; f++) {
c.save();
c.translate((f + 0.5) * cell, (row + 0.86) * cell);
c.scale(cell / BOX, cell / BOX);
figure(c, kind, f);
c.restore();
}
});
const wide = (size * BOX) / TALL;
return {
sheet,
size,
put(to, kind, frame, x, y, angle = 0, scale = 1) {
const row = kinds.indexOf(kind);
const w = wide * scale;
if (!angle)
return to.drawImage(sheet, frame * cell, row * cell, cell, cell, x - w / 2, y - w * 0.86, w, w);
to.save();
to.translate(x, y - size * scale * 0.5);
to.rotate(angle);
to.drawImage(sheet, frame * cell, row * cell, cell, cell, -w / 2, -w * 0.86 + size * scale * 0.5, w, w);
to.restore();
},
};
}
return { STAND, CHEER, BACK, figure, coin, magnet, gate, post, troop };
})();
const m7 = (() => {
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
const m9 = (() => {
const { NUMBERS, STEP, Toy, clamp } = m4;
const WALL = 255;
const CELLS = { full: 6144, light: 3456 }; // 64 by 96, 48 by 72
const FLOW = 4.4; // grains a step
const LAYER = 330; // grains of one colour
const FULL = 0.36; // of the room. More than that runs out below as fast as it comes in above
const START = 0.17; // so much lies there already
const GRAVITY = 2.2; // rooms a second, each second
const POUR = 1.5; // seconds, after a tap
const TILT = 0.3; // radians, at the most
const BIG = 0.62; // of the stop: here the ground tips by itself
const TIP = 1.3; // for so many seconds
const ROLL = 14; // cells that a grain rolls on where it lands
const DROP = 4; // cells that a grain without a floor falls in one move
const AIR = 236; // grains in the air, at most
class Grains extends Toy {
name = 'grains';
constructor({ colours = 4, cells, mouth = 0.5, ...options } = {}) {
super({ ...options, most: 240 });
this.colours = colours;
this.mouth = mouth;
const many = cells ?? CELLS[this.level] ?? CELLS.light;
this.cols = Math.max(16, Math.round(Math.sqrt(many * this.wide)));
this.rows = Math.max(16, Math.round(many / this.cols));
this.field = new Uint8Array(this.cols * this.rows);
this.air = [];
this.count = 0; // in the field
this.poured = 0;
this.drained = 0;
this.moving = 0;
this.turns = 0;
this.tilt = 0; // -1 to 1
this.tip = 0;
this.lean = 0;
this.pours = []; // { x, y, for }
this.owed = 0;
this.telling = 330;
this.heap(START);
}
get cell() {
return 1 / this.rows;
}
heap(part) {
const { cols, rows, colours } = this;
const half = cols * Math.max(this.mouth, 1 - this.mouth);
const flat = Math.max(2, (cols * rows * part - half * half * 0.62) / cols);
const tall = cols * rows * part > half * half * 0.62 ? half : Math.sqrt((cols * rows * part) / 0.62);
for (let x = 0; x < cols; x++) {
const high = Math.round(
flat + Math.max(0, tall - Math.abs(x + 0.5 - cols * this.mouth)) * 0.62 + Math.sin(x * 0.31) * 0.6,
);
for (let y = 1; y <= Math.min(high, rows); y++)
this.set(
x,
rows - y,
colours - (Math.floor((high - y) / (y < 4 ? 9 : 6) + (x % 2) * 0.12) % colours),
);
}
this.poured = this.lay = this.count;
}
set(x, y, colour) {
this.field[y * this.cols + x] = colour;
this.count++;
}
wall(x, y, w, h) {
const { cols, rows } = this;
for (let j = Math.max(0, Math.floor(y * rows)); j < Math.min(rows, Math.ceil((y + h) * rows)); j++)
for (let i = Math.max(0, Math.floor(x * cols)); i < Math.min(cols, Math.ceil((x + w) * cols)); i++) {
if (this.field[j * cols + i] && this.field[j * cols + i] !== WALL) (this.count--, this.drained++);
this.field[j * cols + i] = WALL;
}
}
tap(x, y) {
const { cols, rows, field } = this;
const cx = clamp(Math.floor(x * cols), 1, cols - 2);
const cy = clamp(Math.floor(y * rows), 0, rows - 1);
if (!field[cy * cols + cx] || field[cy * cols + cx] === WALL)
return void this.pours.push({ x, y: Math.max(0, y - 0.04), for: POUR });
for (let j = 0; j < rows; j++)
for (let i = cx - 1; i <= cx + 1; i++) {
const at = j * cols + i;
if (!field[at] || field[at] === WALL || this.air.length >= AIR) continue;
const deep = j / rows;
this.air.push({
x: ((i + 0.5) / cols) * this.wide,
y: (j + 0.5) / rows,
vx: this.roll.between(-0.5, 0.5),
vy: -this.roll.between(0.5, 1.5) * (1.1 - deep * 0.3),
c: field[at],
});
field[at] = 0;
this.count--;
}
this.say('slide', x, y, 0.8);
}
tick() {
if (this.progress < 0.3) this.done = false;
if (this.progress >= BIG && !this.done) {
this.done = true;
this.tip = TIP;
}
this.tip = Math.max(0, this.tip - STEP);
const to = this.tip ? 1 : clamp(this.speed * 0.8, -1, 1);
this.tilt += (to - this.tilt) * 0.09;
this.lean = this.tilt * TILT;
if (!this.closed)
this.stream(this.mouth + 0.16 * Math.sin(this.age * 0.5) * Math.sin(this.age * 0.13 + 1), 0, 1);
for (const p of this.pours) {
this.stream(p.x, p.y, 1.6);
p.for -= STEP;
}
this.pours = this.pours.filter((p) => p.for > 0);
this.fall();
const moved = this.run() + this.run();
this.moving = moved;
if (moved > 40) this.say('slide', 0.5, 0.8, clamp(moved / 400));
this.draw();
}
stream(x, y, much) {
if (this.age % 0.2 < STEP) this.say('pour', x, y, much);
this.owed += FLOW * much * (this.level === 'full' ? 1 : 0.6);
while (this.owed >= 1) {
this.owed--;
if (this.air.length >= AIR) continue;
const colour = 1 + (Math.floor((this.poured - this.lay) / LAYER) % this.colours);
this.air.push({
x: x * this.wide + this.roll.between(-0.9, 0.9) * this.cell,
y: y + this.roll() * 0.03,
vx: this.roll.between(-0.02, 0.02),
vy: 0.3 + this.roll() * 0.1,
c: colour,
});
this.poured++;
if (this.count > this.field.length * FULL) this.drain();
}
}
drain() {
const { cols, rows, field } = this;
for (let k = 0; k < 8; k++) {
const at = (rows - 1) * cols + Math.floor(this.roll() * cols);
if (!field[at] || field[at] === WALL) continue;
field[at] = 0;
this.count--;
this.drained++;
return;
}
}
fall() {
const { cols, rows, field } = this;
this.air = this.air.filter((g) => {
g.vy += GRAVITY * STEP;
g.vx += GRAVITY * Math.sin(this.lean) * STEP;
const from = g.y;
g.x += g.vx * STEP;
g.y += g.vy * STEP;
if (g.x < 0 || g.x > this.wide) ((g.vx *= -0.5), (g.x = clamp(g.x, 0, this.wide)));
if (g.vy < 0) return true;
const x = clamp(Math.floor((g.x / this.wide) * cols), 0, cols - 1);
const last = Math.min(rows - 1, Math.floor(g.y * rows));
for (let y = Math.max(0, Math.floor(from * rows)); y <= last; y++) {
if (!field[y * cols + x] && y < rows - 1) continue;
let up = field[y * cols + x] ? y - 1 : y;
while (up >= 0 && field[up * cols + x]) up--;
if (up < 0) return true; // no room: it waits above
this.set(...this.settleAt(x, up), g.c);
return false;
}
return true;
});
}
settleAt(x, y) {
const { cols, rows, field } = this;
const free = (i, j) => i >= 0 && i < cols && j < rows && !field[j * cols + i];
for (let k = 0; k < ROLL; k++) {
const d = (x + y + k + this.turns) & 1 ? 1 : -1;
if (free(x, y + 1)) y++;
else if (free(x + d, y) && free(x + d, y + 1)) ((x += d), y++);
else if (free(x - d, y) && free(x - d, y + 1)) ((x -= d), y++);
else break;
}
return [x, y];
}
run() {
const { cols, rows, field } = this;
this.turns++;
const flip = this.turns & 1;
const loose = this.moving > (this.loose ? 10 : 40);
this.loose = loose;
const grip = (d) => {
const lean = this.tilt * d;
return lean > 0.62 ? 6 : lean > 0.4 ? 3 : lean < -0.4 ? 0 : loose ? 2 : 1;
};
const right = grip(1);
const left = grip(-1);
let moved = 0;
for (let y = rows - 2; y >= 0; y--) {
const row = y * cols;
for (let k = 0; k < cols; k++) {
const x = flip ? k : cols - 1 - k;
const c = field[row + x];
if (!c || c === WALL) continue;
let to = -1;
if (!field[row + cols + x]) {
to = row + cols + x;
for (let k = 2; k <= DROP && to + cols < field.length && !field[to + cols]; k++) to += cols;
} else if (y && field[row - cols + x] && field[row + x - 1] && field[row + x + 1])
continue; // buried
else {
const d = (x + y + this.turns) & 1 ? 1 : -1;
to = this.slide(x, y, d, d > 0 ? right : left);
if (to < 0) to = this.slide(x, y, -d, d > 0 ? left : right);
}
if (to < 0) continue;
field[to] = c;
field[row + x] = 0;
moved++;
}
}
return moved;
}
slide(x, y, d, grip) {
const { cols, rows, field } = this;
const free = (i, j) => i >= 0 && i < cols && j < rows && !field[j * cols + i];
if (!free(x + d, y)) return -1;
if (free(x + d, y + 1)) return (y + 1) * cols + x + d;
if (!grip || !free(x + 2 * d, y)) return -1;
if (free(x + 2 * d, y + 1)) return grip > 1 || free(x + 3 * d, y + 2) ? (y + 1) * cols + x + 2 * d : -1;
for (let k = 3; k <= grip; k++) {
if (!free(x + k * d, y)) return -1;
if (free(x + k * d, y + 1)) return (y + 1) * cols + x + k * d;
}
return -1;
}
draw() {
const size = this.cell * 1.15;
for (let i = 0; i < this.most; i++) {
const g = this.air[i];
if (g && g.y > -0.02) this.put(i, g.x, g.y, 0, size, g.c, 1, g.vx, g.vy);
else this.drop(i);
}
}
remains() {
const { cols, rows, field } = this;
const out = [];
for (let x = 0; x < cols; x += Math.ceil(cols / 80)) {
for (let y = 0; y < rows; y++) {
const c = field[y * cols + x];
if (!c || c === WALL) continue;
out.push((x + 0.5) / cols, (y + 0.5) / rows, 0, this.cell * 1.6, c, 1, 0, 0);
break;
}
}
return out.length % NUMBERS ? [] : Float32Array.from(out);
}
sweep(b, i) {
b[i + 6] *= 0.8;
b[i + 7] = b[i + 1] < 0.92 ? b[i + 7] + GRAVITY * STEP : 0.05;
}
}
return { WALL, Grains };
})();
const m8 = (() => {
const { Grains, WALL } = m9;
const { clamp, dice } = m4;
class Window {
fit(c, w, h) {
Object.assign(this, { c, w, h });
this.made();
this.draw(0);
}
go(progress, speed) {
this.toy.go(progress, speed);
}
play(dt) {
this.toy.step(dt);
this.draw(dt);
}
tap(x, y) {
this.toy.tap(x / this.w, y / this.h);
}
}
const HUES = [[], [83, 232, 227], [241, 158, 220], [241, 191, 104], [143, 155, 255]];
class SandWindow extends Window {
constructor(level) {
super();
this.level = level;
}
made() {
const cells = clamp((this.w * this.h) / 9, 6000, this.level === 'full' ? 15000 : 7000);
this.toy = new Grains({ room: [this.w, this.h], level: this.level, seed: 4, cells, mouth: 0.62 });
this.toy.settle();
const { cols, rows } = this.toy;
this.sheet = document.createElement('canvas');
[this.sheet.width, this.sheet.height] = [cols, rows];
this.s = this.sheet.getContext('2d');
this.image = this.s.createImageData(cols, rows);
this.dots = new Uint32Array(this.image.data.buffer);
const roll = dice(9);
this.shade = Uint8Array.from({ length: 1024 }, () => Math.floor(roll() * 4));
this.inks = new Uint32Array(1024);
for (let k = 1; k < HUES.length; k++)
for (let s = 0; s < 4; s++) {
const [r, g, b] = HUES[k].map((v) => Math.min(255, Math.round(v * [1, 0.9, 0.78, 1.1][s])));
this.inks[k * 4 + s] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}
}
draw() {
const { c, w, h, toy, dots, inks, shade } = this;
const { cols, rows, field } = toy;
for (let i = 0; i < field.length; i++)
dots[i] = field[i] && field[i] !== WALL ? inks[field[i] * 4 + shade[(i * 7 + (i >> 5)) & 1023]] : 0;
const b = toy.bodies;
for (let i = 0; i < b.length; i += 8) {
const at = Math.floor(b[i + 1] * rows) * cols + Math.floor(b[i] * cols);
if (at >= 0 && at < dots.length) dots[at] = inks[b[i + 4] * 4 + ((i >> 3) & 3)];
}
this.s.putImageData(this.image, 0, 0);
c.clearRect(0, 0, w, h);
c.imageSmoothingEnabled = false;
c.drawImage(this.sheet, 0, 0, w, h);
}
}
return { Window, SandWindow };
})();
const m2 = (() => {
const { COIN, Crowd, GATE } = m3;
const { CRYSTAL, PADDLE, Rim, SHARD, TRAIL } = m5;
const { clamp, dice, mix, smooth } = m4;
const { CHEER, coin, gate, magnet, post, troop } = m6;
const { crystal } = m7;
const { SandWindow, Window } = m8;
class CrowdWindow extends Window {
constructor(level) {
super();
this.level = level;
this.time = 0;
}
made() {
const { w, level } = this;
this.tall = Math.max(this.h, Math.min(w * 1.15, this.h * 1.7));
const h = this.tall;
this.toy = new Crowd({ room: [w, h], level, seed: 5 });
this.toy.settle();
this.cast = troop(h / 11, Math.min(2, devicePixelRatio || 1), ['blue']);
}
draw(dt) {
const { c, w, toy, cast, tall: h } = this;
this.time += dt;
c.clearRect(0, 0, w, h);
c.save();
c.translate(0, (this.h - h) * 0.7);
const p = (side, far) => {
const [x, y] = toy.at(side, far);
return [x * w, y * h];
};
const strip = (ink, l, r, near, far) => {
c.fillStyle = ink;
c.beginPath();
for (const at of [p(l, far), p(r, far), p(r, near), p(l, near)]) c.lineTo(...at);
c.fill();
};
strip('#0d1530', -1.16, 1.16, -0.06, 1.5);
strip('#ffc93c', -1.09, 1.09, -0.06, 1.5);
strip('#2b3d74', -1, 1, -0.06, 1.5);
const run = (toy.age * 0.2 + toy.progress * 1.5) % 0.25;
for (let k = 0; k < 6; k++) {
const far = k * 0.25 - run;
if (far > -0.06) strip('rgba(120, 150, 255, .13)', -1, 1, far, Math.min(1.5, far + 0.1));
}
const b = toy.bodies;
for (let i = 0; i < b.length; i += 8) {
const [x, y, a, size, kind, life] = [
b[i] * w,
b[i + 1] * h,
b[i + 2],
b[i + 3] * h,
b[i + 4],
b[i + 5],
];
if (kind === GATE) {
const g = toy.gates.find((one) => one.who === toy.who[i / 8]);
if (!g) continue;
const wide = g.wide * w;
const foot = y + size / 2;
c.globalAlpha = clamp((1 - g.far) * 4);
gate(c, x, foot, wide, size, g.text, g.good, g.lit ? 1 : clamp(life), this.time);
post(c, x - wide / 2, foot, size, size * 0.1);
post(c, x + wide / 2, foot, size, size * 0.1);
c.globalAlpha = 1;
} else if (kind === COIN) {
c.save();
c.translate(x, y);
coin(c, size * 0.5, a);
c.restore();
} else {
const who = toy.who[i / 8];
const pose = toy.force ? CHEER : Math.floor(this.time * 11 + who * 1.7) % 6;
cast.put(c, 'blue', pose, x, y + size * 0.5, a, size / cast.size);
}
}
if (toy.force) {
c.save();
c.translate(toy.force.x * w, toy.force.y * h);
magnet(c, h * 0.2 * clamp(toy.force.power * 1.5));
c.restore();
}
c.restore();
}
tap(x, y) {
this.toy.tap(x / this.w, (y - (this.h - this.tall) * 0.7) / this.tall);
}
}
class RingWindow extends Window {
constructor(level) {
super();
this.level = level;
}
made() {
this.toy = new Rim({ room: [this.w, this.h], level: this.level, seed: 6 });
this.toy.settle();
}
draw() {
const { c, w, h, toy } = this;
c.clearRect(0, 0, w, h);
const [x0, y0, r0] = [toy.ring.x * w, toy.ring.y * h, toy.ring.r * h];
c.beginPath();
c.arc(x0, y0, r0, 0, 7);
c.lineWidth = 1.5 + toy.flash * 5;
c.strokeStyle = `rgba(164, 245, 220, ${0.32 + toy.flash * 0.68})`;
c.stroke();
if (toy.force) {
c.beginPath();
c.arc(toy.force.x * w, toy.force.y * h, toy.force.reach * h, 0, 7);
c.lineWidth = 4;
c.strokeStyle = `rgba(255, 215, 138, ${clamp(toy.force.power)})`;
c.stroke();
}
const b = toy.bodies;
for (let i = 0; i < b.length; i += 8) {
const [x, y, a, z, kind, life] = [b[i] * w, b[i + 1] * h, b[i + 2], b[i + 3] * h, b[i + 4], b[i + 5]];
if (kind === PADDLE) this.crescent(x0, y0, r0);
else if (kind === CRYSTAL || kind === SHARD) {
c.save();
c.translate(x, y);
c.rotate(a);
c.globalAlpha = kind === SHARD ? clamp(life) : 1;
crystal(c, z / 2, kind === CRYSTAL && life < 0.9);
c.restore();
} else {
const tail = kind === TRAIL;
if (!tail) {
const glow = c.createRadialGradient(x, y, 0, x, y, z * 2.6);
glow.addColorStop(0, 'rgba(255, 207, 137, .5)');
glow.addColorStop(1, 'rgba(255, 207, 137, 0)');
c.fillStyle = glow;
c.fillRect(x - z * 3, y - z * 3, z * 6, z * 6);
}
c.beginPath();
c.arc(x, y, z / 2, 0, 7);
c.fillStyle = tail ? `rgba(255, 207, 137, ${life * 0.4})` : '#ffcf89';
c.fill();
}
}
}
crescent(x, y, r) {
const { c, toy } = this;
const { angle, half } = toy.paddle;
c.beginPath();
c.arc(x, y, r - 1, angle - half, angle + half);
for (let i = 20; i >= 0; i--) {
const u = (i / 20) * 2 - 1;
const inner = r - 1 - r * 0.085 * Math.sqrt(1 - u * u * 0.97);
c.lineTo(x + Math.cos(angle + u * half) * inner, y + Math.sin(angle + u * half) * inner);
}
c.closePath();
c.fillStyle = '#a4f5dc';
c.fill();
c.lineWidth = 1.5;
c.strokeStyle = '#e6fff6';
c.stroke();
}
}
const ORDER = [
['mnemonic', 1],
['etymology', 1],
['mnemonic', 2],
['adaptive', 1],
['etymology', 2],
['mnemonic', 3],
['adaptive', 2],
['etymology', 3],
['adaptive', 3],
];
const HEAVY = [0, 260, 520, 900];
const LONG = [0, 3.4, 4, 4.6];
class WordWindow extends Window {
constructor(level) {
super();
this.level = level;
this.turn = 0;
this.t = 0;
this.speed = 0;
}
made() {
const roll = dice(12);
const gap = Math.max(17, this.w / 22);
this.small = [];
const every = 'mnemonicetymologyadaptive';
for (let y = gap * 0.8; y < this.h; y += gap * 1.45)
for (let x = gap * 0.5; x < this.w; x += gap)
if (roll() > 0.16) this.small.push({ x, y, letter: every[Math.floor(roll() * every.length)] });
this.gap = gap;
this.next();
if (this.level === 'still') this.t = 1.4; // the word is there
}
next() {
const [word, n] = ORDER[this.turn % ORDER.length];
const { c, w, h } = this;
c.font = `900 100px "Lexora Fraunces", Georgia, serif`;
let size = Math.min((w * 0.9 * 100) / c.measureText(word).width, h * 0.42);
c.font = `900 ${size}px "Lexora Fraunces", Georgia, serif`;
size *= Math.min(1, (w * 0.92) / c.measureText(word).width);
const used = new Set();
this.word = [...word].map((letter, i) => {
const from = this.small
.filter((s) => s.letter === letter && !used.has(s))
.sort(
(a, b) =>
Math.abs(a.x - ((i + 0.5) * w) / word.length) * 0.4 +
a.y * ((i % 3) - 1) -
(Math.abs(b.x - ((i + 0.5) * w) / word.length) * 0.4 + b.y * ((i % 3) - 1)),
)[0] ?? { x: w / 2, y: h };
used.add(from);
return { letter, from, wait: i * 0.055, soft: 'aeiouy'.includes(letter) };
});
Object.assign(this, { size, n, t: 0, taken: used });
}
go(progress, speed) {
this.speed = speed;
}
tap() {
this.turn =
this.n < 3
? ORDER.findIndex(([word, n]) => word === ORDER[this.turn % ORDER.length][0] && n === this.n + 1)
: this.turn + 1;
this.next();
}
play(dt) {
this.t += dt * (1 + Math.min(1.5, Math.abs(this.speed)));
if (this.t > LONG[this.n] + 0.5) {
this.turn++;
this.next();
}
this.draw();
}
draw() {
const { c, w, h, t, n, size } = this;
c.clearRect(0, 0, w, h);
c.textAlign = 'center';
c.textBaseline = 'middle';
c.font = `400 ${this.gap * 0.86}px "Lexora Fraunces", Georgia, serif`;
c.fillStyle = 'rgba(32, 59, 53, .2)';
for (const s of this.small) if (!this.taken.has(s) || t > LONG[n] - 0.6) c.fillText(s.letter, s.x, s.y);
const goes = clamp((t - LONG[n] * 0.5) / (LONG[n] * 0.42));
const heavy = Math.round((n === 3 ? 900 : mix(HEAVY[n], 100, smooth(goes))) / 20) * 20;
const face = (px) => `${heavy} ${px}px "Lexora Fraunces", Georgia, serif`;
c.font = face(size);
const wide = this.word.map((l) => c.measureText(l.letter).width);
let x = (w - wide.reduce((a, b) => a + b, 0)) / 2;
const y = h * 0.5;
c.fillStyle = '#14261d';
for (const [i, l] of this.word.entries()) {
const p = clamp((t - l.wait) / 0.75);
const e = 1 - (1 - p) ** 3;
const [tx, bow] = [x + wide[i] / 2, Math.sin(p * Math.PI) * -h * 0.12];
x += wide[i];
const q =
n === 3 ? clamp((t - LONG[n]) * 2.5) : clamp((goes - (l.soft ? 0.35 : 0.55) - (i % 3) * 0.05) / 0.35);
c.globalAlpha = p > 0 ? 1 - q : 0;
c.save();
c.translate(mix(l.from.x, tx, e), mix(l.from.y, y, e) + bow + (l.soft ? q * q * size * 0.2 : 0));
c.rotate(Math.sin(p * Math.PI) * (i % 2 ? 0.5 : -0.5));
const s = mix(this.gap / size, 1, e);
c.scale(s, s);
c.fillText(l.letter, 0, 0);
c.restore();
}
c.globalAlpha = 1;
}
}
const crowdWindow = (level) => new CrowdWindow(level);
const sandWindow = (level) => new SandWindow(level);
const ringWindow = (level) => new RingWindow(level);
const wordWindow = (level) => new WordWindow(level);
return { crowdWindow, sandWindow, ringWindow, wordWindow };
})();
const m0 = (() => {
const { clock, on, power, scroll, scrolled, shaped, surface } = m1;
const { crowdWindow, ringWindow, sandWindow, wordWindow } = m2;
const FACES = {
magnetmob: ['Alfa Slab One', '/magnetmob/fonts/alfa-slab-one-latin.woff2', '400'],
lexora: ['Lexora Fraunces', '/lexora/fonts/fraunces-words.woff2', '100 900'],
};
const makers = { magnetmob: crowdWindow, drizzl: sandWindow, afterarc: ringWindow, lexora: wordWindow };
const all = [];
for (const [name, make] of Object.entries(makers)) {
const canvas = document.querySelector(`.app.${name} canvas`);
all.push({ name, make, canvas, model: null, at: 0 });
canvas.addEventListener('click', (e) => {
const one = all.find((o) => o.canvas === canvas);
const r = canvas.getBoundingClientRect();
if (!one.model || power.level === 'still') return;
one.model.tap(e.clientX - r.left, e.clientY - r.top);
chosen = one;
});
}
let chosen = null; // the one that was tapped keeps moving until the page is scrolled
function open(one) {
const { width, height } = one.canvas.getBoundingClientRect();
if (!width) return;
one.model ??= one.make(power.level);
one.model.fit(surface(one.canvas, width, height, 1.4e6).c, width, height);
const face = FACES[one.name];
if (!face || one.asked || !window.FontFace) return;
one.asked = true;
new FontFace(face[0], `url(${face[1]})`, { weight: face[2] }).load().then(
(ready) => {
document.fonts.add(ready);
one.model.draw(0);
},
() => {},
);
}
let near = null;
function step(dt) {
scrolled(dt);
if (Math.abs(scroll.speed) > 0.1) chosen = null;
let best = null;
let least = 1e9;
for (const one of all) {
const r = one.canvas.getBoundingClientRect();
if (r.bottom < -200 || r.top > innerHeight + 200) continue;
if (!one.model) open(one); // the next one is made ready just before it is seen
const off = Math.abs(r.top + r.height / 2 - innerHeight / 2);
if (off < least && r.bottom > 0 && r.top < innerHeight) [best, least] = [one, off];
}
near = chosen ?? best;
if (!near?.model) return true;
near.at += Math.abs(scroll.speed) * dt * 0.4;
near.model.go(near.at % 1, scroll.speed);
near.model.play(dt);
return true;
}
function measure() {
for (const one of all) if (one.model || power.level === 'still') open(one);
}
shaped(measure);
on(() => {
for (const one of all) one.model = null;
measure();
});
clock(step, document.querySelector('.grid'));
return {  };
})();
} catch (wrong) {
document.documentElement.classList.remove('alive');
throw wrong;
}
})();
