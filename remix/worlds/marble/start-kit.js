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
await (["/remix/worlds/marble/scene.js","/remix/parts/kit/world.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/parts/faces.js","/remix/worlds/marble/tune.js","/remix/parts/sound/score.js","/remix/worlds/marble/shared.js","/remix/parts/kit/geo.js","/remix/worlds/marble/run/track.js","/remix/worlds/marble/run/lay.js","/remix/worlds/marble/run/letters.js","/remix/worlds/marble/run/mini.js","/remix/worlds/marble/run/rails.js","/remix/worlds/marble/run/marbles.js","/remix/worlds/marble/run/glass.js","/remix/worlds/marble/run/loose.js","/remix/worlds/marble/room/stuff.js","/remix/worlds/marble/room/tools.js","/remix/worlds/marble/room/wall.js","/remix/worlds/marble/room/workshop.js","/remix/worlds/marble/stops/gate.js","/remix/worlds/marble/stops/post.js","/remix/worlds/marble/stops/shelf.js","/remix/worlds/marble/stops/word.js","/remix/worlds/marble/stops/bells.js","/remix/worlds/marble/stops/bomb.js","/remix/parts/kit/studio.js","/remix/worlds/marble/stops/smoke.js","/remix/worlds/marble/stops/board.js","/remix/parts/marks.js","/remix/worlds/marble/stops/showing.js","/remix/worlds/marble/stops/wheel.js","/remix/worlds/marble/stops/beams.js","/remix/worlds/marble/stops/funnel.js","/remix/worlds/marble/stops/lift.js","/remix/worlds/marble/crew/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/marble/crew/botch.js","/remix/worlds/marble/crew/wood.js","/remix/worlds/marble/crew/fetch.js","/remix/worlds/marble/view/camera.js","/remix/worlds/marble/view/signs.js","/remix/worlds/marble/play.js","/remix/parts/dwell.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/marble/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
