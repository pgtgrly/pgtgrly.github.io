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
const m3 = (() => {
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
const m5 = (() => {
const { NUMBERS, STEP, Toy, clamp } = m1;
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
const m4 = (() => {
const { Grains, WALL } = m5;
const { clamp, dice } = m1;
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
const m6 = (() => {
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
const { clamp, dice } = m1;
const { STAND, CHEER, coin, magnet, troop } = m2;
const { crystal } = m3;
const { SandWindow } = m4;
const { clock, on, power, scroll, scrolled, shaped, surface } = m6;
const GRAVITY = 2300; // points a second, each second
const SWAY = 3.2; // how much more than in the world a swing throws them
const BOUNCE = 0.28;
const roll = dice(17);
class Loose {
constructor(things) {
this.all = things;
this.still = 0;
}
fit(c, w, h) {
const k = this.w ? w / this.w : 0;
Object.assign(this, { c, w, h });
for (const [i, b] of this.all.entries()) {
b.s = b.r * w;
if (k) [b.x, b.y] = [b.x * k, b.y * k];
else
Object.assign(b, {
x: roll.between(b.s, w - b.s),
y: -roll.between(0, h * 1.3) - i * 3,
vx: roll.between(-60, 60),
vy: 0,
a: b.up ? 0 : roll() * 6,
spin: 0,
});
}
this.still = 0;
}
toss(power = 1) {
for (const b of this.all) {
b.vx += roll.between(-620, 620) * power;
b.vy -= roll.between(250, 1150) * power;
}
this.still = 0;
}
play(dt, angle, push) {
const { all, w, h } = this;
const [gx, gy] = [Math.sin(-angle * SWAY) * GRAVITY - push, Math.cos(angle) * GRAVITY];
if (Math.abs(push) > 160) this.still = 0;
let fast = 0;
const steps = 3;
const d = Math.min(dt, 1 / 30) / steps;
for (let k = 0; k < steps; k++) {
for (const b of all) {
b.vx = (b.vx + gx * d) * 0.998;
b.vy = (b.vy + gy * d) * 0.998;
b.x += b.vx * d;
b.y += b.vy * d;
}
for (let i = 0; i < all.length; i++) {
const b = all[i];
for (let j = i + 1; j < all.length; j++) {
const o = all[j];
const [dx, dy] = [o.x - b.x, o.y - b.y];
const gap = b.s + o.s;
const far = dx * dx + dy * dy;
if (far >= gap * gap) continue;
const l = Math.sqrt(far) || 0.01;
const [nx, ny] = [dx / l, dy / l];
const [mb, mo] = [1 / (b.s * b.s), 1 / (o.s * o.s)];
const over = ((gap - l) * 0.85) / (mb + mo);
b.x -= nx * over * mb;
b.y -= ny * over * mb;
o.x += nx * over * mo;
o.y += ny * over * mo;
const into = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
if (into >= 0) continue;
const hit = (-into * (1 + (into < -120 ? BOUNCE : 0))) / (mb + mo);
b.vx -= nx * hit * mb;
b.vy -= ny * hit * mb;
o.vx += nx * hit * mo;
o.vy += ny * hit * mo;
}
if (b.x < b.s) [b.x, b.vx] = [b.s, Math.abs(b.vx) * BOUNCE];
if (b.x > w - b.s) [b.x, b.vx] = [w - b.s, -Math.abs(b.vx) * BOUNCE];
if (b.y > h - b.s) {
b.y = h - b.s;
b.vy = b.vy > 90 ? -b.vy * BOUNCE : 0;
b.vx *= 1 - 5 * d;
}
if (b.y < b.s && b.vy < 0 && b.y > -h * 0.2) b.vy *= -BOUNCE;
}
}
for (const b of all) {
const v = Math.hypot(b.vx, b.vy);
fast = Math.max(fast, v);
b.spin = b.up ? (clamp(b.vx / 500, -0.7, 0.7) + b.lie - b.a) * 9 : b.vx / b.s;
b.a += b.spin * dt * (v > 14 || b.up ? 1 : 0);
}
this.still = fast < 26 ? this.still + dt : 0;
return this.still < 0.35;
}
draw() {
const { c, w, h, all } = this;
c.clearRect(0, 0, w, h);
for (const b of all) {
c.save();
c.translate(b.x, b.y);
b.draw(c, b);
c.restore();
}
}
}
const mob = () => {
let cast = null;
const man = (kind) => (c, b) => {
cast ??= troop(b.s * 2.5, Math.min(2, devicePixelRatio || 1));
cast.put(c, kind, Math.hypot(b.vx, b.vy) > 260 ? CHEER : STAND, 0, b.s * 1.05, b.a);
};
const things = [{ r: 0.15, up: true, lie: 0.3, draw: (c, b) => (c.rotate(b.a), magnet(c, b.s * 2)) }];
for (let i = 0; i < 8; i++) things.push({ r: 0.043, draw: (c, b) => (c.rotate(b.a), coin(c, b.s, 0)) });
for (let i = 0; i < 26; i++)
things.push({
r: 0.056,
up: true,
lie: roll.between(-0.5, 0.5),
draw: man(i % 7 === 3 ? 'red' : 'blue'),
});
return new Loose(things);
};
const gems = () => {
const things = [
{
r: 0.062,
draw: (c, b) => {
const glow = c.createRadialGradient(0, 0, 0, 0, 0, b.s * 3);
glow.addColorStop(0, 'rgba(255, 207, 137, .6)');
glow.addColorStop(1, 'rgba(255, 207, 137, 0)');
c.fillStyle = glow;
c.fillRect(-b.s * 3, -b.s * 3, b.s * 6, b.s * 6);
c.beginPath();
c.arc(0, 0, b.s, 0, 7);
c.fillStyle = '#ffcf89';
c.fill();
},
},
];
for (let i = 0; i < 22; i++)
things.push({
r: roll.between(0.05, 0.085),
draw: (c, b) => (c.rotate(b.a), crystal(c, b.s * 1.12, i % 5 === 2)),
});
return new Loose(things);
};
const tiles = () =>
new Loose(
[...'LEXORASATWORDSMNEMONIC'].map((letter, i) => ({
r: 0.072,
up: true,
lie: roll.between(-0.9, 0.9),
draw: (c, b) => {
const s = b.s * 0.92;
c.rotate(b.a);
c.fillStyle = 'rgba(30, 40, 20, .3)';
c.beginPath();
c.roundRect(-s + 1, -s + 2.5, s * 2, s * 2, s * 0.4);
c.fill();
c.fillStyle = i % 4 ? '#fffaf0' : '#315a4d';
c.beginPath();
c.roundRect(-s, -s, s * 2, s * 2, s * 0.4);
c.fill();
c.fillStyle = i % 4 ? '#203b35' : '#fffaf0';
c.font = `700 ${s * 1.35}px "Atkinson Hyperlegible Next", "Lilita One", Georgia, sans-serif`;
c.textAlign = 'center';
c.textBaseline = 'middle';
c.fillText(letter, 0, s * 0.08);
},
})),
);
class Bag extends SandWindow {
made() {
super.made();
this.toy.closed = true;
}
toss() {
for (const x of [0.2, 0.42, 0.6, 0.83]) this.toy.tap(x, 0.94);
this.still = 0;
}
play(dt, angle, push) {
this.toy.go(0, clamp(-angle * 22 - push / 700, -1.4, 1.4));
this.toy.step(dt);
this.still = this.toy.moving || this.toy.air.length ? 0 : (this.still ?? 0) + dt;
return this.still < 0.4;
}
draw() {
super.draw(0);
}
}
const packs = [];
for (const [name, make] of [
['mm', mob],
['dz', () => new Bag(power.level)],
['aa', gems],
['lx', tiles],
]) {
const pack = document.querySelector(`.pack--${name}`);
const blister = pack.querySelector('.blister');
const canvas = document.createElement('canvas');
canvas.className = 'loose';
canvas.setAttribute('aria-hidden', 'true');
blister.append(canvas);
packs.push({
pack,
blister,
canvas,
make,
hanger: pack.querySelector('.hanger'),
model: null,
was: 0,
speed: 0,
side: 'front',
busy: true,
});
}
function fit(one) {
const [w, h] = [one.blister.clientWidth, one.blister.clientHeight];
if (!w) return;
one.model ??= one.make();
one.model.fit(surface(one.canvas, w, h, 7e5).c, w, h);
one.busy = true;
if (power.level !== 'still') return;
for (let i = 0; i < 400; i++) one.model.play(1 / 60, 0, 0);
one.model.draw();
}
function step(dt) {
scrolled(dt);
let busy = false;
for (const one of packs) {
const r = one.blister.getBoundingClientRect();
if (r.bottom < -40 || r.top > innerHeight - 30) continue;
if (!one.model) fit(one);
if (!one.model) continue;
const angle = (parseFloat(one.hanger.style.getPropertyValue('--swing')) || 0) / 57.3;
const speed = (angle - one.was) / Math.max(dt, 0.008);
const push = clamp(((speed - one.speed) / Math.max(dt, 0.008)) * r.height * 1.4, -9000, 9000);
[one.was, one.speed] = [angle, speed];
const side = one.pack.getAttribute('data-side') ?? 'front';
if (side !== one.side) {
one.side = side;
one.model.toss();
one.busy = true;
}
if (angle || Math.abs(push) > 1) one.busy = true;
if (!one.busy) continue;
one.busy = one.model.play(dt, angle, push);
one.model.draw();
busy = true;
}
return busy || Math.abs(scroll.speed) > 0.01;
}
shaped(() => {
for (const one of packs) if (one.model || power.level === 'still') fit(one);
});
on(() => {
for (const one of packs) if (one.model) fit(one);
});
const time = clock(step);
for (const what of ['scroll', 'pointermove', 'click', 'keyup'])
addEventListener(what, () => power.level !== 'still' && time.wake(), { passive: true });
return {  };
})();
} catch (wrong) {
document.documentElement.classList.remove('alive');
throw wrong;
}
})();
