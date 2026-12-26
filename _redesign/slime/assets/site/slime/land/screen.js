/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three pictures one frame down here goes through: the one with smooth edges, the flat one, and a small one of what the floor mirrors.
export function screen(gl, { tex, fbo, drop }, most) {
  const { FRAMEBUFFER: F, RENDERBUFFER: R } = gl;
  const store = (kind, many, w, h) => {
    const b = gl.createRenderbuffer();
    gl.bindRenderbuffer(R, b);
    gl.renderbufferStorageMultisample(R, many, kind, w, h);
    return b;
  };
  const attach = (f, colour, depth) => {
    gl.bindFramebuffer(F, f);
    if (colour) gl.framebufferRenderbuffer(F, gl.COLOR_ATTACHMENT0, R, colour);
    gl.framebufferRenderbuffer(F, gl.DEPTH_ATTACHMENT, R, depth);
  };
  const me = { w: 0, h: 0, smooth: null, flat: null, mirror: null };
  me.size = (w, h) => {
    if (w === me.w && h === me.h) return;
    if (me.smooth) {
      gl.deleteFramebuffer(me.smooth.f);
      for (const b of [me.smooth.c, me.smooth.d, me.mirror.d]) gl.deleteRenderbuffer(b);
      drop(me.flat);
      drop(me.mirror);
    }
    const many = Math.min(most, gl.getInternalformatParameter(R, gl.RGBA16F, gl.SAMPLES)[0] || 0),
      mw = w >> 1,
      mh = h >> 1;
    me.smooth = {
      f: gl.createFramebuffer(),
      c: store(gl.RGBA16F, many, w, h),
      d: store(gl.DEPTH_COMPONENT24, many, w, h),
    };
    attach(me.smooth.f, me.smooth.c, me.smooth.d);
    me.flat = fbo(tex(gl.RGBA16F, w, h, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR));
    me.mirror = fbo(tex(gl.RGBA16F, mw, mh, gl.RGBA, gl.HALF_FLOAT));
    Object.assign(me.mirror, { d: store(gl.DEPTH_COMPONENT24, 0, mw, mh), w: mw, h: mh });
    attach(me.mirror.f, null, me.mirror.d);
    Object.assign(me, { w, h });
  };
  me.flatten = () => {
    const { w, h } = me;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, me.smooth.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, me.flat.f);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  };
  return me;
}
