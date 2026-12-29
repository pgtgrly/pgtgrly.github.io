/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The battlements, grandstands and every spectator are drawn once at the
// size of the stage. The evening sky doubles as the ground for the seals.
import {
  backedBy,
  paper,
  place,
  random,
  brush,
  line,
  wash,
  bloom,
  oval,
  sin,
  min,
  max,
  PI,
  TAU,
} from './paintbox.js';
export const ink = '#241d34',
  claret = '#7f2034',
  ruby = '#c12e3d',
  cobalt = '#1c4069',
  blue = '#2f6388',
  leaf = '#296f68',
  gold = '#edb654',
  pearl = '#fff2c4',
  vellum = '#f6d89c',
  bronze = '#884630',
  steel = '#a4c3cc',
  night = '#101f3d',
  jade = '#399380';
export const gilt = (c, top, bottom) =>
  wash(c, 0, top, 0, bottom, '#fff7b8', '#d6882e', '#ffe69e', '#b56628', '#f4b74d');
export const iron = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#4b607f', '#badbdd', '#fff8dd', '#7f9cbc', '#3e4e6e', '#ced9cb', '#3d465d');
export const fleur =
  'M0-23C-13-8-1-7-3 2C-9-15-24-8-13 6Q-13 0-5 3Q-7 12-15 13Q-9 19-4 13L0 23L4 13Q9 19 15 13Q7 12 5 3Q13 0 13 6C24-8 9-15 3 2C1-7 13-8 0-23Z';
export function rosette(c, x, y, r, base = claret) {
  place(c, x, y, 0, r / 24, () => {
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      oval(c, 0, -12, 7, 11, base, 0, ink, 1.8);
      line(c, 'M0-19V-10', gold, 1.6);
    }
    oval(c, 0, 0, 9, 9, gold, 0, ink, 2);
    oval(c, -1, -2, 4, 4, pearl);
  });
}
function mount(c, r, w, h, y, up, dye) {
  c.fillStyle = dye;
  c.beginPath();
  c.moveTo(0, h);
  let offset = -0.3;
  for (let x = -10; x < w + 14; x += 12) {
    offset = offset * 0.56 + r() * 0.44;
    c.lineTo(x, y - (offset * 0.46 + 0.34 + 0.22 * sin(x * 0.017) + 0.13 * sin(x * 0.041)) * up);
  }
  c.lineTo(w, h);
  c.fill();
}
function turret(c, k, x, y, roof) {
  place(c, x, y, 0, k, () => {
    // A lit face, a face in shade and a narrow projecting gallery.
    brush(c, 'M-24 5V-100H24V5Z', '#d09062', bronze, 1.2);
    brush(c, 'M-24 3V-98H7V4Z', '#ffe1a5');
    brush(c, 'M-28-76H27V-102H-28Z', vellum, bronze, 1.3);
    brush(c, 'M5-76V-101H27V-76Z', '#c67554');
    brush(c, 'M-32-101Q-8-128 0-175Q8-128 32-101Z', roof, ink, 1.6);
    brush(c, 'M-27-102Q-6-127 0-170L-7-102Z', '#ffffff4a');
    line(c, 'M-33-101H33M-28-77H28', bronze, 3.2);
    line(c, 'M0-173V-205', ink, 2);
    brush(
      c,
      'M-1-201C-18-209-23-181-50-195L-42-186L-50-179C-17-168-17-193-1-184Z',
      roof === cobalt ? ruby : cobalt,
      gold,
      1.5,
    );
    oval(c, 0, -206, 3, 3, gold);
    c.fillStyle = ink;
    for (let i = -22; i <= 22; i += 11) c.fillRect(i, -94, 2.7, 11);
    for (let i = -14; i <= 14; i += 14) {
      c.fillRect(i - 1, -57, 4.4, 17);
      c.fillRect(i - 1, -24, 4.4, 14);
      line(c, 'M' + (i - 3) + '-39h8', bronze, 2);
    }
    line(c, 'M-20-70V0', '#fff3cc', 3);
  });
}
function royalBox(c, x, y, k, tint, far) {
  place(c, x, y, 0, k, () => {
    brush(c, 'M-96 0V-98H96V0Z', '#603844', ink, 3);
    brush(c, 'M-80 0V-78Q0-109 80-78V0Z', night);
    for (let i = -3; i <= 3; i++) {
      const h = i === 0 ? 8 : 0;
      oval(c, i * 20, -18 - h, 13, 24, [ruby, blue, cobalt, leaf, gold, claret, jade][i + 3], 0, ink, 1.4);
      oval(c, i * 20, -40 - h, 7, 9, i % 2 ? '#f1be89' : '#ba7556', 0, ink, 1.2);
      oval(c, i * 20, -48 - h, 9, 5, i % 2 ? pearl : tint, 0, ink, 1.5);
    }
    brush(c, 'M-12-62L-16-76L-5-69L-1-82L6-70L16-77L11-62Z', gold, ink, 2);
    for (const x of [-90, 90]) {
      c.fillStyle = gilt(c, -88, 0);
      c.fillRect(x - 5, -99, 10, 99);
      rosette(c, x, -60, 11, tint);
    }
    brush(c, 'M-120-90Q-26-110 0-183Q26-110 120-90Z', tint, ink, 3);
    brush(c, 'M-88-90Q-22-115 0-182Q-14-124-37-90Z M88-90Q22-115 0-182Q14-124 37-90Z', pearl, ink, 2);
    c.fillStyle = gold;
    c.fillRect(-118, -91, 236, 6);
    for (let j = -5; j <= 5; j++) {
      const col = j % 2 === 0 ? tint : pearl;
      oval(c, j * 20, -84, 10, 12, col, 0, ink, 1.45);
    }
    if (!far) line(c, 'M0-183V-207', bronze, 3);
    oval(c, 0, -185, 6, 6, gold, 0, ink, 2);
  });
}
function company(c, r, w, y, k, low) {
  const row = low ? 3 : 4,
    step = max(3, k * (low ? 9 : 7));
  const gowns = [ink, pearl, claret, gold, cobalt, blue, leaf, ruby, night];
  const skin = ['#a86448', '#fdd5aa', '#c18060', '#764338', '#eb9974'];
  c.fillStyle = ink;
  c.fillRect(0, y - row * step * 0.93, w, row * step * 1.1);
  for (let i = row; i >= 1; i--)
    for (let x = -step; x < w + step; x += step) {
      const xx = x + r() * step * 0.7,
        yy = y - i * step * 0.9 - r() * step * 0.91;
      c.fillStyle = gowns[Math.floor(r() * gowns.length)];
      c.fillRect(xx, yy, step * 0.86, step * 1.62);
      c.fillStyle = skin[Math.floor(r() * skin.length)];
      c.fillRect(xx + step * 0.18, yy - step * 0.69, step * 0.51, step * 0.7);
      c.fillStyle = gowns[Math.floor(r() * gowns.length)];
      c.fillRect(xx, yy - step * 0.8, step * 0.81, step * 0.32);
    }
}
function rail(c, w, y, k, low) {
  place(c, 0, y, 0, k, () => {
    const length = w / k;
    const palette = [cobalt, claret, leaf];
    c.fillStyle = '#553343';
    c.fillRect(0, 0, length, 55);
    for (let x = 0, i = 0; x < length + 68; x += 67, i++) {
      const col = palette[i % 3];
      place(c, x, 0, 0, 1, () => {
        brush(c, 'M-32 2H32V37L0 61 -32 37Z', col, gold, 2);
        if (!low) line(c, 'M-26 5V35L0 54 26 35V5', gold, 1.3);
        place(c, 0, 26, 0, 0.66, () => brush(c, fleur, gold));
      });
    }
    c.fillStyle = gilt(c, -6, 5);
    c.fillRect(0, -6, length, 11);
  });
}

export function precinct(s) {
  const { W: w, H: h, low } = s;
  const cover = s.frame(0);
  const bottom = cover.y + cover.h * 0.5;
  // Opaque artwork only, no full-size transparent foreground buffer.
  const q = min(s.sharp, low ? 1 : 1.42, Math.sqrt((low ? 470000 : 1600000) / (w * h)));
  const stage = paper(
    w,
    h,
    (c) => {
      const k = min(1.88, max(0.24, cover.h / 405), max(0.57, min(w / 850, h / 595))),
        r = random(2905);
      // Leave a strip of sand below the painted shields even when a
      // short screen, a large font or the share image shrinks the field.
      const ground = min(h * 0.702, bottom - min(41, cover.h * 0.075) - k * 77),
        clouds = h * 0.518;
      c.fillStyle = wash(c, 0, 0, 0, ground, '#133362', '#2f7a9c', '#87bfbd', '#ffdca6', '#eca16a');
      c.fillRect(0, 0, w, h);
      const sx = w * 0.666,
        sy = h * 0.304,
        rad = max(52, min(h, w) * 0.127);
      c.fillStyle = bloom(c, sx, sy, rad * 1.83, '#fff2ad', '#ffdf8966', '#ffcc9300');
      c.fillRect(0, 0, w, h);
      oval(c, sx, sy, rad, rad, '#ffedb1', 0, '#ba673e', 1.7);
      for (let i = 1; i <= 3; i++) oval(c, sx, sy, rad + i * 5, rad + i * 5, null, 0, '#fae49eaa', 1.2);
      place(c, sx, sy, 0, rad / 100, () => {
        c.strokeStyle = '#fff2a0a0';
        c.lineWidth = 0.94;
        for (let i = 0; i < 78; i++) {
          c.rotate(TAU / 78);
          c.beginPath();
          c.moveTo(0, -122);
          c.lineTo(0, -(131 + r() * 64));
          c.stroke();
        }
      });
      // Bands of warm, engraved cloud.
      for (let i = 0; i < 18; i++) {
        const yy = clouds * r(),
          x = w * r(),
          ww = (r() * 131 + 45) * k;
        oval(c, x, yy, ww, 4 * k, '#fff1c34d', -0.013);
        for (let j = 0; j < 4; j++)
          oval(c, x + (r() - 0.5) * ww, yy, ww * 0.29, 5 * k + r() * 11 * k, '#fce6ba5a');
      }
      mount(c, r, w, h, ground - 28 * k, h * 0.254, '#527b8d');
      mount(c, r, w, h, ground - 17 * k, h * 0.21, '#295974');
      // The skyline leaves an opening between the towers on both sides.
      for (const dir of [-1, 1]) {
        place(c, dir < 0 ? 0 : w, 0, 0, 1, () => {
          c.scale(-dir, 1);
          const gate = w * 0.147,
            level = ground - 46 * k;
          c.fillStyle = '#ad6851';
          c.fillRect(0, level - 102 * k, gate * 1.6, 105 * k);
          for (let j = 0; j < 7; j++)
            turret(c, k * (0.57 + 0.78 * r()), gate * (j / 4) - 0.035 * w, level, j % 2 ? claret : cobalt);
        });
      }
      company(c, r, w, ground - 17 * k, k, low);
      royalBox(c, w * 0.071, ground - 13 * k, k * 0.875, ruby, false);
      royalBox(c, w * 0.925, ground - 13 * k, k * 0.87, cobalt, false);
      c.fillStyle = wash(c, 0, ground - 14 * k, 0, h, '#b67951', '#ecbe78', '#c4965c', '#523641');
      c.fillRect(0, ground - 14 * k, w, h);
      rail(c, w, ground - 14 * k, k * 0.825, low);
      for (let i = 0; i < (low ? 640 : 1950); i++) {
        c.fillStyle = i % 4 ? '#7d422e40' : '#fbeab17d';
        c.fillRect(r() * w, ground + 41 * k + r() * h * 0.27, r() * 13 * k + 1, 1.5 * k);
      }
      if (!low)
        for (let i = 0; i < 1825; i++) {
          c.fillStyle = '#f9f1c22b';
          c.fillRect(r() * w, r() * h, r() * 1.7, 1);
        }
      c.fillStyle = wash(c, 0, 0, 0, h, '#09153970', '#17254a00', '#20213d0a', '#39172400', '#301c318c');
      c.fillRect(0, 0, w, h);
    },
    q,
  );
  function draw(c, u, offset) {
    c.drawImage(stage, 0, 0, w, h);
    // Pull the far crowd into shadow behind each close-up.
    if (u > 0) {
      c.fillStyle = '#0c2645';
      c.save();
      c.globalAlpha = min(1, u) * 0.66;
      c.fillRect(0, 0, w, h);
      c.restore();
    }
    // Move the sand with the horses until the first page has gone.
    if (offset !== 0 && offset + bottom > 0) {
      const v = min(h, bottom);
      c.drawImage(stage, 0, 0, stage.width, (stage.height * v) / h, 0, offset, w, v);
    }
  }
  return backedBy(draw, stage);
}
