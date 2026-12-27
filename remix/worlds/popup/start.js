/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=(e)=>{
console.info('The book could not open, so the page is showing its words alone.',e||'');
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
(["/remix/worlds/popup/scene.js","/remix/worlds/popup/leaves.js","/remix/parts/kit/three.min.js","/remix/worlds/popup/lamp.js","/remix/worlds/popup/state.js","/remix/worlds/popup/page.js","/remix/parts/faces.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/kit/geo.js","/remix/worlds/popup/stock.js","/remix/worlds/popup/view.js","/remix/worlds/popup/desk.js","/remix/worlds/popup/paper.js","/remix/parts/kit/letters.js","/remix/parts/kit/strokes.js","/remix/worlds/popup/place.js","/remix/parts/dwell.js","/remix/worlds/popup/spreads.js","/remix/worlds/popup/first.js","/remix/worlds/popup/pop.js","/remix/worlds/popup/cut.js","/remix/parts/marks.js","/remix/worlds/popup/birds.js","/remix/worlds/popup/studio.js","/remix/worlds/popup/bomb.js","/remix/worlds/popup/blast.js","/remix/worlds/popup/dog.js","/remix/worlds/popup/carton.js","/remix/worlds/popup/fizz.js","/remix/worlds/popup/letters.js","/remix/worlds/popup/snow.js","/remix/worlds/popup/mood.js","/remix/worlds/popup/robot.js","/remix/worlds/popup/standing.js","/remix/worlds/popup/stage.js","/remix/worlds/popup/crowd.js","/remix/worlds/popup/slides.js","/remix/worlds/popup/speaker.js","/remix/worlds/popup/typewriter.js","/remix/worlds/popup/keys.js","/remix/worlds/popup/sheet.js","/remix/worlds/popup/city.js","/remix/worlds/popup/turning.js","/remix/worlds/popup/noise.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/popup/tune.js","/remix/parts/sound/score.js","/remix/worlds/popup/print.js","/remix/parts/kit/studio.js","/remix/worlds/popup/more.js","/remix/worlds/popup/hands.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch(plain);
};
if(able())go();
else plain();
