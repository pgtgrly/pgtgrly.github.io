/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big words. Each is inked once and measured (how far is every point from the edge of the ink?), so the shader can cut it from ice.
// They are built crooked: a table says for every direction where its light arrives, so from one place they stand straight.
import { clamp, mix, smooth } from '../kit/shape.js';
import { write, ink } from '../kit/strokes.js';
import facts, { tiles } from '../speller.js';
import { ANGLES, angleAt, paths } from './light.js';
import { AT } from './gl.js';
import { measured } from './measure.js';

export const WIDTH = 1536;
export const HEIGHT = 384;
export const LAYER = { talks: 2, writing: 3, tiles: 8 }; // the other layers belong to the stop with that number
const LAYERS = 9;
const TURNS = 256;
export const CELLS = 8; // room for that many letters in the picture of the tiles

const studio = (facts.studio?.name || 'Studio')
  .replace(/([a-z])([A-Z])/, '$1 $2')
  .toUpperCase()
  .replace(/[^\p{L}\p{N} ]/gu, '')
  .split(' ')
  .slice(0, 3);
// at: middle and half width in halves of the screen. tall: the same on a phone, or null when the page writes it there
const name = facts.name.toUpperCase();
const WORDS = {
  0: { w: [name], t: name.split(' '), at: [0, 0.6, 0.93], tall: [0, 0.54, 0.9] },
  1: { w: studio, at: [-0.54, 0.56, 0.33], tall: null, low: 0.2 },
  6: { w: ['HELLO'], at: [-0.44, 0.54, 0.38], tall: [0, 0.72, 0.82] },
};

export class Letters {
  #made = {};
  #pad = document.createElement('canvas');
  constructor(card) {
    this.card = card;
    const { gl } = card;
    this.crooked = card.table(AT.crooked, TURNS, LAYERS);
    this.sheet = card.bind(AT.words, gl.createTexture(), gl.TEXTURE_2D_ARRAY);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R16F, WIDTH, HEIGHT, LAYERS, 0, gl.RED, gl.FLOAT, null);
    card.finish(gl.TEXTURE_2D_ARRAY, 'LINEAR');
  }
  #blank() {
    const x = this.#pad.getContext('2d', { willReadFrequently: true });
    this.#pad.width = WIDTH;
    this.#pad.height = HEIGHT;
    x.fillStyle = '#000';
    x.fillRect(0, 0, WIDTH, HEIGHT);
    x.strokeStyle = '#fff';
    return x;
  }
  /* measures what is on the pad and hands it to the card. deep: how many dots from the edge count as fully inside */
  #keep(layer, x, deep) {
    const { gl } = this.card;
    const out = measured(x, WIDTH, HEIGHT, deep);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.card.bind(AT.words, this.sheet, gl.TEXTURE_2D_ARRAY);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, WIDTH, HEIGHT, 1, gl.RED, gl.FLOAT, out);
  }
  /* some lines as large as they fit. Returns how much of the sheet they use */
  draw(layer, lines) {
    const n = lines.length;
    const rows = n + (n - 1) * 0.22;
    const words = lines.map((s) => write(s, { height: 1, gap: 0.42 }));
    const wide = Math.max(...words.map((a) => a.box.w)) * 0.7 + 0.7;
    const h = Math.min(Math.round((HEIGHT * (n > 1 ? 1 : 0.8)) / (rows + 0.5)), WIDTH / wide);
    const x = this.#blank();
    words.forEach((word, i) =>
      ink(x, word, WIDTH / 2, HEIGHT / 2 + (i - (n - 1) / 2) * h * 1.22, h * 0.68, h * 0.97, h * 0.19),
    );
    this.#keep(layer, x, h * 0.22);
    return { used: wide * h, cap: rows * h };
  }
  /* the letters of the game's tiles, each in a cell of its own */
  drawTiles() {
    if (!tiles.length) return;
    const x = this.#blank();
    const cell = WIDTH / CELLS;
    tiles.slice(0, CELLS).forEach(({ letter }, i) => {
      const s = cell * 0.56;
      ink(x, write(letter, { height: 1 }), cell * (i + 0.5), HEIGHT / 2, s, s, cell * 0.15);
    });
    this.#keep(LAYER.tiles, x, cell * 0.1);
  }
  forget() {
    this.#made = {};
  }
  /* the studio's name ends above the studio's words. Returns true when it has to move */
  above(low) {
    if (Math.abs(low - WORDS[1].low) < 0.01) return false;
    WORDS[1].low = low;
    return true;
  }
  /* the one or two words that can be seen from u, the nearest first */
  near(u, stand) {
    if (stand.band) return [];
    const list = Object.keys(WORDS)
      .map(Number)
      .filter((i) => (!stand.tall || WORDS[i].tall) && Math.abs(u - i) < 0.8 && (i !== 6 || u > 5.5))
      .sort((a, b) => Math.abs(u - a) - Math.abs(u - b))
      .slice(0, 2);
    for (const i of list) this.#made[i] ??= this.#crook(i, stand);
    return list;
  }
  /* for every direction on the shell, where its light arrives when you stand at that word's stop */
  #crook(i, stand) {
    const { gl, flat } = this.card;
    const { tall, asp } = stand;
    const word = WORDS[i];
    const box = this.draw(i, (tall && word.t) || word.w);
    const C = stand.at(i);
    const L = paths(C.r, C.hover);
    const arrives = [];
    for (let j = ANGLES / 2; j < ANGLES; j++) arrives.push([L.A[j * 4 + 1], angleAt(L, j)]);
    arrives.sort((a, b) => a[0] - b[0]);
    const row = new Float32Array(TURNS);
    for (let j = 0, k = 0; j < TURNS; j++) {
      const turn = (j / (TURNS - 1)) * Math.PI;
      while (k < arrives.length - 2 && arrives[k + 1][0] < turn) k++;
      const [a, from] = arrives[k];
      const [b, to] = arrives[k + 1];
      row[j] = mix(from, to, clamp((turn - a) / (b - a || 1)));
    }
    this.card.bind(AT.crooked, this.crooked);
    gl.texSubImage2D(flat, 0, 0, i, TURNS, 1, gl.RED, gl.FLOAT, row);

    const [cx, cy, wd] = tall ? word.tall : word.at;
    const studio = i === 1;
    const room = studio ? Math.max(0.12, (0.93 - word.low) / 2) : 9;
    const half = Math.min(asp * wd, (room * box.used) / box.cap);
    const high = (half * box.cap) / box.used;
    const y = studio ? 0.93 - high : i ? cy : Math.min(cy, 0.77 - high);
    const hw = (half * WIDTH) / box.used;
    const rect = [studio ? half + 0.1 - asp : cx * asp, y, hw, (hw * HEIGHT) / WIDTH].map((v) => v / C.foc);
    const base = [0, 1, 2].flatMap((n) => [C.R1[n], C.U1[n], C.E[n]]);
    return { rect, base, yaw: C.yaw, pit: C.pit };
  }
  /* what the shader has to know about them */
  tell(u, stand) {
    const rect = new Float32Array(8);
    const word = new Float32Array(8);
    const base = new Float32Array(18);
    this.near(u, stand).forEach((i, k) => {
      const l = this.#made[i];
      rect.set(l.rect, k * 4);
      word.set([i, 1 - smooth(0.42, 0.78, Math.abs(u - i)), l.yaw, l.pit], k * 4);
      base.set(l.base, k * 9);
    });
    return { uRect: rect, uWord: word, uBase: base };
  }
}
