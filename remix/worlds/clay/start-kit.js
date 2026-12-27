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
await (["/remix/worlds/clay/scene.js","/remix/parts/kit/three.min.js","/remix/worlds/clay/film/stuff.js","/remix/worlds/clay/film/skin.js","/remix/parts/kit/shape.js","/remix/worlds/clay/film/lamps.js","/remix/worlds/clay/film/exposure.js","/remix/worlds/clay/film/develop.js","/remix/worlds/clay/film/frame.js","/remix/worlds/clay/film/wipe.js","/remix/worlds/clay/film/warm.js","/remix/worlds/clay/film/workshop.js","/remix/worlds/clay/film/unpack.js","/remix/worlds/clay/acts/puppets.js","/remix/worlds/clay/acts/list.js","/remix/worlds/clay/acts/yard.js","/remix/worlds/clay/acts/paint.js","/remix/worlds/clay/acts/cellar.js","/remix/worlds/clay/acts/garage.js","/remix/worlds/clay/acts/shop.js","/remix/parts/faces.js","/remix/parts/marks.js","/remix/worlds/clay/acts/hall.js","/remix/worlds/clay/acts/desk.js","/remix/worlds/clay/acts/end.js","/remix/worlds/clay/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/clay/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/clay/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
