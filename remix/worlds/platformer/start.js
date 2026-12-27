/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>{
root.classList.remove('js','lit');
};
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
const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
(["/remix/worlds/platformer/scene.js","/remix/worlds/platformer/state.js","/remix/worlds/platformer/pen.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/worlds/platformer/hand.js","/remix/worlds/platformer/page.js","/remix/parts/faces.js","/remix/worlds/platformer/stage.js","/remix/parts/kit/look.js","/remix/worlds/platformer/desk.js","/remix/worlds/platformer/daylight.js","/remix/parts/kit/geo.js","/remix/worlds/platformer/surfaces.js","/remix/worlds/platformer/litter.js","/remix/worlds/platformer/stationery.js","/remix/worlds/platformer/level.js","/remix/worlds/platformer/route.js","/remix/worlds/platformer/name.js","/remix/worlds/platformer/name-shading.js","/remix/worlds/platformer/name-houses.js","/remix/worlds/platformer/name-street.js","/remix/worlds/platformer/name-life.js","/remix/worlds/platformer/name-way.js","/remix/worlds/platformer/noise.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/platformer/tune.js","/remix/parts/sound/score.js","/remix/worlds/platformer/block.js","/remix/worlds/platformer/zones.js","/remix/worlds/platformer/metal.js","/remix/worlds/platformer/bio.js","/remix/worlds/platformer/planks.js","/remix/worlds/platformer/coffee.js","/remix/worlds/platformer/cup.js","/remix/worlds/platformer/studio.js","/remix/worlds/platformer/badge.js","/remix/worlds/platformer/bomb.js","/remix/worlds/platformer/fuse.js","/remix/worlds/platformer/phone.js","/remix/worlds/platformer/letters.js","/remix/worlds/platformer/screen.js","/remix/worlds/platformer/sketch.js","/remix/parts/marks.js","/remix/worlds/platformer/pad.js","/remix/worlds/platformer/loose.js","/remix/worlds/platformer/figure.js","/remix/worlds/platformer/studio-way.js","/remix/worlds/platformer/job.js","/remix/worlds/platformer/keyboard.js","/remix/worlds/platformer/slides.js","/remix/worlds/platformer/light-box.js","/remix/worlds/platformer/talks.js","/remix/worlds/platformer/job-way.js","/remix/worlds/platformer/pages.js","/remix/worlds/platformer/sheets.js","/remix/worlds/platformer/pages-way.js","/remix/worlds/platformer/doodles.js","/remix/worlds/platformer/end.js","/remix/worlds/platformer/mug.js","/remix/worlds/platformer/botch.js","/remix/worlds/platformer/scarf.js","/remix/worlds/platformer/botch-moves.js","/remix/worlds/platformer/fetch.js","/remix/worlds/platformer/view.js","/remix/worlds/platformer/writing.js","/remix/worlds/platformer/clocks.js","/remix/worlds/platformer/moment.js","/remix/worlds/platformer/scrolling.js","/remix/worlds/platformer/runner.js","/remix/worlds/platformer/auto.js","/remix/worlds/platformer/play.js","/remix/worlds/platformer/lines.js","/remix/worlds/platformer/dog.js","/remix/worlds/platformer/trail.js","/remix/worlds/platformer/errands.js","/remix/worlds/platformer/gone.js","/remix/worlds/platformer/eraser.js","/remix/worlds/platformer/blast.js","/remix/worlds/platformer/pencil.js","/remix/worlds/platformer/listen.js","/remix/worlds/platformer/hands.js","/remix/worlds/platformer/pointer.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch(plain);
};
if(able())go();
else plain();
