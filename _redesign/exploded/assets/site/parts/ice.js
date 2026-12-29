/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted on the letter disc: a cold sea, icebergs with a wire of gold round them, and stars.
import { printed } from '../kit/press.js';
import { TAU, rng } from '../kit/shape.js';

export const ice = () =>
  printed(1024, 1024, (c, w) => {
    const k = w / 9.6,
      q = rng(11),
      g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, 4.8 * k);
    g.addColorStop(0, '#f4fdff');
    g.addColorStop(0.4, '#c9efff');
    g.addColorStop(0.6, '#7fcdf6');
    g.addColorStop(0.78, '#3d97e3');
    g.addColorStop(0.92, '#1a58b4');
    g.addColorStop(1, '#0d2f7c');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    c.translate(w / 2, w / 2);
    const at_ = (r, a) => [Math.cos(a) * r * k, Math.sin(a) * r * k];
    for (let i = 0; i < 90; i++) {
      const a = q() * TAU,
        l = 0.1 + q() * 0.3,
        r = 2.3 + q() * 1.9;
      c.strokeStyle = `rgba(255,255,255,${0.05 + q() * 0.14})`;
      c.lineWidth = (0.1 + q() * 0.3) * k;
      c.beginPath();
      c.arc(0, 0, r * k, a, a + l);
      c.stroke();
    }
    const gold = '#f3c46b',
      star = (r, a, s, f = gold) => {
        const [x, y] = at_(r, a);
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.fillStyle = f;
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const R = i % 2 ? s * 0.32 : s * (i % 4 ? 0.8 : 1.15),
            t = (i / 8) * TAU;
          c.lineTo(Math.cos(t) * R * k, Math.sin(t) * R * k);
        }
        c.fill();
        c.restore();
      };
    for (let i = 0; i < 40; i++) star(4.05 + (i % 3) * 0.19, (i / 40) * TAU + q() * 0.05, 0.06 + q() * 0.08);
    for (let i = 0; i < 46; i++) {
      const [x, y] = at_(2.3 + q() * 1.7, q() * TAU);
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath();
      c.arc(x, y, (0.015 + q() * 0.035) * k, 0, TAU);
      c.fill();
    }
    const flake = (r, a, s) => {
      const [x, y] = at_(r, a);
      c.save();
      c.translate(x, y);
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineWidth = 0.03 * k;
      for (let i = 0; i < 6; i++) {
        c.rotate(TAU / 6);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(s * k, 0);
        c.moveTo(s * 0.55 * k, 0);
        c.lineTo(s * 0.8 * k, s * 0.22 * k);
        c.moveTo(s * 0.55 * k, 0);
        c.lineTo(s * 0.8 * k, -s * 0.22 * k);
        c.stroke();
      }
      c.restore();
    };
    for (let i = 0; i < 9; i++) flake(3.0 + q() * 0.6, (i / 9) * TAU + 3.3 + q() * 0.3, 0.24 + q() * 0.12);
    // icebergs all the way round, each with a wire of gold
    for (let layer = 0; layer < 2; layer++) {
      const n = 22 - layer * 5,
        R0 = 2.45 - layer * 0.42,
        P = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + layer * 0.1;
        P.push([R0 - 0.28 + q() * 0.1, a], [R0 + 0.12 + q() * 0.55, a + (TAU / n) * (0.3 + q() * 0.3)]);
      }
      c.beginPath();
      P.forEach(([r, a], i) => {
        const [x, y] = at_(r, a);
        c[i ? 'lineTo' : 'moveTo'](x, y);
      });
      c.closePath();
      c.fillStyle = layer ? '#ffffff' : '#a9e0fa';
      c.fill();
      c.strokeStyle = gold;
      c.lineWidth = 0.045 * k;
      c.lineJoin = 'round';
      c.stroke();
      for (let i = 1; i < P.length; i += 2) {
        const [x, y] = at_(...P[i]),
          [x2, y2] = at_(P[(i + 1) % P.length][0], P[(i + 1) % P.length][1]),
          [x3, y3] = at_(P[i][0] - 0.5, P[i][1] + 0.02);
        c.fillStyle = layer ? 'rgba(120,190,235,.5)' : 'rgba(40,120,200,.45)';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x2, y2);
        c.lineTo(x3, y3);
        c.fill();
      }
    }
    c.strokeStyle = gold;
    c.lineWidth = 0.07 * k;
    for (const r of [4.55, 3.95, 1.45]) {
      c.beginPath();
      c.arc(0, 0, r * k, 0, TAU);
      c.stroke();
    }
  });
