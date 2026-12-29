/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four creases, five leaves. The route is inked on one large sheet;
// the front of each leaf is projected between two neighbouring folds.
import { brush, place, line, oval, paper, PI, TAU, min, cos, sin, ease, random } from './paintbox.js';
import { ink, snow, blue, aqua, ice, fire, lemon, sun, wine } from './racer.js';
import { fir, grain } from './ridge.js';
import { crystal } from './card.js';

function peaks(c) {
  brush(c, 'M-4 26L153 7L225 4L243 9L272 4L299 17L315 4L467 9L485 30L630 13V173L0 206Z', ice);
  brush(
    c,
    'M-16 126L84 55L115 85L193 31L241 84L254 81L280 101L365 39L397 72L419 67L462 112L496 98L543 54L565 80L624 44V183H-31Z',
    snow,
    blue,
    2,
  );
  brush(
    c,
    'M-9 137L84 55L60 112L111 85L79 136L154 100L194 31L189 83L222 97L263 128L219 114L233 131L174 112L111 156Z',
    blue,
  );
  brush(
    c,
    'M219 147L365 39L338 96L354 81L342 115L398 72L432 132L480 138L488 106L540 54L525 94L551 83L557 119L611 55L607 153Z',
    blue,
  );
  brush(
    c,
    'M-8 141L45 114L19 126L74 76L51 119L82 110L34 141ZM136 100L175 63L172 71L190 42L158 99L156 88ZM292 118L355 66L325 109L328 91ZM483 124L510 95L519 87L485 139Z',
    ice,
  );
}
function chalet(c, x, y) {
  place(c, x, y, 0, 0.95, () => {
    brush(c, 'M-23-4V21L33 18V-1L8-26Z', fire, ink, 3);
    brush(c, 'M-20-11V16H8V-13L-4-29Z', sun, ink, 2);
    brush(c, 'M-31-13L-6-38L16-37L44-9L12-9L-7-27L-26-9Z', snow, ink, 3.2);
    brush(c, 'M-11 19V1H-1V19ZM13-2H20V9H13ZM24-2H30V9H24Z', ink);
    line(c, 'M-22 26L27 23', aqua, 4);
  });
}
const stops = [
  [102, 301],
  [180, 210],
  [281, 222],
  [375, 122],
  [423, 189],
  [540, 242],
];
function inkMap(c) {
  const r = random(733);
  c.fillStyle = snow;
  c.fillRect(0, 0, 600, 336);
  c.save();
  c.beginPath();
  c.rect(7, 9, 586, 319);
  c.clip();
  c.fillStyle = '#f8eecb';
  c.fillRect(0, 0, 600, 334);
  for (let j = 0; j < 13; j++) {
    c.beginPath();
    c.moveTo(-14, 112 + j * 21);
    for (let x = -14; x < 630; x += 9) {
      c.lineTo(x, 141 + j * 17 + 25 * cos(x * 0.022 + j * 0.48) + 6 * sin(x * 0.039 + j * 0.6));
    }
    c.lineWidth = 1.8;
    c.strokeStyle = '#dea169';
    c.stroke();
  }
  peaks(c);
  for (let j = 0; j < 2; j++) {
    const d = j ? -37 : 12;
    for (let i = 0; i < 33; i++) {
      const x = r() * 610;
      const y = 144 + d + 22 * sin(x * 0.022) + r() * 22;
      fir(c, x, y, 11 + 32 * r(), j ? ink : blue, ice);
    }
  }
  brush(
    c,
    'M-3 338Q14 269 60 255T220 249Q222 260 178 271T153 286C221 293 252 280 267 290S217 327 205 363Z',
    aqua,
    blue,
    2.4,
  );
  line(c, 'M7 335Q25 275 63 264M135 262Q120 276 158 278L101 299', snow, 3);
  for (let j = 0; j < 12; j++) {
    fir(c, 317 + 211 * r(), 251 + 66 * r(), 21 + 34 * r(), ink, blue);
  }
  for (let i = 1; i < 9; i++) {
    c.fillStyle = '#264c5d46';
    c.fillRect(i * 65, 0, 1, 336);
    c.fillRect(0, i * 47, 600, 1);
  }
  chalet(c, 58, 208);
  chalet(c, 306, 295);
  chalet(c, 514, 165);
  const route = 'M102 301L180 210L281 222L375 122L423 189L540 242';
  line(c, route, snow, 20);
  line(c, route, ink, 14);
  line(c, route, fire, 9);
  c.setLineDash([5, 15]);
  line(c, route, lemon, 3);
  c.setLineDash([]);
  for (const [x, y] of stops) {
    oval(c, x, y, 12, 12, ink, 0, snow, 5);
    oval(c, x, y, 6, 6, lemon);
  }
  crystal(c, 46, 51, 1.06, ink);
  line(c, 'M525 312H578M531 306V317M552 306V317M575 306V317', ink, 4);
  c.restore();
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.strokeRect(7, 9, 586, 319);
  grain(c, 600, 336, 1181, 113);
}
export function chart(s) {
  const f = s.frame(3);
  return paper(600, 336, inkMap, min(s.low ? 0.9 : 1.47, Math.max(0.6, (s.sharp * f.w) / 820)));
}
function needle(c, t, open) {
  place(c, 206, 92, -0.084, 1, () => {
    oval(c, 3, 5, 71, 71, ink);
    oval(c, 0, 0, 70, 70, sun, 0, ink, 5);
    oval(c, 0, 0, 58, 58, snow, 0, ink, 4);
    for (let j = 0; j < 24; j++) {
      line(c, j % 6 ? 'M0-48V-55' : 'M0-41V-56', ink, j % 3 ? 2.5 : 4.8);
      c.rotate(TAU / 24);
    }
    c.rotate(0.24 + 0.072 * sin(t * 2.3) + open * TAU);
    brush(c, 'M-14 3L0-55L14 3Z', fire, ink, 3);
    brush(c, 'M-14 3L0 53L14 3Z', blue, ink, 3);
    brush(c, 'M-11 2L0-31L0 2Z', lemon);
    oval(c, 0, 0, 8, 8, sun, 0, ink, 3);
  });
}
export function guide(c, t, age, s, count) {
  s.map ??= chart(s);
  const r = ease(age * 0.838);
  const open = count % 2 ? r : 1 - r;
  const W = (0.74 + 0.255 * open) * 120;
  const rise = 55 - 47 * open;
  const swing = sin(r * PI);
  place(c, -18, -7 - swing * 6, -0.106 + 0.17 * swing + 0.005 * sin(1.12 * t), 1, () => {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2.5) * W;
      const p = i % 2 === 0 ? 1 : -1;
      const u = s.map.width * 0.2;
      c.save();
      c.transform(W / 120, (p * rise) / 120, 0, 1, x, -167 - p * rise * 0.5);
      c.fillStyle = ink;
      c.fillRect(-2, 5, 124, 339);
      c.drawImage(s.map, u * i, 0, u, s.map.height, 0, 0, 121, 336);
      if (p < 0) {
        c.fillStyle = 'rgba(7,40,79,' + (0.042 + 0.23 * (1 - open)) + ')';
        c.fillRect(0, 0, 120, 336);
      }
      c.strokeStyle = ink;
      c.lineWidth = 1.46;
      c.strokeRect(0, 0, 120, 336);
      c.restore();
    }
    // The tip follows the same projected line as the pass beneath it.
    const index = min(2, Math.floor(open * 3));
    const f = open * 3 - index;
    const u = stops[index],
      v = stops[index + 1];
    const X = (u[0] + f * (v[0] - u[0])) / 120;
    const leaf = Math.floor(X),
      sign = leaf % 2 ? -1 : 1;
    const x = W * (X - 2.5);
    const y = -175 + u[1] + f * (v[1] - u[1]) + sign * rise * (X - leaf - 0.5) + 2 * sin(2 * t);
    place(c, x, y, 0, 1, () => {
      brush(c, 'M0 4Q-43-39-34-58C-29-111 46-94 37-48Q27-19 0 4Z', fire, ink, 5);
      oval(c, 1, -52, 23, 23, snow, 0, wine, 3);
      brush(c, 'M-15-43L1-67L18-43Z', ink);
    });
  });
  needle(c, t, open);
}
