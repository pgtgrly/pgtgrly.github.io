/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything in the landscape is drawn with: a shape, set down at many places at once.
export function pen(gl, { use, buf, vao }, sheet, forms) {
  const mesh = {};
  for (const [name, d] of Object.entries(forms)) {
    const b = buf();
    mesh[name] = { b, v: vao(buf(d), 3, b), corners: d.length / 3, many: 0 };
  }
  // the same thing at many places: eight numbers for each
  const load = (m, list) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
    m.many = list.length / 8;
  };
  const put = (how, m, values) => {
    if (!m.many) return;
    gl.bindVertexArray(m.v);
    use(how, values);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, m.corners, m.many);
  };
  const whole = (how, values) => {
    gl.bindVertexArray(sheet);
    use(how, values);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const start = (f, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  };
  return { mesh, load, put, whole, start };
}
