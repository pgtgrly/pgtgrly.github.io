/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A soft, dry spot on the copper where it was tapped.
import { numbers } from './folio/gl.js';

const [WIDE, TALL] = [192, 108];

export class Rag {
  constructor(gl) {
    this.c = Object.assign(document.createElement('canvas'), { width: WIDE, height: TALL });
    this.x = this.c.getContext('2d', { willReadFrequently: true });
    this.data = new Uint8Array(WIDE * TALL);
    this.tex = numbers(gl, 6, { data: this.data, wide: WIDE, tall: TALL, round: false });
  }
  get t() {
    return this.tex.t;
  }
  dab(u, v, wide) {
    const { x } = this;
    const [a, b] = [u * WIDE, v * TALL];
    const r = TALL * 0.15;
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.setTransform(WIDE / TALL / wide, 0, 0, 1, a, b);
    x.fillStyle = g;
    x.fillRect(-r, -r, r * 2, r * 2);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const px = x.getImageData(0, 0, WIDE, TALL).data;
    for (let i = 0; i < this.data.length; i++) this.data[i] = px[i * 4 + 3];
    this.tex.fill(this.data);
  }
}
