/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Send the whole scene to the driver before reading back status, attributes or uniforms.
import { whenVisible } from './visible.js';
const batches = new WeakMap();

export function linked(gl, program, inspect) {
  let batch = batches.get(gl);
  if (!batch) batches.set(gl, (batch = []));
  batch.push({ program, inspect });
}

// Several passes may be linking at once. Share one check per display
// frame and leave a hidden tab alone until it comes back.
let pendingFrame;
function nextFrame() {
  return (pendingFrame ??= new Promise((resolve) =>
    requestAnimationFrame(() => {
      pendingFrame = null;
      resolve();
    }),
  ));
}

async function waitFor(gl, pending, done) {
  // Some drivers never report completion for a shader that failed to
  // compile. Leave the usual link checks to report the error in that case.
  let deadline = performance.now() + 12000;
  while (pending.size) {
    const start = performance.now();
    if (globalThis.document?.hidden) {
      await whenVisible();
      deadline += performance.now() - start;
      continue;
    }
    if (gl.isContextLost()) throw new Error('Lost WebGL context while preparing the scene');
    for (const p of pending) if (done(p)) pending.delete(p);
    if (!pending.size || performance.now() >= deadline) return;
    await nextFrame();
  }
}

// May programs be linked before they are needed? Where the browser does that beside the page, and always behind the loader,
// where nobody waits for the page to answer.
export const early = (gl) =>
  !!globalThis.window?.loading?.on || !!gl.getExtension('KHR_parallel_shader_compile');

// The caller owns the context, and can use its usual fallback if it is lost.
export async function prepared(gl, programs) {
  const batch = batches.get(gl) || [];
  batches.delete(gl);
  const pending = new Set([...(programs || []), ...batch.map(({ program }) => program)]);
  if (!pending.size) return;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  gl.flush();
  if (parallel) await waitFor(gl, pending, (p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR));
  for (const { program, inspect } of batch) inspect(program);
}

// The Three version in the kit checks each call to compileAsync on a
// separate 10 ms timer. Submit the same materials while the renderer still
// has the right lighting and render target. Wait for the programs it chose
// for this pass, even if the next pass will use the same material again.
// On the way it asks each program for its faults, and the page stands still until the card has answered. Faults are found
// where a world is made and tested. A visitor has the time for something better.
const made = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(globalThis.location?.hostname ?? '');
export async function compileScene(renderer, scene, camera, lights = null) {
  renderer.debug.checkShaderErrors = made;
  const materials = renderer.compile(scene, camera, lights);
  const gl = renderer.getContext();
  if (gl.getExtension('KHR_parallel_shader_compile')) {
    const pending = new Set();
    for (const material of materials) {
      const program = renderer.properties.get(material).currentProgram;
      if (program?.program) pending.add(program);
    }
    if (pending.size) await waitFor(gl, pending, (p) => !p.program || p.isReady());
  } else if (globalThis.window?.loading?.on) {
    // Here a program is linked by asking for it. A few at a time, so that the loader and its button go on
    let since = performance.now();
    for (const material of materials) {
      const program = renderer.properties.get(material).currentProgram;
      if (program?.program) program.getUniforms();
      if (performance.now() - since < 40) continue;
      await new Promise((go) => setTimeout(go));
      since = performance.now();
    }
  }
  return scene;
}
