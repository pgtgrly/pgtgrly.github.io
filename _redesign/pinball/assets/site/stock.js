/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things handed to the graphics card once: solid shapes, printed pictures, and the six pictures of what stands around the ball.
import { STRIDE } from './mesh.js';
import { camera } from './view.js';

// a Mesh, ready to draw. whole: with materials and moving parts, not only its shape
export function upload(gl, { data, index, corners }, whole) {
  const count = index.length;
  const type = index.BYTES_PER_ELEMENT === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
  const vao = gl.createVertexArray();
  const stores = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, stores[0]);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, stores[1]);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  for (const [i, n, at] of [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE, at);
  }
  if (whole) {
    gl.enableVertexAttribArray(3);
    gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, STRIDE, 32);
  }
  gl.bindVertexArray(null);
  return {
    corners,
    triangles: count / 3,
    draw() {
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, count, type, 0);
    },
    drop() {
      gl.deleteVertexArray(vao);
      for (const b of stores) gl.deleteBuffer(b);
    },
  };
}

// a drawn canvas. exact: one channel, read dot by dot
export function picture(g, canvas, { exact = false } = {}) {
  const { gl } = g;
  const { width: w, height: h } = canvas;
  const levels = exact ? 1 : 1 + Math.floor(Math.log2(Math.max(w, h)));
  const t = g.texture(w, h, exact ? gl.R8 : gl.RGBA8, { levels, near: exact });
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, exact ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  canvas.width = canvas.height = 1;
  if (exact) return t;
  gl.generateMipmap(gl.TEXTURE_2D);
  const more = gl.getExtension('EXT_texture_filter_anisotropic');
  if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, g.basic ? 2 : 6);
  return t;
}

// which way each side of the cube looks, and what is up there
const SIDES = [
  [
    [1, 0, 0],
    [0, -1, 0],
  ],
  [
    [-1, 0, 0],
    [0, -1, 0],
  ],
  [
    [0, 1, 0],
    [0, 0, 1],
  ],
  [
    [0, -1, 0],
    [0, 0, -1],
  ],
  [
    [0, 0, 1],
    [0, -1, 0],
  ],
  [
    [0, 0, -1],
    [0, -1, 0],
  ],
];
export function surround(gl, size) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 1, gl.RGBA16F, size, size);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const deep = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, deep);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, size, size);
  const faces = SIDES.map((_, i) => {
    const into = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, into);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, deep);
    return { into, w: size, h: size };
  });
  let turn = 0;
  return {
    t,
    // two sides in every picture, or all six: calls draw(where to, the camera) for each
    look(at, whole, draw) {
      const sides = whole ? [0, 1, 2, 3, 4, 5] : [turn % 6, (turn + 3) % 6];
      turn++;
      for (const i of sides) {
        const [way, up] = SIDES[i];
        const to = at.map((v, k) => v + way[k]);
        draw(faces[i], camera(at, to, Math.PI / 2, 1, { near: 0.2, far: 60, up }));
      }
    },
  };
}
