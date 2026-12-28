/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The deck from the side, with everybody on it: where the camera stands at each of its three stops, and all that the shader has to be told.
import { paper } from './bake.js';
import { pieces } from './letters.js';
import { mix } from './ride.js';
import { tiles } from './speller.js';
import { FRAMES, ROOM } from './look/room.js';

const { cos, floor, PI, sin } = Math;
const LAMP = [-0.45, -0.42, 0.79],
  COOL = [0.75, -0.45, 0.48];
// to: what it looks at. high, round: from how far above and from which side. show: how many millimetres there are from the middle of the picture to its top. aside: where in the picture that lies, in halves of its height
const WIDE = [
    { to: [-30, -84, 8], high: 0.46, round: 0.17, show: 196, aside: [0.56, -0.1] },
    { to: [404, -168, 14], high: 0.34, round: 0.3, show: 186, aside: [-0.4, -0.08] },
    { to: [-96, -14, 0], high: 0.86, round: 0.06, show: 104, aside: [0.62, -0.02] },
  ],
  TALL = [
    { to: [-27, -74, 0], high: 0.62, round: 0.16, show: 372, aside: [0, 0.4] },
    { to: [404, -168, 14], high: 0.4, round: 0.26, show: 262, aside: [0, 0.3] },
    { to: [-96, 0, 0], high: 0.9, round: 0.02, show: 178, aside: [0, 0.4] },
  ];
const LENS = 0.27;

export class Stand {
  constructor(m, bakery) {
    this.p = m.make(ROOM, undefined, 'room');
    this.m = m;
    this.bakery = bakery;
  }
  // the pictures that are needed only here
  paint(crate) {
    const { ctx, c } = paper(1024, 128);
    ctx.lineWidth = 15;
    ctx.beginPath();
    tiles.slice(0, 8).forEach(({ letter }, i) => {
      const { list, wide } = pieces(letter),
        k = 84;
      for (const [x0, y0, x1, y1] of list) {
        ctx.moveTo(i * 128 + 64 + (x0 - wide / 2) * k, 106 - y0 * k);
        ctx.lineTo(i * 128 + 64 + (x1 - wide / 2) * k, 106 - y1 * k);
      }
    });
    ctx.stroke();
    this.pictures = { uGlyphs: this.bakery.canvas(c), uSleeves: this.bakery.canvas(crate.atlas()) };
  }
  reprint(c, x, y) {
    const { gl } = this.m;
    gl.bindTexture(gl.TEXTURE_2D, this.pictures.uSleeves);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  aim(room, tall) {
    const i = Math.min(1, floor(room)),
      [a, b] = [(tall ? TALL : WIDE)[i], (tall ? TALL : WIDE)[i + 1]],
      t = room - i,
      k = (name) =>
        Array.isArray(a[name]) ? a[name].map((v, j) => mix(v, b[name][j], t)) : mix(a[name], b[name], t),
      [to, high, round, show, aside] = ['to', 'high', 'round', 'show', 'aside'].map(k),
      far =
        (show * (1 + 0.22 * sin(t * PI)) * (tall ? Math.max(1, (0.44 * innerHeight) / innerWidth) : 1)) /
        LENS,
      // it looks along `out`, from the front and from above, a little from the right
      out = [-sin(round) * cos(high), cos(round) * cos(high), -sin(high)],
      right = [cos(round), sin(round), 0],
      top = [-sin(round) * sin(high), cos(round) * sin(high), cos(high)];
    if (tall) aside[1] += Math.min(0.14, Math.max(0, (784 - innerHeight) / 1030)) * (1 - Math.abs(room - 1));
    return {
      eye: to.map((v, j) => v - far * (out[j] + (right[j] * aside[0] + top[j] * aside[1]) * LENS)),
      look: [...right, ...top, ...out],
      lens: LENS,
      far,
    };
  }
  draw(into, fixed, view, { turn, crew, crate }) {
    const { m, p } = this;
    m.use(p, into, {
      ...fixed,
      ...this.pictures,
      uEye: view.eye,
      uLens: view.lens,
      uTurn: turn % (2 * PI),
      uDeep: 0,
      uRush: 0,
      uFocus: view.far,
      uIris: 0.42,
      uNY: 0,
      uDead: 79,
      uLamp: LAMP,
      uCool: COOL,
      uFrame: ((floor((turn / (2 * PI)) * FRAMES) % FRAMES) + FRAMES) % FRAMES,
      ...crew,
      ...crate,
    });
    m.gl.uniformMatrix3fv(p.u.uLook, false, view.look);
    m.tri();
  }
}
