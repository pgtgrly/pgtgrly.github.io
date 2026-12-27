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
await (["/remix/worlds/cave/scene.js","/remix/parts/kit/three.min.js","/remix/worlds/cave/page.js","/remix/worlds/cave/stage.js","/remix/worlds/cave/stone/bake.js","/remix/worlds/cave/stone/noise.js","/remix/worlds/cave/stone/wall.js","/remix/worlds/cave/stone/surface.js","/remix/worlds/cave/stone/light.js","/remix/worlds/cave/film.js","/remix/worlds/cave/lamp.js","/remix/worlds/cave/stone/columns.js","/remix/worlds/cave/fire.js","/remix/worlds/cave/layout.js","/remix/worlds/cave/tour.js","/remix/worlds/cave/writing.js","/remix/worlds/cave/pace.js","/remix/worlds/cave/aim.js","/remix/worlds/cave/fingers.js","/remix/worlds/cave/ending.js","/remix/worlds/cave/heard.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/cave/tune.js","/remix/parts/sound/score.js","/remix/worlds/cave/speed.js","/remix/worlds/cave/people/mine.js","/remix/worlds/cave/hand/sheet.js","/remix/worlds/cave/people/hands.js","/remix/worlds/cave/stone/paint.js","/remix/worlds/cave/stops/name.js","/remix/worlds/cave/hand/letters.js","/remix/worlds/cave/beasts/herd.js","/remix/worlds/cave/beasts/beast.js","/remix/worlds/cave/beasts/gait.js","/remix/worlds/cave/beasts/horse.js","/remix/worlds/cave/beasts/bison.js","/remix/worlds/cave/beasts/ibex.js","/remix/worlds/cave/beasts/cat.js","/remix/worlds/cave/people/fetch.js","/remix/worlds/cave/people/botch.js","/remix/worlds/cave/stops/studio.js","/remix/parts/marks.js","/remix/worlds/cave/stops/job.js","/remix/worlds/cave/stops/talks.js","/remix/worlds/cave/people/shadows.js","/remix/worlds/cave/stops/clay.js","/remix/worlds/cave/stops/end.js","/remix/worlds/cave/stops/between.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/cave/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
