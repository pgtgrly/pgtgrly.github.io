/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// With this version of Three, compileScene waits for the programs to link,
// but the first use of each material still reads the locations of its
// uniforms. Between draw calls that can make the CPU wait for the GPU.
// Reflect the ready programs as a group, before we start drawing.
import { compileScene } from '../linking.js';
const known = new WeakSet();
export async function warm(renderer, scene, camera) {
  await compileScene(renderer, scene, camera);
  for (const program of renderer.info.programs ?? []) {
    if (known.has(program) || !program.program || !program.isReady?.()) continue;
    program.getUniforms?.();
    known.add(program);
  }
}
