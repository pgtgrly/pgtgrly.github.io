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
await (["/remix/worlds/kingdom/scene.js","/remix/worlds/kingdom/kingdom/works.js","/remix/parts/kit/shape.js","/remix/worlds/kingdom/kingdom/engine.js","/remix/parts/kit/three.min.js","/remix/worlds/kingdom/kingdom/colours.js","/remix/worlds/kingdom/kingdom/land.js","/remix/worlds/kingdom/kingdom/builder.js","/remix/worlds/kingdom/kingdom/bricks.js","/remix/worlds/kingdom/kingdom/map.js","/remix/worlds/kingdom/kingdom/isle-city.js","/remix/worlds/kingdom/kingdom/letters.js","/remix/worlds/kingdom/kingdom/isle-works.js","/remix/worlds/kingdom/kingdom/isle-harbour.js","/remix/worlds/kingdom/kingdom/isle-library.js","/remix/worlds/kingdom/kingdom/life.js","/remix/worlds/kingdom/kingdom/folk.js","/remix/worlds/kingdom/kingdom/yard.js","/remix/worlds/kingdom/kingdom/sea.js","/remix/worlds/kingdom/kingdom/crest.js","/remix/parts/marks.js","/remix/worlds/kingdom/kingdom/duo.js","/remix/parts/kit/mascot.js","/remix/parts/kit/geo.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/kingdom/kingdom/dragon.js","/remix/worlds/kingdom/kingdom/mine.js","/remix/worlds/kingdom/kingdom/sky.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/kingdom/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/kingdom/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
