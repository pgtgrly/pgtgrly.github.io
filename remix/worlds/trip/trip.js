/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{root,pin}from'./page.js';

const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2'),
ok=
gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
gl?.getExtension('WEBGL_lose_context')?.loseContext();
return!!ok;
}catch{
return false;
}
};
const plain=(e)=>{
if(e)console.error(e);
root.classList.remove('js','lit');
if(pin!=null)document.title+=' ready';
};
const sized=()=>
new Promise((go)=>{
const f=()=>{
if(innerWidth&&innerHeight){
removeEventListener('resize',f);
go();
}
};
addEventListener('resize',f);
f();
});
if(able()){
await sized();
try{
await (["/remix/worlds/trip/scene.js","/remix/worlds/trip/state.js","/remix/parts/kit/shape.js","/remix/worlds/trip/skin.js","/remix/worlds/trip/light.js","/remix/worlds/trip/type.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/trip/tune.js","/remix/parts/sound/score.js","/remix/worlds/trip/stage.js","/remix/parts/kit/look.js","/remix/worlds/trip/set/room.js","/remix/parts/kit/geo.js","/remix/worlds/trip/set/lettering.js","/remix/worlds/trip/set/shell.js","/remix/worlds/trip/set/blocks.js","/remix/worlds/trip/set/drapes.js","/remix/worlds/trip/set/seat.js","/remix/worlds/trip/set/table.js","/remix/worlds/trip/set/shelf.js","/remix/worlds/trip/set/fuse.js","/remix/parts/kit/studio.js","/remix/worlds/trip/set/tiles.js","/remix/worlds/trip/set/plant.js","/remix/worlds/trip/set/solids.js","/remix/worlds/trip/set/plan.js","/remix/worlds/trip/face.js","/remix/worlds/trip/trail.js","/remix/worlds/trip/things.js","/remix/worlds/trip/moods.js","/remix/worlds/trip/gaze.js","/remix/worlds/trip/camera.js","/remix/worlds/trip/bang.js","/remix/worlds/trip/curtains.js","/remix/worlds/trip/letters.js","/remix/worlds/trip/crew/company.js","/remix/worlds/trip/crew/telly.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/trip/crew/wear.js","/remix/worlds/trip/crew/pouf.js","/remix/worlds/trip/crew/picture.js","/remix/parts/marks.js","/remix/worlds/trip/hands.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));
}catch(e){
plain(e);
}
}else plain();
