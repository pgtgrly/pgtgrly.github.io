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
await (["/remix/worlds/atlas/scene.js","/remix/worlds/atlas/state.js","/remix/worlds/atlas/atlas/plan.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/atlas/atlas/pen.js","/remix/worlds/atlas/stage.js","/remix/parts/linking.js","/remix/worlds/atlas/atlas/gl.js","/remix/worlds/atlas/atlas/print.js","/remix/worlds/atlas/atlas/calm.js","/remix/worlds/atlas/atlas/stamps.js","/remix/worlds/atlas/atlas/crew.js","/remix/worlds/atlas/land.js","/remix/worlds/atlas/printing.js","/remix/worlds/atlas/life.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/atlas/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
