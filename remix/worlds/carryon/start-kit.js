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
await (["/remix/worlds/carryon/scene.js","/remix/worlds/carryon/belt.js","/remix/worlds/carryon/day.js","/remix/worlds/carryon/gpu.js","/remix/worlds/carryon/matter.js","/remix/parts/faces.js","/remix/worlds/carryon/forge.js","/remix/worlds/carryon/hands.js","/remix/worlds/carryon/ray.js","/remix/worlds/carryon/show.js","/remix/worlds/carryon/bags.js","/remix/worlds/carryon/pack.js","/remix/worlds/carryon/things/desk.js","/remix/worlds/carryon/things/dress.js","/remix/worlds/carryon/things/play.js","/remix/worlds/carryon/things/table.js","/remix/worlds/carryon/things/wash.js","/remix/worlds/carryon/things/cases.js","/remix/worlds/carryon/things/duo.js","/remix/worlds/carryon/things/trip.js","/remix/worlds/carryon/things/read.js","/remix/worlds/carryon/things/letters.js","/remix/worlds/carryon/things/studio.js","/remix/parts/marks.js","/remix/worlds/carryon/things/work.js","/remix/worlds/carryon/says.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/carryon/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/carryon/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
