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
await (["/remix/worlds/casino/scene.js","/remix/parts/kit/three.min.js","/remix/parts/dwell.js","/remix/parts/kit/world.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/kit/geo.js","/remix/worlds/casino/mats.js","/remix/parts/kit/studio.js","/remix/worlds/casino/chips.js","/remix/parts/kit/strokes.js","/remix/worlds/casino/body.js","/remix/worlds/casino/stuff.js","/remix/parts/faces.js","/remix/worlds/casino/wheel.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/kit/nature.js","/remix/worlds/casino/print.js","/remix/worlds/casino/cards.js","/remix/worlds/casino/art.js","/remix/worlds/casino/end.js","/remix/worlds/casino/play.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/casino/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
