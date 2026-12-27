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
await (["/remix/worlds/yarn/scene.js","/remix/parts/dwell.js","/remix/parts/reader.js","/remix/worlds/yarn/state.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/geo.js","/remix/worlds/yarn/wool.js","/remix/worlds/yarn/stage.js","/remix/parts/kit/look.js","/remix/worlds/yarn/make.js","/remix/parts/kit/strokes.js","/remix/worlds/yarn/sound.js","/remix/worlds/yarn/knits.js","/remix/worlds/yarn/crew.js","/remix/worlds/yarn/toys.js","/remix/worlds/yarn/strand.js","/remix/worlds/yarn/studio.js","/remix/worlds/yarn/kitten.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/yarn/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
