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
await (["/remix/worlds/fossil/scene.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/faces.js","/remix/worlds/fossil/fossil/stage.js","/remix/worlds/fossil/fossil/ground.js","/remix/parts/kit/geo.js","/remix/worlds/fossil/fossil/look.js","/remix/worlds/fossil/fossil/state.js","/remix/worlds/fossil/fossil/doings.js","/remix/worlds/fossil/fossil/plan.js","/remix/worlds/fossil/fossil/walker.js","/remix/worlds/fossil/fossil/bones.js","/remix/worlds/fossil/fossil/finds.js","/remix/worlds/fossil/fossil/name.js","/remix/worlds/fossil/fossil/tools.js","/remix/parts/kit/studio.js","/remix/worlds/fossil/fossil/letters.js","/remix/worlds/fossil/fossil/hands.js","/remix/worlds/fossil/fossil/sound.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/fossil/tune.js","/remix/parts/sound/score.js","/remix/worlds/fossil/fossil/studio.js","/remix/worlds/fossil/fossil/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/fossil/fossil/botch.js","/remix/worlds/fossil/fossil/dog.js","/remix/worlds/fossil/fossil/moves.js","/remix/worlds/fossil/fossil/beasts.js","/remix/worlds/fossil/fossil/tiles.js","/remix/parts/marks.js","/remix/worlds/fossil/fossil/frame.js","/remix/worlds/fossil/fossil/wind.js","/remix/worlds/fossil/fossil/beetle.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/fossil/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
