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
const { STEP, Toy, apart, clamp, mix, smooth } = m1;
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
const m4 = (() => {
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
const m0 = (() => {
const { apart, clamp, dice, mix, smooth } = m1;
const { after } = m2;
const { box, clock, layer, letters, on, over, power, scroll, scrolled, shaped, surface, taps, } = m3;
const { BACK, CHEER, STAND, coin, gate: panel, magnet, post, troop } = m4;
const START = 2;
const AHEAD = 0.62; // of the screen: how far down the first of them runs
const PULL = 0.75; // seconds until all hang on the magnet
const HANG = 0.75;
const GRAVITY = 1900; // points a second, each second
const MOST = 153; // 2, then +10, x3, +15 and x3
const roll = dice(11);
const $ = (q, from = document) => from.querySelector(q);
const canvas = layer('crowd');
let c;
let ratio = 1;
let cast;
let size = 30;
let phone = false;
let road = []; // knots: { y, a, b }, the road reaches from a to b there
let gates = [];
let coins = [];
let reds = [];
let ends = 0;
let begins = 0;
let badge = null;
let time = 0;
let pull = null; // the magnet at work
let used = false;
const people = [];
const titles = letters($('#hero-title')).map((el) => ({
el,
x: 0,
y: 0,
w: 0,
h: 0,
dx: 0,
dy: 0,
a: 0,
vx: 0,
vy: 0,
va: 0,
}));
function between(a, b, left) {
const [p, q] = [box(a), box(b)];
return q.x > p.right + 40 ? [p.right + 10, q.x - 10] : left;
}
function lay() {
const shell = box($('.hero'));
phone = innerWidth <= 860;
size = phone ? 27 : 34;
const left = [3, shell.x + 30];
const wide = phone ? [0, innerWidth] : [shell.x, shell.right];
road = [];
gates = [];
const zone = (y0, y1, [a, b]) => road.push({ y: y0, a, b }, { y: Math.max(y0 + 1, y1), a, b });
const hero = $('.hero');
const [h, fig] = [box(hero.children[0]), hero.children[1]];
begins = h.y + 20;
zone(shell.y, Math.max(h.bottom, box(fig).bottom) - 10, between(hero.children[0], fig, left));
for (const el of document.querySelectorAll(
'.section-head, .feature-list, .eras, .shots, .questions, .availability',
)) {
const b = box(el);
if (el.matches('.section-head')) {
const field = $('.gate', el);
const beside = phone ? left : [Math.min(b.right + 24, wide[1] - 260), wide[1]];
const g = box(field);
zone(b.y, g.y - 36, beside);
const good = gates.length % 2 ? 1 : 0; // the better one is now left and now right
const line = g.y + g.h * 0.62;
const half = Math.min(g.w, phone ? 9e3 : 860) / 2;
const mid = g.x + g.w / 2;
zone(g.y + 4, g.bottom - 4, wide);
gates.push({
text: field.dataset.gate,
worse: field.dataset.worse,
y: line,
top: g.y,
high: g.h * 0.52,
mid,
half,
good,
lit: 0,
seen: 0,
});
if (b.bottom - g.bottom > 60) zone(g.bottom + 36, b.bottom, beside);
continue;
}
const row = el.matches('.questions, .availability') ? $('.questions').children[0] : el;
const second = row.children[1];
zone(
b.y + (phone ? 0 : 10),
b.bottom,
second ? between(row.children[0], second, left) : phone ? left : [mix(b.x, b.right, 0.5) + 10, b.right],
);
}
badge = $('.finish .store-badge') && box($('.finish .store-badge'));
const f = box($('.finish'));
zone(f.y + 6, f.bottom, wide);
ends = f.bottom - 16;
road.sort((p, q) => p.y - q.y);
}
function edges(y) {
let i = 1;
while (i < road.length - 1 && road[i].y < y) i++;
const [p, q] = [road[i - 1], road[i]];
const t = smooth((y - p.y) / (q.y - p.y || 1));
return [mix(p.a, q.a, t), mix(p.b, q.b, t)];
}
let drawn = '';
function draw(wide, high) {
const way = JSON.stringify([wide, high, ends, badge?.y, road]);
if (way === drawn) return;
drawn = way;
let svg = $('.road');
if (!svg) {
svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
svg.setAttribute('class', 'road');
svg.setAttribute('aria-hidden', 'true');
document.body.prepend(svg);
}
const from = road[0].y;
const rows = [];
for (let y = from; y <= ends + 40; y += 14) {
const [a, b] = edges(y);
const rough = (Math.sin(y * 0.031) * 3 + Math.sin(y * 0.0123) * 4) * (phone ? 0.4 : 1);
rows.push([`${(a + rough).toFixed(1)} ${y}`, `${(b + rough).toFixed(1)} ${y}`]);
}
const PIECE = 32; // rows
const caps = [rows[0], rows[rows.length - 1]].map(([l, r]) => `M${l}L${r}`);
const [rim, ground, stones] = [[`<path d="${caps.join('')}"/>`], [], []];
for (let i = 0; i < rows.length - 1; i += PIECE) {
const part = rows.slice(Math.max(0, i - 1), i + PIECE + 1); // one row over the piece before, so no seam shows
const [l, r] = [part.map((row) => row[0]).join('L'), part.map((row) => row[1]).reverse()];
rim.push(`<path d="M${l}M${r.join('L')}"/>`);
ground.push(`<path d="M${l}L${r.join('L')}Z"/>`);
stones.push([]);
}
const lay = dice(4);
for (let y = from + 20; y < ends; y += 26) {
const [a, b] = edges(y);
for (let x = a + 14 + lay() * 30; x < b - 16; x += 40 + lay() * 90)
stones[Math.min(stones.length - 1, Math.floor((y - from) / 14 / PIECE))].push(
`M${x.toFixed(0)} ${(y + lay() * 18).toFixed(0)}h${(6 + lay() * 13).toFixed(0)}`,
);
}
svg.setAttribute('width', wide);
svg.setAttribute('height', high);
svg.innerHTML =
`<g fill="none" stroke="#3a51a6" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${rim.join('')}</g>` +
`<g fill="#1b2b66">${ground.join('')}</g>` +
`<g fill="none" stroke="#27408f" stroke-width="7" stroke-linecap="round">${stones.map((d) => `<path d="${d.join('')}"/>`).join('')}</g>`;
}
function line(n, lead) {
const spots = [];
const gap = size * 0.6;
let y = lead;
for (let row = 0; spots.length < n && row < 400; row++) {
const [a, b] = edges(y);
const room = b - a - size * 0.7;
let middle = (a + b) / 2;
const many = Math.max(
1,
Math.min(Math.floor(room / gap) + 1, Math.ceil(Math.sqrt(n * 2.4)), n - spots.length),
);
const g = gates.find((one) => y > one.y - 230 && y < one.y + 60);
if (g) {
const good = g.mid + (g.good ? 0.5 : -0.5) * g.half;
const bad = g.mid - (g.good ? 0.5 : -0.5) * g.half * 0.8;
const away = g.y - y;
middle =
away > 70 ? mix(bad, middle, smooth((away - 90) / 130)) : mix(good, bad, smooth((away - 14) / 56));
if (away < 0) middle = mix(good, middle, smooth(-away / 90));
}
for (let k = 0; k < many; k++) {
const x = middle + (k - (many - 1) / 2) * gap + (row % 2) * gap * 0.4;
if (badge && y > badge.y - 26 && y < badge.bottom + size && x > badge.x - 18 && x < badge.right + 18)
continue; // the button is an island
spots.push([clamp(x, a + size * 0.32, b - size * 0.32), y]);
}
y -= size * (badge && y > badge.y - 60 ? 0.62 : 0.52);
if (y < begins) y = begins;
}
return spots;
}
const wanted = (lead) =>
Math.min(
MOST,
gates.reduce((n, g) => (lead > g.y + 10 ? after(g.text, n) : n), START),
);
const where = () =>
clamp(
scrollY + innerHeight * AHEAD,
begins + 60,
scrollY + innerHeight > document.documentElement.scrollHeight - 60 ? ends : ends - 10,
);
function born(x, y, small = 0) {
return {
x,
y,
vx: 0,
vy: 0,
stride: roll() * 6,
grown: small ? 0 : 1,
a: 0,
va: 0,
up: 0,
vup: 0,
back: false,
hop: roll() * 9,
gone: 0,
};
}
let lead = 0;
function run(dt) {
const goal = where();
if (Math.abs(goal - lead) > innerHeight * 1.6) {
lead = goal - Math.sign(goal - lead) * innerHeight * 0.9;
const spots = line(wanted(lead), lead);
people.length = 0;
for (const [x, y] of spots) people.push(born(x, y));
}
lead += clamp(goal - lead, -1500 * dt, 1500 * dt);
const n = wanted(lead);
const alive = people.filter((p) => !p.gone);
if (alive.length < n) {
const g = [...gates].reverse().find((one) => lead > one.y + 10);
for (let k = 0; k < Math.min(3, n - alive.length); k++) {
const x = g ? g.mid + (g.good ? 0.5 : -0.5) * g.half + roll.between(-0.4, 0.4) * g.half * 0.8 : 0;
const p = g ? born(x, g.y + roll.between(2, 14), 1) : born(edges(lead)[0] + 20, lead, 1);
people.push(p);
if (g) g.lit = 1;
}
} else if (alive.length > n) for (const p of alive.slice(n, n + 4)) p.gone = 0.01;
const spots = line(n, lead);
let k = 0;
for (const p of people) {
const [tx, ty] = p.gone ? [p.x, p.y - 20] : spots[Math.min(k++, spots.length - 1)];
const still = Math.hypot(tx - p.x, ty - p.y) < 3;
const speed = Math.min(Math.hypot(tx - p.x, ty - p.y) * 6.5, 1700);
const a = Math.atan2(ty - p.y, tx - p.x);
p.vx += (Math.cos(a) * speed - p.vx) * Math.min(1, dt * 11);
p.vy += (Math.sin(a) * speed - p.vy) * Math.min(1, dt * 11);
p.x += p.vx * dt;
p.y += p.vy * dt;
const v = Math.hypot(p.vx, p.vy);
p.pace = still ? 0 : v;
p.stride += dt * (still || v < 14 ? 0 : 7 + v * 0.02);
p.back = ty - p.y < -size * 1.6; // only who really runs back up turns round
p.grown = Math.min(1, p.grown + dt * 5);
if (p.gone) p.gone += dt * 4;
p.hop -= dt * (lead > ends - 60 ? 9 : 1);
if (p.hop < 0 && p.up === 0) ((p.vup = roll.between(110, 190)), (p.hop = roll.between(3, 14)));
p.up = Math.max(0, p.up + p.vup * dt);
p.vup = p.up > 0 || p.vup > 0 ? p.vup - 900 * dt : 0;
}
for (let i = people.length - 1; i >= 0; i--) if (people[i].gone >= 1) people.splice(i, 1);
spread(people);
for (const p of people) {
const [l, r] = edges(p.y);
p.x = clamp(p.x, l + 7, r - 7);
}
}
const [xs, ys] = [new Float32Array(256), new Float32Array(256)];
function spread(all, gap = size * 0.52, firm = 0.6) {
all.forEach((p, i) => ((xs[i] = p.x), (ys[i] = p.y)));
apart(xs, ys, all.length, gap, firm);
all.forEach((p, i) => ((p.x = xs[i]), (p.y = ys[i])));
}
function furnish() {
const top = scrollY - 80;
const low = scrollY + innerHeight + 80;
if (!coins.length)
for (let y = begins + 160; y < ends - 120; y += roll.between(90, 190)) {
const [a, b] = edges(y);
if (gates.some((g) => y > g.top - 10 && y < g.y + 24) || (badge && y > badge.y - 30)) continue;
coins.push({
x: mix(a + 12, b - 12, roll()),
y,
turn: roll() * 6,
up: 0,
taken: 0,
r: phone ? 6.5 : 8,
});
}
if (!reds.length)
for (const g of gates)
for (let k = 0; k < (phone ? 6 : 9); k++)
reds.push({
x: g.mid + (g.good ? 0.5 : -0.5) * g.half + (k - (phone ? 2.5 : 4)) * size * 0.72,
y: g.y + (phone ? 44 : 58) + (k % 2) * 9,
home: null,
hit: 0,
vx: 0,
vy: 0,
a: 0,
va: 0,
up: 0,
stride: roll() * 6,
});
return [top, low];
}
function play(dt) {
const [top, low] = furnish();
for (const one of coins) {
one.turn += dt * 3;
if (one.taken) {
one.taken += dt * 2.4;
if (one.taken > 1 && (one.y < top || one.y > low)) one.taken = 0;
continue;
}
if (
one.y > top &&
one.y < low &&
people.some((p) => Math.abs(p.x - one.x) < size * 0.5 && Math.abs(p.y - one.y) < size * 0.4)
)
one.taken = 0.01;
}
for (const r of reds) {
r.home ??= [r.x, r.y];
if (r.hit) {
r.hit += dt;
r.vy += GRAVITY * dt;
r.x += r.vx * dt;
r.y += r.vy * dt;
r.a += r.va * dt;
if (r.hit > 1.6 && (r.home[1] < top || r.home[1] > low || lead < r.home[1] - innerHeight * 0.5))
Object.assign(r, { x: r.home[0], y: r.home[1], hit: 0, a: 0 });
continue;
}
if (r.y < top || r.y > low) continue;
r.stride += dt * 2;
const by = people.find((p) => Math.abs(p.x - r.x) < size * 0.62 && Math.abs(p.y - r.y) < size * 0.5);
if (by) knock(r, r.x - by.x + roll.between(-20, 20), 1);
}
}
function knock(r, side, how) {
Object.assign(r, {
hit: 0.01,
vx: (side / size) * 260 + roll.between(-160, 160),
vy: -roll.between(480, 860) * how,
va: roll.between(-13, 13),
});
}
function attract(x, y) {
if (pull && !pull.flung) return void (pull.t = Math.max(pull.t, PULL + HANG)); // let go
for (const p of people) Object.assign(p, { ax: p.x, ay: p.y - size * 0.5, a: 0, vx: 0, vy: 0 });
const near = (p) => Math.abs(p.y - y) < innerHeight * 0.9;
const titled = titles.filter((l) => l.y > scrollY - 60 && l.y < scrollY + innerHeight + 60);
pull = {
x,
y,
t: 0,
flung: 0,
who: people.filter(near),
coins: coins
.filter((one) => !one.taken && near(one))
.slice(0, 16)
.map((one) => ({ one, x: one.x, y: one.y, vx: 0, vy: 0 })),
reds: reds.filter((r) => !r.hit && near(r)),
titles: titled,
};
for (const r of pull.reds) Object.assign(r, { ax: r.x, ay: r.y - size * 0.5, vx: 0, vy: 0 });
const all = titled.reduce((n, l) => n + l.w + 5, 0) || 1;
let at = 0;
for (const l of titled) {
l.at = 0.56 + (at + l.w / 2) / all;
at += l.w + 5;
l.el.style.willChange = 'transform';
}
pull.round = (all * 1.04) / (2 * Math.PI);
}
function drag(p, dt, x, y, t, reach) {
const [dx, dy] = [x - p.ax, y - p.ay];
const d = Math.hypot(dx, dy) || 1;
const force = Math.min(16000, 2600000 / d) * smooth(t / 0.22);
const keep = Math.exp(-dt * 6);
p.vx = (p.vx + (dx / d) * force * dt) * keep;
p.vy = (p.vy + (dy / d) * force * dt) * keep;
const late = smooth((t - 0.2) / (PULL - 0.2)) * dt * 7 * clamp(d / reach - 0.6);
p.ax += p.vx * dt + dx * late;
p.ay += p.vy * dt + dy * late;
p.a += (p.x > x ? 1 : -1) * Math.min(12, 900 / d) * dt * smooth(t / 0.3);
}
function hold(dt) {
const m = pull;
m.t += dt;
const reach = size * (1 + Math.sqrt(m.who.length + m.titles.length * 3) * 0.34);
if (!m.flung) {
const all = [...m.who, ...m.reds];
for (const p of all) drag(p, dt, m.x, m.y + size * 0.6, m.t, reach);
all.forEach((p, i) => ((xs[i] = p.ax), (ys[i] = p.ay)));
for (let k = 0; k < 2; k++) apart(xs, ys, Math.min(all.length, 256), size * 0.6, 0.8);
all.forEach((p, i) => i < 256 && ((p.ax = xs[i]), (p.ay = ys[i])));
for (const one of m.coins) {
const t = smooth(m.t / 0.6);
[one.x, one.y] = [mix(one.one.x, m.x, t), mix(one.one.y, m.y, t)];
}
m.titles.forEach((l, i) => {
const a = l.at * 2 * Math.PI + m.t * 0.7;
const far = Math.max(reach + l.h * 0.36, m.round);
const t = smooth((m.t - (i % 5) * 0.03) / (PULL * 0.8));
l.dx = mix(0, m.x + Math.cos(a) * far - l.x, t);
l.dy = mix(0, m.y + Math.sin(a) * far - l.y, t);
l.a = t * (a + Math.PI / 2 + ((i % 3) - 1) * 0.3);
});
if (m.t > PULL + HANG) fling();
} else {
m.flung += dt;
let up = 0;
for (const p of m.who) {
const t = Math.min(1, m.flung / p.long);
const out = 1 - (1 - t) ** 1.7;
p.ax = mix(p.fx, p.x, out);
p.ay = mix(p.fy, p.y - size * 0.5, out) - p.arc * 4 * t * (1 - t);
p.a = mix(p.fa, p.turns, t);
if (t < 1) up++;
}
for (const l of m.titles) {
const t = clamp(m.flung / l.long);
const out = 1 - (1 - t) ** 2.2;
l.dx = l.fx * (1 - out);
l.dy = l.fy * (1 - out) - 90 * 4 * t * (1 - t);
l.a =
l.fa * (1 - smooth(t)) +
Math.sin(Math.min(1, Math.max(0, m.flung - l.long) * 3.4) * Math.PI * 3) *
0.08 *
(m.flung > l.long ? clamp(1 - (m.flung - l.long) * 3) : 0);
if (m.flung < l.long + 0.34) up++;
}
if (!up) {
for (const p of m.who) Object.assign(p, { a: 0, vx: 0, vy: 0 });
for (const l of m.titles) Object.assign(l.el.style, { transform: '', willChange: '' });
pull = null;
return;
}
}
for (const l of m.titles)
l.el.style.transform = `translate(${l.dx.toFixed(1)}px, ${l.dy.toFixed(1)}px) rotate(${l.a.toFixed(3)}rad)`;
}
function fling() {
const m = pull;
m.flung = 0.001;
const spots = line(people.length, lead);
for (const p of m.who) {
const spot = spots[people.indexOf(p)] ?? [p.x, p.y];
[p.x, p.y] = spot;
const far = Math.hypot(p.x - p.ax, p.y - p.ay);
Object.assign(p, {
fx: p.ax,
fy: p.ay,
fa: p.a % (2 * Math.PI),
turns: (roll() < 0.5 ? -1 : 1) * 2 * Math.PI,
long: clamp(far / 900 + roll.between(0.3, 0.5), 0.4, 1.1),
arc: roll.between(40, 150),
});
}
for (const r of m.reds) {
[r.x, r.y] = [r.ax, r.ay + size * 0.5];
const a = Math.atan2(r.ay - m.y, r.ax - m.x);
Object.assign(r, {
hit: 0.01,
vx: Math.cos(a) * roll.between(300, 900),
vy: Math.sin(a) * 500 - 500,
va: roll.between(-14, 14),
});
}
for (const one of m.coins) Object.assign(one.one, { taken: 0.01 });
for (const l of m.titles)
Object.assign(l, {
fx: l.dx,
fy: l.dy,
fa: Math.atan2(Math.sin(l.a), Math.cos(l.a)),
long: roll.between(0.45, 0.8),
});
m.rings = 1;
}
function picture() {
const top = scrollY;
c.setTransform(1, 0, 0, 1, 0, 0);
c.clearRect(0, 0, canvas.width, canvas.height);
c.setTransform(ratio, 0, 0, ratio, 0, -top * ratio);
const low = top + innerHeight + 60;
const seen = (y) => y > top - 60 && y < low;
const flat = [];
for (const one of coins)
if (seen(one.y) && one.taken < 1 && !(pull && pull.coins.some((k) => k.one === one)))
flat.push([one.y, one, 'coin']);
for (const g of gates) if (g.y > top - 40 && g.y < low + g.high) flat.push([g.y, g, 'gate']);
for (const r of reds)
if (!r.hit && seen(r.y) && !(pull && !pull.flung && pull.reds.includes(r))) flat.push([r.y, r, 'red']);
const air = [];
for (const p of people) {
if (pull && pull.who.includes(p) && (!pull.flung || pull.flung < p.long)) air.push(p);
else if (seen(p.y)) flat.push([p.y, p, 'blue']);
}
flat.sort((a, b) => a[0] - b[0]);
for (const [, one, what] of flat) {
if (what === 'coin') {
const t = smooth(one.taken);
c.save();
c.globalAlpha = 1 - t;
c.translate(one.x, one.y - 8 - t * 46);
coin(c, one.r * (1 + t * 0.5), one.turn + t * 9);
c.restore();
} else if (what === 'gate') {
const w = one.half;
for (const k of [0, 1]) {
const good = k === one.good;
panel(
c,
one.mid + (k - 0.5) * w,
one.y,
w - 8,
one.high,
good ? one.text : one.worse,
good,
good ? one.lit : 0,
time + k * 0.4,
);
}
for (const k of [-1, 0, 1]) post(c, one.mid + k * w, one.y + 2, one.high);
} else if (what === 'red') cast.put(c, 'red', STAND, one.x, one.y + Math.sin(one.stride) * 0.6);
else {
const f = one.pace > 14 ? Math.floor(one.stride) % 6 : one.up > 2 && lead > ends - 60 ? CHEER : STAND;
const s = smooth(one.grown) * (one.gone ? 1 - smooth(one.gone) : 1);
cast.put(
c,
'blue',
one.back && f < 6 ? BACK + f : f,
one.x,
one.y - one.up * 0.12,
clamp(one.vx * 0.0006, -0.22, 0.22),
s,
);
}
}
for (const r of reds) if (r.hit && r.hit < 1.6 && seen(r.y)) cast.put(c, 'red', CHEER, r.x, r.y, r.a);
count();
if (pull) {
const m = pull;
for (const p of [...(m.flung ? [] : m.reds), ...air])
cast.put(c, m.reds.includes(p) ? 'red' : 'blue', CHEER, p.ax, p.ay + size * 0.5, p.a);
for (const one of m.flung ? [] : m.coins) {
c.save();
c.translate(one.x, one.y);
coin(c, one.one.r, one.one.turn * 3);
c.restore();
}
c.save();
c.translate(m.x, m.y);
const pop = m.flung ? Math.max(0, 1 - m.flung * 4) : smooth(m.t / 0.14);
for (let k = 0; k < 3; k++) {
const t = m.flung ? clamp(m.flung * 1.6 - k * 0.12) : 1 - ((m.t * 1.7 + k / 3) % 1);
c.beginPath();
c.arc(0, 0, 20 + t * (m.flung ? 420 : 190), 0, 7);
c.lineWidth = m.flung ? 5 * (1 - t) : 3 * (1 - t);
c.strokeStyle = `rgba(157, 183, 255, ${(1 - t) * 0.7 * (m.flung ? 1 : pop)})`;
if (t > 0 && t < 1) c.stroke();
}
if (pop > 0) {
c.rotate(Math.sin(time * 30) * 0.05);
c.translate(0, -size * 1.5);
magnet(c, (phone ? 58 : 76) * pop);
}
c.restore();
}
}
let sign = START;
let swell = 0;
function count() {
const n = people.reduce((k, p) => k + !p.gone, 0);
if (n !== sign) swell = 1;
sign = n;
swell *= 0.9;
if (!people.length || pull) return;
const x = people[0].x + (people[Math.min(1, n - 1)].x - people[0].x) / 2;
const y = Math.max(...people.slice(0, 8).map((p) => p.y)) + 17;
const high = (phone ? 17 : 21) * (1 + swell * 0.3);
c.font = `400 ${high * 0.74}px "Alfa Slab One", Rockwell, Georgia, serif`;
const wide = c.measureText(String(n)).width + high * 0.9;
const [a, b] = edges(y);
const at = clamp(x, a + wide / 2 + 3, b - wide / 2 - 3);
c.beginPath();
c.roundRect(at - wide / 2, y - high / 2, wide, high, high / 2);
c.fillStyle = '#070d24';
c.fill();
c.lineWidth = 1.5;
c.strokeStyle = swell > 0.2 ? '#ffc93c' : '#4a7dff';
c.stroke();
c.fillStyle = '#fff6e2';
c.textAlign = 'center';
c.textBaseline = 'middle';
c.fillText(String(n), at, y + high * 0.04);
}
let since = 0;
let even = 0;
function greet(dt) {
since += dt;
even = dt < (power.level === 'light' ? 0.045 : 0.024) ? even + 1 : 0;
if (since < 1.1 || (since < 4 && (document.readyState !== 'complete' || even < 12))) return;
used = true;
if (scroll.y > innerHeight * 0.3) return;
const b = box($('#hero-title'));
attract(Math.min(b.x + b.w * 0.5, innerWidth * 0.62), b.y + b.h * 0.62);
}
function step(dt, now) {
time = now;
scrolled(dt);
if (!used) greet(dt);
for (const g of gates) g.lit = Math.max(0, g.lit - dt * 2.4);
if (pull) hold(dt);
if (!pull) run(dt);
play(dt);
picture();
}
function measure() {
for (const l of titles) l.el.style.transform = '';
lay();
for (const l of titles) {
const b = box(l.el);
Object.assign(l, { x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w, h: b.h });
}
const page = [document.documentElement.clientWidth, Math.ceil(box($('main')).bottom)];
const screen = over(canvas);
coins = [];
reds = [];
pull = null;
draw(...page);
paint(screen);
}
let made = '';
function paint(screen = over(canvas)) {
const now = [screen, size, power.level, devicePixelRatio].join();
if (now !== made) {
made = now;
({ c, ratio } = surface(canvas, ...screen));
cast = troop(size, ratio);
}
stand();
}
function stand() {
if (power.level !== 'still') return;
lead = where();
furnish();
people.length = 0;
for (const [x, y] of line(wanted(lead), lead)) people.push(born(x, y));
people.forEach((p) => (p.pace = 0));
picture();
}
shaped(measure);
on(() => paint());
addEventListener('scroll', stand, { passive: true });
document.fonts?.load?.('40px "Alfa Slab One"').then(stand);
lead = where();
for (const [x, y] of line(wanted(lead), lead)) people.push(born(x, y));
const go = clock(step);
taps((x, y) => {
used = true;
if (power.level !== 'still') attract(x, y + scrollY);
go.wake();
});
return {  };
})();
} catch (wrong) {
document.documentElement.classList.remove('alive');
throw wrong;
}
})();
