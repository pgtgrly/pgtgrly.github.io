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
await (["/remix/worlds/wok/scene.js","/remix/parts/kit/three.min.js","/remix/worlds/wok/wok/light.js","/remix/worlds/wok/wok/strands.js","/remix/worlds/wok/wok/noodles.js","/remix/worlds/wok/wok/fire.js","/remix/worlds/wok/wok/pass.js","/remix/worlds/wok/wok/lens.js","/remix/worlds/wok/wok/pan.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/worlds/wok/wok/air.js","/remix/worlds/wok/shots/list.js","/remix/worlds/wok/shots/name.js","/remix/worlds/wok/wok/bits.js","/remix/worlds/wok/wok/name.js","/remix/parts/kit/strokes.js","/remix/worlds/wok/page.js","/remix/worlds/wok/shots/egg.js","/remix/worlds/wok/wok/egg.js","/remix/worlds/wok/wok/cloth.js","/remix/worlds/wok/wok/sticks.js","/remix/worlds/wok/shots/plate.js","/remix/worlds/wok/wok/plated.js","/remix/worlds/wok/wok/ware.js","/remix/worlds/wok/shots/toss.js","/remix/worlds/wok/wok/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/wok/shots/studio.js","/remix/worlds/wok/wok/bowl.js","/remix/worlds/wok/wok/dumpling.js","/remix/parts/kit/studio.js","/remix/worlds/wok/wok/fizz.js","/remix/worlds/wok/wok/mark.js","/remix/parts/marks.js","/remix/worlds/wok/wok/steamer.js","/remix/worlds/wok/shots/talks.js","/remix/worlds/wok/wok/halfegg.js","/remix/worlds/wok/shots/writing.js","/remix/worlds/wok/shots/end.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/wok/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/wok/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
