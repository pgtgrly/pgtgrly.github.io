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
await (["/remix/worlds/instant/scene.js","/remix/worlds/instant/instant/gl.js","/remix/worlds/instant/instant/light.js","/remix/worlds/instant/instant/things.js","/remix/worlds/instant/instant/blast.js","/remix/parts/kit/mascot-sdf.js","/remix/worlds/instant/instant/drops.js","/remix/worlds/instant/instant/name.js","/remix/worlds/instant/instant/second.js","/remix/worlds/instant/instant/tiles.js","/remix/parts/marks.js","/remix/parts/faces.js","/remix/parts/dwell.js","/remix/worlds/instant/instant/sound.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/instant/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
