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
await (["/remix/worlds/petrichor/scene.js","/remix/parts/kit/shape.js","/remix/worlds/petrichor/plan.js","/remix/parts/kit/strokes.js","/remix/worlds/petrichor/pictures.js","/remix/worlds/petrichor/court.js","/remix/worlds/petrichor/gpu.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/petrichor/stone.js","/remix/worlds/petrichor/floor.js","/remix/worlds/petrichor/water.js","/remix/worlds/petrichor/light.js","/remix/worlds/petrichor/sand.js","/remix/worlds/petrichor/things.js","/remix/worlds/petrichor/drawings.js","/remix/worlds/petrichor/gauge.js","/remix/parts/marks.js","/remix/worlds/petrichor/hands.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/petrichor/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/petrichor/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
