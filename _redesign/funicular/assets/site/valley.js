/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The villages and the three tree lines cross the frame at different speeds.
import { random, paper, max, mix, place, sin, cos, brush, PI } from './paintbox.js';
import { bank, box, pen, polygon, navy, ivory, red } from './press.js';

export function fir(c, r, x, y, h, ink, light) {
  const path = new Path2D(),
    hi = new Path2D();
  const t = 0.107 + r() * 0.076,
    lean = (r() - 0.5) * 0.09;
  path.moveTo(x, y - h);
  const b = 6 + Math.floor(r() * 6);
  for (const d of [-1, 1]) {
    path.moveTo(x, y - h);
    for (let i = 1; i <= b; i++) {
      const v = i / b;
      const reach = t * h * (0.16 + v * 0.86) * (0.81 + r() * 0.38) * d;
      const u = x + lean * v * h;
      const z = y - h + h * (v * 0.7 + 0.2);
      path.lineTo(u + reach * 0.92, z - h * 0.023);
      path.lineTo(u + reach, z);
      path.lineTo(u + reach * 0.64, z - h * 0.007);
      path.lineTo(u + reach * 0.72, z + h * 0.017);
      path.lineTo(u + reach * 0.36, z - h * 0.005);
      if (d < 0 && light) {
        hi.moveTo(u + reach * 0.96, z);
        hi.lineTo(u + reach * 0.17, z - h * (0.14 - 0.06 * v));
        hi.lineTo(u + reach * 0.52, z - h * 0.015);
      }
    }
    path.lineTo(x + lean * h, y - h * 0.12);
    path.closePath();
  }
  pen(c, ink, max(1, h * 0.036), x, y - h, x + lean * h, y);
  brush(c, path, ink);
  if (light) brush(c, hi, light);
}

function chalet(c, r, x, y, k, church) {
  place(c, x, y, 0, k, () => {
    const roof = r() < 0.55 ? red : '#954730';
    if (church) {
      box(c, -21, -114, 36, 114, '#ffe6ab');
      box(c, 4, -114, 12, 114, '#688b78');
      polygon(c, navy, [-30, -108, -3, -198, 24, -108]);
      polygon(c, '#367d7d', [-3, -198, 5, -111, -23, -111]);
      pen(c, navy, 2, -3, -189, -3, -211);
      box(c, -15, -97, 6, 15, navy, 3);
      box(c, -3, -97, 6, 15, navy, 3);
    }
    polygon(c, '#eac283', [-57, -50, -32, -76, -4, -50, -4, -6, -57, 0]);
    polygon(c, '#9b7050', [-4, -51, 55, -45, 56, -10, -4, -6]);
    polygon(c, roof, [-64, -45, -33, -78, 28, -75, 64, -43, -7, -47, -33, -69]);
    pen(c, ivory, 4, -60, -50, -32, -77, 29, -74, 62, -46);
    for (let a = -50; a < 51; a += 14) {
      box(c, a, -40, 7, 10, a > 0 ? '#fac158' : navy);
      box(c, a, -21, 7, 10, navy);
    }
  });
}
function hillside(c, r, x, y, W, H, tone) {
  const a = new Path2D();
  const at = (u) => y + H * (u + 0.04 * sin(19 * u) + 0.04 * cos(9 * u) + 0.036 * sin(u * 41));
  a.moveTo(x, y);
  for (let i = 0; i <= 96; i++) a.lineTo(x + (i * W) / 96, at(i / 96));
  a.lineTo(x + W, 560);
  a.lineTo(x, 560);
  a.closePath();
  brush(c, a, tone);
  for (let i = 0; i < 280; i++) {
    const u = r();
    fir(c, r, x + W * u, at(u) + 7, (r() * 20 + 9) * (1.2 - u * 0.45), tone);
  }
}
function pineBank(side) {
  const r = random(side > 0 ? 310 : 715);
  return paper(
    1350,
    520,
    (c) => {
      const ink = side > 0 ? '#103d4e' : '#0c3045',
        tint = side > 0 ? '#156271' : '#194c58';
      const slope = (u) => 59 + 347 * u + 14 * sin(u * 8) + 21 * cos(u * 11);
      hillside(c, r, 0, 61, 1254, 345, tint);
      for (let i = 0; i < 51; i++) {
        const u = r() * 0.85 + 0.07;
        fir(c, r, u * 1350, slope(u) + 47, 32 + r() * 84, ink, tint);
      }
      hillside(c, r, 0, 107, 1290, 338, ink);
      if (side < 0)
        for (let j = 0; j < 7; j++) {
          const u = 0.085 + 0.087 * j;
          fir(c, r, u * 1350, slope(u) + 55, 100 + (1 - j / 7) * 80 + r() * 98, navy, '#225561');
        }
    },
    bank,
  );
}
function village() {
  const r = random(6117);
  return paper(
    1600,
    310,
    (c) => {
      polygon(
        c,
        '#468c82',
        [0, 38, 207, 89, 446, 114, 783, 200, 882, 233, 1094, 228, 1301, 114, 1600, 39, 1600, 308, 0, 308],
      );
      polygon(c, '#76ae86', [0, 68, 400, 202, 625, 210, 999, 265, 1391, 182, 1600, 76, 1600, 310, 0, 310]);
      polygon(c, '#248189', [0, 233, 712, 249, 1152, 216, 1633, 99, 1624, 310, 0, 310]);
      for (let i = 0; i < 116; i++) {
        const x = 40 + r() * 1514,
          y = mix(114, 236, cos((x - 680) * 0.00176));
        fir(c, r, x, y + r() * 22, 13 + r() * 51, '#2b7068');
      }
      for (let j = 0; j < 22; j++) {
        const x = j * 63 + 149 + r() * 21,
          y = 115 + cos((x - 680) * 0.00176) * 135 - r() * 19;
        if (j !== 10 && r() < 0.23) continue;
        chalet(c, r, x, y, 0.19 + r() * 0.33, j === 10);
      }
      for (let j = 0; j < 75; j++) {
        const x = 175 + r() * 1215;
        fir(c, r, x, 148 + cos((x - 680) * 0.00176) * 131, 16 + r() * 42, '#135f69');
      }
      c.globalCompositeOperation = 'destination-in';
      const gate = c.createLinearGradient(0, 0, 1600, 0);
      for (const [i, v] of [
        [0, 0],
        [0.09, 1],
        [0.91, 1],
        [1, 0],
      ])
        gate.addColorStop(i, 'rgba(0,0,0,' + v + ')');
      box(c, 0, 0, 1600, 310, gate);
    },
    bank,
  );
}
export function valley() {
  const villageInk = village(),
    near = pineBank(-1),
    far = pineBank(1);
  return ({ c, W, H, u, t, narrow }, base, horizon) => {
    const delta = sin(u * 1.7),
      h = max(H - horizon, 80);
    // French blue water and traces of the far bank.
    box(c, 0, horizon, W, h, '#469c9b');
    for (let i = 0; i < 47; i++) {
      const x = ((i * 89.13 + t * 2) % 101) * W * 0.01;
      const y = horizon + ((i * 13) % 61) * h * 0.0074;
      box(c, x, y, 7 + 16 * sin(i * 5 + t * 0.5) ** 2, i % 3 ? 0.7 : 2.2, i % 2 ? '#ffedbd6a' : '#1046636a');
    }
    const w = max(W * 1.05, H * 0.91);
    c.drawImage(villageInk, W * (0.68 - 0.14 * delta) - w * 0.5, base - 0.055 * H - w * 0.193, w, w * 0.193);
    const fw = max(0.84 * W, H * 0.58);
    const height = H * (narrow ? 0.34 : 0.405);
    c.save();
    c.translate(W * (1.11 - 0.075 * delta), base - height * 0.588);
    c.scale(-1, 1);
    c.drawImage(far, 0, 0, fw * 0.99, height);
    c.restore();
    c.drawImage(near, -fw * (0.17 + 0.152 * delta), base - height * 0.69, fw, height);
    const ink = new Path2D();
    ink.moveTo(0, base - H * 0.05);
    ink.bezierCurveTo(0.36 * W, base + 0.06 * H, 0.7 * W, base - H * 0.03, W, base - H * 0.09);
    ink.lineTo(W, H + 2);
    ink.lineTo(0, H + 2);
    ink.closePath();
    brush(c, ink, navy);
  };
}

// Small roadside clumps used on the closer plates.
export function grove(c, x, y, r, h, n, d) {
  for (let i = 0; i < n; i++) {
    const u = i / n;
    fir(
      c,
      r,
      x + d * i * 14,
      y + sin(u * PI) * 7,
      h * (0.46 + 0.55 * r()),
      i % 2 ? '#184d56' : navy,
      '#2e6962',
    );
  }
}
