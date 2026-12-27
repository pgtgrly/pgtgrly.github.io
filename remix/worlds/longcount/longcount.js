/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{pin,root}from'./page.js';

const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2'),
ok=gl&&gl.getExtension('EXT_color_buffer_float');
gl?.getExtension('WEBGL_lose_context')?.loseContext();
return!!ok;
}catch{
return false;
}
};
const plain=(e)=>{
if(e)reportError(e);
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
const breath=()=>
new Promise((go)=>{
requestAnimationFrame(()=>setTimeout(go));
setTimeout(go,250);
});
if(able()){
await sized();
await breath();
try{
await (["/remix/worlds/longcount/scene.js","/remix/worlds/longcount/state.js","/remix/parts/kit/shape.js","/remix/worlds/longcount/stone.js","/remix/worlds/longcount/carve.js","/remix/worlds/longcount/signs.js","/remix/worlds/longcount/air.js","/remix/worlds/longcount/court.js","/remix/parts/kit/geo.js","/remix/worlds/longcount/plates.js","/remix/worlds/longcount/lots.js","/remix/worlds/longcount/stage.js","/remix/parts/kit/look.js","/remix/worlds/longcount/built.js","/remix/worlds/longcount/beasts.js","/remix/parts/kit/studio.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/longcount/acts.js","/remix/worlds/longcount/machine.js","/remix/worlds/longcount/count.js","/remix/worlds/longcount/view.js","/remix/worlds/longcount/hour.js","/remix/worlds/longcount/sight.js","/remix/worlds/longcount/hands.js","/remix/worlds/longcount/sound.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));
}catch(e){
plain(e);
}
}else plain();
