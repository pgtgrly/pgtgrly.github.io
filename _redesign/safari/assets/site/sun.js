/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same horizon crosses every letter. Set the type once, then stamp
// two more distant blue hills through a mask cut from its lower half.
import words from './words.js';
import { font } from './faces.js';
import { backedBy, place, wash, cos, sin, min, max, TAU, paper, ease } from './paintbox.js';
import { night, peat, acacia, grassland, grasses, flocks } from './reserve.js';
import { elephant, dust } from './herd.js';

function imprint(s, w, h, land) {
  const names = words.name.trim().split(/\s+/);
  const rows = land.upright && names.length > 1 ? [names[0], names.slice(1).join(' ')] : [words.name];
  const many = rows.length > 1;
  const step = min(land.rad * (many ? 0.588 : 0.822), h * (many ? 0.189 : 0.297));
  const width = min(w * (many ? 0.951 : 0.863), step * (many ? 4.05 : 5.47));
  const height = step * (many ? 2.48 : 1.36);
  // Downsample the name once at a small screen size, within the
  // existing cap. Straight stems stay crisp against the disc.
  const d = min(s.low ? s.sharp : max(1.5, s.sharp), Math.sqrt((s.low ? 220000 : 700000) / (width * height)));
  return {
    width,
    height,
    press: paper(
      width,
      height,
      (c) => {
        const w = width * 0.5;
        c.translate(w, height * 0.51);
        c.textBaseline = 'alphabetic';
        c.font = font(step * 1.4);
        // At poster scale the counters are small. Leave sky between
        // neighbouring letters, including after a narrow handset turn.
        c.letterSpacing = step * 0.075 + 'px';
        c.textAlign = 'left';
        const measure = rows.map((v) => c.measureText(v));
        const k = min(
          1,
          ...measure.map((m) => (width * 0.933) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight)),
          ...measure.map(
            (m) => (step * 0.97) / max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
          ),
        );
        for (let i = 0; i < rows.length; i++) {
          const m = measure[i];
          const y = step * (i - (rows.length - 1) * 0.5);
          const x = k * (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * 0.5;
          place(c, x, y, 0, k, () => {
            const j = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
            const base = rows[i],
              cap = step / k;
            c.lineWidth = cap * 0.052;
            c.fillStyle = '#cf492d';
            c.strokeStyle = '#ffdf93';
            c.strokeText(base, 0, j);
            c.strokeText(base, 0, j + cap * 0.032);
            c.fillText(base, 0, j + cap * 0.035);
            c.fillStyle = wash(c, 0, -cap * 0.48, 0, cap * 0.43, peat, '#8c2830', '#571d32', night);
            c.fillText(base, 0, j);
          });
          c.save();
          c.globalCompositeOperation = 'source-atop';
          c.fillStyle = '#361f34';
          c.beginPath();
          for (let q = -51; q <= 51; q++) {
            c.lineTo(
              (q * w) / 50,
              y + step * (0.213 + 0.057 * cos(q * 0.213 + i * 2) - 0.042 * sin(q * 0.487)),
            );
          }
          c.lineTo(w, y + 0.49 * step);
          c.lineTo(-w, y + 0.49 * step);
          c.fill();
          for (let j = 0; j < (many ? 2 : 3); j++) {
            const a = many ? j - 0.46 : 0.7 * j - 0.73;
            acacia(c, w * a, y + 0.27 * step, step * (0.00127 + (j % 2) * 0.0005), night, 72 + j, false);
          }
          grasses(c, -w, w, y + 0.412 * step, step * 0.123, night, 375, 955);
          c.restore();
        }
      },
      d,
    ),
  };
}
export function migration(s) {
  const { W: w } = s;
  const { h, y } = s.frame(0);
  const here = grassland(s, w, h);
  const { plate, upright, ground, sunY } = here;
  const name = imprint(s, w, h, here);
  const high = ground;
  const k = min(h * 0.00143, w * 0.001176);
  const scale = max(0.035, k);
  const centre = upright ? min(h * 0.359, sunY * 0.995) : h * 0.222;
  function draw(c, t, age, turn) {
    c.save();
    c.translate(0, y - h * 0.5);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    c.drawImage(plate, 0, 0, w, h);
    const takeoff = ease(age * 0.98) * (1 - ease((age - 1.31) * 0.59));
    const progress = ease(age * 0.412);
    const travel = turn ? (turn % 2 ? progress : 1 - progress) : 0;
    c.drawImage(
      name.press,
      Math.round((w - name.width) / 2),
      Math.round(centre - name.height / 2),
      Math.round(name.width),
      Math.round(name.height),
    );
    const fly = turn ? takeoff : 0;
    const path = h * (upright ? 0.586 : 0.551);
    flocks(
      c,
      t,
      w * (0.547 + 0.044 * sin(0.406 * t) + 0.195 * fly),
      path - 0.075 * h * fly,
      min(h / 676, w / 621) * 0.81,
      fly,
      night,
      s.low ? 4 : 8,
    );
    const floor = high;
    const x = w * (0.58 + 0.043 * travel + 0.005 * sin(t * 0.47));
    const step = t * 0.462 + progress * TAU;
    // Three different heights keep the little ones out from under the
    // matriarch. The dust trails behind each set of planted feet.
    for (let i = 2; i >= 0; i--) {
      const n = i === 0 ? 1 : i === 1 ? 0.567 : 0.338;
      const dist = i === 0 ? 0 : i === 1 ? 204 : 327;
      const px = x - dist * scale;
      const py = floor + scale * (i === 1 ? -2 : i === 0 ? 1 : -6);
      const gait = step * min(2.7, 1 / n) - i * 1.34;
      const up = ease((age - i * 0.197) * 1.88) * (1 - ease((age - 1.17 - i * 0.142) * 1.17));
      elephant(c, px, py, n * scale, t * 0.55 + gait, 0.22 + takeoff * 0.78, up, i !== 0);
      dust(c, t, px, py, scale * n, age - 0.21 * i, s.low);
    }
    c.restore();
  }
  return backedBy(draw, plate, name.press);
}
