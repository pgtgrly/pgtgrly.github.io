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
await (["/remix/worlds/town/scene.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/reader.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/kit/geo.js","/remix/worlds/town/town/make.js","/remix/worlds/town/town/spare.js","/remix/worlds/town/town/plan.js","/remix/parts/kit/strokes.js","/remix/worlds/town/town/hours.js","/remix/worlds/town/town/homes.js","/remix/worlds/town/town/ground.js","/remix/worlds/town/town/name.js","/remix/worlds/town/town/blocks.js","/remix/worlds/town/town/trees.js","/remix/parts/kit/nature.js","/remix/worlds/town/town/boards.js","/remix/worlds/town/town/stand.js","/remix/worlds/town/town/studio.js","/remix/parts/kit/studio.js","/remix/parts/speller.js","/remix/worlds/town/town/places.js","/remix/worlds/town/town/sights.js","/remix/worlds/town/town/traffic.js","/remix/worlds/town/town/life.js","/remix/worlds/town/town/people.js","/remix/parts/kit/life.js","/remix/worlds/town/town/cows.js","/remix/worlds/town/town/cricket.js","/remix/worlds/town/town/sky.js","/remix/worlds/town/town/rooms.js","/remix/worlds/town/town/sound.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/town/tune.js","/remix/parts/sound/score.js","/remix/worlds/town/town/letters.js","/remix/parts/faces.js","/remix/parts/marks.js","/remix/worlds/town/town/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/town/town/odd.js","/remix/worlds/town/town/bang.js","/remix/worlds/town/town/touch.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/town/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
