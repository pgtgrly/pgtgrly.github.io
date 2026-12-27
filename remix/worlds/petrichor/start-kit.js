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
await (["/remix/worlds/petrichor/scene.js","/remix/parts/kit/shape.js","/remix/worlds/petrichor/plan.js","/remix/parts/kit/strokes.js","/remix/worlds/petrichor/pictures.js","/remix/worlds/petrichor/court.js","/remix/worlds/petrichor/gpu.js","/remix/worlds/petrichor/stone.js","/remix/worlds/petrichor/floor.js","/remix/worlds/petrichor/water.js","/remix/worlds/petrichor/light.js","/remix/worlds/petrichor/sand.js","/remix/worlds/petrichor/things.js","/remix/worlds/petrichor/drawings.js","/remix/parts/marks.js","/remix/worlds/petrichor/hands.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/petrichor/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/petrichor/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
