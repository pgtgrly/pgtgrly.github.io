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
await (["/remix/worlds/groove/scene.js","/remix/worlds/groove/gpu.js","/remix/worlds/groove/crate.js","/remix/parts/marks.js","/remix/worlds/groove/bake.js","/remix/worlds/groove/letters.js","/remix/worlds/groove/sizes.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/groove/ride.js","/remix/worlds/groove/look/crate.js","/remix/worlds/groove/crew.js","/remix/worlds/groove/cut.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/groove/tune.js","/remix/parts/sound/score.js","/remix/worlds/groove/hands.js","/remix/worlds/groove/motes.js","/remix/worlds/groove/pace.js","/remix/worlds/groove/page.js","/remix/worlds/groove/sights.js","/remix/worlds/groove/film.js","/remix/worlds/groove/look/lens.js","/remix/worlds/groove/look/scene.js","/remix/worlds/groove/look/common.js","/remix/worlds/groove/look/label.js","/remix/worlds/groove/look/vinyl.js","/remix/worlds/groove/look/deck.js","/remix/worlds/groove/look/wall.js","/remix/worlds/groove/look/weather.js","/remix/worlds/groove/look/gem.js","/remix/worlds/groove/look/canyon.js","/remix/worlds/groove/sleeve.js","/remix/worlds/groove/look/sleeve.js","/remix/worlds/groove/stand.js","/remix/worlds/groove/look/room.js","/remix/worlds/groove/look/crew.js","/remix/parts/kit/mascot-sdf.js","/remix/worlds/groove/look/things.js","/remix/worlds/groove/tape.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/groove/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
