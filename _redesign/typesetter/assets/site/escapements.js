/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three interchangeable drives for the inking press. They all fit the groove
// where the letter sorts sit. The toothed rack underneath runs with any plate.
import { paper, oval, cos, sin, line, bloom, wash, PI, TAU, min, max, mix } from './paintbox.js';
import { rod, screw, nut, ticks, gold, nickel, red, green, NIGHT } from './iron.js';

function bearing(shine, light, dark, edge) {
  return paper(44, 44, (c) => {
    oval(c, 22, 24, 20, 20, NIGHT);
    oval(c, 22, 22, 19, 19, bloom(c, 15, 14, 28, shine, light, dark, light), 0, edge, 1.6);
    oval(c, 16, 13, 6, 4, '#fffeefdd', -0.57);
  });
}
function ball(c, bead, x, y, r) {
  c.drawImage(bead, x - r, y - r, 2 * r, 2 * r);
}

// A spool of enamelled wire and its iron core. Mirror the plate on the second rod.
function coil() {
  return paper(140, 84, (c) => {
    rod(c, 3, 21, 134, 43, nickel);
    ticks(c, 5, 25, 30, 4.24, '#3d293ca5');
    rod(c, 45, 13, 63, 59, red);
    for (let i = 0; i < 9; i++) {
      const x = 44 + i * 6.7;
      line(c, 'M' + x + ' 12l9 60', '#5f2112', 4.35);
      line(c, 'M' + x + ' 12l9 60', '#ffbd80', 1.64);
    }
    for (const x of [29, 105]) {
      rod(c, x, 8, 12, 69, gold, true);
      screw(c, x + 6, 33, 4, 0.38);
      screw(c, x + 6, 51, 4, 1.38);
    }
    rod(c, 5, 16, 15, 54, nickel);
    rod(c, 4, 17, 4, 52, green);
  });
}

function solenoid(c, pole, steel, t, impact, ink) {
  const pulse = (0.5 + 0.5 * cos(t * 2.8)) ** 2;
  const edge = max(92, 155 - ink * 40 - 17 * impact - 16 * pulse);
  for (const y of [-20, 20]) rod(c, -292, y - 2.5, 584, 5, nickel);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    rod(c, 205, -12, 89, 24, red);
    c.drawImage(pole, edge, -42);
    for (const y of [-17, 17]) {
      const u = (0.5 + 0.5 * sin(t * 3.7 + y * 0.073)) ** 2;
      const stride = min(24, (edge - 23) / 3);
      for (let i = 0; i < 4; i++) {
        const x = mix(12 + stride * i, edge - 11 - stride * (3 - i), min(1, ink * 0.6 + 0.77 * u));
        ball(c, steel, x, y, 11.6);
      }
    }
    c.restore();
  }
}

function orrery(c, wheel, balls, t, impact, ink) {
  const sun = 28 + 6 * ink + 8 * impact;
  for (let i = 2; i >= 0; i--) {
    const a = t * (2.2 - i * 0.47) + i * 2.44 + 0.82 * impact + ink * PI;
    const w = 80 + 62 * i;
    const h = 18 + 8 * i;
    oval(c, 0, 0, w, h, null, 0, i === 1 ? '#e6d89a' : '#b57839', 2.38);
    for (let k = 1; k < 8; k++) {
      const q = a - k * 0.137;
      oval(c, w * cos(q), h * sin(q), 4.3 - 0.36 * k, 2.1, '#ffc06b', q);
    }
    ball(c, balls[i], w * cos(a), h * sin(a), 11.5);
  }
  for (const d of [-1, 1]) wheel(c, 0, d * 259, 0, 42, d * (t * 0.91 + 1.1 * impact));
  ball(c, balls[1], 0, 0, sun);
  oval(c, 0, 0, sun * 1.49, sun * 0.21, null, -0.36, '#fff4cd', 2);
}

const nozzles = [-135, 0, 135];
function trough(c, wheel, drop, t, impact, ink) {
  for (const d of [-1, 1]) wheel(c, 1, d * 261, 0, 43, d * (t * 0.79 + 1.38 * impact));
  const floor = 22 - ink * 19;
  c.beginPath();
  c.moveTo(-205, 41);
  for (let x = -205; x <= 205; x += 5) {
    const y = floor + sin(x * 0.064 + t * 6) * (4 + impact * 5) + 1.6 * cos(x * 0.133 - t * 4);
    c.lineTo(x, y);
  }
  c.lineTo(205, 41);
  c.fillStyle = wash(c, 0, 0, 0, 42, '#aaffeb', '#138984', '#04404c');
  c.fill();
  c.lineWidth = 2.7;
  c.strokeStyle = '#a8f9f3';
  c.stroke();
  for (const x of nozzles) {
    rod(c, x - 13, -45, 26, 14 + 9 * impact, gold, true);
    rod(c, x - 16, -32 + 9 * impact, 32, 8, nickel);
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.07 + i / 3 + 1.5 + 0.002 * x) % 1;
      const y = -18 + u * u * (floor + 20);
      ball(c, drop, x + sin(u * TAU + x) * 4.1, y, 4 + u * 8);
      const phase = 1 - u;
      ball(c, drop, x + (i % 2 ? 1 : -1) * (24 + 51 * phase), floor - 12 * sin(u * PI), 5 * u);
    }
  }
}

export function mechanisms(wheel) {
  let magnet, beads, drop;
  const steel = bearing('#fff6d1', '#dedbc4', '#30423c', '#bac3a8');
  return (c, motion, t, impact, ink) => {
    c.save();
    c.translate(0, 197);
    if (motion === 'attract') solenoid(c, (magnet ??= coil()), steel, t, impact, ink);
    else if (motion === 'orbit') {
      beads ??= [
        bearing('#ffebb2', '#efb565', '#6c230c', '#f6c259'),
        bearing('#fff4b4', '#ff703d', '#9c1f13', '#ffd071'),
        steel,
      ];
      orrery(c, wheel, beads, t, impact, ink);
    } else if (motion === 'pour') {
      drop ??= bearing('#eefffb', '#6fdad5', '#02706d', '#90e8e1');
      trough(c, wheel, drop, t, impact, ink);
    } else {
      const spin = t * 1.09 + impact * 1.12;
      for (let i = 0; i < 11; i++) wheel(c, i % 2, 54 * (i - 5), 0, 29, (i % 2 ? -1 : 1) * (spin + i * 0.27));
      for (const side of [-1, 1]) nut(c, side * (306 - 9 * impact), 0, 11, nickel, spin);
    }
    c.restore();
  };
}
