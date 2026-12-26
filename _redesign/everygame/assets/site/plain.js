/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass for a browser without a graphics card to talk to. The machines that paint their own dots need nothing more; the others stand aside.
export class Plain {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.plain = true;
    this.programs = [];
    this.small = document.createElement('canvas');
    this.pen = this.small.getContext('2d');
  }
  size(W, H, dpr) {
    Object.assign(this, { W, H, dpr });
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
  }
  show(
    { px, ink, cols, rows, x, y, w, h },
    { ring = null, rim = [1, 1, 1, 1], shift = [0, 0], from, to } = {},
  ) {
    const { ctx, small, pen, dpr } = this;
    if (small.width !== cols || small.height !== rows) [small.width, small.height] = [cols, rows];
    const image = pen.createImageData(cols, rows);
    const out = new Uint32Array(image.data.buffer);
    if (px) out.set(px);
    else for (let i = 0; i < out.length; i++) out[i] = (255 << 24) | (ink[i] * 0x010101);
    pen.putImageData(image, 0, 0);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.beginPath();
    if (ring) ctx.arc(...ring, 0, 7);
    else ctx.rect(from ?? 0, 0, (to ?? this.W) - (from ?? 0), this.H);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, x - shift[0], y - shift[1], w, h);
    ctx.restore();
    if (!ring) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgb(${rim.slice(0, 3).map((c) => c * 255)} / ${rim[3]})`;
    ctx.beginPath();
    ctx.arc(...ring, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
}
