/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, played in ink. The toys bring the rules. Here they become drops on dark water: each letter, each runner
// is one, with its rings. Botch and Fetch look on from the corners and jump when something happens. Another app comes in a
// whirl: the ink of the old one is stirred until nothing is left of it, and the stick goes back.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { font } from './faces.js';
import { sin, cos, PI } from './paintbox.js';

const IVORY = '#fff2d6',
  NIGHT = '#0a1a33',
  RED = '#e2331f',
  SAFFRON = '#ffb12e',
  TEAL = '#17b3ae',
  LAPIS = '#3a63e0',
  ROSE = '#ff8674',
  LEAF = '#4fb36c',
  ORANGE = '#ff6d1c';
const DROPS = [RED, LAPIS, TEAL, '#d9488a', LEAF];
const SANDS = [[255, 242, 214], [240, 74, 44], [30, 178, 172], [255, 178, 48], [240, 120, 150]]; // prettier-ignore

export function plays(kit, { level, said }) {
  const { gl } = kit;
  const sheet = document.createElement('canvas');
  // it goes to the card for every picture, so it stays where the page can read it without waiting
  const c = sheet.getContext('2d', { willReadFrequently: true });
  const t = kit.texture();
  let toy = null,
    w = 1,
    h = 1,
    hop = 0,
    heap = null;

  const disc = (x, y, r, q = r, turn = 0) => {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, q), turn, 0, 7);
    c.fill();
  };
  const at = (x, y, turn, k, draw) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(k, k);
    draw();
    c.restore();
  };
  // a drop with its rings
  const rings = (x, y, r, ...colours) => {
    colours.forEach((colour, i) => {
      c.fillStyle = colour;
      disc(x, y, r * (1 - i / (colours.length + 0.9)));
    });
  };
  function letter(x, y, turn, r, text, glow) {
    at(x, y, turn * 0.6, r, () => {
      const own = DROPS[text.charCodeAt(0) % DROPS.length];
      rings(0, 0, 1.08, glow > 0.05 ? IVORY : SAFFRON, NIGHT);
      c.fillStyle = own;
      disc(0, 0, 0.92);
      c.fillStyle = glow > 0.05 ? SAFFRON : IVORY;
      disc(0, 0, 0.74);
      c.fillStyle = NIGHT;
      c.scale(0.02, 0.02);
      c.font = font(70);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, 0, 4);
    });
  }
  function penguin(x, y, turn, r) {
    at(x, y, turn, r / 46, () => {
      c.fillStyle = IVORY;
      disc(0, 4, 33, 45);
      c.fillStyle = LAPIS;
      disc(0, 4, 29, 41);
      disc(-30, 8, 8, 24, 0.4);
      disc(30, 8, 8, 24, -0.4);
      c.fillStyle = SAFFRON;
      disc(-13, 44, 12, 5);
      disc(13, 44, 12, 5);
      c.fillStyle = IVORY;
      disc(0, 17, 17, 21);
      disc(-9, -18, 6, 7);
      disc(9, -18, 6, 7);
      c.fillStyle = NIGHT;
      disc(-8, -17, 3, 4);
      disc(8, -17, 3, 4);
      c.fillStyle = SAFFRON;
      c.beginPath();
      c.moveTo(-7, -10);
      c.lineTo(7, -10);
      c.lineTo(0, 0);
      c.fill();
    });
  }
  function runner(x, y, lean, r, who, time) {
    at(x, y, lean, r, () => {
      const go = sin(time * 13 + who * 2.1);
      c.strokeStyle = IVORY;
      c.lineWidth = 0.24;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-0.16, 0.35);
      c.lineTo(-0.2 + 0.3 * go, 0.95);
      c.moveTo(0.16, 0.35);
      c.lineTo(0.2 - 0.3 * go, 0.95);
      c.stroke();
      c.fillStyle = DROPS[who % DROPS.length];
      disc(0, 0.06, 0.46, 0.5);
      c.fillStyle = IVORY;
      disc(0, -0.56, 0.38);
      c.fillStyle = NIGHT;
      disc(-0.12, -0.56, 0.06, 0.1);
      disc(0.12, -0.56, 0.06, 0.1);
    });
  }
  // the two who look on
  function friends(time) {
    const r = Math.min(w, h) * 0.11,
      j = Math.abs(sin(time * 8)) * hop * r * 0.7;
    at(r * 1.1, h - r * 0.9 - j, 0, r, () => {
      c.fillStyle = '#b6410f';
      disc(0, 0.75, 0.6, 0.66);
      c.fillStyle = ORANGE;
      disc(0, 0.7, 0.54, 0.56);
      disc(0, -0.2, 0.86, 0.7);
      c.fillRect(-0.04, -1.25, 0.08, 0.5);
      c.fillStyle = SAFFRON;
      disc(0, -1.28, 0.15);
      disc(-0.9, -0.2, 0.14, 0.26);
      disc(0.9, -0.2, 0.14, 0.26);
      c.fillStyle = NIGHT;
      disc(0.08, -0.18, 0.62, 0.42);
      c.fillStyle = '#c8f6ff';
      disc(-0.08, -0.2, 0.1, 0.24);
      disc(0.34, -0.2, 0.1, 0.24);
    });
    at(w - r * 1.2, h - r * 0.8 - j * 0.7, 0, r, () => {
      c.fillStyle = TEAL;
      disc(0.15, 0.72, 0.6, 0.72);
      c.fillStyle = IVORY;
      disc(0, 0.6, 0.4, 0.5);
      disc(0, -0.1, 0.7, 0.6);
      disc(-0.5, 0.1, 0.36, 0.26);
      c.fillStyle = TEAL;
      disc(0.5, 0, 0.2, 0.5, -0.5 - 0.5 * hop);
      c.fillStyle = NIGHT;
      disc(-0.14, -0.14, 0.44, 0.3);
      disc(-0.82, 0.04, 0.1);
      c.fillStyle = '#c8f6ff';
      disc(-0.32, -0.16, 0.08, 0.18);
      disc(0.02, -0.16, 0.08, 0.18);
      c.fillStyle = ORANGE;
      c.fillRect(-0.32, 0.42, 0.75, 0.14);
    });
  }
  function sand() {
    const { field, cols, rows } = toy;
    if (!heap || heap.width !== cols || heap.height !== rows) {
      heap = document.createElement('canvas');
      Object.assign(heap, { width: cols, height: rows });
      heap.c = heap.getContext('2d');
      heap.data = heap.c.createImageData(cols, rows);
    }
    const d = heap.data.data;
    for (let i = 0; i < field.length; i++) {
      const s = field[i] && SANDS[field[i] % SANDS.length],
        j = i * 4,
        n = ((i * 7919) % 13) - 6;
      d[j + 3] = s ? 255 : 0;
      if (s) [d[j], d[j + 1], d[j + 2]] = [s[0] + n * 2, s[1] + n, s[2] + n];
    }
    heap.c.putImageData(heap.data, 0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(heap, 0, 0, w, h);
  }

  return {
    t,
    get box() {
      return [w, h];
    },
    fit(across, tall, dots) {
      const a = Math.max(16, Math.round(across * dots)),
        b = Math.max(16, Math.round(tall * dots));
      if (a === sheet.width && b === sheet.height) return;
      Object.assign(sheet, { width: a, height: b });
      [w, h] = [a, b];
      toy?.fit([w, h]);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    },
    change(app) {
      toy = app
        ? toyFor(app, { room: [w, h], level: level === 'full' ? 'full' : 'light', seed: 11, after: toy })
        : null;
    },
    settle() {
      toy?.settle();
    },
    tap(x, y) {
      toy?.tap(x, y);
      hop = 1;
    },
    step(dt, progress, speed) {
      hop = Math.max(0, hop - dt * 1.2);
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) {
        if (e.power > 1 || ['pop', 'gate', 'shatter', 'slide'].includes(e.what)) hop = 1;
        said(e.what, toy.name);
      }
    },
    draw(time) {
      c.clearRect(0, 0, w, h);
      // no thin bright edge round what is painted
      if (toy) {
        const { name, bodies: b } = toy;
        if (name === 'grains') sand();
        if (name === 'rim') {
          const { x, y, r } = toy.ring;
          c.strokeStyle = SAFFRON;
          c.lineWidth = h * 0.022;
          c.beginPath();
          c.arc(x * w, y * h, r * h, 0, 7);
          c.stroke();
          c.strokeStyle = IVORY;
          c.lineWidth = h * 0.05;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(
            x * w,
            y * h,
            r * h - h * 0.02,
            toy.paddle.angle - toy.paddle.half,
            toy.paddle.angle + toy.paddle.half,
          );
          c.stroke();
        }
        for (let i = 0; i < b.length; i += NUMBERS) {
          const x = b[i] * w,
            y = b[i + 1] * h,
            turn = b[i + 2],
            r = (b[i + 3] * h) / 2,
            is = Math.round(b[i + 4]),
            life = b[i + 5],
            who = toy.who[i / NUMBERS];
          if (r <= 0) continue;
          if (name === 'fall') {
            if (is === HAND) {
              c.strokeStyle = SAFFRON;
              c.globalAlpha = life;
              c.lineWidth = r * 0.16;
              c.beginPath();
              c.arc(x, y, r * (1.35 + 0.12 * sin(time * 6)), 0, 7);
              c.stroke();
              c.globalAlpha = 1;
            } else if (is === GUEST) penguin(x, y, turn, r * 1.1);
            else letter(x, y, turn, r, toy.letters[is], life);
          } else if (name === 'crowd') {
            if (is === RUNNER) runner(x, y, turn, r, who, time);
            else if (is === COIN) {
              c.fillStyle = SAFFRON;
              disc(x, y, r * Math.max(0.15, Math.abs(cos(turn))), r);
            } else {
              const g = toy.gates.find((q) => q.who === who);
              if (!g) continue;
              const wide = (g.wide * w) / 2;
              c.fillStyle = g.good ? TEAL : RED;
              c.fillRect(x - wide, y - r, wide * 2, r * 2);
              c.fillStyle = IVORY;
              c.fillRect(x - wide, y - r, wide * 0.09, r * 2);
              c.fillRect(x + wide * 0.91, y - r, wide * 0.09, r * 2);
              c.font = font(Math.min(r * 1.5, wide * 0.95));
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillText(g.text, x, y);
            }
          } else if (name === 'rim') {
            if (is === PADDLE) continue;
            c.fillStyle = is === BALL ? IVORY : is === TRAIL ? ROSE : DROPS[who % DROPS.length];
            c.globalAlpha = is === TRAIL ? life * 0.5 : 1;
            if (is === BALL || is === TRAIL) disc(x, y, r);
            else
              at(x, y, turn + who, r * (is === CRYSTAL ? 1.25 : 1.6), () => {
                c.beginPath();
                for (let k = 0; k < 6; k++) c.lineTo(cos((k * PI) / 3), 0.8 * sin((k * PI) / 3));
                c.fill();
                if (is === CRYSTAL && life < 0.9) {
                  c.strokeStyle = IVORY;
                  c.lineWidth = 0.16;
                  c.beginPath();
                  c.moveTo(-0.7, -0.5);
                  c.lineTo(0.1, 0.05);
                  c.lineTo(-0.1, 0.4);
                  c.lineTo(0.6, 0.6);
                  c.stroke();
                }
              });
            c.globalAlpha = 1;
          } else {
            const s = SANDS[is % SANDS.length];
            c.fillStyle = `rgb(${s})`;
            disc(x, y, Math.max(0.8, r));
          }
        }
      }
      friends(time);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    },
  };
}
