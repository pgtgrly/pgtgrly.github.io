/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keeps the page quick: when pictures take too long, they are made smaller.
const SLOW = 1 / 38, // a picture that takes longer than this counts against it
  PATIENCE = 1.2, // seconds of that
  LEAST = 0.42;

export const software = (renderer) => {
  const gl = renderer.getContext(),
    card = gl.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
};

export class Pace {
  constructor(look, refit) {
    Object.assign(this, { look, refit, slow: 0, busy: 0 });
  }
  // took: seconds since the last picture. drew: whether there was a new one
  saw(took, drew) {
    this.busy = drew ? this.busy + 1 : 0;
    if (this.busy < 4 || took > 1.5 || window.loading?.walking) return;
    this.slow = took > SLOW ? this.slow + Math.min(took, 0.5) : Math.max(0, this.slow - took * 0.5);
    const { look } = this;
    if (this.slow < PATIENCE || look.scale <= LEAST) return;
    this.slow = -0.8;
    look.scale = Math.max(LEAST, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    this.refit();
  }
}
