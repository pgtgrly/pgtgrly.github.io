/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two cut-paper mountain ranges, two sides of the town and a line of lights at the water.
import {
  paper,
  oval,
  line,
  brush,
  wash,
  bloom,
  spray,
  random,
  sin,
  place,
  max,
  mix,
  ease,
} from './paintbox.js';
import { light, low } from './silk.js';
const WIDTH = 1696;
function house(c, r, levels, near) {
  const dark = near ? '#15132f' : '#402043';
  const shade = near ? '#331537' : '#632441';
  let y = 0;
  const wall = wash(c, -38, 0, 38, 0, dark, shade, dark);
  for (let i = 0; i < levels; i++) {
    c.save();
    c.translate(0, y);
    c.scale(1 - i * 0.066, 1);
    c.fillStyle = wall;
    c.fillRect(-32, -25, 64, 27);
    for (let j = -4; j <= 4; j++) {
      const x = j * 6.6;
      const bright = r();
      if (bright < 0.29) continue;
      c.fillStyle =
        bright < 0.48 ? '#982640' : bright < 0.66 ? '#e45042' : bright < 0.87 ? '#ffa041' : '#ffdfa0';
      c.fillRect(x - 2, -18, 4, 10);
      c.fillStyle = dark;
      c.fillRect(x - 0.42, -18, 0.84, 10);
      if (bright > 0.56) light(c, x, -12, 14, 0, 0.46);
    }
    c.fillStyle = dark;
    c.fillRect(-36, -5, 72, 6);
    line(c, 'M-35 -5h70', '#a13c3b', 1.2);
    line(c, 'M-30 -14H30', shade, 1.1);
    brush(
      c,
      'M-48 -33Q-32 -28 -8 -42L-5 -46H5L8 -42Q28 -28 48 -33L51 -39Q52 -30 44 -28L39 -22Q0 -17 -39 -22L-45 -28Q-52 -31 -51 -39Z',
      dark,
      '#2a1333',
      1.5,
    );
    line(c, 'M-50 -38Q-56 -26 -2 -43L0 -52L3 -43Q39 -29 50 -33', near ? '#774050' : '#ad5050', 1.3);
    line(c, 'M-45 -28Q0 -23 45 -28', '#ce4141', 0.9);
    if (r() > 0.3)
      for (const x of [-39, 39]) {
        line(c, 'M' + x + ' -23v9', shade, 1.35);
        oval(c, x, -13, 2.8, 4, '#fe613c');
        oval(c, x, -13, 1.65, 2.5, '#ffba55');
        light(c, x, -13, 11, 0, 0.86);
      }
    c.restore();
    y -= 33;
  }
  if (levels > 2) {
    line(c, 'M0 ' + (y - 6) + 'v-34', dark, 3);
    for (let j = 0; j < 4; j++) oval(c, 0, y - 15 - j * 5, 7 - j, 1.6, dark);
    oval(c, 0, y - 41, 1.65, 2.8, '#ffb431');
  }
}
const BANK = low ? 0.69 : 1;
function town() {
  return paper(
    WIDTH,
    267,
    (c) => {
      const r = random(83);
      c.translate(0, 260);
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i < 26; i++) {
          const building = (i + (side ? 5 : 0)) % 8 === 1;
          const x = ((i + 0.44) * WIDTH) / 26;
          const k = side ? 0.71 + r() * 0.57 : 0.46 + r() * 0.61;
          const roof = building ? 5 + Math.floor(r() * 2) : 1 + (r() > 0.61 ? 1 : 0);
          place(c, x, side ? 0 : -20 * r(), 0, k, () => house(c, r, roof, side));
        }
      }
      c.fillStyle = '#15122b';
      c.fillRect(0, -13, WIDTH, 22);
      for (let i = 0; i < 220; i++) {
        const x = (i * WIDTH) / 220;
        if (r() < 0.14) continue;
        oval(c, x, -11, 1 + r() * 1.8, 1.2 + r() * 1.1, r() > 0.42 ? '#f57230' : '#ffbf50');
        if (r() > 0.64) light(c, x, -11, 19, 0, 0.78);
      }
    },
    BANK,
  );
}
// The far ridges have no texture. A smaller silhouette keeps their edge soft.
const DISTANCE = low ? 0.42 : 0.55;
function range(seed, ink) {
  return paper(
    WIDTH,
    354,
    (c) => {
      const r = random(seed);
      let x = -47;
      c.fillStyle = ink;
      c.beginPath();
      c.moveTo(x, 354);
      while (x < WIDTH + 90) {
        const y =
          169 + sin(x * 0.017 + seed) * 62 + sin(x * 0.033) * 27 + sin(x * 0.09) * 14 + (r() - 0.5) * 22;
        c.lineTo(x, y);
        x += 1 + r() * 6;
      }
      c.lineTo(x, 354);
      c.closePath();
      c.fill();
    },
    DISTANCE,
  );
}
function roll(c, image, shift, k, W, y) {
  const w = image.width * k;
  const start = (shift % w) - (shift > 0 ? w : 0);
  for (let x = start; x < W; x += w) c.drawImage(image, x, y - image.height * k, w + 0.3, image.height * k);
}
const moon = paper(221, 221, (c) => {
  const r = random(25);
  c.translate(110, 110);
  oval(c, 0, 0, 109, 109, bloom(c, 0, 0, 109, '#fffdef', '#ffedac', '#ffbc71'));
  c.save();
  c.clip();
  for (let i = 0; i < 32; i++) {
    const x = (r() - 0.5) * 190,
      y = (r() - 0.5) * 196;
    oval(c, x, y, 2 + r() * 16, 2 + r() * 21, '#d586540d', r() * 2.6);
  }
  spray(c, r, 735, -110, -110, 220, 220, '#de99621f', 1.9);
  c.restore();
});
const stars = paper(517, 547, (c) => {
  const r = random(106);
  spray(c, r, 164, 0, 0, 517, 547, '#ffc6c491', 1.04);
  for (let i = 0; i < 21; i++) {
    const x = 10 + r() * 496,
      y = 10 + r() * 526,
      k = r() * 2.29 + 0.57;
    place(c, x, y, r() * 0.4, k, () => brush(c, 'M-1 0Q0 0 0 -1.43Q0 0 1 0Q0 0 0 1.43Q0 0 -1 0', '#ffe3bd'));
  }
});
function clouds() {
  return paper(
    951,
    282,
    (c) => {
      const r = random(525);
      for (let i = 0; i < 22; i++) {
        const x = r() * 901,
          y = 37 + r() * 206,
          k = 0.17 + r() * 0.74;
        place(c, x, y, 0, k, () => {
          brush(
            c,
            'M0 0Q83 -4 88 -10Q108 -22 120 -17Q135 -39 160 -27Q173 -26 173 -19Q193 -34 201 -17Q230 -24 240 -8L354 -6Q324 -6 292 -4L133 -1Z',
            '#ffac981d',
          );
          line(c, 'M76 5Q292 3 315 6 M41 8H65 M97 11H200', '#ffbe7a49', 1.5);
        });
      }
    },
    BANK,
  );
}
// The moon passes over the far bank as the procession snakes across the river.
// Its path keeps the bright disc clear of the mast, the dragon and the headings.
const phases = [0.894, 0.125, 0.905, 0.093, 0.136];
export function banks() {
  const roofs = town(),
    distant = range(6, '#744263'),
    near = range(17, '#4e284d'),
    haze = clouds();
  return function draw(s, water, t) {
    const { W, H, c, u } = s;
    const scale = Math.min(W * 0.00108, H * 0.00124);
    const sky = wash(c, 0, 0, 0, water, '#0f142f', '#201941', '#52274f', '#b74859', '#ff844a');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha *= 0.73;
    for (let y = 0; y < water; y += 547) roll(c, stars, -u * 29, 1, W, y + 547);
    c.restore();
    const j = Math.floor(u);
    const start = j === 0 && H > W * 1.18 ? 0.844 : phases[j];
    const x = W * mix(start, phases[j + 1] ?? phases[j], ease(u - j));
    const r = scale * 58;
    // High over the phoenix's wing in portrait, low under the links
    // when the moon comes round the other side of the bridge.
    const rise = 55 * ease(1 - Math.abs(u - 3)) * ease(H / W - 1);
    const bridge = (r + 57) * ease(1 - Math.abs(u - 2));
    const y = max(
      r * 1.3,
      water * 0.22 + scale * (13 - rise),
      bridge,
      (r + 16 + (H > W * 1.18 ? 92 : 44)) * ease(1 - u),
    );

    light(c, x, y, r * 3.62, 2, 0.32);
    light(c, x, y, r * 2.7, 1, 0.51);
    c.drawImage(moon, x - r, y - r, r * 2, r * 2);
    const drift = -u * 125;
    roll(c, haze, (drift - t * 5.02) * scale, (scale * 1.4) / BANK, W, y + 117 * scale);
    roll(c, distant, drift * 1.41 * scale, (scale * 1.33) / DISTANCE, W, water);
    roll(c, near, drift * 1.75 * scale, (scale * 0.94) / DISTANCE, W, water);
    const mist = wash(c, 0, water - 149 * scale, 0, water, '#ec5e6f00', '#f2816c43');
    c.fillStyle = mist;
    c.fillRect(0, water - 149 * scale, W, 151 * scale);
    roll(c, roofs, drift * 2.51 * scale, scale / BANK, W, water + 1);
  };
}
