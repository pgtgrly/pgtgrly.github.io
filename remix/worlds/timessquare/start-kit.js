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
await (["/remix/worlds/timessquare/scene.js","/remix/parts/kit/world.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/kit/geo.js","/remix/worlds/timessquare/square/stuff.js","/remix/worlds/timessquare/square/signs.js","/remix/parts/kit/strokes.js","/remix/parts/kit/studio.js","/remix/parts/faces.js","/remix/worlds/timessquare/square/boards.js","/remix/worlds/timessquare/square/ads.js","/remix/worlds/timessquare/square/place.js","/remix/worlds/timessquare/square/build.js","/remix/worlds/timessquare/square/tower.js","/remix/worlds/timessquare/square/canyon.js","/remix/worlds/timessquare/square/displays.js","/remix/worlds/timessquare/square/street.js","/remix/worlds/timessquare/square/show.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/kit/nature.js","/remix/worlds/timessquare/square/life.js","/remix/parts/kit/life.js","/remix/worlds/timessquare/square/touch.js","/remix/worlds/timessquare/square/noise.js","/remix/worlds/timessquare/square/hold.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/timessquare/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
