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
await (["/remix/worlds/taper/scene.js","/remix/worlds/taper/aside.js","/remix/worlds/taper/hands.js","/remix/parts/kit/three.min.js","/remix/worlds/taper/wax/matter.js","/remix/worlds/taper/light.js","/remix/worlds/taper/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/taper/tune.js","/remix/parts/sound/score.js","/remix/worlds/taper/world.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/worlds/taper/breath.js","/remix/worlds/taper/smoke.js","/remix/worlds/taper/eye.js","/remix/worlds/taper/flame.js","/remix/worlds/taper/pins.js","/remix/worlds/taper/places/apps.js","/remix/worlds/taper/mould.js","/remix/parts/marks.js","/remix/worlds/taper/stuff.js","/remix/worlds/taper/places/place.js","/remix/worlds/taper/places/comb.js","/remix/worlds/taper/places/end.js","/remix/worlds/taper/places/name.js","/remix/worlds/taper/wax/glyph.js","/remix/parts/kit/strokes.js","/remix/worlds/taper/places/pile.js","/remix/worlds/taper/seal.js","/remix/worlds/taper/places/studio.js","/remix/worlds/taper/drops.js","/remix/worlds/taper/puppet.js","/remix/worlds/taper/places/talks.js","/remix/worlds/taper/river.js","/remix/worlds/taper/wax/spill.js","/remix/worlds/taper/wax/skin.js","/remix/worlds/taper/wax/volume.js","/remix/worlds/taper/room.js","/remix/worlds/taper/steps.js","/remix/worlds/taper/wood.js","/remix/worlds/taper/timeline.js","/remix/worlds/taper/wax/foundry.js","/remix/worlds/taper/wax/kinds.js","/remix/worlds/taper/wax/candle.js","/remix/worlds/taper/wax/figure.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/taper/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
