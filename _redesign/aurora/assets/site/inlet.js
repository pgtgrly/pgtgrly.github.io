/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A narrow inlet runs across the page between the sky and the reader.
// A pair of printed curtains slide at different speeds over the snow.
import { whileVisible } from './visible.js';
import { sin, cos, random, TAU, oval, paper, wash, bloom, brush } from './paintbox.js';
import { cottage } from './village.js';

const inlet = document.querySelector('.inlet');
const c = inlet?.getContext('2d', { alpha: false });
if (c) winter(c);

function mountain(c, x, y, w, h, r, ink, edge) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  // Both sides share the same ridge line. The lee side falls into darkness.
  brush(
    c,
    'M-1 0L-.875 -.36L-.72 -.47L-.69 -.63L-.53 -.57L-.29 -.88L-.2 -.81L-.08 -1L0 -.92L.072 -.963L.16 -.73L.33 -.52L.37 -.58L.62 -.34L.68 -.42L.88 -.17L1 0Z',
    ink,
  );
  brush(c, 'M-.08 -1L.038 -.62L-.096 -.756L-.241 -.59L-.182 -.785L-.2 -.81Z', edge);
  brush(c, 'M0 -.92L.072 -.963L.16 -.73L.33 -.52L.12 -.642L.247 -.375Z', edge);
  brush(c, 'M-.69 -.63L-.53 -.57L-.29 -.88L-.47 -.43L-.586 -.51L-.598 -.38Z', edge);
  brush(c, 'M.33 -.52L.37 -.58L.62 -.34L.68 -.42L.78 -.26L.66 -.31L.51 -.194Z', edge);
  c.fillStyle = edge;
  for (let i = 0; i < 80; i++) {
    const z = r() * 1.66 - 0.8;
    c.globalAlpha = r() * 0.6;
    c.fillRect(z, -(0.26 + 0.48 * r()) * (1 - Math.abs(z)), 0.005, r() * 0.193);
  }
  c.restore();
}
function island(c, W, h) {
  const r = random(6241);
  for (let i = 0; i < 13; i++) mountain(c, i * 143 - 65, h, 131, 42 + 98 * r(), r, '#1a345a', '#617c9c');
  for (const [x, size] of [
    [58, 171],
    [221, 113],
    [453, 151],
    [674, 66],
    [931, 83],
    [1170, 137],
    [1406, 114],
    [1557, 169],
  ])
    mountain(c, x, h, 178, size, r, '#071d37', '#96c6d5');
  c.fillStyle = '#04172d';
  for (let x = 0; x < W; x += 2) {
    const y = h - 17 - 7 * sin(x / 57) - 12 * sin(x / 107) - r() * 4;
    c.fillRect(x, y, 3, h - y);
    if (r() > 0.43) {
      c.beginPath();
      c.moveTo(x - 6, y + 4);
      c.lineTo(x, y - 9 - r() * 29);
      c.lineTo(x + 6, y + 4);
      c.fill();
    }
  }
  for (const row of [
    [131, 6, 1.03],
    [532, 2, 0.84],
    [685, 6, 1.62],
    [866, 4, 1.46],
    [1040, 3, 0.86],
    [1279, 7, 0.94],
  ]) {
    const [x, n, k] = row;
    for (let j = 0; j < n; j++) {
      const a = x + j * 29 * k * 0.82;
      cottage(c, a, h - 14 - r() * 11, k * (0.7 + r() * 0.51), '#091932', r);
    }
  }
  c.fillStyle = '#07142c';
  c.fillRect(0, h - 12, W, 13);
  c.fillStyle = '#a8c9e586';
  for (let j = 0; j < 440; j++) c.fillRect(W * r(), h - 10 + r() * 9, 2 + r() * 15, r());
}

function firmament(c, w, h) {
  const r = random(833);
  c.fillStyle = wash(c, 0, 0, 0, h, '#06132e', '#07183d', '#14275d', '#2d538a', '#ecaf9e');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 468; i++) {
    const x = w * r(),
      y = h * r();
    const z = r() * 1.72;
    if (i % 38 === 0) oval(c, x, y, 14, 14, bloom(c, x, y, 14, '#b3d5ffa6', '#5678dd55', '#197ff900'));
    oval(c, x, y, z, z, '#dbecff');
  }
  const x = 923,
    y = 65;
  oval(c, x, y, 86, 86, bloom(c, x, y, 86, '#d3faff9a', '#82baee6c', '#2572e600'));
  oval(c, x, y, 19, 19, '#f6fff8');
  for (let i = 0; i < 57; i++) {
    const a = TAU * r(),
      d = r() * 16;
    oval(c, x + d * cos(a), y + d * sin(a), r() * 3, r() * 3, '#26729a36');
  }
}

function drape(c, w, h, gold) {
  const r = random(gold ? 901 : 344);
  c.fillStyle = gold
    ? wash(
        c,
        0,
        -h * 0.84,
        0,
        h * 0.1,
        '#671dab00',
        '#764ac248',
        '#6a65eb7c',
        '#424cff9c',
        '#77d8ffb1',
        '#3797ff00',
      )
    : wash(
        c,
        0,
        -h * 0.84,
        0,
        h * 0.1,
        '#441fa100',
        '#1734b029',
        '#096ea975',
        '#08ebbcbb',
        '#9effd7e2',
        '#11e2e500',
      );
  for (let x = 0; x < w; x++) {
    const y = gold
      ? 105 + 41 * sin(x / 251) + 33 * cos(x / 81)
      : 82 + 36 * cos(x / 117) + 21 * sin(x / 48.6) + 11 * cos(x / 29);
    c.globalAlpha = 0.31 + r() * 0.52 + 0.122 * cos(x * 0.32);
    c.translate(x, y);
    c.fillRect(0, -h * 0.84, 1, h * 0.94);
    c.translate(-x, -y);
  }
}

function winter(c) {
  const { width: w, height: h } = inlet;
  const line = h - 38;
  const sky = paper(w, line, (g) => firmament(g, w, line));
  const shore = paper(w, line, (g) => island(g, w, line));
  const sheets = [0, 1].map((i) => paper(w + 250, line, (g) => drape(g, w + 250, line, i)));
  const glass = wash(c, 0, line, 0, h, '#122e571b', '#06132ed8', '#06132e');
  let t = 3,
    then,
    stop;
  function paint() {
    c.fillStyle = '#071a38';
    c.fillRect(0, line, w, 38);
    c.drawImage(sky, 0, 0);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.83;
    c.drawImage(sheets[0], -125 + 116 * sin(0.176 * t), 6 * sin(0.41 * t));
    c.globalAlpha = 0.62;
    c.drawImage(sheets[1], -131 + 100 * cos(0.244 * t), 11 * sin(0.263 * t));
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.drawImage(shore, 0, 0);
    c.save();
    c.translate(0, line);
    c.scale(1, -1);
    c.drawImage(shore, 0, line - 107, w, 107, 0, -38, w, 38);
    c.restore();
    c.fillStyle = glass;
    c.fillRect(0, line, w, 38);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function watch() {
    stop?.();
    paint();
    if (reduced.matches) return;
    stop = whileVisible(
      (now) => {
        t += Math.min(110, now - then) * 0.001;
        then = now;
        paint();
      },
      {
        resume(now) {
          then = now;
        },
        interval: 50,
        target: inlet,
      },
    );
  }
  reduced.addEventListener('change', watch);
  watch();
}
