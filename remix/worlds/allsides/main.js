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
(["/remix/worlds/allsides/scene.js","/remix/parts/linking.js","/remix/parts/reader.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/allsides/room/gl.js","/remix/worlds/allsides/room/paint.js","/remix/worlds/allsides/room/cut.js","/remix/worlds/allsides/room/things.js","/remix/worlds/allsides/room/thing.js","/remix/worlds/allsides/room/instruments.js","/remix/worlds/allsides/room/objects.js","/remix/worlds/allsides/room/studio.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
