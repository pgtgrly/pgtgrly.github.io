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
await (["/remix/worlds/latecolour/scene.js","/remix/parts/dwell.js","/remix/parts/linking.js","/remix/worlds/latecolour/press/press.js","/remix/parts/kit/shape.js","/remix/worlds/latecolour/press/pen.js","/remix/worlds/latecolour/press/town.js","/remix/worlds/latecolour/press/strokes.js","/remix/worlds/latecolour/press/house.js","/remix/worlds/latecolour/press/inks.js","/remix/worlds/latecolour/press/far.js","/remix/worlds/latecolour/press/roofs.js","/remix/worlds/latecolour/press/name.js","/remix/worlds/latecolour/press/market.js","/remix/worlds/latecolour/press/folk.js","/remix/worlds/latecolour/press/train.js","/remix/worlds/latecolour/press/crew.js","/remix/worlds/latecolour/press/washing.js","/remix/worlds/latecolour/press/last-roof.js","/remix/worlds/latecolour/press/near.js","/remix/worlds/latecolour/press/chase.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/latecolour/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
