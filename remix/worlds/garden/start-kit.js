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
await (["/remix/worlds/garden/scene.js","/remix/parts/reader.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/nature.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/kit/geo.js","/remix/worlds/garden/world.js","/remix/worlds/garden/sand.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/garden/tune.js","/remix/parts/sound/score.js","/remix/worlds/garden/view.js","/remix/worlds/garden/year.js","/remix/worlds/garden/page.js","/remix/worlds/garden/plan.js","/remix/worlds/garden/raking.js","/remix/parts/kit/strokes.js","/remix/worlds/garden/things/stones.js","/remix/worlds/garden/things/paper.js","/remix/worlds/garden/hand.js","/remix/worlds/garden/things/surfaces.js","/remix/worlds/garden/things/seat.js","/remix/worlds/garden/things/fireflies.js","/remix/worlds/garden/things/litter.js","/remix/worlds/garden/things/trees.js","/remix/worlds/garden/crew/gardeners.js","/remix/worlds/garden/crew/botch.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/garden/crew/pottery.js","/remix/worlds/garden/crew/poses.js","/remix/worlds/garden/crew/fetch.js","/remix/worlds/garden/crew/mess.js","/remix/worlds/garden/crew/sled.js","/remix/worlds/garden/things/rakes.js","/remix/worlds/garden/crew/tool.js","/remix/worlds/garden/crew/walker.js","/remix/worlds/garden/stops/name.js","/remix/worlds/garden/stops/strip.js","/remix/worlds/garden/stops/pond.js","/remix/worlds/garden/pond/boards.js","/remix/worlds/garden/pond/plants.js","/remix/worlds/garden/pond/bank.js","/remix/worlds/garden/pond/water.js","/remix/worlds/garden/crew/moves.js","/remix/worlds/garden/stops/talks.js","/remix/worlds/garden/stops/studio.js","/remix/worlds/garden/stops/writing.js","/remix/worlds/garden/stops/hello.js","/remix/worlds/garden/pond/pond.js","/remix/worlds/garden/pond/heron.js","/remix/parts/kit/life.js","/remix/worlds/garden/pond/koi.js","/remix/worlds/garden/pond/spout.js","/remix/worlds/garden/studio/studio.js","/remix/parts/speller.js","/remix/worlds/garden/studio/fizz.js","/remix/worlds/garden/studio/leaves.js","/remix/parts/marks.js","/remix/worlds/garden/studio/letters.js","/remix/parts/faces.js","/remix/worlds/garden/studio/stone.js","/remix/parts/kit/studio.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/garden/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
