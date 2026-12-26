/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small moon of ice that you land on, and that the hole then pulls apart. It is loaded after the first picture.
// It is seen in the same bent light as the rest: x'' = -3 h^2 x / r^5 is the path that the tables in space/light.js follow, stepped near you.
import { smooth } from '../kit/shape.js';
import { BAKE, SPAN } from '../glsl/moon-bake.js';
import { COLS, MOON, ROWS } from '../glsl/moon.js';
import { AT } from '../space/gl.js';
import { HEIGHT, LAYER, WIDTH } from '../space/letters.js';
import { add, mul } from '../space/vec.js';
import { groundAt, landerAt, layMoon, layRocks, pupAt } from './ground.js';
import { seenNear, Slabs } from './slabs.js';
import { Table } from './table.js';

const FROM = 1.3; // the part of the page where it can be seen
const TO = 3.95;
const talksCut = {
  wide: { y: 0.136, half: 0.108, stretch: 1.05 },
  tall: { y: 0.176, half: 0.054, stretch: 2 },
};

export class Moon {
  dip = 0; // how much further down you look
  #table = new Table();
  pup = [0, 0, 0, 0]; // Fetch, beside the lander: where, and how large
  here = false;
  #tall = null;
  #target = null;
  constructor(card, letters, items) {
    this.card = card;
    this.letters = letters;
    this.slabs = new Slabs(items);
    this.programs = [card.make(BAKE), card.make(MOON)];
  }
  ready() {
    const { card } = this;
    this.programs.forEach((p) => card.look(p));
    this.things = card.table(AT.things, COLS, ROWS, true);
    this.ground = card.gl.createTexture();
  }
  /* cuts the word into the ground and grows the hills round it: once for every shape of screen */
  #carve(tall) {
    if (this.#tall === tall) return;
    this.#tall = tall;
    const { card, letters } = this;
    const { gl, flat } = card;
    const used = letters.draw(LAYER.talks, ['TALKS']);
    this.sign = letters.draw(LAYER.writing, ['WRITING']);
    const { y, half, stretch } = talksCut[tall ? 'tall' : 'wide'];
    const wide = (half * WIDTH) / used.used;
    this.cut = [0, y, wide, ((wide * HEIGHT) / WIDTH) * stretch];
    const size = card.slow ? 1024 : tall ? 1280 : 1536;
    this.grid = size / (SPAN * 2);
    card.bind(AT.ground, this.ground);
    gl.texImage2D(flat, 0, gl.RGBA16F, size, size, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, flat, this.ground, 0);
    gl.viewport(0, 0, size, size);
    card.tell(this.programs[0], {
      uCut: [0, y, half * 1.1, ((half * used.cap) / used.used) * stretch * 1.35],
    });
    card.paint();
    gl.generateMipmap(flat);
    card.set(flat, {
      MIN_FILTER: 'LINEAR_MIPMAP_LINEAR',
      MAG_FILTER: 'LINEAR',
      WRAP_S: 'MIRRORED_REPEAT',
      WRAP_T: 'MIRRORED_REPEAT',
    });
    gl.deleteFramebuffer(f);
  }
  at(u) {
    const here = u > FROM && u < TO;
    if (!here && this.here) this.slabs.hide();
    this.here = here;
    return here;
  }
  /* is that Fetch? */
  who(C, sx, sy) {
    const [x, y, z, size] = this.pup;
    if (!size) return '';
    const s = seenNear(C, [x, y, z]);
    const half = (size * C.foc) / Math.hypot(x, y, z);
    return s && Math.hypot(sx - s[0], sy - s[1]) < Math.max(half, 0.05) ? 'fetch' : '';
  }
  measure(stand, w, h) {
    this.#carve(stand.tall);
    this.slabs.measure(stand.tall, this.sign, w, h);
  }
  /* draws it for u, seen from C (C0: the same without the visitor's own turning), and returns the picture, or null when there is nothing.
     known: numbers that the big scene has as well */
  draw({ u, C, C0, stand, t, w, h, known, show, crew }) {
    const { card } = this;
    const { gl, flat } = card;
    this.#carve(stand.tall);
    if (this.#target?.w !== w || this.#target.h !== h) {
      if (this.#target) card.drop(this.#target);
      this.#target = card.target(AT.moon, w, h, 'NEAREST');
    }
    const table = this.#table;
    const g = groundAt(u, C0, stand.tall, t, this.dip);
    const lander = landerAt(g);
    table.clear();
    layMoon(table, g);
    layRocks(table, g);
    this.slabs.put(table, g, C0, stand.asp);
    this.slabs.words(C);
    this.pup = pupAt(g, show.fetch.pose.hop);
    if (!table.count && !lander.uLand[3]) return null;
    if (this.pup[3]) crew.draw(1, show.fetch.figure([-0.55, 0.5, 0.5]), t);
    card.bind(AT.things, this.things);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(flat, 0, 0, 0, COLS, table.count, gl.RGBA, gl.FLOAT, table.used);
    card.bind(AT.ground, this.ground);
    card.into(this.#target);
    card.tell(this.programs[1], {
      ...known,
      ...lander,
      uPup: this.pup,
      uBits: AT.things,
      uRel: AT.ground,
      uCount: table.count,
      uSide: add(mul(C0.side, 4), C0.U, 9.5),
      uMc: g.middle,
      uMm: g.turned.flat(),
      uGrid: this.grid,
      uDeep: stand.tall ? 0.5 : 1,
      uCut: this.cut,
      uLift: g.breaking ? g.up + 0.001 : 0,
      uChips: smooth(2.2, 2.6, u) * (1 - smooth(3.05, 3.5, u)),
    });
    card.paint();
    return this.#target.t;
  }
}
