/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// /magnetmob/: the crowd runs down the page itself, on a road between the words. Two set out under the headline.
// The headings of the sections are the gates, scrolling runs the crowd through them, and at the bottom some hundred stand
// round the App Store button. A tap anywhere is the magnet: it pulls the crowd, the coins and the letters of the headline.
import { apart, clamp, dice, mix, smooth } from '../_base/assets/site/toys/play.js';
import { after } from '../_base/assets/site/toys/crowd.js';
import {
  box,
  clock,
  layer,
  letters,
  on,
  over,
  power,
  scroll,
  scrolled,
  shaped,
  surface,
  taps,
} from './stage.js';
import { BACK, CHEER, STAND, coin, gate as panel, magnet, post, troop } from './army.js';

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

// --- the road
// Between two things that stand side by side, or left of them where they stand one below the other.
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

// The two edges at a height, with soft bends between one stretch and the next.
function edges(y) {
  let i = 1;
  while (i < road.length - 1 && road[i].y < y) i++;
  const [p, q] = [road[i - 1], road[i]];
  const t = smooth((y - p.y) / (q.y - p.y || 1));
  return [mix(p.a, q.a, t), mix(p.b, q.b, t)];
}

// The road itself never changes while one scrolls, so it is one drawing in the page, behind the words.
// It is only drawn again when it runs another way.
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
  // In pieces of half a screen: a browser paints the page in tiles, and for each tile it only looks at the pieces in it.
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

// --- who runs where
// The first of them is `lead` down the page. The others follow in rows, as many abreast as the road has room for.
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
      // They make for the worse gate and change their mind at the last moment.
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
    // Somebody jumped down the page: the crowd is there already and comes in from the side they came from.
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
    // Nobody stands quite still: now and then one hops, and at the end all of them do.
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

// --- what lies and stands on the way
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

// --- the magnet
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
      // Letters are too big for the heap. They hang around it in a circle, each with as much room as it is wide.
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

// --- one picture. The canvas stays with the screen, the crowd with the page.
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

// How many they are, on a small sign that runs ahead of them.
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

// Nobody has to find out by himself what a tap does: the magnet shows it once, on the headline. It waits until the page
// has its pictures and the crowd has run smoothly for a moment, so it never falls into the busiest second of all.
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

// First everything is read, then everything is written, so the browser lays the page out once and not three times.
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

// The canvas and the sheet of figures are only made again when they need another size.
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

// Without movement the crowd stands where the reader is.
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
