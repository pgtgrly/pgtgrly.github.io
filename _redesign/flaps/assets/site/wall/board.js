/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall itself: thousands of modules, each a box on a rail with a drum of cards inside it. A top card, a bottom card and one falling
// between them. Drawn as real boxes under light from tall windows, with the hall round it. Nothing here knows what the pages say.
import { BEAM_F, BEAM_V, MOTE_F, MOTE_V } from '../hall/glsl/air.js';
import { IRON_F, IRON_V } from '../hall/glsl/iron.js';
import { CARD_F, CARD_V, SUN_F, SUN_V } from './glsl/cards.js';
import { DRUM_F, DRUM_V } from './glsl/drums.js';
import { cover, inputs, programs, texture } from './gl.js';
import { lightOf, PAL } from './paint.js';
import { card, drum, grain } from './shapes.js';

const UNIT = { letters: 0, grain: 1, sheets: 2, shade: 3, print: 4, heights: 5, reel: 6 };
const SLOPE = [0.52, -0.92]; // how the sun falls
const LOOSE = 520; // cards that fly in a blast
export const REEL = { cols: 256, rows: 160, w: 16, h: 20 }; // the drawn figures: cells, and dots in a cell

export class Board {
  constructor(canvas, keep) {
    const gl = canvas.getContext('webgl2', {
      antialias: !document.documentElement.hasAttribute('data-low-power'),
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: keep,
    });
    if (!gl) throw new Error('No WebGL2.');
    this.canvas = canvas;
    this.gl = gl;
    this.paints = new Float32Array(PAL.flatMap((_, i) => lightOf(i)));
    this.fine = gl.getExtension('EXT_texture_filter_anisotropic');
  }

  /* extra: shaders of whoever else is drawn in this hall */
  async ready(extra = {}) {
    this.programs = await programs(this.gl, {
      card: [CARD_V, CARD_F],
      sun: [SUN_V, SUN_F],
      drum: [DRUM_V, DRUM_F],
      iron: [IRON_V, IRON_F],
      beam: [BEAM_V, BEAM_F],
      mote: [MOTE_V, MOTE_F],
      ...extra,
    });
    this.#shapes();
    this.#grain();
  }
  #shapes() {
    const { gl } = this;
    const [cards, drums, iron, none] = [0, 1, 2, 3].map(() => gl.createVertexArray());
    this.arrays = { cards, drums, iron, none };
    this.modules = gl.createBuffer();
    this.ironwork = gl.createBuffer();
    const each = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.modules);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribIPointer(2, 2, gl.UNSIGNED_INT, 20, 0);
      gl.vertexAttribDivisor(2, 1);
      inputs(gl, 5, [[3, 3, 2]], 1);
    };
    const fixed = (array, data, stride, list) => {
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      inputs(gl, stride, list);
      each();
    };
    fixed(cards, card(), 6, [
      [0, 3, 0],
      [1, 3, 3],
    ]);
    const back = drum();
    this.drumCorners = back.length / 8;
    fixed(drums, back, 8, [
      [0, 3, 0],
      [1, 3, 3],
      [4, 2, 6],
    ]);
    gl.bindVertexArray(iron);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ironwork);
    inputs(gl, 11, [
      [0, 3, 0],
      [1, 3, 3],
      [2, 2, 6],
      [3, 3, 8],
    ]);
    gl.bindVertexArray(null);
  }
  #grain() {
    const { gl } = this;
    texture(gl, UNIT.grain);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, grain(256));
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  /* a page of this size: how many sheets it needs, and how large one is in dots */
  shape(grid, sheets, sheet) {
    const { gl } = this;
    const old = this.grid,
      previous = this.size;
    this.grid = grid;
    this.size = sheet;
    const { N, TW, TH, MX, MY, ch } = grid;
    if (this.faces?.length === N * 5) {
      this.faces.fill(0);
      this.heights.fill(0);
    } else {
      const store = new ArrayBuffer(N * 20);
      this.faces = new Uint32Array(store); // two faces and three positions per module
      this.poses = new Float32Array(store);
      this.heights = new Float32Array(N * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.modules);
      gl.bufferData(gl.ARRAY_BUFFER, N * 20, gl.DYNAMIC_DRAW);
    }
    this.sunBox = [-MX - 1, -MY * ch - 1, TW + 7, TH * ch + 6];

    if (previous?.width !== sheet.width || previous?.height !== sheet.height || this.layers !== sheets) {
      this.layers = sheets;
      gl.deleteTexture(this.sheets ?? null);
      const target = gl.TEXTURE_2D_ARRAY;
      this.sheets = texture(gl, UNIT.sheets, { target, edge: true });
      const levels = Math.floor(Math.log2(Math.max(sheet.width, sheet.height))) + 1;
      gl.texStorage3D(target, levels, gl.R8, sheet.width, sheet.height, sheets);
    }
    if (old?.TW !== TW || old?.TH !== TH) {
      gl.deleteTexture(this.heightMap ?? null);
      this.heightMap = texture(gl, UNIT.heights, { soft: gl.NEAREST, edge: true });
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG32F, TW, TH);
    }
    if (!this.reel) {
      this.reel = texture(gl, UNIT.reel, { soft: gl.LINEAR, edge: true });
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, REEL.cols * REEL.w, REEL.rows * REEL.h);
    }
    this.#shadeMap(TW > 60 ? 2048 : 1024);
  }
  #shadeMap(wide) {
    const { gl } = this;
    const h = Math.min(2048, Math.round((wide * this.sunBox[3]) / this.sunBox[2]));
    if (this.shadeSize?.[0] === wide && this.shadeSize[1] === h) return;
    this.shadeSize = [wide, h];
    gl.deleteTexture(this.shade ?? null);
    this.shade = texture(gl, UNIT.shade, { soft: gl.LINEAR, edge: true });
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, ...this.shadeSize);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.frame ??= gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shade, 0);
    gl.drawBuffers([gl.NONE]);
  }

  /* a sheet of print the size of the page: each card shows the piece of it that lies where the card is */
  sheet(i, canvas) {
    const { gl } = this;
    const { width, height } = this.size;
    gl.activeTexture(gl.TEXTURE0 + UNIT.sheets);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const data = canvas.data ?? cover(canvas);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, width, height, 1, gl.RED, gl.UNSIGNED_BYTE, data);
  }
  sheetsDone() {
    this.gl.activeTexture(this.gl.TEXTURE0 + UNIT.sheets);
    this.gl.generateMipmap(this.gl.TEXTURE_2D_ARRAY);
  }
  /* some rows of cells of the drawn figures, from cell `first` on; it has to be the first of its row */
  drawn(first, rows, data) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + UNIT.reel);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const y = (first / REEL.cols) * REEL.h;
    const [w, h] = [REEL.cols * REEL.w, rows * REEL.h];
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, h, gl.RED, gl.UNSIGNED_BYTE, data);
  }
  #lettering(unit, old, canvas, most) {
    const { gl, fine } = this;
    const { width, height } = canvas;
    gl.deleteTexture(old ?? null);
    const t = texture(gl, unit, { edge: true });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, cover(canvas));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, most);
    if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  }
  letters(canvas) {
    this.alphabet = this.#lettering(UNIT.letters, this.alphabet, canvas, 3);
  }
  print(canvas, lines) {
    this.lines = lines;
    this.printed = this.#lettering(UNIT.print, this.printed, canvas, 2);
  }
  build(corners) {
    const { gl } = this;
    this.ironCorners = corners.length / 11;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ironwork);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
  }

  /* what every shader is told, as far as it asks */
  use(program, s) {
    const { gl, grid } = this;
    const { at } = program;
    gl.useProgram(program);
    const tell = (name, how, ...v) => at[name] !== undefined && gl[how](at[name], ...v);
    tell('uPg', 'uniform4f', grid.W, grid.H, grid.MX, grid.MY);
    tell('uGrid', 'uniform2f', grid.TW, grid.TH);
    tell('uCh', 'uniform1f', grid.ch);
    tell('uSun', 'uniform4f', ...this.sunBox);
    tell('uSlope', 'uniform2f', ...SLOPE);
    tell('uPal', 'uniform3fv', this.paints);
    tell('uVP', 'uniformMatrix4fv', false, s.vp);
    tell('uEye', 'uniform3f', ...s.eye);
    tell('uTime', 'uniform1f', s.time);
    tell('uTurn', 'uniform1f', s.turn);
    tell('uAge', 'uniform1f', s.age);
    tell('uBlast', 'uniform4f', ...s.blast, 0);
    tell('uFl', 'uniform2f', s.blast[0], s.blast[1]);
    tell('uSunny', 'uniform1f', s.sunny);
    tell('uFlash', 'uniform1f', s.flash);
    tell('uMan', 'uniform4fv', s.people);
    tell('uSide', 'uniform3f', ...s.side);
    tell('uTint', 'uniform3f', ...s.tint);
    tell('uHands', 'uniform2f', ...s.hands);
    tell('uLamp', 'uniform4fv', s.lamps);
    tell('uHole', 'uniform4f', ...s.hole);
    tell('uPx', 'uniform1f', s.px);
    tell('uLines', 'uniform1f', this.lines);
    tell('uReel', 'uniform2f', REEL.cols, REEL.rows);
    for (const [name, unit] of [
      ['uAt', UNIT.letters],
      ['uNz', UNIT.grain],
      ['uPo', UNIT.sheets],
      ['uSh', UNIT.shade],
      ['uTx', UNIT.print],
      ['uHt', UNIT.heights],
      ['uRe', UNIT.reel],
    ])
      tell(name, 'uniform1i', unit);
    return at;
  }

  /* s: the light, the camera and the moment. others: draws whoever else is behind the wall */
  draw(s, others) {
    const { gl, grid, programs: P, arrays, canvas } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.modules);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.faces);
    gl.activeTexture(gl.TEXTURE0 + UNIT.heights);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, grid.TW, grid.TH, gl.RG, gl.FLOAT, this.heights);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    s.loose = s.age < 4;
    if (s.shade) this.#castShade(s);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.03, 0.026, 0.034, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0 + UNIT.shade);
    gl.bindTexture(gl.TEXTURE_2D, this.shade);
    const through = s.behind || s.hole[2] > 0 || s.loose;
    this.#cards(s);
    if (through) {
      gl.bindVertexArray(arrays.drums);
      this.use(P.drum, s);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, this.drumCorners, grid.N);
      others?.(s);
    }
    gl.bindVertexArray(arrays.iron);
    this.use(P.iron, s);
    gl.drawArrays(gl.TRIANGLES, 0, this.ironCorners ?? 0);
    this.#air(s);
  }
  #parts(program, count = this.grid.N) {
    const { gl } = this;
    return (part, corners = 36, many = count) => {
      gl.uniform1i(program.at.uPart, part);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, corners, many);
    };
  }
  #castShade(s) {
    const { gl, programs: P, grid } = this;
    gl.activeTexture(gl.TEXTURE0 + UNIT.shade);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, ...this.shadeSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(this.arrays.cards);
    this.use(P.sun, s);
    gl.disable(gl.CULL_FACE);
    const part = this.#parts(P.sun);
    part(0, 6);
    part(2);
    part(4, 30);
    if (s.loose) part(3, 36, Math.min(grid.N, LOOSE));
  }
  #cards(s) {
    const { gl, programs: P, grid } = this;
    gl.bindVertexArray(this.arrays.cards);
    this.use(P.card, s);
    const part = this.#parts(P.card);
    if (s.behind) {
      gl.disable(gl.CULL_FACE);
      part(4, 30);
      part(2);
      return;
    }
    gl.enable(gl.CULL_FACE);
    part(2);
    part(0, 6);
    part(1, 6);
    part(4, 30);
    gl.disable(gl.CULL_FACE);
    if (s.loose) part(3, 36, Math.min(grid.N, LOOSE));
  }
  #air(s) {
    const { gl, programs: P } = this;
    gl.bindVertexArray(this.arrays.none);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    if (s.hole[2] > 0.1) {
      this.use(P.beam, s);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, 34);
    }
    if (!s.behind) {
      this.use(P.mote, s);
      gl.drawArrays(gl.POINTS, 0, 420);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}
