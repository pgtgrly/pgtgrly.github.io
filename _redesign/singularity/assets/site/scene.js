/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture: the hole with all that stands and flies round it, drawn for one place on the page at one moment.
import { clamp, smooth } from './kit/shape.js';
import { Crew } from './crew/crew.js';
import { SCENE } from './glsl/scene.js';
import { NOISE, SKY } from './glsl/sky.js';
import { Show } from './show/show.js';
import { Film } from './space/film.js';
import { AT, open } from './space/gl.js';
import { Letters } from './space/letters.js';
import { ANGLES, paths, STEPS } from './space/light.js';
import { Stand } from './space/stand.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const FACES = [
  [0, 0, -1, 0, -1, 0, 1, 0, 0],
  [0, 0, 1, 0, -1, 0, -1, 0, 0],
  [1, 0, 0, 0, 0, 1, 0, 1, 0],
  [1, 0, 0, 0, 0, -1, 0, -1, 0],
  [1, 0, 0, 0, -1, 0, 0, 0, 1],
  [-1, 0, 0, 0, -1, 0, 0, 0, -1],
];

export class Scene {
  moon = null;
  t = 0;
  #inside = 0; // seconds since the edge
  #tall = null;
  /* band: only the strip above a post, with nobody in it. keep: the picture stays, for a photograph. say: makes a noise */
  constructor(canvas, { band, keep, still, say }) {
    this.canvas = canvas;
    this.band = band;
    const card = (this.card = open(canvas, keep));
    this.stand = new Stand(band);
    this.programs = [SCENE, NOISE, SKY].map((code) => card.make(code));
    this.film = new Film(card);
    this.letters = new Letters(card, band);
    if (band) return;
    this.crew = new Crew(card, keep || still);
    this.show = new Show(card, say, still);
  }
  get done() {
    return this.card.done(...this.programs, ...this.film.programs, ...(this.crew?.programs || []));
  }
  /* what is drawn once */
  ready() {
    const { card } = this;
    for (const p of [...this.programs, ...this.film.programs]) card.look(p);
    this.crew?.ready();
    this.angles = card.table(AT.angles, ANGLES, 1, true);
    this.paths = card.table(AT.paths, ANGLES, STEPS);
    this.#clouds();
    this.#stars();
    if (this.show) this.letters.drawTiles();
  }
  #clouds() {
    const { card, programs } = this;
    const { gl, flat } = card;
    const size = 512;
    const target = {
      t: card.bind(AT.cloud, gl.createTexture()),
      f: gl.createFramebuffer(),
      w: size,
      h: size,
    };
    gl.texImage2D(flat, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    card.into(target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, flat, target.t, 0);
    card.tell(programs[1], {});
    card.paint();
    gl.generateMipmap(flat);
    card.set(flat, { MIN_FILTER: 'LINEAR_MIPMAP_LINEAR' });
    gl.deleteFramebuffer(target.f);
  }
  #stars() {
    const { card, programs } = this;
    const { gl } = card;
    const size = this.band ? (lowPower ? 256 : 384) : lowPower ? 512 : 1024;
    const cube = gl.TEXTURE_CUBE_MAP;
    const t = card.bind(AT.sky, gl.createTexture(), cube);
    const face = (i) => gl.TEXTURE_CUBE_MAP_POSITIVE_X + i;
    for (let i = 0; i < 6; i++)
      gl.texImage2D(face(i), 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer();
    card.into({ f, w: size, h: size });
    FACES.forEach((m, i) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, face(i), t, 0);
      card.tell(programs[2], { face: m });
      card.paint();
    });
    gl.generateMipmap(cube);
    card.set(cube, { MIN_FILTER: 'LINEAR_MIPMAP_LINEAR', MAG_FILTER: 'LINEAR' });
    gl.deleteFramebuffer(f);
  }
  /* false when there is no room to draw in. scale: how sharp. page: says how high its words stand */
  size(scale, page) {
    const { canvas, stand } = this;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return false;
    const dots = Math.min(
      devicePixelRatio,
      lowPower ? 1 : 1.6,
      Math.sqrt((lowPower ? 8.3e5 : 3.2e6) / (w * h)),
    );
    const width = Math.round(w * dots),
      height = Math.round(h * dots);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    this.w = Math.max(8, Math.round(canvas.width * scale));
    this.h = Math.max(8, Math.round(canvas.height * scale));
    const asp = canvas.width / canvas.height;
    const tall = !this.band && asp < 0.8;
    if (tall !== this.#tall || Math.abs(asp - stand.asp) > 0.004) this.letters.forget();
    this.#tall = stand.tall = tall;
    stand.asp = asp;
    this.film.size(this.w, this.h);
    if (!this.band) this.#room(page);
    return true;
  }
  /* the picture makes room for the words of the studio and of the talks */
  #room(page) {
    const { stand, letters, show, canvas } = this;
    const { tall } = stand;
    letters.below(page.headroom / canvas.clientHeight);
    const low = clamp(page.studioTop, -0.3, 0.44);
    if (tall ? this.low !== low : letters.above(clamp(page.studioTop + 0.09, -0.4, 0.7))) letters.forget();
    this.low = low;
    if (tall) stand.lift(low);
    const dip = stand.sink(clamp(page.talksTop + (tall ? 0.137 : 0.575), 0, 0.5));
    if (this.moon) {
      this.moon.dip = dip;
      this.moon.measure(stand, canvas.clientWidth, canvas.clientHeight);
    }
    show.layout(stand, low, canvas.clientHeight);
  }
  move(dt, u) {
    this.t += dt;
    this.show?.move(dt, u);
    this.#inside = u > 4.35 && u < 5.9 ? this.#inside + dt : 0;
  }
  /* how long a second here is for somebody far away */
  get rate() {
    const { r0, beta, w } = this.light;
    const v = (beta - w) / (1 - beta * w);
    return r0 > 2 ? 1 / Math.sqrt((1 - 2 / r0) * Math.max(1e-6, 1 - v * v)) : Infinity;
  }
  /* who is there on the screen, if anybody */
  who(sx, sy, u) {
    if (u > 1.6 && u < 2.2) return this.moon?.who(this.C, sx, sy) || '';
    return this.show.who(sx, sy);
  }
  /* the light only has to be followed again when you have moved */
  #follow(C) {
    const { card } = this;
    const { gl, flat } = card;
    if (this.light?.r0 === C.r && this.light.hover === C.hover) return;
    this.light = paths(C.r, C.hover, this.light);
    card.bind(AT.angles, this.angles);
    gl.texSubImage2D(flat, 0, 0, 0, ANGLES, 1, gl.RGBA, gl.FLOAT, this.light.A);
    card.bind(AT.paths, this.paths);
    gl.texSubImage2D(flat, 0, 0, 0, ANGLES, STEPS, gl.RED, gl.FLOAT, this.light.U);
  }
  /* calm: where the page's words stand */
  draw(u, calm) {
    const { card, stand, t, canvas, moon, w, h } = this;
    const C = (this.C = stand.at(this.band ? 0 : u));
    this.#follow(C);
    const L = this.light;
    const known = {
      uRes: [w, h],
      uE: C.E,
      uR: C.R,
      uU: C.U,
      uF: C.F,
      uFar: C.r,
      uFoc: C.foc,
      uBeta: L.beta,
      uW: L.w,
      uT: t,
      uN: AT.cloud,
      uWords: AT.words,
      uCrew: AT.crew,
      uCalm: calm,
    };
    const landed = moon?.at(u)
      ? moon.draw({ u, C, C0: C, stand, t, w, h, known, show: this.show, crew: this.crew })
      : null;
    const flying = this.show?.tell(C, L, u, (half, figure) => this.crew.draw(half, figure, t)) || {
      uCount: 0,
      uRopes: 0,
    };
    const words = this.letters.tell(u, stand);
    if (landed) card.bind(AT.moon, landed);
    this.film.begin();
    card.tell(this.programs[0], {
      ...known,
      ...flying,
      ...words,
      uEdge: L.edge,
      uGa: L.gamma,
      uA: AT.angles,
      uP: AT.paths,
      uTab: AT.crooked,
      uSky: AT.sky,
      uMarks: AT.marks,
      uMoon: AT.moon,
      uMoonOn: landed ? 1 : 0,
      uInside: this.#inside > 0 ? smooth(4.4, 4.8, u) : 0,
      uSince: this.#inside,
      uJet: this.band ? 0.5 : 1 - smooth(2.4, 3.6, u) * (u > 5.5 ? 0 : 1),
      uRub: this.#rubble(u),
    });
    card.paint();
    this.film.finish(canvas.width, canvas.height, {
      uT: t,
      uAsp: stand.asp,
      uWhite: this.band ? 0 : smooth(5.04, 5.47, u) * (1 - smooth(5.53, 5.9, u)),
      uNeg: u > 5.5 && !this.band ? 1 : 0,
    });
  }
  /* the moon's ice in the disc, and where on the way round it came in */
  #rubble(u) {
    if (this.band || !this.moon) return [0, 0];
    const { E } = this.stand.at(3);
    return [smooth(2.25, 3.1, u) * (1 - smooth(3.5, 3.9, u)), Math.atan2(E[2], E[0])];
  }
}
