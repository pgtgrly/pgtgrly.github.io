/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
import{leaveScene}from'/remix/parts/reader.js';
import{life,pin,root}from'./page.js';

const plain=(e)=>{
if(life.signal.aborted)return;
const restore=leaveScene('.act');
life.abort();
if(e)reportError(e);
root.classList.remove('js','lit');
for(const leaf of document.querySelectorAll('.leaf'))leaf.style.opacity='';
restore();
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
const canvas=document.querySelector('.stage');
canvas.addEventListener('webglcontextlost',()=>plain(),{signal:life.signal});
if(await surface(canvas,{depth:true})){
await sized();
try{
await (["/remix/worlds/longcount/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/longcount/state.js","/remix/parts/kit/shape.js","/remix/worlds/longcount/stone.js","/remix/worlds/longcount/carve.js","/remix/worlds/longcount/signs.js","/remix/parts/speller.js","/remix/worlds/longcount/air.js","/remix/worlds/longcount/court.js","/remix/parts/kit/geo.js","/remix/worlds/longcount/plates.js","/remix/worlds/longcount/lots.js","/remix/worlds/longcount/stage.js","/remix/parts/kit/look.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/worlds/longcount/built.js","/remix/worlds/longcount/beasts.js","/remix/parts/kit/studio.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/longcount/acts.js","/remix/worlds/longcount/seal.js","/remix/parts/marks.js","/remix/worlds/longcount/machine.js","/remix/worlds/longcount/count.js","/remix/worlds/longcount/view.js","/remix/worlds/longcount/hour.js","/remix/worlds/longcount/sight.js","/remix/worlds/longcount/hands.js","/remix/worlds/longcount/sound.js","/remix/parts/sound/page.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));
}catch(e){
plain(e);
}
}else plain();
