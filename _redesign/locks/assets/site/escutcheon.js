/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The face turns inside a fixed collar. Pins on its reverse draw the bolts
// back into the door. A little furnace light gets out through the open wards.
import words from './words.js';
import { PI, TAU, sin, cos, min, max, ease, paper, wash, bloom, brush, line } from './paintbox.js';
import {
  black,
  dark,
  amber,
  light,
  gleam,
  tarnish,
  steel,
  brass,
  lacquer,
  disc,
  ring,
  rim,
  screw,
  rubbed,
  ticks,
  stone,
  flower,
  leaf,
  latch,
  shine,
  release,
  density,
} from './gild.js';
const dial = latch(0.68);
const rose = 'M0-30L10-10L30 0L10 10L0 30L-10 10L-30 0L-10-10Z';
const hole = new Path2D('M-20-22A47 47 0 1 1 20-22L43 81Q0 99-43 81Z');
function nameplate(c, name, y, h, width) {
  const font = h + 'px "Uncial Antiqua"';
  c.save();
  c.font = font;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const m = c.measureText(name);
  const k = min(width / max(1, m.width), 1.13);
  const ascent = m.actualBoundingBoxAscent || h * 0.75;
  const descent = m.actualBoundingBoxDescent || h * 0.12;
  c.translate(0, y + (ascent - descent) * 0.5);
  c.scale(k, 1);
  const l = ascent * 0.08;
  c.strokeStyle = black;
  c.lineWidth = l * 1.55;
  c.strokeText(name, 2, l);
  c.strokeStyle = wash(
    c,
    -width * 0.5,
    -ascent,
    width * 0.5,
    descent,
    tarnish,
    '#f4ad5f',
    dark,
    '#b87938',
    '#5b210f',
  );
  c.lineWidth = l * 0.83;
  c.strokeText(name, 0, l * 0.66);
  c.strokeStyle = dark;
  c.lineWidth = l * 0.56;
  c.strokeText(name, 0, 0);
  c.fillStyle = light;
  c.fillText(name, -1, -2.4);
  c.fillStyle = wash(
    c,
    0,
    -ascent,
    -28,
    descent,
    '#ffd382',
    '#fff9c4',
    '#f9db7a',
    '#c57d36',
    '#ffd57d',
    '#ffeeb0',
    '#e18b45',
    '#ffc371',
  );
  c.fillText(name, 0, 0);
  c.restore();
}
function guardian(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const g = brass(c, -32, -80, 5, 80);
  const curve = 'M-6 68 C73 70 106 4 68-34 Q47-59 20-34 C0-9 30 10 35-9 Q29-14 42-14';
  line(c, curve, dark, 16);
  line(c, curve, g, 11);
  line(c, curve, light, 1);
  leaf(c, 2, 63, -0.59, 0.46, -1);
  leaf(c, -4, 65, -2.59, 0.46);
  flower(c, 0, 51, 34, 8, false);
  c.restore();
}
// The two halves of the name are given separate cap heights only on the tall door.
function title(c, w, h, tall) {
  const x = w / 2 - 37;
  const y = h - 6;
  const g = brass(c, -x, -120, x * 1.1, h + 20);
  const edge = new Path2D(
    `M0 23Q38 43 65 30Q106 10 128 42H${x - 97}Q${x - 76} 42 ${x - 76} 20 A62 62 0 0 0 ${x - 14} 82Q${x - 42} 100 ${x} 132L${x} ${y - 107}Q${x - 33} ${y - 89} ${x - 12} ${y - 66}A70 70 0 0 0 ${x - 82} ${y + 4}Q${x - 94} ${y - 9} ${x - 112} ${y - 9}H${112 - x}Q${94 - x} ${y - 9} ${82 - x} ${y + 4}A70 70 0 0 0 ${12 - x} ${y - 66}Q${33 - x} ${y - 89} ${-x} ${y - 107}V132Q${42 - x} 100 ${14 - x} 82A62 62 0 0 0 ${76 - x} 20Q${76 - x} 42 ${97 - x} 42H-128Q-106 10-65 30Q-38 43 0 23Z`,
  );
  rim(c, edge, g, g, 23);
  c.save();
  c.clip(edge);
  rubbed(c, -x, 0, x * 2, h, 1);
  const f = new Path2D();
  const y0 = 74,
    h0 = h - 124;
  f.roundRect(33 - x, y0, 2 * x - 66, h0, [68]);
  rim(c, f, lacquer(c, 0, 40, 90, y), g, 13);
  line(c, f, dark, 3.5);
  c.save();
  c.clip(f);
  c.fillStyle = bloom(c, 0, y0 + h0 / 2, x * 0.93, '#14445100', '#03122130', '#010c18cc');
  c.fillRect(-x, y0, 2 * x, h0);
  rubbed(c, -x, y0, 2 * x, h0, 0.46);
  c.restore();
  const under = new Path2D();
  under.roundRect(46 - x, 88, 2 * x - 92, h0 - 28, [53]);
  line(c, under, '#a47847', 2);
  c.restore();
  const width = x * 2 - 188;
  const [first, ...last] = words.name.trim().split(/\s+/);
  if (tall && last.length) {
    nameplate(c, first || '', h0 * 0.264 + y0, h0 * 0.445, width);
    nameplate(c, last.join(' '), h0 * 0.743 + y0, h0 * 0.417, width);
  } else nameplate(c, words.name, h0 * 0.505 + y0, h0 * 0.762, width);
  // Chain-chasing around the rim. Both sides have matching hand-cut bosses.
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let X = 90; X < x - 85; X += 22) {
      disc(c, 5.3, '#4c1d11', gleam, 1.3, X, 59);
      disc(c, 2.7, g, null, 1, X - 0.9, 58);
      disc(c, 4.6, dark, amber, 1.7, X, h - 31);
    }
    for (let Y = 145; Y < y - 111; Y += 19) {
      disc(c, 4.6, tarnish, light, 1.5, x - 16, Y);
      disc(c, 2, gleam, null, 1, x - 17, Y);
    }
    for (const Y of [94, y - 69]) {
      disc(c, 24, g, dark, 4, x - 58, Y);
      screw(c, x - 58, Y, 15, 1.4);
    }
    leaf(c, 0, 47, -0.046, 0.8, 1);
    c.restore();
  }
  flower(c, 0, 54, 53, 9);
}
function seat(c, w, y) {
  const g = brass(c, -260, -294, 279, 284);
  c.save();
  c.translate(0, y);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const b = w > 1160 ? 611 : w * 0.49;
    const at = b - 71;
    if (w > 1160) {
      const lip = new Path2D(
        `M200-160 L${at} -121Q${b} -106 ${b} -10 Q${b + 65} 1 ${b + 87} 79 Q${b} 46 ${at + 1} 114L200 145Z`,
      );
      rim(c, lip, lacquer(c, 87, -101, 134, 124), g, 10);
      guardian(c, 568, -148, 0.92);
      leaf(c, 481, 62, 0.04, 0.93);
    }
    const tab = new Path2D(
      `M95 -168 Q226-218 266-176 C297 -138 ${b - 110} -108 ${b - 30} -130 L${b - 30} 125 Q${b - 105} 96 295 142 Q187 147 158 201Z`,
    );
    rim(c, tab, steel(c, 0, -148, 0, 157), g, 14);
    c.save();
    c.clip(tab);
    rubbed(c, 105, -205, b - 105, 410, 0.54);
    c.restore();
    const slot = new Path2D();
    slot.roundRect(110, -51, b - 161, 102, [16]);
    rim(c, slot, black, g, 9);
    screw(c, b - 47, -95, 13, -0.74);
    screw(c, b - 47, 95, 13, -1.4);
    if (w > 1160) {
      guardian(c, 379, 94, 1.12);
      guardian(c, 523, -142, 0.65);
      leaf(c, 328, 28, 0.33, 1.24);
      leaf(c, 300, 97, 0.38, 1);
    }
    leaf(c, 168, 172, -0.35, 1.11);
    leaf(c, 209, -106, -0.52, 0.98, 1);
    leaf(c, 78, 218, -0.23, 1.33);
    flower(c, 251, 171, 50, 9);
    c.restore();
  }
  disc(c, 271, '#02081083');
  disc(c, 257, g, dark, 8);
  disc(c, 241, lacquer(c, -70, -243, 14, 245), dark, 7);
  ticks(c, 80, 232, 4, 3, gleam);
  ring(c, 228, 4, g);
  ticks(c, 56, 208, 14, 6, black);
  ticks(c, 56, 209, 11, 3, amber);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    const x = 222 * sin(a),
      y = -222 * cos(a);
    if (i % 2) stone(c, x, y, 16, 'blue');
    else screw(c, x, y, 15, a + 0.18);
  }
  disc(c, 202, black, g, 8);
  disc(c, 188, '#050709', tarnish, 4);

  c.restore();
}
function washer(c) {
  c.translate(210, 210);
  const g = brass(c, -110, -175, 151, 188);
  disc(c, 197, g, dark, 6);
  disc(c, 186, brass(c, 122, 90, -92, -162), tarnish, 4);
  disc(c, 169, lacquer(c, -140, -135, 119, 144), light, 4);
  ticks(c, 96, 170, 11, 2.4, tarnish);
  ring(c, 159, 3, amber);
  ticks(c, 48, 136, 17, 3, amber);
  for (let i = 0; i < 8; i++) {
    c.rotate(PI / 4);

    c.save();
    c.translate(0, -144);
    c.scale(0.54, 0.54);
    brush(c, rose, g, black, 3);
    c.restore();
    disc(c, 6, '#341923', gleam, 1, -28, -142);
  }
  disc(c, 133, g, dark, 7);
  ring(c, 126, 2, light);
  disc(c, 118, brass(c, 132, 123, -129, -97), tarnish, 3.4);
  ring(c, 110, 4, tarnish);
  c.save();
  c.beginPath();
  c.arc(0, 0, 108, 0, TAU);
  c.clip();
  rubbed(c, -108, -108, 216, 216, 1);
  c.restore();
  for (const x of [-84, 84]) screw(c, x, -10, 10, -0.91);
  line(c, hole, light, 14);
  line(c, hole, dark, 10);
  c.translate(0, 2);
  line(c, hole, tarnish, 3.5);
  c.translate(0, -2);
  brush(c, hole, black);
}
function keeper(c) {
  c.translate(65, 112);
  const steelPlate = steel(c, -47, -87, 32, 113);
  const g = brass(c, -42, -97, 66, 103);
  rim(c, 'M-30-81H30L46-55V55L30 81H-30L-46 55V-55Z', steelPlate, g, 13);
  for (const y of [-68, 68]) screw(c, 0, y, 12, 0.66);
  rim(c, 'M-44-44H44V44H-44Z', g, g, 7);
  line(c, 'M-42-37H42M-42 32H42', tarnish, 3);
  flower(c, 0, -4, 29, 5, false);
}
function shaft(c) {
  c.translate(0, 64);
  const g = brass(c, 0, -45, 6, 38);
  rim(c, 'M4-36H331L348-17V17L331 36H4Z', steel(c, 0, -35, 3, 38), g, 7);
  line(c, 'M218-24H337M217 27H334', black, 3);
  for (let i = 0; i < 12; i++) {
    const x = 241 + 7 * i;
    line(c, `M${x}-18l-9 35`, tarnish, 3.4);
    line(c, `M${x + 3}-18l-9 35`, gleam, 1.4);
  }
}
function spring(c) {
  // An extension spring follows the bolt inside its open slot.
  const wind = new Path2D();
  c.translate(0, 34);
  for (let i = 0; i < 12; i++) {
    const u = i * 13;
    wind.moveTo(u + 2, -20);
    wind.lineTo(u + 14, 22);
  }
  line(c, wind, '#2d5c65', 7.5);
  line(c, wind, steel(c, 0, -32, 0, 34), 5);
  c.translate(0, -2);
  line(c, wind, gleam, 1.6);
  c.translate(0, 2);
  disc(c, 16, brass(c, 153, -12, 169, 10), black, 3, 166, 0);
  screw(c, 166, 0, 10, 0.14, true);
}
let plate, wheel, bridge, bolt, coil, key;
function drop() {
  if (!plate) return;
  plate = release(plate);
  wheel = release(wheel);
  bridge = release(bridge);
  bolt = release(bolt);
  coil = release(coil);
}
export const escutcheon = {
  drop,
  tap(s) {
    dial.turn(s);
  },
  draw(s, b, x, y, k) {
    const { c } = s;
    const tall = b.w / b.h < 1.28;
    const w = tall ? 930 : 1580,
      h = tall ? 1090 : 847;
    const titleH = tall ? 543 : 333;
    const cy = titleH + 224;
    const z = min(b.w / w, b.h / h);
    const d = density(s, z * w, w);
    const stamp = d * w;
    if (!plate || stamp !== key) {
      drop();
      key = stamp;
      plate = paper(
        w,
        h,
        (q) => {
          q.translate(w / 2, 0);
          seat(q, w, cy);
          title(q, w, titleH, tall);
        },
        d,
      );
      wheel = paper(420, 420, washer, d);
      bridge = paper(130, 224, keeper, d);
      bolt = paper(360, 128, shaft, d);
      coil = paper(186, 68, spring, d);
    }
    c.save();
    c.translate(x, y);
    c.scale(z * k, z * k);
    const Z = cy - h * 0.5;
    c.drawImage(plate, -w * 0.5, -h * 0.5, w, h);
    c.translate(0, Z);
    const t = dial.value(s);
    const turn = ease(t);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const end = 442 - 118 * turn;
      const room = (tall ? 400 : 554) - end;
      if (room > 10) c.drawImage(coil, end, -34, room, 68);
      c.drawImage(bolt, end - 340, -64, 360, 128);
      c.drawImage(bridge, 256, -112, 130, 224);
      c.restore();
    }
    c.save();
    c.rotate((s.calm ? 0 : sin(s.t * 1.34) * 0.016) + turn * PI * 0.5);
    c.drawImage(wheel, -210, -210, 420, 420);
    if (t > 0.24) {
      c.globalAlpha *= ease((t - 0.24) * 1.52);
      brush(c, hole, bloom(c, 0, -41, 147, '#fffef0', '#ffe561', '#ff9d3b', '#d33923', '#481f27'));
    }
    c.restore();
    const glint = s.calm ? 1 : 0.46 + 0.54 * cos(s.t * 1.6);
    shine(c, -132, -139, 44, glint);
    shine(c, 219, 106, 28, 0.9 - glint);
    if (t > 0.8) shine(c, 47, 5, 74, t * (s.calm ? 0.9 : 0.66 + 0.24 * cos(s.t * 3)));
    c.restore();
  },
};
