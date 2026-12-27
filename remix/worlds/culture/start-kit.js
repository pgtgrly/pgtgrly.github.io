/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>root.classList.remove('js','lit');
const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2');
if(!gl)return false;
const ok=
!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
gl.getExtension('WEBGL_lose_context')?.loseContext();
return ok;
}catch{
return false;
}
};
const sized=()=>
new Promise((go)=>{
const look=()=>{
if(innerWidth&&innerHeight){
removeEventListener('resize',look);
go();
}
};
addEventListener('resize',look);
look();
});
if(able()){
await sized();
await (["/remix/worlds/culture/scene.js","/remix/parts/kit/world.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/kit/geo.js","/remix/worlds/culture/lab/grow.js","/remix/worlds/culture/lab/skin.js","/remix/worlds/culture/lab/bench.js","/remix/parts/kit/studio.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/culture/lab/boards.js","/remix/worlds/culture/lab/plant.js","/remix/parts/kit/strokes.js","/remix/worlds/culture/lab/events.js","/remix/parts/kit/nature.js","/remix/worlds/culture/lab/cells.js","/remix/worlds/culture/lab/touch.js","/remix/worlds/culture/lab/noise.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/culture/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
