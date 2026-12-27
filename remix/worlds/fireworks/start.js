/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=(e)=>{
console.info('The display could not start, so the page is showing its words alone.',e||'');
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
(["/remix/worlds/fireworks/scene.js","/remix/worlds/fireworks/state.js","/remix/worlds/fireworks/crowd.js","/remix/parts/kit/shape.js","/remix/worlds/fireworks/figures.js","/remix/worlds/fireworks/land.js","/remix/worlds/fireworks/heads.js","/remix/worlds/fireworks/limbs.js","/remix/worlds/fireworks/page.js","/remix/worlds/fireworks/sky.js","/remix/worlds/fireworks/stars.js","/remix/worlds/fireworks/city.js","/remix/worlds/fireworks/meshes.js","/remix/worlds/fireworks/puppet.js","/remix/worlds/fireworks/bits.js","/remix/worlds/fireworks/ground.js","/remix/worlds/fireworks/streets.js","/remix/worlds/fireworks/sights.js","/remix/worlds/fireworks/barges.js","/remix/worlds/fireworks/quay.js","/remix/worlds/fireworks/boats.js","/remix/worlds/fireworks/lots.js","/remix/worlds/fireworks/thin.js","/remix/worlds/fireworks/show.js","/remix/worlds/fireworks/writing.js","/remix/parts/kit/strokes.js","/remix/worlds/fireworks/letters.js","/remix/worlds/fireworks/lances.js","/remix/worlds/fireworks/studio.js","/remix/worlds/fireworks/pictures.js","/remix/parts/marks.js","/remix/worlds/fireworks/programme.js","/remix/worlds/fireworks/pieces.js","/remix/worlds/fireworks/raft.js","/remix/worlds/fireworks/acting.js","/remix/worlds/fireworks/dog.js","/remix/worlds/fireworks/robot.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/fireworks/tune.js","/remix/parts/sound/score.js","/remix/worlds/fireworks/plan.js","/remix/worlds/fireworks/places.js","/remix/worlds/fireworks/walk.js","/remix/worlds/fireworks/moment.js","/remix/worlds/fireworks/fuse.js","/remix/worlds/fireworks/glass.js","/remix/worlds/fireworks/sparkler.js","/remix/worlds/fireworks/stills.js","/remix/worlds/fireworks/hands.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch(plain);
};
if(able())go();
else plain();
