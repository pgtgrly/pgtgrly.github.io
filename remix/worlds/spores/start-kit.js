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
await (["/remix/worlds/spores/scene.js","/remix/parts/dwell.js","/remix/parts/kit/three.min.js","/remix/parts/kit/world.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/kit/geo.js","/remix/parts/kit/nature.js","/remix/worlds/spores/sea.js","/remix/worlds/spores/sky.js","/remix/worlds/spores/lite.js","/remix/worlds/spores/vines.js","/remix/parts/kit/strokes.js","/remix/worlds/spores/ship.js","/remix/parts/kit/life.js","/remix/parts/kit/studio.js","/remix/worlds/spores/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/spores/grow.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/spores/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/spores/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
