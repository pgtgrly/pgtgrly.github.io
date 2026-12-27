/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const able=()=>{
try{
const g=document.createElement('canvas').getContext('webgl2');
g?.getExtension('WEBGL_lose_context')?.loseContext();
return!!g;
}catch{
return false;
}
};
if(able())
(["/remix/worlds/walkers/scene.js","/remix/parts/reader.js","/remix/worlds/walkers/walk/gl.js","/remix/worlds/walkers/walk/hall.js","/remix/parts/faces.js","/remix/worlds/walkers/walk/runner.js","/remix/worlds/walkers/walk/body.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/walkers/walk/crew.js","/remix/worlds/walkers/walk/learn.js","/remix/worlds/walkers/walk/school.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
