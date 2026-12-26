/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The card under the lamp: puts the pictures on it, lights them, and photographs them.
import { gl, Target, unit, cross, dot, times, seen as looking, flat } from './gpu.js';
import * as coils from './strips/coils.js';
import * as ribbons from './strips/ribbons.js';
import { Card } from './strips/card.js';
import { Lens } from './strips/lens.js';

const SIDE = 90; // how much more than the window is drawn into the map of colours on the card
/* The camera stands square to the card and looks past its own feet: what lies flat keeps its shape, what stands up leans away */
export function eye({ x, y, zoom = 1, w, h, feet = [0.06, -1.02], far = 1.2 }) {
  const D = (h * far) / zoom;
  const [fx, fy] = [(feet[0] * w) / zoom, (feet[1] * h) / zoom];
  const [kx, ky] = [(2 * zoom) / w, (2 * zoom) / h];
  const [n, f] = [D - 240 / zoom ** 0.5, D + 12];
  const deep = (f - n) * D;
  const all = new Float32Array([
    kx, 0, 0, 0,
    0, ky, 0, 0,
    (-kx * fx) / D, (-ky * fy) / D, -(f + n) / deep, -1 / D,
    -kx * x, -ky * y, ((f + n) * D - 2 * f * n) / deep, 1,
  ]); // prettier-ignore
  return { all, see: [x, y, w / 2 / zoom, h / 2 / zoom], zoom };
}
/* the way to the lamp. k: 0 morning, on the left … 1 evening, on the right */
export function lampAt(k) {
  const turn = ((205 - 230 * k) * Math.PI) / 180;
  const high = ((27 + 9 * Math.sin(k * Math.PI)) * Math.PI) / 180;
  return [Math.cos(turn) * Math.cos(high), Math.sin(turn) * Math.cos(high), Math.sin(high)];
}

export class Stage {
  constructor(quality) {
    this.quality = quality;
    coils.forget();
    coils.programs(quality.looks);
    ribbons.programs(quality.looks);
    this.card = new Card(quality.looks);
    this.lens = new Lens();
    this.shade = new Target(quality.shadow, quality.shadow, { color: false, depth: 'map' });
    this.deep = gl.createSampler();
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.samplerParameteri(this.deep, f, gl.NEAREST);
    gl.samplerParameteri(this.deep, gl.TEXTURE_COMPARE_MODE, gl.NONE);
  }
  size(w, h) {
    this.lens.size(w, h, this.quality.samples);
    this.over?.free();
    this.over = null;
  }
  #lamp(see, to, high) {
    const [x, y, w, h] = see;
    const side = unit(cross([0, 0, 1], to));
    const up = cross(to, side);
    const away = 0.6 * high;
    let [l, r, b, t, n, f] = [9e9, -9e9, 9e9, -9e9, 9e9, -9e9];
    for (const p of [-1, 1].flatMap((i) =>
      [-1, 1].flatMap((j) => [0, high].map((z) => [x + i * (w + away), y + j * (h + away), z])),
    )) {
      const [a, c, d] = [dot(p, side), dot(p, up), -dot(p, to)];
      [l, r, b, t] = [Math.min(l, a), Math.max(r, a), Math.min(b, c), Math.max(t, c)];
      [n, f] = [Math.min(n, d), Math.max(f, d)];
    }
    const view = looking(
      side,
      up,
      to.map((v) => -v),
      [0, 0, 0],
    );
    const all = times(flat(l, r, b, t, n - 4, f + 4), view);
    const dot_ = Math.max(r - l, t - b) / this.shade.w;
    return { all, dot: dot_, deep: f - n + 8 };
  }
  /* sheets: what there is, each with coils and ribbons and the box it lies in; shot: { eye, lamp, lampC, room, focus, expose } */
  draw(
    sheets,
    {
      eye: e,
      lamp = 0.1,
      lampC = [3.5, 2.85, 2.05],
      room = [0.4, 0.47, 0.6],
      focus,
      expose = 1,
      high = 34,
      time = 0,
    },
  ) {
    const { shade, lens, quality } = this;
    const [x, y, hw, hh] = e.see;
    const there = sheets.filter((p) => p.box[1] < y + hh + 160 && p.box[3] > y - hh - 160);
    const [C, R] = [there.flatMap((p) => p.coils ?? []), there.flatMap((p) => p.ribbons ?? [])];
    const to = lampAt(lamp);
    const l = this.#lamp(e.see, to, high);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    shade.into();
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);
    const thick = { uThick: quality.thick };
    const thin = { ...thick, uAll: l.all, uFlat: 0 };
    coils.drawCoils(C, thin, 'thin');
    ribbons.drawRibbons(R, thin, 'thin');
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // the colours, as they lie on the card
    const s = SIDE / e.zoom ** 0.5;
    this.over ??= new Target(Math.round(lens.w / quality.over), Math.round(lens.h / quality.over), {
      hdr: false,
      mips: true,
    });
    this.over.into();
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    const above = flat(x - hw - s, x + hw + s, y - hh - s, y + hh + s, -10, 10);
    const lying = { ...thick, uAll: above, uFlat: quality.thick * 2.6 };
    coils.drawCoils(C, lying, 'thin');
    ribbons.drawRibbons(R, lying, 'thin');
    this.over.done();
    const light = {
      ...thick,
      uAll: e.all,
      uLamp: to,
      uLampC: lampC,
      uRoom: room,
      uShade: { texture: shade.map },
      uDeep: { texture: shade.map, sampler: this.deep },
      uLampAll: l.all,
      uNear: [x + to[0] * hw * 1.5, y + (to[1] + 0.35) * hh * 1.2, Math.hypot(hw, hh) * 1.5, 0.42],
      uGrain: [l.dot * 0.9, (0.55 * l.dot) / l.deep, 1.25 / shade.w, l.deep / l.dot],
    };
    lens.sharp.into();
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.card.draw({
      ...light,
      uSee: e.see,
      uPx: (2 * hw) / lens.w,
      uOver: this.over,
      uOverAt: [x - hw - s, y - hh - s, 1 / (2 * (hw + s)), 1 / (2 * (hh + s))],
    });
    gl.enable(gl.DEPTH_TEST);
    coils.drawCoils(C, light);
    ribbons.drawRibbons(R, light);
    lens.sharp.done();
    lens.develop({ focus, expose, time, fine: quality.fine });
  }
}
