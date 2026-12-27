/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sleeve with the writing on it: cardboard, made once by the graphics card and laid under the words as a picture of its own. So it goes with the words, however fast the page moves.
import { SLEEVE } from './look/sleeve.js';
import { LEVELS } from './sizes.js';

const { ceil, max, min, sqrt } = Math,
  MARGIN = 70, // room round it for its shadow
  MOST = 1.65e6; // dots
export class Sleeve {
  constructor(m) {
    this.m = m;
    this.box = document.querySelector('.sleeve');
    this.p = m.make(SLEEVE, undefined, 'sleeve');
    this.canvas = Object.assign(document.createElement('canvas'), { className: 'card', ariaHidden: 'true' });
    this.at = '';
  }
  cancel() {
    if (!this.ticket) return;
    const { frame, done } = this.ticket;
    cancelAnimationFrame(frame);
    this.ticket = null;
    this.at = '';
    done?.();
  }
  // rows: how many tracks there are in the picture of the walls
  async lay(pictures, rows) {
    const { m, box, canvas } = this,
      { gl } = m,
      [w, h] = [box.offsetWidth, box.offsetHeight],
      [W, H] = [w + MARGIN * 2, h + MARGIN * 2],
      d = min(devicePixelRatio || 1, 2, sqrt((m.weak ? 580000 : MOST) / (W * H))),
      size = `${w} ${h} ${d}`;
    if (!w || !this.p.u || size === this.at || document.hidden) return;
    this.cancel();
    this.at = size;
    const ticket = (this.ticket = {});
    const [x, y] = [ceil(W * d), ceil(H * d)],
      into = m.target(m.tex(x, y, gl.RGBA8)),
      small = w < 700,
      mm = (small ? 1.9 : max(3, w / 380)) * d,
      edge = box.getBoundingClientRect(),
      word = box.querySelector('.words').getBoundingClientRect(),
      note = box.querySelector('.aside').getBoundingClientRect(),
      from = (v, a) => ((v - a) * d) / mm;
    m.use(this.p, into, {
      ...pictures,
      uBox: [MARGIN * d, MARGIN * d, w * d, h * d],
      uMM: mm,
      uClear: [
        from(word.left, edge.left),
        from(edge.bottom, note.bottom),
        from(word.right, edge.left),
        from(edge.bottom, word.top),
      ],
      uUp: small ? 1 : 0,
      uRows: rows * LEVELS,
      uMug: 1,
      uTurn: 0.4,
      uRush: 0,
      uDead: 58.6,
      uLamp: [-0.72, 0.5, 0.48],
      uCool: [0.8, 0.42, 0.43],
      uEye: [0, 0, 400],
      uWords: pictures.uWords,
    });
    m.tri();
    // Read the printed sleeve without waiting for the GPU in a scroll
    // or resize handler. A newer size supersedes a pending print.
    const pixels = gl.createBuffer();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pixels);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, x * y * 4, gl.STREAM_READ);
    gl.readPixels(0, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    m.kill(into);
    let data;
    try {
      if (fence) {
        while (ticket === this.ticket) {
          await new Promise((done) => {
            ticket.done = done;
            ticket.frame = requestAnimationFrame(done);
          });
          if (ticket !== this.ticket || document.hidden) return;
          const status = gl.clientWaitSync(fence, 0, 0);
          if (status === gl.WAIT_FAILED || gl.isContextLost()) return;
          if (status !== gl.TIMEOUT_EXPIRED) break;
        }
      }
      if (ticket !== this.ticket) return;
      data = new ImageData(x, y);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pixels);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, data.data);
    } finally {
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      if (fence) gl.deleteSync(fence);
      gl.deleteBuffer(pixels);
      if (ticket === this.ticket) {
        this.ticket = null;
        if (!data) this.at = '';
      }
    }
    // The graphics card counts rows from below. Let the compositor
    // turn this one sheet over, keeping its DOM lettering upright.
    canvas.style.transform = 'scaleY(-1)';
    Object.assign(canvas, { width: x, height: y });
    canvas.getContext('2d').putImageData(data, 0, 0);
    if (!canvas.isConnected) box.prepend(canvas);
    box.classList.add('made');
  }
}
