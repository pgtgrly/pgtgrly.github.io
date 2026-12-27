/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const able=()=>{
try{
const g=document.createElement('canvas').getContext('webgl2');
const ok=!!g?.getExtension('EXT_color_buffer_float');
g?.getExtension('WEBGL_lose_context')?.loseContext();
return ok;
}catch{
return false;
}
};
if(able())
(["/remix/worlds/asleep/scene.js","/remix/parts/linking.js","/remix/parts/reader.js","/remix/worlds/asleep/fur/gl.js","/remix/worlds/asleep/fur/light.js","/remix/worlds/asleep/fur/coat.js","/remix/worlds/asleep/fur/place.js","/remix/parts/kit/shape.js","/remix/parts/kit/strokes.js","/remix/worlds/asleep/fur/beast.js","/remix/worlds/asleep/fur/crew.js","/remix/worlds/asleep/fur/heap.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
