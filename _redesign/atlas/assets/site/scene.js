/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A relief map on a table. The page is the sheet: scrolling and dragging move over it, and all the land on it is worked out while you watch.
import { state } from './state.js';
import { setting } from './atlas/plan.js';
import { Pen, soft } from './atlas/pen.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { read } from './words.js';
import { root, $, $$, calm, pin, title, cv, map, table, g, s } from './stage.js';
import { big, height, lay, reach, size, fail, drop } from './land.js';
import { ORDERS, tiles, respell, sheetOf, draw } from './printing.js';
import { loop, ship, whale, vents, train, LUCKY, omen } from './life.js';

export let quality = 1;
export const along = (d) => {
  d = clamp(d, 0, train.L.at(-1));
  let a = 0,
    b = train.L.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    train.L[m] <= d ? (a = m) : (b = m);
  }
  const f = (d - train.L[a]) / (train.L[b] - train.L[a] || 1),
    p = state.rail[a],
    q = state.rail[b];
  return [mix(p[0], q[0], f), mix(p[1], q[1], f)];
};
const ease = (a, b, r, dt) => (Math.abs(b - a) < 1e-3 ? b : a + (b - a) * (1 - Math.exp(-r * dt))),
  to = (k, r, dt) => {
    const v = ease(s[k], s[k + 'To'], r, dt);
    if (v !== s[k]) {
      s[k] = v;
      state.all = true;
    }
  };
function tick(dt) {
  if (!calm) s.t += dt;
  to('sun', 6, dt);
  if (Math.abs(s.leanTo - s.lean) > 0.012) to('lean', 5, dt);
  to('sea', 3, dt);
  to('rain', 1.6, dt);
  to('ice', 1.1, dt);
  to('inv', 2.2, dt);
  to('slip', 2, dt);
  to('broke', 3, dt);
  if (s.crawl > 0) {
    s.crawl -= dt;
    s.slide += dt * 0.9;
    state.all = true;
  }
  s.flash = Math.max(0, s.flash - dt * 2.2);
  s.glee = Math.max(0, s.glee - dt);
  s.shake = Math.max(0, s.shake - dt * 1.4);
  if (s.ring[3] > 0) {
    s.ring = [s.ring[0], s.ring[1], s.ring[2] + dt * 760, Math.max(0, s.ring[3] - dt * 0.7)];
  }
  if (s.whole !== s.wholeTo)
    s.whole = Math.abs(s.wholeTo - s.whole) < 0.004 ? s.wholeTo : ease(s.whole, s.wholeTo, 5, dt);
  if (s.burn > 0) {
    s.burn -= dt;
    if (s.burn <= 0) boom();
  }
  if (s.heal > 0 && (s.heal -= dt) <= 0) {
    s.brokeTo = s.invTo = s.slipTo = 0;
    s.iceTo = 0;
  }
  for (const id in state.batches) grow(state.batches[id], dt);
  state.streams = state.streams.filter((q) => {
    grow(q, dt);
    q.age += dt;
    if (q.age > 22) {
      q.mesh.drop();
      state.all = true;
    }
    return q.age <= 22;
  });
  for (const [i, t] of tiles().entries()) {
    let on = 0;
    if (t.p < 1) {
      t.p = Math.min(1, t.p + dt * 0.8);
      const f = smooth(0, 1, t.p);
      t.x = mix(t.x0, t.x1, f);
      t.y = mix(t.y0, t.y1, f);
      on = 1;
    }
    const goal = s.dip === i ? 0.25 : s.upTo[i];
    if (s.up[i] !== goal && t.p >= 0) {
      s.up[i] = goal > s.up[i] ? Math.min(goal, s.up[i] + dt * 1.1) : Math.max(goal, s.up[i] - dt * 1.8);
      on = 1;
    } else if (s.dip === i) s.dip = -1;
    if (on) state.dirty.push(sheetOf());
  }
  const fz = s.spell || s.slid ? 1 : 0;
  s.ran = calm ? fz : fz ? Math.min(1, s.ran + dt * 0.7) : Math.max(0, s.ran - dt * 0.7);
  if (!calm) {
    ship.t += dt * 0.022;
    const p = loop(state.L.P.ship, ship.t % state.L.P.ship.length),
      q = loop(state.L.P.ship, (ship.t + 0.02) % state.L.P.ship.length);
    ship.x = p[0];
    ship.y = p[1];
    ship.f = q[0] < p[0] ? -1 : 1;
    ship.a = clamp(
      ship.a +
        (height(p[0], p[1] + 14) < s.sea - 0.3 &&
        [
          [60, 0],
          [-60, 0],
          [0, -44],
          [40, -40],
          [-40, -40],
        ].every((o) => height(p[0] + o[0] * big(), p[1] + o[1] * big()) < s.sea - 0.1)
          ? dt
          : -dt * 2.5),
    );
    whale.t += dt;
  } else {
    const p = loop(state.L.P.ship, 0.5);
    ship.x = p[0];
    ship.y = p[1];
  }
  if (!calm) {
    s.vent = (s.vent || 0) + dt * (s.broke > 0.5 ? 4 : 1.6);
    while (s.vent > 1) {
      s.vent -= 1;
      const [x, y, R] = state.L.P.vol,
        b = s.broke > 0.5;
      vents.push([
        x + (b ? -0.13 : 0.476) * R + (Math.random() - 0.5) * R * (b ? 0.4 : 0.1),
        y + (b ? 0.1 : -0.55) * R,
        0,
      ]);
    }
    for (const p of vents) {
      p[2] += dt;
      p[0] += dt * (13 + p[2] * 4);
      p[1] -= dt * 21;
    }
    while (vents.length && vents[0][2] > 4) vents.shift();
  }
  if (state.rail) {
    if (!train.L || train.of !== state.rail) {
      train.of = state.rail;
      train.L = [0];
      for (let i = 1; i < state.rail.length; i++)
        train.L.push(
          train.L[i - 1] +
            Math.hypot(state.rail[i][0] - state.rail[i - 1][0], state.rail[i][1] - state.rail[i - 1][1]),
        );
      train.d = train.L.at(-1) * 0.3;
    }
    const end = train.L.at(-1);
    if (!calm) {
      train.d += train.v * dt * 44 * big();
      if ((train.d > end - 6 && train.v > 0) || (train.d < 6 && train.v < 0)) train.v *= -1;
      train.p = (train.p || 0) + dt;
      if (train.p > 0.35) {
        train.p = 0;
        train.puffs.push([...along(train.d), 0]);
      }
      for (const p of train.puffs) {
        p[2] += dt;
        p[0] += dt * 7;
        p[1] -= dt * 9;
      }
      train.puffs = train.puffs.filter((p) => p[2] < 2.2);
    }
  }
  if (
    !calm &&
    seen(state.L.P.vol[0], state.L.P.vol[1], state.L.P.vol[2]) &&
    s.t - s.last > (slow ? 0.5 : 0.07)
  ) {
    s.last = s.t;
    s.lick = 1;
  }
  snd?.tick(dt, s);
  view();
}
const grow = (b, dt) => {
    if (b.grow < b.to) {
      b.grow = Math.min(b.to, b.grow + dt * b.rate);
      state.all = true;
    }
  },
  seen = (x, y, r) => {
    const y0 = scrollY / state.L.k - state.L.top - state.L.rim;
    return y + r > y0 && y - r < y0 + state.L.Hu;
  };
// ---------------------------------------------------------------- where you are
function view() {
  const y0 = scrollY / state.L.k - state.L.top - state.L.rim,
    mid = [s.x + state.L.Wu / 2, y0 + state.L.Hu / 2];
  let z = 1,
    x = mid[0],
    y = mid[1];
  if (s.whole > 0) {
    const Z = state.L.small
      ? (state.L.SW + state.L.M * 2 + 30) / state.L.Wu
      : (state.L.SW + state.L.M * 2 + 60) / (state.L.Wu * 0.6);
    const fx = state.L.small ? state.L.SW / 2 : state.L.SW / 2 + state.L.Wu * Z * 0.19;
    z = Math.pow(Z, s.whole);
    x = mix(x, fx, s.whole);
    y = state.L.small ? y + state.L.Hu * Z * 0.18 * s.whole : y;
    y = clamp(y, -state.L.top + state.L.Hu * 0.0, state.L.SH + state.L.M);
  }
  if (s.fly) {
    const f = s.fly,
      t = f.t;
    x = mix(f.a[0], f.b[0], t);
    y = mix(f.a[1], f.b[1], t);
    z = Math.exp(Math.log(f.z0) * (1 - t) + Math.sin(t * Math.PI) * f.lift);
    if (f.t >= 1) z = 1;
  }
  if (Math.abs(z - 1) < 0.001) z = 1;
  const k = s.shake * s.shake * 7;
  s.z = z;
  s.cx = x - (state.L.Wu * z) / 2 + (k ? Math.sin(s.t * 71) * k : 0);
  s.cy = y - (state.L.Hu * z) / 2 + (k ? Math.cos(s.t * 83) * k : 0);
  const sy = scrollY;
  cv.style.transform = `translate3d(0,${sy - state.over}px,0)`;
  map.style.transform =
    z === 1 && !k
      ? `translate3d(${-s.cx * state.L.k}px,0,0)`
      : `translate3d(${(-s.cx * state.L.k) / z}px,${sy - ((s.cy + state.L.top + state.L.rim) * state.L.k) / z}px,0) scale(${1 / z})`;
}
function fly(x, y, done) {
  const Y = clamp(
      y,
      state.L.Hu / 2 - state.L.top - state.L.rim,
      state.L.SH + state.L.M + state.L.tail - state.L.Hu / 2,
    ),
    X = clamp(x - state.L.Wu / 2, ...reach()) + state.L.Wu / 2,
    sy = (Y - state.L.Hu / 2 + state.L.top + state.L.rim) * state.L.k;
  closeIndex(false);
  if (calm) {
    s.whole = s.wholeTo = 0;
    s.x = X - state.L.Wu / 2;
    scrollTo({ top: sy, behavior: 'instant' });
    state.all = true;
    done?.();
    return;
  }
  const a = [s.cx + (state.L.Wu * s.z) / 2, s.cy + (state.L.Hu * s.z) / 2],
    far = Math.hypot(a[0] - X, a[1] - Y) / state.L.Hu;
  s.fly = {
    a,
    b: [X, Y],
    t: 0,
    z0: s.z,
    lift: Math.min(0.95, far * 0.28),
    time: clamp(0.7 + far * 0.3, 0.8, 2.4),
    done,
    sy,
  };
  s.whole = s.wholeTo = 0;
}
function flying(dt) {
  const f = s.fly;
  if (!f) return;
  f.p = Math.min(1, (f.p || 0) + dt / f.time);
  f.t = f.p * f.p * (3 - 2 * f.p);
  if (f.p >= 1) {
    s.fly = null;
    s.x = f.b[0] - state.L.Wu / 2;
    scrollTo({ top: f.sy, behavior: 'instant' });
    f.done?.();
  }
}
// ---------------------------------------------------------------- what you can do
const say = (t, place) => {
  const p = $('#say');
  p.textContent = t;
  if (place) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Go to ' + place.name;
    b.onclick = () => visit(place);
    p.append(' ', b);
  }
  root.classList.toggle('told', !!t);
  clearTimeout(say.t);
  const off = () =>
    p.matches(':hover') || p.contains(document.activeElement)
      ? (say.t = setTimeout(off, 3000))
      : root.classList.remove('told');
  say.t = setTimeout(off, place ? 40000 : 9000);
};
const places = () => {
  const P = state.L.P.places;
  const by = (sel, id, kind) =>
    $$(sel).map((e, i) => ({
      name: e.querySelector('a').textContent,
      el: e.querySelector('a'),
      x: P[kind][i][0] + (state.L.small ? 330 : 120),
      y: P[kind][i][1] + 30,
      dot: P[kind][i],
    }));
  return [
    {
      name: 'Pranav Garg',
      el: null,
      x: state.L.Wu / 2 + state.L.vx,
      y: 0,
      dot: [state.L.P.name.lines[0].x, state.L.P.name.lines[0].y],
      kind: 'Mountains',
    },
    {
      name: 'Open sea',
      el: $('#q'),
      x: state.L.P.word.x,
      y: state.L.P.word.y,
      dot: [state.L.P.word.x, state.L.P.word.y],
      kind: 'Islands',
    },
    {
      name: $('#h-studio').textContent,
      el: $('.studio a'),
      x: state.L.small ? state.L.P.vol[0] : 660,
      y: state.L.P.vol[1] + (state.L.small ? 720 : 70),
      dot: state.L.P.vol,
      kind: 'Islands',
    },
    ...by('.town', 'talk', 'talk').map((p) => ({ ...p, kind: 'Towns' })),
    ...by('.hamlet', 'post', 'post').map((p) => ({ ...p, kind: 'Villages' })),
    ...by('.station', 'stop', 'stop').map((p) => ({ ...p, kind: 'Stops on the line' })),
  ];
};
const visit = (p) => {
  root.classList.remove('told');
  fly(p.x, p.y, () => {
    p.el?.focus({ preventScroll: true });
    s.ring = [p.dot[0], p.dot[1], 10, 0.8];
  });
};
export function raise(t, quick = false) {
  t = t
    .toUpperCase()
    .normalize('NFD')
    .replace(/[^A-Z0-9 .+/:'!&-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
  if (!t) return '';
  const z = state.L.P.word,
    f = setting(t, z);
  s.word = t;
  s.wait = ['word'];
  drop('wordtown');
  state.work.postMessage({
    do: 'word',
    ...f,
    pad: 1,
    seed: [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 1023, 7),
    quick: quick || calm,
  });
  s.rising = 1;
  return t;
}
const go = (t) => {
  const w = raise(t);
  if (!w) {
    say('Letters and numbers only, please.');
    return;
  }
  const hit = places().find((p) => p.name.toUpperCase().includes(w) && w.length > 2);
  omen(w);
  say(`${w} is coming up out of the sea.`, hit);
  const inView = seen(state.L.P.word.x, state.L.P.word.y, -60) && !s.whole;
  if (!inView)
    fly(state.L.P.word.x + (state.L.small ? 0 : -46), state.L.P.word.y - (state.L.small ? 120 : 20));
};
export const sea = $('[data-turn=sea]'),
  sunk = $('[data-turn=sun]'),
  press2 = (n, v) => {
    const b = $(`[data-do=${n}]`);
    b.setAttribute('aria-pressed', v);
    s[n + 'To'] = v ? 1 : 0;
    if (calm) {
      s[n] = s[n + 'To'];
      state.all = true;
    }
  };
sea.oninput = () => {
  const v = +sea.value / 100;
  s.seaTo = v < 0 ? v * 3.1 : v * 11;
  if (calm) {
    s.sea = s.seaTo;
    state.all = true;
  }
  sea.setAttribute('aria-valuetext', v ? (v < 0 ? 'lower' : 'higher') : 'as printed');
  if (v < -0.62 && !s.found) {
    s.found = 1;
    say('The sea has gone out. There is something written on its floor, further east.');
  }
};
sunk.oninput = () => {
  s.sunTo = (+sunk.value * Math.PI) / 180;
  if (calm) {
    s.sun = s.sunTo;
    state.all = true;
  }
};
const LEFT = [
  'like a star',
  'with a lagoon',
  'like a snail',
  'with a face',
  'like a question',
  'like a heart',
];
function boom() {
  s.booms++;
  const n = s.booms,
    [x, y, R] = state.L.P.vol,
    kind = (n - 1 + seed) % 6,
    was = read(ORDERS[s.spell]),
    next = (s.spell + 1) % ORDERS.length;
  s.brokeTo = 1;
  s.flash = calm ? 0 : 0.75;
  s.shake = calm ? 0 : 1;
  s.ring = calm ? [0, 0, 0, 0] : [x, y, R * 0.3, 1.2];
  s.glee = 5;
  respell(next);
  state.work.postMessage({
    do: 'isle',
    kind,
    turn: kind === 0 || kind === 2 ? Math.random() * TAU : (Math.random() - 0.5) * 0.5,
    seed: Math.floor(Math.random() * 900),
    quick: calm,
  });
  s.rising = 1;
  const odd = n % 5,
    extra = [
      ' The contour lines came loose.',
      '',
      ' All the mountains turned inside out.',
      ' It jolted the printing plates.',
      ' It also started a small ice age.',
    ][odd];
  if (odd === 2) s.invTo = 1;
  if (odd === 3) s.slipTo = 1;
  if (odd === 4) s.iceTo = 1;
  if (odd === 0) s.crawl = calm ? 0 : 12;
  s.heal = 13;
  if (calm) {
    s.broke = 1;
    s.inv = s.invTo;
    s.slip = s.slipTo;
    s.ice = s.iceTo;
    s.heal = 0;
    state.all = true;
  }
  snd?.boom();
  const turned = was ? `${was} is ${read(ORDERS[next])} now, and there` : 'There';
  say(`${turned} is a new island ${LEFT[kind]}.${extra}`);
}
const seed = pin !== null ? 0 : Math.floor(Math.random() * 6);
let snd = null;
const DO = {
  surprise() {
    let t;
    do t = LUCKY[Math.floor(Math.random() * LUCKY.length)];
    while (t === s.word);
    $('#q').value = t.toLowerCase();
    go(t);
  },
  rain() {
    press2('rain', !s.rainTo);
    say(s.rainTo ? 'Rain. The rivers are filling.' : '');
  },
  bomb() {
    if (s.burn > 0) return;
    if (s.brokeTo) {
      s.heal = 0;
      s.brokeTo = s.invTo = s.slipTo = s.iceTo = 0;
      if (calm) {
        s.broke = s.inv = s.slip = s.ice = 0;
      }
    }
    if (calm) {
      boom();
      if (s.heal === 0) state.all = true;
    } else s.burn = 1.5;
  },
  whole() {
    s.wholeTo ? closeIndex(true) : openIndex();
  },
  async sound(b) {
    if (snd) {
      snd.off();
      snd = null;
    } else snd = (await import('./atlas/sound.js')).sound();
    b.setAttribute('aria-pressed', !!snd);
  },
};
const index = $('#index');
function openIndex() {
  index.textContent = '';
  const groups = {};
  for (const p of places()) (groups[p.kind] ||= []).push(p);
  for (const k in groups) {
    const h = document.createElement('p'),
      u = document.createElement('ul');
    h.textContent = k;
    u.className = 'list';
    for (const p of groups[k]) {
      const li = document.createElement('li'),
        b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.name;
      b.onclick = () => visit(p);
      const see = () => {
        s.ring = [p.dot[0], p.dot[1], 30, 1];
        if (!calm && s.whole > 0.5)
          scrollTo({
            top: Math.max(0, (p.dot[1] - state.L.Hu / 2 + state.L.top + state.L.rim) * state.L.k),
            behavior: 'smooth',
          });
      };
      b.onfocus = b.onpointerenter = see;
      li.append(b);
      u.append(li);
    }
    index.append(h, u);
  }
  index.hidden = false;
  root.classList.add('far');
  s.wholeTo = 1;
  if (calm) s.whole = 1;
  $('[data-do=whole]').setAttribute('aria-expanded', true);
  state.all = true;
}
function closeIndex(back) {
  if (index.hidden) return;
  const had = index.contains(document.activeElement);
  index.hidden = true;
  root.classList.remove('far');
  s.wholeTo = 0;
  if (calm) s.whole = 0;
  $('[data-do=whole]').setAttribute('aria-expanded', false);
  if (back && had) $('[data-do=whole]').focus();
  state.all = true;
}
addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (b) DO[b.dataset.do]?.(b);
});
$('.ask').onsubmit = (e) => {
  e.preventDefault();
  go($('#q').value || $('#q').placeholder);
  if (state.L.small) $('#q').blur();
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeIndex(true);
  if (/^(INPUT|BUTTON)$/.test(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    s.push = (e.key === 'ArrowLeft' ? -1 : 1) * 900;
  }
});
// water finds its way down from wherever you tap
function touch(x, y) {
  const P = state.L.P,
    [vx, vy, R] = P.vol,
    f = P.dog,
    F = smooth(0, 1, s.ran);
  if (Math.hypot(x - mix(f[0], f[2], F), y - mix(f[1], f[3], F)) < P.half * 0.8) {
    s.slid = s.slid ? 0 : 1;
    if (s.spell) {
      s.glee = 2;
    }
    snd?.flap();
    return;
  }
  if (Math.hypot(x - vx, y - vy) < R * 0.9) return DO.bomb();
  const i = tiles().findIndex(
    (t, i) => s.up[i] > 0.5 && Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) < P.half,
  );
  if (i >= 0) {
    s.dip = i;
    s.ring = [x, y, 4, 0.7];
    snd?.flap();
    return;
  }
  pour(x, y);
}
function pour(x, y) {
  const P = state.L.P;
  let X = Math.floor(x / 4),
    Y = Math.floor(y / 4);
  if (X < 1 || Y < 1 || X >= P.gw - 1 || Y >= P.gh - 1) return;
  const h = (a, b) => state.H[a + b * P.gw];
  if (h(X, Y) <= s.sea) {
    s.ring = [x, y, 2, 0.55];
    snd?.drop();
    return;
  }
  const p = [[x, y]],
    been = new Set();
  let full = h(X, Y);
  for (let k = 0; k < 900; k++) {
    been.add(X + Y * P.gw);
    let b = null;
    for (let r = 1; r < 9 && !b; r++)
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const u = X + i,
            v = Y + j;
          if (u < 1 || v < 1 || u >= P.gw - 1 || v >= P.gh - 1 || been.has(u + v * P.gw)) continue;
          const d = (full - h(u, v)) / Math.hypot(i, j);
          if (d > 0 && (!b || d > b[2])) b = [u, v, d];
        }
    if (!b) break;
    X = b[0];
    Y = b[1];
    full = h(X, Y);
    p.push([X * 4 + 2, Y * 4 + 2]);
    if (full <= s.sea) break;
  }
  if (p.length < 4) return;
  const pen = new Pen(),
    q = soft(p, 3);
  pen.line(q, (t) => (1 + t * 1.9) * big(), [0.16, 0.47, 0.72, 0.96], { kind: 1 });
  state.streams.push({
    mesh: pen.mesh(g),
    grow: calm ? 1 : 0,
    to: 1,
    rate: clamp(60 / p.length, 0.4, 1.6),
    mask: 1,
    age: 0,
  });
  if (state.streams.length > 7) state.streams.shift().mesh.drop();
  state.all = true;
  snd?.drop();
}
const spot = (e) => {
    const z = s.z / state.L.k;
    return [s.cx + e.clientX * z, s.cy + e.clientY * z];
  },
  hand = { on: 0, v: [0, 0] };
table.addEventListener('pointerdown', (e) => {
  if (e.button || e.target.closest('a,button,input,.note,li')) return;
  Object.assign(hand, {
    on: 1,
    x: e.clientX,
    y: e.clientY,
    go: 0,
    id: e.pointerId,
    v: [0, 0],
    t: performance.now(),
    touch: e.pointerType === 'touch',
  });
});
addEventListener('pointermove', (e) => {
  if (hand.on && e.pointerId === hand.id) {
    const dx = e.clientX - hand.x,
      dy = e.clientY - hand.y;
    if (!hand.go && Math.hypot(dx, dy) < 5) return;
    if (!hand.go) {
      hand.go = 1;
      root.classList.add('grip');
      try {
        table.setPointerCapture(e.pointerId);
      } catch {}
    }
    const n = performance.now(),
      dt = Math.max(8, n - hand.t);
    hand.t = n;
    const z = s.z;
    s.x = clamp(s.x - (dx / state.L.k) * z, ...reach());
    if (!hand.touch) scrollBy({ top: -dy * z, behavior: 'instant' });
    hand.v = [
      mix(hand.v[0], (-dx / state.L.k / dt) * 1000, 0.4),
      hand.touch ? 0 : mix(hand.v[1], (-dy / dt) * 1000, 0.4),
    ];
    hand.x = e.clientX;
    hand.y = e.clientY;
  } else if (e.pointerType === 'mouse' && !calm)
    s.leanTo = (e.clientX / state.W - 0.5) * 1.1 + (e.clientY / state.V - 0.5) * -0.35;
});
const let2 = (e) => {
  if (!hand.on || e.pointerId !== hand.id) return;
  hand.on = 0;
  root.classList.remove('grip');
  if (!hand.go && e.type === 'pointerup') touch(...spot(e));
  if (hand.go && performance.now() - hand.t < 90 && !calm) hand.fling = 1;
};
addEventListener('pointerup', let2);
addEventListener('pointercancel', let2);
document.addEventListener('focusin', (e) => {
  if (!map.contains(e.target)) return;
  const r = e.target.getBoundingClientRect();
  if (s.z === 1 && (r.right > state.W - 8 || r.left < 8) && r.width < state.W) {
    s.x = clamp(s.x + (r.right > state.W - 8 ? r.right - state.W + 30 : r.left - 30) / state.L.k, ...reach());
  }
});
document.addEventListener(
  'scroll',
  () => {
    if (!s.fly && !raf) wake();
  },
  { passive: true },
);
// ---------------------------------------------------------------- the clock
let raf = 0,
  then = 0,
  slow = false,
  met = false;
const slows = [];
function frame(now) {
  raf = 0;
  if (state.dead) return;
  const gap = Math.max(0, now - then);
  then = now;
  const dt = clamp(gap / 1000, 0.001, 0.05);
  if (gap > 4 && gap < 1500) {
    slows.push(gap);
    if (slows.length > 24) {
      const m = [...slows].sort((a, b) => a - b)[12];
      slows.length = 0;
      if (m > 24 && quality > 0.45 && !(pin !== null)) {
        quality = Math.max(0.45, quality * (m > 60 ? 0.7 : 0.85));
        size();
      }
      slow = m > 90;
    }
  }
  move(dt);
  flying(dt);
  tick(dt);
  if (
    !met &&
    !s.word &&
    state.ready &&
    seen(state.L.P.word.x, state.L.P.word.y, -120) &&
    !s.whole &&
    !s.fly
  ) {
    met = true;
    raise('MANGO');
  }
  draw();
  wake();
}
function move(dt) {
  if (hand.fling) {
    const f = Math.exp(-3.2 * dt);
    hand.v = hand.v.map((v) => v * f);
    s.x = clamp(s.x + hand.v[0] * dt, ...reach());
    if (Math.abs(hand.v[1]) > 20) scrollBy({ top: hand.v[1] * dt, behavior: 'instant' });
    if (Math.hypot(...hand.v) < 24) hand.fling = 0;
  }
  if (s.push) {
    s.x = clamp(s.x + s.push * dt, ...reach());
    s.push *= Math.exp(-4 * dt);
    if (Math.abs(s.push) < 10) s.push = 0;
  }
}
const wake = () => {
  if (!raf && !document.hidden && !state.dead && !(pin !== null && s.held))
    raf = requestAnimationFrame(frame);
};
document.addEventListener('visibilitychange', () => {
  then = performance.now();
  wake();
});

addEventListener('resize', () => {
  if (!innerWidth || !innerHeight) return;
  if (state.L.small && Math.abs(root.clientWidth - state.W) < 2 && Math.abs(innerHeight - state.V) < 140)
    return;
  lay();
  tick(0.001);
  draw();
});
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail();
});
const stand = (u) => {
  const i = Math.min(5, Math.floor(u)),
    a = state.L.stops[i],
    b = state.L.stops[Math.min(5, i + 1)];
  if (u >= 6) {
    scrollTo({ top: state.L.stops[3] * state.L.k, behavior: 'instant' });
    openIndex();
    s.whole = 1;
  } else
    scrollTo({
      top: Math.max(0, (mix(a, b, u - i) + state.L.top + state.L.rim) * state.L.k),
      behavior: 'instant',
    });
};
window.world = {
  s,
  L: () => state.L,
  g,
  run(n) {
    for (let i = 0; i < n; i++) {
      move(0.05);
      flying(0.05);
      tick(0.05);
    }
    draw();
    return n;
  },
  step(n) {
    for (let i = 0; i < n; i++) {
      move(0.05);
      flying(0.05);
      tick(0.05);
    }
  },
  DO,
  go,
  raise,
  pour,
  visit,
  places,
  H: () => state.H,
  fit() {
    lay();
    view();
    draw();
  },
  get ready() {
    return state.ready;
  },
  settle: () =>
    new Promise((r) => {
      const f = () => (state.ready && !s.wait.length && !s.rising ? r() : setTimeout(f, 60));
      f();
    }),
};
window.photograph = async (u, warm = 0) => {
  stand(u);
  world.step(warm);
  view();
  draw();
};
root.classList.add('lit');
lay();
tick(0.001);
draw();
if (pin !== null || calm) {
  s.held = pin !== null;
  await world.settle();
  if (pin !== null) stand(pin);
  world.step(pin !== null ? 20 : 1);
  state.all = true;
  draw();
  document.title = title + ' ready';
  if (pin === null) wake();
} else wake();
