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
await (["/remix/worlds/newyork/scene.js","/remix/parts/kit/world.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/dwell.js","/remix/parts/reader.js","/remix/worlds/newyork/city/stuff.js","/remix/worlds/newyork/city/signs.js","/remix/worlds/newyork/city/word.js","/remix/parts/kit/strokes.js","/remix/parts/kit/studio.js","/remix/parts/kit/geo.js","/remix/worlds/newyork/city/subway.js","/remix/worlds/newyork/city/build.js","/remix/parts/kit/life.js","/remix/parts/faces.js","/remix/worlds/newyork/city/square.js","/remix/worlds/newyork/city/caps.js","/remix/worlds/newyork/city/shop.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/kit/nature.js","/remix/worlds/newyork/city/boards.js","/remix/worlds/newyork/city/village.js","/remix/worlds/newyork/city/touch.js","/remix/worlds/newyork/city/noise.js","/remix/worlds/newyork/city/life.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/newyork/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
