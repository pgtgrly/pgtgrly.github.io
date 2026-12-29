/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same walk on machines that need to spend less on a frame.
// No geometry, textures, depth buffers or compilation on this path.
import { journey } from './journey.js';
import { mark as imprint } from './seal.js';
import { loaded } from './faces.js';
import { block, press, plate, rosette } from './relief.js';
import { TAU, sin, cos, min, max, abs, mix, bloom, wash, oval, line, place } from './paintbox.js';
import { effectsButton } from './sound/button.js';

const root = document.documentElement;
const orange = '#ffab4d',
  pale = '#fff5af',
  ink = '#231523';
const wake = document.querySelector('[data-wake]'),
  fuse = document.querySelector('[data-fuse]');
let awake = false,
  sung = () => {},
  lit = 0,
  splash = 0,
  beat = 0,
  expanded = false;
try {
  const t = Date.now() - Number(localStorage.getItem('ruins-woke'));
  awake = t >= 0 && t < 3 * 864e5;
} catch {
  /* the city can forget between visits */
}
function tell() {
  wake.textContent = awake ? 'Let it sleep' : 'Wake the star';
  for (const p of document.querySelectorAll('[data-star]'))
    p.textContent = awake ? p.dataset.awake : p.dataset.asleep;
}
function flare() {
  awake = !awake;
  try {
    if (awake) localStorage.setItem('ruins-woke', Date.now());
    else localStorage.removeItem('ruins-woke');
  } catch {
    /* a private window */
  }
  tell();
  document.querySelector('[data-say]').textContent = document.querySelector(
    '[data-stop=star] [data-star]',
  ).textContent;
  sung(awake ? 329.6 : 164.8);
  lit = 1;
}
const bells =
  ({ output }) =>
  (on) => {
    const a = output();
    sung = on
      ? (base) => {
          if (document.hidden || a.state === 'closed') return;
          for (const p of [1, 2.02, 2.7]) {
            const o = a.createOscillator(),
              g = a.createGain(),
              t = a.currentTime;
            o.frequency.value = p * base;
            g.gain.value = 0;
            g.gain.linearRampToValueAtTime(0.09 / p, t + 0.009);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 1.18 / p);
            o.connect(g).connect(a.destination);
            o.start(t);
            o.stop(t + 1.23 / p);
          }
        }
      : () => {};
  };

function star(c, x, y, r, t) {
  const core = awake ? '#fffce3' : '#ffd770';
  const halo = awake ? '#ffed86' : '#ff7832';
  const k = 0.97 + 0.025 * sin(t * 2.2);
  place(c, x, y, 0, r * k, () => {
    const glow = bloom(c, 0, 0, 4, core, halo + '7f', halo + '20', halo + '00');
    block(c, -4, -4, 8, 8, glow);
    oval(c, 0, 0, 1, 1, bloom(c, -0.3, -0.4, 1.45, '#fffdf0', core, halo, '#af332c'));
    for (let i = 0; i < 10; i++) {
      const a = i * TAU * 0.1 + t * 0.15;
      oval(c, 0, 0, 0.019, 1.4 + 0.7 * sin(i * 17), pale + '99', a);
    }
    oval(c, 0, 0, 1.15, 1.15, null, 0, pale, 0.017);
    for (let j = 0; j < 3; j++) {
      const a = j * 2.11 + t * 0.53;
      oval(c, 1.35 * sin(a), 1.39 * cos(a), 0.11, 0.11, core);
    }
  });
}

// Light moves in a different direction along each ripple. The influence
// of a tap dies away before another prospect reaches the reader.
function river(c, s, i, t) {
  const { W, H } = s;
  const y0 = i === 0 ? H * 0.805 : s.upright ? H * 0.441 : H * 0.747;
  const x = i === 0 ? W * 0.5 : s.places[i][0];
  const r = min(W * 0.16, H * 0.133);
  c.fillStyle = awake ? '#fff4cba3' : '#ffd29385';
  for (let j = 0; j < 34; j++) {
    const d = j / 34;
    const width = (1.2 + sin(j * 6.5 + t * 3)) * r * (0.2 + d) * 0.34;
    c.fillRect(
      x - width * 0.5 + sin(t * 2 + j * j) * r * (0.19 + 0.73 * d),
      mix(y0, H, d) + 1.1 * sin(j + t * 3),
      width,
      0.6 + d * 1.38,
    );
  }
  if (splash > 0)
    for (let j = 0; j < 3; j++) {
      const d = 1 - splash + 0.27 * j;
      oval(c, s.drop[0], s.drop[1], d * r, d * r * 0.24, null, 0, '#ffeaad80', splash * 1.6);
    }
}
function birds(c, s, t, i) {
  const { W, H } = s,
    k = min(W / 390, H / 500);
  const y0 = H * (i === 0 ? 0.163 : 0.197);
  for (let j = 0; j < 6; j++) {
    const p = (t * 0.034 + j * 0.039) % 1;
    const x = (p * 1.34 - 0.12) * W,
      y = y0 + (j % 3) * 8 * k + k * 14 * sin(j + t * 0.4);
    const size = k * (0.48 + 0.19 * sin(2.5 * j));
    place(c, x, y, -0.3 + 0.2 * sin(t + j), size, () => {
      const lift = sin(4 * t + j);
      c.strokeStyle = ink;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-15, -9 * lift);
      c.quadraticCurveTo(-6, -8, 0, 0);
      c.quadraticCurveTo(5, -9, 15, -9 * lift);
      c.stroke();
    });
  }
}
// A live wire joins the streetlights to the furnace. The hot spot
// travels at the same speed whether the city is sleeping or awake.
function wire(c, s, t, i) {
  const { W, H } = s;
  const base = H * (s.upright ? 0.315 : 0.63),
    k = min(W / 480, H / 720);
  const path = new Path2D();
  const sag = (u) => base - Math.pow(u - 0.5, 2) * 133 * k + 6 * k * sin(i * 3);
  path.moveTo(0, sag(0));
  path.quadraticCurveTo(W / 2, sag(0.5) + 33.25 * k, W, sag(1));
  c.lineWidth = k * 4;
  c.strokeStyle = ink;
  c.stroke(path);
  c.lineWidth = k * 1.7;
  c.strokeStyle = orange;
  c.stroke(path);
  const offset = (t * 0.12 + i * 0.4) % 1;
  for (let j = 0; j < 8; j++) {
    const u = j / 8 + 0.0625;
    const y = sag(u);
    const h = (9 + 4 * cos(3 * j)) * k;
    block(c, u * W - k, y, k * 2, h, ink);
    oval(c, u * W, y + h, k * 3, k * 5, awake ? pale : orange, 0, ink, k);
  }
  star(c, offset * W, sag(offset), 4 * k, t);
}
function lights(c, s, t, i) {
  const [x, y, k] = s.places[i];
  if (!i || i === 5) {
    const size = (i ? 49 : 31) * (awake ? 1.25 : 0.82);
    if (i === 0) {
      place(c, x, y, 0, k, () => {
        for (let j = 0; j < 3; j++) oval(c, 0, 0, 54 + j * 4, 25 + j * 9, null, t * 0.22 + j * 2.13, ink, 3);
        line(c, 'M0 -56V-86M0 57V88', ink, 2);
        rosette(c, 0, 0, 49, 12, orange);
      });
    }
    star(c, x, y, k * size * (1 + 0.33 * lit), t);
  }
  if (i >= 1 && i <= 3) wire(c, s, t, i);
  if (i === 4) imprint(c, x, y, k, s, t, lit, expanded);
  if (i !== 4) {
    const size = max(1, min(2.2, k * 2));
    for (let j = 0; j < (awake ? 38 : 17); j++) {
      const v = j * 1.723;
      const p = x + sin(v * 2 + t * 0.18) * min(s.W * 0.48, k * 370);
      const q = y + (((0.82 + ((j * 4.722 - t * 0.13) % 1)) % 1) - 0.46) * min(s.H * 0.7, k * 425);
      oval(c, p, q, size, size, awake ? '#fff096' : '#ffaf75c6');
    }
    birds(c, s, t, i);
  }
}
function draw(s) {
  const { W, H, u, c, t } = s;
  const i = Math.floor(u),
    f = u - i;
  c.drawImage(plate(s, i, awake), 0, 0, W, H);
  if (f > 0) {
    c.globalAlpha = f;
    c.drawImage(plate(s, i + 1, awake), 0, 0, W, H);
    c.globalAlpha = 1;
  }
  const a = abs(f - 0.5) * 2;
  if (a > 0.002) {
    c.globalAlpha = a;
    river(c, s, s.i, t);
    lights(c, s, t, s.i);
    c.globalAlpha = 1;
  }
  if (lit > 0.14 && s.i !== 4) {
    c.globalAlpha = lit * 0.25;
    block(c, 0, 0, W, H, wash(c, 0, 0, 0, H, pale, orange, '#ff872100'));
  }
}
function strike() {
  expanded = !expanded;
  beat++;
  lit = 1;
  sung(248);
}
function tap(s, x, y, i) {
  if (!i || i === 5) return flare();
  if (i === 4) return strike();
  beat++;
  s.drop = [x, y];
  splash = 1;
  sung(220 + i * 33);
}

await loaded;
root.classList.add('etched', 'forge');
for (const section of document.querySelectorAll('.stop')) section.classList.add('on');
tell();
const city = journey({
  fixed: true,
  settle: 0,
  density: 1.35,
  pixels: 680000,
  size: press,
  draw,
  tick(s, dt) {
    splash = max(0, splash - dt * 0.73);
    lit = max(0, lit - dt * 0.8);
  },
  still(s) {
    splash = splash && 0.57;
    lit = 0;
    s.t = 4.6 + beat * 0.36;
  },
  tap,
  change() {
    strike();
    expanded = false;
  },
});
if (!city) root.classList.remove('etched', 'forge', 'js');
else {
  wake.addEventListener('click', () => city.act(flare));
  fuse.addEventListener('click', () => city.act(strike));
  effectsButton(document.querySelector('[data-sound]'), () => import('./sound/page.js'), bells);
}
