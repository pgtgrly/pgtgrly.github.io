/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{lowPower,surface}from'/remix/parts/surface.js';
const root=document.documentElement,
plain=()=>{
root.classList.remove('js','lit');
window.loading?.done();
};


async function able(){
const canvas=document.querySelector('canvas[data-gl]')??document.querySelector('canvas');

if(lowPower&&canvas?.hasAttribute('data-poster'))return false;
const settings=new Set((canvas?.dataset.gl||'').split(' '));
const q=new URLSearchParams(location.search);
return surface(canvas,{
depth:!settings.has('flat'),
antialias:settings.has('smooth'),
alpha:settings.has('alpha'),
colour:'half',
preserveDrawingBuffer:settings.has('keep')||(settings.has('photo')&&(q.has('u')||q.has('still'))),
});
}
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
await sized();
if(await able()){
await (["/remix/worlds/atlas/scene.js","/remix/worlds/atlas/state.js","/remix/worlds/atlas/atlas/plan.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/atlas/atlas/pen.js","/remix/parts/speller.js","/remix/worlds/atlas/atoll.js","/remix/parts/marks.js","/remix/worlds/atlas/stage.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/atlas/atlas/gl.js","/remix/worlds/atlas/atlas/print.js","/remix/worlds/atlas/atlas/calm.js","/remix/worlds/atlas/atlas/stamps.js","/remix/worlds/atlas/atlas/crew.js","/remix/worlds/atlas/atlas/sound.js","/remix/parts/sound/page.js","/remix/worlds/atlas/land.js","/remix/worlds/atlas/printing.js","/remix/worlds/atlas/life.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/atlas/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
