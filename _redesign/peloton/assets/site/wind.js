/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The disc on a test stand. Its vanes, chain and gear teeth rotate
// around a still emblem. Both the enamel and the rack are reprinted
// in the same little sheet when another app is selected.
import { PI, TAU, sin, cos, min, max, ease, random, line, brush, place, bloom, wash } from './paintbox.js';
import { draw } from './marks.js';
import { tilesFor, list } from './words.js';
import {
  rect,
  dot,
  ring,
  dash,
  label,
  shine,
  foil,
  graphic,
  banner,
  chevron,
  night,
  navy,
  ink,
  blue,
  white,
  chalk,
  butter,
  gold,
  flag,
  sky,
  tour,
  steel,
  dust,
} from './paint.js';
import { service } from './service.js';

const finish = {
  pop: [butter, gold, flag, chalk, '#91331c', '#ffeb80'],
  attract: ['#ff544d', '#c72031', '#6b183d', '#ffdfc8', '#862238', '#ff9684'],
  orbit: ['#c887fb', '#9a43ee', '#2e328e', '#efffff', '#382e70', '#d4a3ff'],
  pour: [sky, tour, '#016286', '#eafff1', '#185468', '#93f4cf'],
};
const fairing = 'M-525 194L-476 158H-317L-273 211H253L325 158H476L535 221L528 380L480 426H-476L-535 375Z';
function tunnel(c, v) {
  const x = v.left - 10,
    y = v.top - 11,
    w = v.right - x + 18,
    h = v.bottom - y + 33;
  rect(c, x, y, w, h, wash(c, 0, y, 0, v.bottom - 6, night, ink, blue, tour, sky));
  const p = min(w, 2609);
  const frame = `M${-p} 246L-705-345H704L${p} 246Z`;
  brush(c, frame, ink, night, 8);
  for (let j = 0; j < 9; j++) {
    const y = 55 * j - 306;
    rect(c, -813, y, 1611, 37, blue);
    rect(c, -799, y + 16, 1594, 21, '#324d95');
    rect(c, -812, y + 31, 1621, 3, dust);
  }
  const r = random(3071);
  for (let j = 0; j < 26; j++) {
    const y = v.top + r() * h;
    rect(c, v.left + r() * w, y, 167 + r() * 211, 2.4 + r() * 0.6, '#b8eeff55');
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    graphic(c, 'M627-298L712-286L711 281L633 358Z', navy, 12);
    line(c, 'M662-252V287', tour, 17);
    line(c, 'M667-252V179', sky, 6);
    for (let i = 0; i < 3; i++)
      place(c, i * 136 + 389, -405, 0, 1, () => {
        brush(c, 'M-35-49H79L41 10H-74Z', sky);
        brush(c, 'M-33-37H59L49-22H-43Z', white);
        shine(c, 0, -27, 107, '#bcfaff63');
      });
    c.restore();
  }
  const floor = wash(c, 0, 116, 0, 569, '#3e77ab', navy, night);
  rect(c, x, 125, w, max(62, v.bottom - 99), floor);
  for (let j = -11; j <= 11; j++)
    line(c, `M${j * 97} 134L${j * 365} ${max(271, v.bottom + 1)}`, '#64a2fc64', 3.3);
  for (let j = 0; j < 7; j++) rect(c, x, 193 + 21 * j * j, w, 4, '#54c4ce85');
  rect(c, x, 131, w, 11, sky);
  rect(c, x, 153, w, 7, tour);
}
function wheel(c) {
  const shade = wash(c, -278, -261, 225, 222, night, steel, navy, night, ink);
  dot(c, 0, 0, 322, night);
  dot(c, 0, 0, 307, shade);
  ring(c, 0, 0, 317, 4, steel);
  ring(c, 0, 0, 299, 5, night);
  const valve = 'M-39-237L-18-296L101-280L-1-242Z';
  c.save();
  for (let i = 0; i < 15; i++) {
    brush(c, valve, i % 3 === 1 ? blue : navy, night, 5);
    line(c, 'M-23-243L0-291L78-278', i % 3 ? sky : chalk, 7);
    brush(c, 'M6-252L42-272H63Z', white);
    c.rotate(TAU / 15);
  }
  c.restore();
  ring(c, 0, 0, 249, 13, night);
  ring(c, 0, 0, 240, 7, foil(c, -141, -251, 317, 505));
  dot(c, 0, 0, 227, night);
  for (let j = 0; j < 6; j++) {
    rect(c, -5, -307, 11, 22, flag);
    c.rotate(TAU / 6);
  }
}
function base(c) {
  // The fork, floor clamps and a rack for the removable enamel plates.
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    graphic(c, 'M284-13L365 15L479 168L366 224H133Z', steel, 12);
    line(c, 'M266 23L367 159L455 185', chalk, 7);
    graphic(c, 'M247 246L275 295H490L522 246L538 333L445 414H226Z', navy, 11);
    c.restore();
  }
}
function tray(c) {
  graphic(c, fairing, wash(c, -121, 172, 24, 409, steel, blue, navy, ink), 10);
  line(c, 'M-498 204L-471 169H-320L-277 223H251L331 169H472L527 223', sky, 5.6);
  line(c, 'M-481 385H481L543 304M-536 316L-481 388', white, 4.3);
  const route = 'M-361 226H352L409 282L374 361H-391L-416 283Z';
  graphic(c, route, night, 8);
  line(c, 'M-354 235H326M-368 349H357', steel, 3.7);
  rect(c, -367, 280, 721, 23, navy);
  dash(c, 'M-347 292H351', white, 4, [7, 14]);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    banner(c, 301, 386, 150, 23, 10);
    for (let i = 0; i < 3; i++) chevron(c, 35 * i + 65, 402, 27, 9, i === 0 ? chalk : butter);
    c.restore();
  }
}
function chain(c) {
  const n = 15;
  for (let j = 0; j < n; j++) {
    graphic(c, 'M-22-61L-17-78H8L16-61L19-42L13-12H-17Z', dust, 4);
    line(c, 'M-14-68H6', white, 5);
    c.rotate(TAU / n);
  }
  dot(c, 0, 0, 60, ink);
  ring(c, 0, 0, 54, 4, steel);
  for (let j = 0; j < 5; j++) {
    brush(c, 'M-21-46L4-52L12-28L-7-21Z', dust);
    dot(c, 0, -40, 4, white);
    c.rotate(TAU / 5);
  }
  dot(c, 0, 0, 24, navy);
  dot(c, 0, 0, 17, white);
  dot(c, 0, 0, 8, blue);
}
function centre(c, app) {
  const codes = finish[app?.motion] || finish.pour;
  const [base, mid, dark, ice, stained] = codes;
  dot(c, 0, 0, 224, stained);
  dot(c, 0, 0, 215, bloom(c, -51, -74, 281, steel, ink, navy, night));
  ring(c, 0, 0, 216, 7, base);
  for (let j = 0; j < 12; j++) {
    brush(c, 'M-15-201L18-201L-6-193Z', j % 2 ? mid : ice);
    c.rotate(TAU / 12);
  }
  const mark = (x, y, k, paint) => {
    c.fillStyle = paint;
    draw(c, app, x, y, k);
  };
  mark(0, 16, 397, night);
  mark(0, 12, 392, dark);
  mark(0, 5, 392, mid);
  mark(0, -4, 393, ice);
  mark(0, -4, 379, wash(c, -114, -153, 91, 136, ice, base, base, mid));
  // A diagonal patch of screened ink leaves the badge easy to recognise.
  mark(-4, -13, 337, '#fff6cb31');
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    dot(c, 151, 115, 9, night);
    dot(c, 152, 111, 6, base);
    c.restore();
  }
}
function stencil(c, q, app) {
  const [colour, tint, dark, ice] = finish[app?.motion] || finish.pour;
  const path = 'M-57-22L-34-52L29-55L57-18V26L28 53H-31L-57 24Z';
  graphic(c, path, wash(c, -43, -55, 51, 62, white, dust, steel), 5);
  line(c, 'M-53-19L-32-46L25-50L53-17', white, 4);
  place(c, 0, 0, 0, 0.83, () => graphic(c, path, q?.late ? colour : ice, 6));
  if (q) {
    label(c, q.letter, -2, 31, 88, night, 78);
  } else {
    c.fillStyle = dark;
    draw(c, app, 0, 7, 87);
    c.fillStyle = tint;
    draw(c, app, 0, 4, 86);
    c.fillStyle = colour;
    draw(c, app, 0, -2, 81);
  }
}
function enamel(stock, d) {
  const count = list.reduce((n, app) => max(n, tilesFor(app).length), 4);
  const w = 568,
    h = 488 + 134 * Math.ceil(count / 4);
  const page = stock.spare(w, h);
  const painter = page.getContext('2d');
  function item(x, y, size, fn) {
    place(painter, x + size / 2, y + size / 2, 0, 1, () => fn(painter));
    return (c, u, v, k, a = 0) => {
      c.save();
      c.translate(u, v);
      if (a) c.rotate(a);
      c.drawImage(
        page,
        x * d,
        y * d,
        size * d,
        size * d,
        (-size * k) / 2,
        (-size * k) / 2,
        size * k,
        size * k,
      );
      c.restore();
    };
  }
  return (app) => {
    painter.clearRect(0, 0, w, h);
    const mark = item(46, 3, 471, (c) => centre(c, app));
    const pieces = tilesFor(app).map((q, j) => ({
      ...q,
      draw: item(5 + (j % 4) * 140, 484 + (j >> 2) * 134, 133, (c) => stencil(c, q, app)),
    }));
    const spare = pieces.length ? null : item(5, 484, 132, (c) => stencil(c, null, app));
    return { app, mark, pieces, spare, ink: finish[app?.motion] || finish.pour };
  };
}
function plates(c, t, state, gear, show) {
  const { app, pieces, spare } = state;
  if (pieces.length) {
    const first = pieces.findIndex((q) => q.late);
    const n = show || first < 0 ? pieces.length : first;
    const k = min(1.22, 692 / (129 * n));
    for (let j = 0; j < n; j++) {
      const q = pieces[j],
        a = q.late ? gear : 1;
      if (a > 0) q.draw(c, (j - (n - 1) / 2) * 131 * k, 295 - 64 * (1 - a), a * k);
    }
    return;
  }
  for (let j = -2; j <= 2; j++) {
    const f = t * 2.39 + j * 1.158;
    const x = j * (app?.motion === 'attract' ? 118 + 13 * cos(f) : 135);
    const y = 294 + (app?.motion === 'pour' ? sin(f) * 16 : 0);
    const turn = app?.motion === 'orbit' ? 0.33 * sin(f) : 0.046 * sin(f);
    spare(c, x, y, 0.864 + 0.057 * gear, turn);
  }
}
function jet(c, t, state, gear) {
  const motion = state.app?.motion;
  const flow = state.ink[5];
  for (let j = -3; j <= 3; j++) {
    const y = (171 * j) / 2;
    for (let i = 0; i < 2; i++) {
      const progress = (t * 1.13 + (i + j) * 0.543 + 0.324 * j + 23) % 1;
      const u = progress * 1169 - 607;
      const peak = sin(progress * PI);
      const wind = motion === 'attract' ? 1 - 0.33 * peak : 1 + 0.63 * peak;
      const wave = motion === 'pour' ? sin(13 * progress + j) * 23 : 0;
      const lift = motion === 'orbit' ? 82 * cos(progress * 4.1 + j * 0.88) : 0;
      c.save();
      c.translate(u, y * wind - 113 + wave + lift);
      c.rotate(0.23 * cos(4.06 * progress + j));
      rect(c, -94, -3, 88 + 85 * gear, 6.5, flow);
      rect(c, -146, -2, 39, 4, white);
      c.restore();
    }
  }
}
export function wind(stock, d, low, v) {
  const back = v.hold(stock, (c) => tunnel(c, v));
  const frame = stock(1132, 487, base, 556, 51);
  const wheelset = stock(669, 669, wheel);
  const rail = stock(1117, 312, tray, 556, -135);
  const sprocket = stock(174, 174, chain);
  const crew = service(stock);
  const choose = enamel(stock, d);
  let state, began;
  return {
    back,
    floor: ink,
    live(c, t, age, count, calm, app, direction) {
      if (!state || state.app !== app) {
        began = state ? t : -1;
        state = choose(app);
      }
      const u = age < 0 || calm ? 1 : ease(age / 0.79);
      const on = count % 2 === 1;
      const gear = on ? u : 1 - u;
      const pulse = sin(gear * PI);
      const phase = t * 1.44 + (count - 1 + u) * 1.89;
      const lift = calm ? 0 : 1 - ease((t - began) / 0.381);
      if (!low) jet(c, t, state, gear);
      frame(c);
      wheelset(c, 0, -83, phase);
      place(c, 0, -85 - 41 * lift, -0.24 * direction * lift, 1, () => {
        state.mark(c, 0, 0, 1 + 0.074 * pulse);
      });
      crew(c, t, pulse, app?.guest, phase);
      rail(c);
      sprocket(c, -461, 285, -phase * 2.1, 0.97);
      sprocket(c, 461, 285, phase * 2.1, 1.01);
      plates(c, t, state, gear, on);
    },
  };
}
