/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Send the whole scene to the driver before reading back status, attributes or uniforms.
const batches = new WeakMap();

export function linked(gl, program, inspect) {
  let batch = batches.get(gl);
  if (!batch) batches.set(gl, (batch = []));
  batch.push({ program, inspect });
}

// The caller owns the context, and can use its usual fallback if it is lost.
export async function prepared(gl, programs) {
  const batch = batches.get(gl) || [];
  batches.delete(gl);
  const pending = [...new Set([...(programs || []), ...batch.map(({ program }) => program)])];
  if (!pending.length) return;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  gl.flush();
  if (parallel) {
    const done = (p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR);
    while (!pending.every(done)) {
      if (gl.isContextLost()) throw new Error('Lost WebGL context while preparing the scene');
      await new Promise(requestAnimationFrame);
    }
  }
  for (const { program, inspect } of batch) inspect(program);
}
