/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light inside a distant globe at rest. The archive holds colour
// samples by slug, never position. Only the globes in this room go to the
// GPU. A small installation, a changed order and a full gallery all agree.
import * as T from '../kit/three.min.js';
import { whenVisible } from '../visible.js';

// If the separate light archive is unreachable, each globe has a little
// winter landscape of its own. A globe in the hand is always real geometry.
function winter(data, stride, start, size, index) {
  const a = 1 + (index % 9) * 0.05;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = 4 * (start + y * stride + x);
      const u = x / size - 0.5,
        v = y / size - 0.5;
      const snow = v < -0.18 + 0.044 * Math.sin(index + u * 8);
      const roof = Math.abs(u) * 1.4 + Math.abs(v + 0.05) < 0.23;
      const window = roof && Math.abs(u) < 0.042 && Math.abs(v + 0.119) < 0.06;
      data[k] = window ? 235 : snow ? 127 : roof ? 126 : 37;
      data[k + 1] = window ? 183 : snow ? 157 : roof ? 58 : 51 * a;
      data[k + 2] = window ? 111 : snow ? 180 : roof ? 41 : 67 * a;
      data[k + 3] = 255;
    }
}

export class Sheet {
  constructor(worlds) {
    const across = Math.ceil(Math.sqrt(worlds.length));
    this.grid = new T.Vector2(across, Math.ceil(worlds.length / across));
    this.texture = new T.DataTexture();
    this.texture.minFilter = this.texture.magFilter = T.LinearFilter;
    this.ready = this.fill(worlds);
  }
  async fill(worlds) {
    const table = await import('./lights.js').catch(() => null);
    const lookup = new Uint8Array(128);
    if (table) for (let k = 0; k < table.alphabet.length; k++) lookup[table.alphabet.charCodeAt(k)] = k;
    const low = document.documentElement.hasAttribute('data-low-power');
    const side = table?.size ?? 32;
    const step = low && table ? 2 : 1;
    const cell = side / step,
      width = this.grid.x * cell,
      height = this.grid.y * cell;
    const data = new Uint8Array(width * height * 4);
    const pixels = new Uint32Array(data.buffer);
    const colours = new Uint8Array(64 * 4);
    const words = new Uint32Array(colours.buffer);
    const packed = new Uint32Array(side * side);
    const bytes = new Uint8Array(packed.buffer);
    let stop = 0;
    for (let i = 0; i < worlds.length; i++) {
      if (document.hidden || performance.now() > stop) {
        if (i) await new Promise((done) => setTimeout(done, 0));
        await whenVisible();
        stop = performance.now() + 3;
      }
      const tile = table?.light[worlds[i].name] ?? table?.light._winter;
      const at = (Math.floor(i / this.grid.x) * width + (i % this.grid.x)) * cell;
      if (typeof tile !== 'string' || tile.length !== 192 + side * side) {
        winter(data, width, at, cell, i);
        continue;
      }
      let pos = 0;
      for (let j = 0; j < 64; j++) {
        for (let channel = 0; channel < 3; channel++)
          colours[4 * j + channel] = Math.round((lookup[tile.charCodeAt(pos++)] * 255) / 63);
        colours[4 * j + 3] = 255;
      }
      for (let j = 0; j < packed.length; j++) packed[j] = words[lookup[tile.charCodeAt(pos++)]];
      for (let y = 0; y < cell; y++) {
        const row = at + y * width;
        if (!low) {
          pixels.set(packed.subarray(y * side, y * side + side), row);
          continue;
        }
        // Average a square of four samples on smaller machines. Keep the
        // thin, bright details that a single sample could miss entirely.
        for (let x = 0; x < cell; x++) {
          const a = (y * side + x) * 8,
            b = a + side * 4,
            dst = (row + x) * 4;
          for (let c = 0; c < 3; c++)
            data[dst + c] = (bytes[a + c] + bytes[a + c + 4] + bytes[b + c] + bytes[b + c + 4] + 2) >> 2;
          data[dst + 3] = 255;
        }
      }
    }
    this.texture.image = { data, width, height };
    this.texture.needsUpdate = true;
  }
}
