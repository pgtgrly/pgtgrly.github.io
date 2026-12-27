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
const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
(["/remix/worlds/scope/scene.js","/remix/worlds/scope/moment.js","/remix/worlds/scope/page.js","/remix/worlds/scope/state.js","/remix/worlds/scope/tuner.js","/remix/worlds/scope/box.js","/remix/worlds/scope/tube.js","/remix/parts/kit/three.min.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/worlds/scope/front.js","/remix/parts/kit/geo.js","/remix/worlds/scope/turned.js","/remix/worlds/scope/engraving.js","/remix/worlds/scope/signal.js","/remix/parts/kit/strokes.js","/remix/worlds/scope/small.js","/remix/worlds/scope/knobs.js","/remix/worlds/scope/paint.js","/remix/worlds/scope/phosphor.js","/remix/worlds/scope/touch.js","/remix/worlds/scope/dials.js","/remix/worlds/scope/noise.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/scope/tune.js","/remix/parts/sound/score.js","/remix/worlds/scope/beam.js","/remix/worlds/scope/writing.js","/remix/worlds/scope/sweep.js","/remix/worlds/scope/curves.js","/remix/worlds/scope/figures.js","/remix/worlds/scope/coil.js","/remix/worlds/scope/studio.js","/remix/parts/marks.js","/remix/worlds/scope/bomb.js","/remix/worlds/scope/botch.js","/remix/worlds/scope/fetch.js","/remix/worlds/scope/fizz.js","/remix/worlds/scope/tiles.js","/remix/worlds/scope/story.js","/remix/worlds/scope/radar.js","/remix/worlds/scope/wave.js","/remix/worlds/scope/play.js","/remix/worlds/scope/tennis.js","/remix/worlds/scope/heard.js","/remix/worlds/scope/plan.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch(plain);
};
if(able())go();
else plain();
