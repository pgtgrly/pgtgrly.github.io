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
await (["/remix/worlds/crontab/scene.js","/remix/worlds/crontab/jobs/stage.js","/remix/parts/kit/shape.js","/remix/parts/kit/geo.js","/remix/parts/kit/three.min.js","/remix/worlds/crontab/crew/botch.js","/remix/worlds/crontab/crew/tin.js","/remix/worlds/crontab/parts/dolls.js","/remix/worlds/crontab/parts/shapes.js","/remix/worlds/crontab/crew/fetch.js","/remix/worlds/crontab/clock/it.js","/remix/worlds/crontab/clock/name.js","/remix/worlds/crontab/parts/slab.js","/remix/worlds/crontab/clock/places.js","/remix/worlds/crontab/clock/page.js","/remix/worlds/crontab/clock/stuffs.js","/remix/worlds/crontab/clock/workshop.js","/remix/parts/kit/look.js","/remix/worlds/crontab/parts/enamel.js","/remix/parts/kit/strokes.js","/remix/worlds/crontab/clock/works.js","/remix/worlds/crontab/parts/wheels.js","/remix/worlds/crontab/clock/sound.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/crontab/tune.js","/remix/parts/sound/score.js","/remix/worlds/crontab/clock/time.js","/remix/worlds/crontab/jobs/set.js","/remix/parts/kit/studio.js","/remix/worlds/crontab/clock/rooms.js","/remix/worlds/crontab/clock/cloths.js","/remix/worlds/crontab/clock/doors.js","/remix/worlds/crontab/clock/dials.js","/remix/worlds/crontab/clock/full.js","/remix/worlds/crontab/jobs/props.js","/remix/parts/kit/nature.js","/remix/worlds/crontab/jobs/letters.js","/remix/worlds/crontab/jobs/signs.js","/remix/parts/marks.js","/remix/worlds/crontab/jobs/cut.js","/remix/worlds/crontab/clock/case.js","/remix/worlds/crontab/clock/hands.js","/remix/worlds/crontab/clock/roof.js","/remix/worlds/crontab/clock/step.js","/remix/worlds/crontab/jobs/tinkerer.js","/remix/worlds/crontab/jobs/speaker.js","/remix/worlds/crontab/jobs/writer.js","/remix/worlds/crontab/jobs/post.js","/remix/worlds/crontab/clock/daylight.js","/remix/worlds/crontab/clock/moon.js","/remix/worlds/crontab/clock/tour.js","/remix/worlds/crontab/clock/words.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/crontab/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
