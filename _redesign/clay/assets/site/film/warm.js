/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Compile only the materials in this shot, with no temporary model or
// shadow maps to keep after the real figures arrive.
import { compileScene } from '../linking.js';
export const built = (gl, o, cam, scene) =>
  gl.extensions.has('KHR_parallel_shader_compile')
    ? compileScene(gl, o, cam, scene)
    : new Promise((r) => (gl.compile(o, cam, scene), setTimeout(r, 10)));
