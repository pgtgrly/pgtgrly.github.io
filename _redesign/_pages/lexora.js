/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// /lexora/: a hard word comes together out of the letters of the text around it, gets thinner while you read, and loses its
// vowels. A little later it comes back, heavier, and holds longer, until it stays. That is how the app works. Under each word
// runs the line of how well it is known. At the end five words stand there that you met on the way. No canvas but for the
// lines: the words are type, and the typeface has every weight from a hair to a beam.
import { clamp, dice, mix, smooth } from '../_base/assets/site/toys/play.js';
import { box, clock, on, power, shaped, surface, taps } from './stage.js';

const SAYS = {
  mnemonic: 'a memory tip',
  etymology: 'where a word comes from',
  adaptive: 'changes with your answers',
  isolation: 'apart from everything else',
  curated: 'chosen with care',
};
// Where they stand, and which come. The new one is first, the ones that come back are under it.
const PLACES = [
  ['.hero', 'before', 'mnemonic'],
  ['.study-overview', 'after', 'etymology', 'mnemonic'],
  ['#practice', 'after', 'adaptive', 'etymology'],
  ['#guides', 'after', 'isolation', 'adaptive', 'mnemonic'],
  ['.download', 'after', 'curated', 'isolation', 'etymology'],
  ['#questions', 'after', 'mnemonic', 'etymology', 'adaptive', 'isolation', 'curated'],
];
// Each time it is met: how heavy it is, how many seconds it holds, and how many it takes to go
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
    rows.push({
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

// The same words in the text get a stroke of the marker once they have been met.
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

// --- where the letters come from: the text that is on the screen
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

// --- a word comes, holds, and goes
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

// How well it is known now, 0 to 1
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
      // The vowels go first. What is left of the others can just be seen.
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

// Thrown up in the air, to be put together again.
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

// --- the line of how well it is known: up each time it is met, and down more slowly each time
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

// --- everything
function step(dt) {
  let busy = false;
  for (const row of rows) {
    const top = row.top - scrollY;
    const low = top + row.high;
    row.near = low > innerHeight * 0.06 && top < innerHeight * 0.8;
    if (row.near && (row.is === 'away' || (row.is === 'gone' && row.t > 60))) call(row);
    // Off the screen it is forgotten, but for the ones that are known.
    if ((low < -60 || top > innerHeight + 60) && row.is !== 'away' && row.n < 3) rest(row);
    if (row.is !== 'away' && low > -60 && top < innerHeight + 60) {
      if (play(row, dt)) busy = true;
      line(row);
    }
  }
  return busy;
}

// Not here yet: of a word that has been met before, a little is left.
function rest(row) {
  Object.assign(row, { is: 'away', t: 0 });
  weigh(row, 100);
  for (const l of row.all) put(l, 0, 0, 0, 1, met[row.word] && !l.soft ? 0.16 : 0);
  tell(row, 0);
  line(row);
}

function measure() {
  for (const row of rows) {
    row.big.style.fontSize = '100px';
    const c = row.line.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.font = `900 100px ${getComputedStyle(row.big).fontFamily || '"Lexora Fraunces"'}`;
    const across = [...row.word].reduce((sum, letter) => sum + c.measureText(letter).width, 0); // single letters keep no company
    const wide = box(row.holder.parentNode).w;
    const beside = wide > 760;
    const many = row.holder.parentNode.querySelectorAll('.row').length;
    row.size = Math.floor(
      Math.min((wide / across) * 98, innerHeight * (beside ? [0, 0.3, 0.2, 0.16, 0, 0.13][many] : 0.3)),
    );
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
        n: row.last
          ? 4
          : Math.min(
              4,
              1 +
                PLACES.slice(
                  0,
                  PLACES.findIndex(
                    (p) =>
                      p.includes(row.word, 2) && row.holder.parentNode.previousElementSibling?.matches(p[0]),
                  ),
                ).filter((p) => p.includes(row.word, 2)).length,
            ),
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
