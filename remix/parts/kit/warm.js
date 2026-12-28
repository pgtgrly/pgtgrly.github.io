/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */




import{compileScene}from'../linking.js';
const known=new WeakSet();
export async function warm(renderer,scene,camera){
await compileScene(renderer,scene,camera);
for(const program of renderer.info.programs??[]){
if(known.has(program)||!program.program||!program.isReady?.())continue;
program.getUniforms?.();
known.add(program);
}
}
