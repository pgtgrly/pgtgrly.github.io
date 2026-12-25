// The night: a sky with a band of far stars in it, and a layer of clouds and very distant islands that drifts by itself.
import { P } from '../art/paints.js';
import { Sheet, clamp, cloudy, dice, hash, wave } from '../art/sheet.js';

export function sky(w, h, seed = 3) {
  const sheet = new Sheet(w, h);
  const roll = dice(seed);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      // flat bands, with grain only where one turns into the next
      const down = Math.max(0, y / h - 0.3) * 4.2;
      const part = down - Math.floor(down);
      sheet.put(x, y, P.sky, Math.floor(down) + clamp((part - 0.36) / 0.28));
      // the band runs from the upper left down to the right, in long flat strokes
      const mid = h * (0.12 + (x / w) * 0.34 + (wave(x / 50, seed) - 0.5) * 0.1);
      const thick = h * (0.05 + wave(x / 70, seed + 4) * 0.06);
      const [cx, cy] = [Math.floor(x / 4), Math.floor(y / 2)];
      const d = (y - mid) / thick;
      if (Math.abs(d) < 1 + (hash(cx, cy, seed) - 0.5) * 0.35)
        sheet.put(
          x,
          y,
          d > 0.1 ? P.sky : P.dusk,
          d > 0.1 ? 3.4 : 1.3 + (cloudy(cx / 5, cy / 3, seed) > 0.6 ? 0.8 : 0),
        );
    }
  const stars = (w * h) / 620;
  for (let i = 0; i < stars; i++) {
    const [x, y, big] = [Math.floor(roll(w)), Math.floor(roll(h * 0.86)), roll()];
    sheet.put(x, y, P.moon, 1.2 + roll(2.6));
    if (big > 0.93) {
      sheet.put(x, y, P.moon, 7);
      for (const [u, v] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        sheet.put(x + u, y + v, P.moon, 4);
    }
  }
  return sheet;
}

// one cloud: stacked shelves with a flat underside, lit from the moon's side
export function cloud(sheet, x, y, w, seed, light = 0) {
  const rows = Math.round(w * 0.3);
  const lean = (hash(seed, 1) - 0.5) * 0.5;
  for (let j = 0; j < rows; j++) {
    const t = j / rows;
    const half = (w / 2) * Math.pow(1 - t, 0.62) * (0.82 + hash(Math.floor(j / 2), 3, seed) * 0.3);
    const mid = x + lean * w * t;
    for (let i = -Math.round(half); i <= half; i++) {
      const step = Math.floor((i + 100) / 4);
      const u = i / half;
      const shelf = t * 3.4 + (hash(step, Math.floor(j / 3), seed) - 0.5) * 1.1 - Math.abs(u) * 1.5;
      const px = Math.round(mid) + i;
      sheet.put(
        ((px % sheet.w) + sheet.w) % sheet.w,
        y - j,
        P.cloud,
        clamp(1.5 + shelf + light, 0.6, 5.2),
        u * 0.5,
        -0.5,
      );
    }
  }
}

// an island so far off that it is only a shape, some of them with somebody at home
function far(sheet, x, y, size, seed) {
  for (let i = -size; i <= size; i++) {
    const h = Math.round(size * 1.1 * (1 - Math.abs(i / size) ** 1.3) * (0.6 + hash(i, seed) * 0.7)) + 1;
    for (let j = 0; j < h; j++) sheet.put(x + i, y + j, P.rock, 1.7 - (i / size) * 0.6 - j / size);
    sheet.put(x + i, y, P.leaf, 2.4);
    sheet.put(x + i, y + 1, P.leaf, 1.6);
  }
  const t = hash(seed, 9);
  if (t > 0.5) {
    sheet.box(x - 2, y - 6, 5, 6, P.rock, 2.4);
    for (let j = 0; j < 3; j++) sheet.box(x - 3 + j, y - 7 - j, 7 - j * 2, 1, P.dusk, 2.6);
    sheet.put(x, y - 3, P.lamp, 4.4);
  } else sheet.ball(x + 1, y - 4, 3, P.leaf, 1.9);
}

export function drift(w, h, { tall }) {
  const sheet = new Sheet(w, h);
  const roll = dice(17);
  const low = tall ? 0.62 : 0.8;
  for (let i = 0; i < 9; i++)
    cloud(sheet, (i + roll(0.8)) * (w / 9), h * (0.16 + roll(low - 0.2)), 26 + roll(54), 20 + i, -0.3);
  for (let i = 0; i < 7; i++)
    far(
      sheet,
      20 + Math.round((i + roll(0.7)) * ((w - 60) / 7)),
      Math.round(h * (0.2 + roll(low - 0.25))),
      7 + Math.round(roll(8)),
      31 + i,
    );
  // the sea of cloud at the bottom, nearer rows darker
  const top = Math.round(h * (tall ? 0.66 : 0.86));
  sheet.box(0, top, w, h - top, P.cloud, 0.9);
  for (let row = 0; row * 11 < h - top + 20; row++)
    for (let i = 0; i < w / 34; i++)
      cloud(
        sheet,
        i * 34 + roll(30),
        top + row * 11,
        54 + roll(60),
        60 + row * 40 + i,
        -0.7 - Math.min(row, 6) * 0.12,
      );
  return sheet;
}
