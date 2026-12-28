/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two impressions of each bookplate, before and after a tap. The brass
// border, stems and stars should all be thick enough to survive a shelf.
import { draw } from './marks.js';

const TAU = 2 * Math.PI,
  ink = '#1b1016',
  light = '#fff1c5',
  brass = '#ebb456';

export function stamp(g, disc, app, alt) {
  const field = { attract: '#3e0e19', orbit: '#0e1c48', pour: '#062e37' }[app.motion] ?? '#331635';
  g.save();
  g.translate(disc.x, disc.y);
  g.scale(disc.s / 200, -disc.s / 200);
  const oval = (x, y, r, c, h = r, a = 0) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, r, h, a, 0, TAU);
    g.fill();
  };
  const pen = (path, c, w, fill) => {
    if (fill) {
      g.fillStyle = fill;
      g.fill(path);
    }
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke(path);
  };
  const ring = (r, h, c, w, a = 0) => {
    const p = new Path2D();
    p.ellipse(0, 0, r, h, a, 0, TAU);
    pen(p, c, w);
  };
  const star = (x, y, r, c) => {
    g.fillStyle = c;
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    g.fill(new Path2D('M0-1Q.15-.16.86 0Q.12.1 0 1.2Q-.12.13-.86 0Q-.15-.16 0-1Z'));
    g.restore();
  };
  // Different colours for the raised and recessed edges of the foil.
  for (const [r, c] of [
    [100, ink],
    [98, brass],
    [95, light],
    [94, field],
  ])
    oval(0, 0, r, c);
  ring(87, 87, brass, 1.6);
  for (let j = 0; j < 32; j++) {
    const a = (TAU * j) / 32;
    oval(
      Math.cos(a) * 90.7,
      Math.sin(a) * 90.7,
      j % 4 ? 2.2 : 3.7,
      j % 4 ? brass : light,
      1.4,
      a + TAU * 0.25,
    );
  }
  const mark = (size, y, c) => {
    g.fillStyle = ink;
    draw(g, app, 1.8, y + 3, size);
    g.fillStyle = c;
    draw(g, app, 0, y, size);
  };
  if (app.motion === 'attract') {
    // Brass pins line up with the two poles. In the second impression
    // they have flown into a bridge between them.
    for (const hand of [1, -1]) {
      g.save();
      g.scale(hand, 1);
      for (let j = 0; j < 3; j++) {
        const p = new Path2D();
        p.moveTo(32, -36);
        p.bezierCurveTo(27 + j * 16, -81, 88 + j * 2, -25, 62 + j * 6, 2 + j * 7);
        p.quadraticCurveTo(60, 19, 40, 17);
        pen(p, '#c2653d', 1.8);
      }
      for (let j = 0; j < 5; j++) {
        const a = (j / 4 - 0.48) * 1.85;
        const x = alt ? 9 + j * 6 : 70 * Math.cos(a),
          y = alt ? -67 + j * j * 1.65 : 70 * Math.sin(a);
        const t = alt ? 0.1 + j * 0.33 : 2.1 - a;
        const vx = 6 * Math.cos(t),
          vy = 6 * Math.sin(t);
        const p = new Path2D();
        p.moveTo(x - vx, y - vy);
        p.lineTo(x + vx, y + vy);
        pen(p, ink, 6);
        pen(p, j % 2 ? light : brass, 3.2);
        oval(x - vx, y - vy, 3.7, j % 2 ? brass : light);
      }
      g.restore();
    }
    const enamel = g.createLinearGradient(0, -50, 0, 66);
    for (const [s, c] of [
      [0, light],
      [0.38, '#ffe7ae'],
      [0.39, alt ? '#ffaf28' : '#fc5328'],
      [1, alt ? '#ff602b' : '#d22122'],
    ])
      enamel.addColorStop(s, c);
    mark(142, 3, enamel);
    star(0, alt ? -18 : 2, alt ? 21 : 12, light);
    if (alt) for (const x of [-20, 20]) star(x, -37, 7, brass);
  } else if (app.motion === 'orbit') {
    for (let j = 0; j < 29; j++) {
      const a = j * 2.4,
        r = 49 + ((j * 13) % 33);
      if (j % 6) oval(Math.sin(a) * r, Math.cos(a) * r, 1.6, '#b6d7ff');
      else star(Math.sin(a) * r, Math.cos(a) * r, 6, light);
    }
    ring(82, 38, '#74aad7', 2, alt ? 0.5 : -0.42);
    ring(72, 51, '#889ee6', 1.5, alt ? -0.6 : 0.6);
    g.save();
    g.rotate(alt ? 1.55 : -0.12);
    const foil = g.createLinearGradient(0, -41, 0, 52);
    foil.addColorStop(0, '#ff9645');
    foil.addColorStop(0.52, light);
    foil.addColorStop(1, '#8ceaff');
    mark(135, 0, foil);
    g.restore();
    g.save();
    g.translate(alt ? 56 : -58, alt ? 42 : -41);
    oval(0, 0, 14, ink);
    oval(0, 0, 12, '#f69147');
    oval(-2, -4, 9, brass, 7);
    ring(21, 5, light, 3, -0.35);
    g.restore();
    star(alt ? -41 : 10, alt ? -58 : -67, 9, light);
  } else if (app.motion === 'pour') {
    // A little weather almanac. Clouds pass the sun and fill the
    // outer channels, leaving a higher tideline in the other printing.
    for (const h of [-1, 1]) {
      g.save();
      g.scale(h, 1);
      if (h < 0 === alt) {
        for (let i = 0; i < 12; i++) {
          const t = (TAU * i) / 12;
          oval(47 + Math.cos(t) * 21, -35 + Math.sin(t) * 21, 4.8, brass, 1.9, t);
        }
        oval(47, -35, 14, brass);
        oval(44, -39, 9, light);
      } else {
        for (const [x, y, r] of [
          [31, -36, 10],
          [43, -43, 14],
          [55, -38, 10],
          [64, -35, 7],
        ])
          oval(x, y, r, light);
        oval(46, -32, 23, light, 7);
        for (let i = 0; i < (alt ? 9 : 4); i++)
          oval(34 + (i % 3) * 14, -14 + Math.floor(i / 3) * 16, 2.3, '#70e9df', 6, 0.25);
      }
      for (let i = 0; i < 3; i++) {
        const y = (alt ? 23 : 43) + i * 7,
          x = alt ? 75 - i * 5 : 62 - i * 6;
        const p = new Path2D();
        p.moveTo(0, y);
        p.bezierCurveTo(27, y + 9, 31, y - 15, x, y - 6);
        pen(p, i === 1 ? '#199fb2' : '#6fe7ea', 3.5);
      }
      g.restore();
    }
    const sea = g.createLinearGradient(0, -50, 0, 55);
    sea.addColorStop(0, '#ddfff6');
    sea.addColorStop(0.68, '#39dadd');
    sea.addColorStop(0.69, brass);
    sea.addColorStop(1, light);
    mark(119, alt ? -12 : -1, sea);
    oval(-7, alt ? -28 : -15, 4, light, 10, 0.3);
  } else {
    for (let i = 0; i < 12; i++) {
      const a = ((i + (alt ? 0.5 : 0)) * TAU) / 12;
      star(71 * Math.cos(a), 71 * Math.sin(a), i % 2 ? 6 : 10, i % 2 ? brass : light);
    }
    mark(110, 0, alt ? light : brass);
  }
  g.restore();
}
