/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three pictures one frame down here goes through: the one with smooth edges, the flat one, and a small one of what the floor mirrors.
export function screen(gl, { tex, fbo, drop }, most) {
  const { FRAMEBUFFER: F, RENDERBUFFER: R } = gl;
  // One sample can be rounded up to four on a driver with only a four-sample buffer.
  // Pick a supported count shared by colour and depth, otherwise draw straight to the texture.
  const supported = (format) => (most ? [...gl.getInternalformatParameter(R, format, gl.SAMPLES)] : []);
  const depth = supported(gl.DEPTH_COMPONENT24);
  const samples = Math.max(0, ...supported(gl.RGBA16F).filter((n) => n <= most && depth.includes(n)));
  const store = (kind, many, w, h) => {
    const b = gl.createRenderbuffer();
    gl.bindRenderbuffer(R, b);
    if (many) gl.renderbufferStorageMultisample(R, many, kind, w, h);
    else gl.renderbufferStorage(R, kind, w, h);
    return b;
  };
  const attach = (f, colour, depth) => {
    gl.bindFramebuffer(F, f);
    if (colour) gl.framebufferRenderbuffer(F, gl.COLOR_ATTACHMENT0, R, colour);
    gl.framebufferRenderbuffer(F, gl.DEPTH_ATTACHMENT, R, depth);
  };
  const me = { w: 0, h: 0, smooth: null, flat: null, mirror: null };
  // Size is known at the first stop. The landscape targets are needed only when the plate turns.
  let wantedW = 1,
    wantedH = 1;
  me.size = (w, h) => {
    wantedW = w;
    wantedH = h;
  };
  me.prepare = () => {
    const w = wantedW,
      h = wantedH;
    if (w === me.w && h === me.h) return;
    if (me.smooth) {
      if (me.smooth.c) {
        gl.deleteFramebuffer(me.smooth.f);
        gl.deleteRenderbuffer(me.smooth.c);
      }
      gl.deleteRenderbuffer(me.smooth.d);
      gl.deleteRenderbuffer(me.mirror.d);
      drop(me.flat);
      drop(me.mirror);
    }
    // The lens already integrates forty depth samples. At high density it needs no extra pass.
    const many = w * h <= 1800000 ? samples : 0,
      mw = Math.max(1, w >> 1),
      mh = Math.max(1, h >> 1);
    me.flat = fbo(tex(gl.RGBA16F, w, h, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR));
    me.smooth = {
      f: many ? gl.createFramebuffer() : me.flat.f,
      c: many ? store(gl.RGBA16F, many, w, h) : null,
      d: store(gl.DEPTH_COMPONENT24, many, w, h),
    };
    attach(me.smooth.f, me.smooth.c, me.smooth.d);
    me.mirror = fbo(tex(gl.RGBA16F, mw, mh, gl.RGBA, gl.HALF_FLOAT));
    Object.assign(me.mirror, { d: store(gl.DEPTH_COMPONENT24, 0, mw, mh), w: mw, h: mh });
    attach(me.mirror.f, null, me.mirror.d);
    Object.assign(me, { w, h });
  };
  me.flatten = () => {
    if (!me.smooth.c) {
      gl.invalidateFramebuffer(F, [gl.DEPTH_ATTACHMENT]);
      gl.bindFramebuffer(F, null);
      return;
    }
    const { w, h } = me;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, me.smooth.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, me.flat.f);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  };
  return me;
}
