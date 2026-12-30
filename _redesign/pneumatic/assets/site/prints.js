/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few pictures that are painted flat: what stands between the sun and a wall, and what is printed on cards, dials and
// labels. All of it goes to the graphics card once, on two sheets.
import { paper, random, TAU } from './paintbox.js';
import { outline } from './marks.js';

export const PAGE = [1024, 512];
// where each print is on its sheet: left, top, width, height
export const CUTS = {
  mark: (i) => [i * 64, 0, 64, 64], // the ten places on the sign
  tile: (i) => [i * 64, 64, 64, 64], // letters on capsules
  stamp: (i) => [(i % 6) * 96, 128, 96, 112],
  app: (i) => [(i % 6) * 96, 240, 96, 96],
  dial: () => [832, 336, 176, 176],
  swirl: () => [0, 336, 320, 112],
  windows: () => [576, 128, 192, 192],
  poster: (i) => [336 + i * 160, 336, 144, 176],
  post: () => [640, 0, 128, 64],
  thin: () => [776, 128, 240, 32],
  halo: () => [776, 168, 128, 128],
};
const E = 1.5; // px that stay empty at the edge of a print, so that a neighbour doesn't show
export const cut = (name, i = 0) => {
  const [x, y, w, h] = CUTS[name](i);
  return [(x + E) / PAGE[0], (y + E) / PAGE[1], (x + w - E) / PAGE[0], (y + h - E) / PAGE[1]];
};

// red: a window with bars. green: leaves. blue: slats. White lets the sun through
export function* blinds(kit) {
  const side = 256,
    edge = [-1, 0, 1];
  const three = [
    (c) => {
      c.fillStyle = '#fff';
      for (let k = 0; k < 6; k++) c.fillRect(48 + (k % 2) * 62, 20 + (k >> 1) * 74, 54, 66);
    },
    (c) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, side, side);
      const some = random(23);
      c.fillStyle = c.strokeStyle = '#000';
      // twigs with leaves on both sides
      for (let k = 0; k < 13; k++) {
        const [x, y, a] = [some() * side, 60 + some() * 150, some() * TAU];
        for (const i of edge)
          for (const j of edge) {
            c.save();
            c.translate(x + i * side, y + j * side);
            c.rotate(a);
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(-34, 0);
            c.quadraticCurveTo(0, 7, 36, 0);
            c.stroke();
            for (let l = 0; l < 9; l++) {
              c.beginPath();
              const [u, s] = [-30 + l * 8, l % 2 ? 1 : -1];
              c.ellipse(u + 5, 3 + s * 7, 9.5, 4.2, s * 0.85, 0, TAU);
              c.fill();
            }
            c.restore();
          }
      }
    },
    (c) => {
      c.fillStyle = '#fff';
      for (let k = 0; k < 8; k++) c.fillRect(20, k * 32, side - 40, 19);
    },
  ];
  const out = new Uint8Array(side * side * 4).fill(255);
  for (const [k, f] of three.entries()) {
    const t = paper(side, side, (c) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, side, side);
      f(c);
    });
    const from = t.getContext('2d').getImageData(0, 0, side, side).data;
    for (let i = 0; i < side * side; i++) out[i * 4 + k] = from[i * 4];
    t.width = t.height = 0;
    yield;
  }
  return sheet(
    kit,
    (gl) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, side, side, 0, gl.RGBA, gl.UNSIGNED_BYTE, out),
    true,
  );
}

function sheet(kit, send, round = false) {
  const { gl } = kit,
    t = kit.texture(round);
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (round) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  send(gl);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

/* ---- what is printed ---- */
const INK = '#17323a',
  RED = '#d8402a',
  SEA = '#1f7f7a',
  SUN = '#f3b13a';
const fit = (c, name, i, f) => {
  const [x, y, w, h] = CUTS[name](i);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.translate(x, y);
  f(w, h);
  c.restore();
};
function stampOf(c, w, h, i) {
  const some = random(41 + i * 7);
  c.fillStyle = '#fff8e6';
  c.fillRect(7, 7, w - 14, h - 14);
  // the teeth
  for (let x = 7; x <= w - 6; x += 8.2)
    for (const y of [7, h - 7]) (c.beginPath(), c.arc(x, y, 3.4, 0, TAU), c.fill());
  for (let y = 7; y <= h - 6; y += 8.16)
    for (const x of [7, w - 7]) (c.beginPath(), c.arc(x, y, 3.4, 0, TAU), c.fill());
  const [sky, sun, land, far] = [
    ['#bfe6de', RED, SEA, '#6bb5a8'],
    ['#ffd98f', '#fff6df', RED, '#ef8a5b'],
    ['#f3a98f', SUN, '#7a2c3f', '#c5594d'],
    ['#24566b', '#ffe9b0', '#0f2f3f', '#3c8a92'],
    ['#fbe3b4', SEA, '#c2512f', '#e9a04a'],
  ][i % 5];
  c.beginPath();
  c.rect(15, 15, w - 30, h - 30);
  c.clip();
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.fillStyle = sun;
  c.beginPath();
  c.arc(w * (0.35 + 0.3 * some()), h * 0.4, 15, 0, TAU);
  c.fill();
  for (const [k, colour] of [
    [0, far],
    [1, land],
  ]) {
    // prettier-ignore
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 6)
      c.lineTo(x, h * (0.62 + k * 0.13) + Math.sin(x * 0.07 + some() * 0.4 + k * 2 + i) * 8);
    c.lineTo(w, h);
    c.fill();
  }
  // a pipe runs over every one of them
  c.strokeStyle = SUN;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(w * 0.72, h);
  c.lineTo(w * 0.72, h * 0.66);
  c.quadraticCurveTo(w * 0.72, h * 0.54, w * 0.6, h * 0.54);
  c.lineTo(0, h * 0.54);
  c.stroke();
}
function dial(c, w) {
  const m = w / 2;
  c.translate(m, m);
  c.fillStyle = '#fff6df';
  c.beginPath();
  c.arc(0, 0, m - 3, 0, TAU);
  c.fill();
  c.lineWidth = 13;
  for (const [a, b, colour] of [
    [0.75, 1.55, SEA],
    [1.57, 1.95, SUN],
    [1.97, 2.25, RED],
  ]) {
    // prettier-ignore
    c.strokeStyle = colour;
    c.beginPath();
    c.arc(0, 0, m - 21, a * Math.PI, b * Math.PI);
    c.stroke();
  }
  c.strokeStyle = INK;
  for (let i = 0; i <= 20; i++) {
    const a = (0.75 + (i / 20) * 1.5) * Math.PI,
      l = i % 5 ? 7 : 15;
    c.lineWidth = i % 5 ? 2 : 4;
    c.beginPath();
    c.moveTo(Math.cos(a) * (m - 13), Math.sin(a) * (m - 13));
    c.lineTo(Math.cos(a) * (m - 13 - l), Math.sin(a) * (m - 13 - l));
    c.stroke();
  }
}

// `tiles` are the letters that some app needs, `name` the ten of the sign
export function* prints(kit, { name, tiles, apps, face }) {
  const [w, h] = PAGE,
    page = paper(w, h, () => {}),
    c = page.getContext('2d');
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  // what is left on a sign when its letters are away: paler paint, and the holes of two screws
  [...name].forEach((q, i) =>
    fit(c, 'mark', i, (w, h) => {
      c.font = `700 62px ${face}`;
      c.fillStyle = '#6fc3bd';
      c.fillText(q, w / 2, h / 2 + 22);
    }),
  );
  [...tiles].slice(0, 16).forEach((q, i) =>
    fit(c, 'tile', i, (w, h) => {
      c.font = `700 58px ${face}`;
      c.fillStyle = INK;
      c.fillText(q, w / 2, h / 2 + 20);
    }),
  );
  yield;
  for (let i = 0; i < 5; i++) fit(c, 'stamp', i, (w, h) => stampOf(c, w, h, i));
  yield;
  apps.slice(0, 6).forEach((app, i) =>
    fit(c, 'app', i, (w) => {
      c.scale(w / 100, w / 100);
      c.fillStyle = INK;
      c.fill(new Path2D(outline(app)), 'evenodd');
    }),
  );
  fit(c, 'dial', 0, (w) => dial(c, w));
  // what a pen writes when nobody has to read it
  fit(c, 'swirl', 0, (w, h) => {
    c.strokeStyle = INK;
    c.lineCap = 'round';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(14, h * 0.62);
    for (let x = 0; x < 9; x++) c.bezierCurveTo(30 + x * 30, h * (x % 3 ? 0.2 : -0.06), 8 + x * 31, h * 1.05, 44 + x * 30, h * 0.6); // prettier-ignore
    c.stroke();
  });
  fit(c, 'post', 0, (w, h) => {
    c.strokeStyle = '#17323acc';
    c.lineWidth = 3;
    for (const r of [26, 19]) (c.beginPath(), c.arc(32, h / 2, r, 0, TAU), c.stroke());
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      for (let x = 58; x < w; x += 4) c.lineTo(x, 14 + k * 12 + Math.sin(x * 0.16) * 3.5);
      c.stroke();
    }
  });
  // red and blue slants along the edge of an airmail card
  fit(c, 'thin', 0, (w, h) => {
    for (let k = -1; k < w / 30 + 1; k++) {
      c.fillStyle = k % 2 ? RED : SEA;
      c.beginPath();
      c.moveTo(k * 30, h);
      c.lineTo(k * 30 + 14, h);
      c.lineTo(k * 30 + 26, 0);
      c.lineTo(k * 30 + 12, 0);
      c.fill();
    }
  });
  fit(c, 'halo', 0, (w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    for (const [at, a] of [[0, 0.8], [0.35, 0.42], [0.7, 0.1], [1, 0]]) g.addColorStop(at, `rgba(255,150,60,${a})`); // prettier-ignore
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  fit(c, 'windows', 0, (w, h) => {
    const some = random(5);
    for (let y = 8; y < h; y += 24)
      for (let x = 6; x < w; x += 16) {
        const on = some();
        c.fillStyle = on > 0.62 ? (on > 0.9 ? '#fff0b8' : '#ffc45e') : '#120c2c66';
        c.fillRect(x, y, 8, 13);
      }
  });
  for (const i of [0, 1])
    fit(c, 'poster', i, (w, h) => {
      c.fillStyle = i ? '#fbe6bb' : '#0f4d57';
      c.fillRect(2, 2, w - 4, h - 4);
      c.translate(w / 2, h * 0.52);
      for (let k = 7; k; k--) {
        c.fillStyle = [RED, SUN, '#fff2d2', SEA][(k + i) % 4];
        c.beginPath();
        c.arc(0, 0, k * 11, 0, TAU);
        c.fill();
      }
    });
  yield;
  const t = sheet(kit, (gl) => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  });
  page.width = page.height = 0;
  return t;
}
