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
await (["/remix/worlds/kitchen/scene.js","/remix/worlds/kitchen/kitchen/gl.js","/remix/worlds/kitchen/kitchen/stuff.js","/remix/worlds/kitchen/kitchen/light.js","/remix/worlds/kitchen/kitchen/pan.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/kitchen/kitchen/props.js","/remix/worlds/kitchen/kitchen/soup.js","/remix/worlds/kitchen/kitchen/bits.js","/remix/worlds/kitchen/kitchen/pass.js","/remix/worlds/kitchen/kitchen/food.js","/remix/worlds/kitchen/kitchen/board.js","/remix/worlds/kitchen/kitchen/sink.js","/remix/worlds/kitchen/kitchen/sound.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/kitchen/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
