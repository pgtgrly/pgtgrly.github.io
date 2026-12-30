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
await (["/remix/worlds/cave/scene.js","/remix/parts/kit/three.min.js","/remix/worlds/cave/page.js","/remix/worlds/cave/stage.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/cave/stone/bake.js","/remix/worlds/cave/stone/noise.js","/remix/worlds/cave/stone/wall.js","/remix/worlds/cave/stone/surface.js","/remix/worlds/cave/stone/light.js","/remix/worlds/cave/film.js","/remix/worlds/cave/lamp.js","/remix/worlds/cave/stone/columns.js","/remix/worlds/cave/fire.js","/remix/worlds/cave/layout.js","/remix/worlds/cave/tour.js","/remix/worlds/cave/writing.js","/remix/worlds/cave/pace.js","/remix/worlds/cave/aim.js","/remix/worlds/cave/fingers.js","/remix/worlds/cave/ending.js","/remix/worlds/cave/heard.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/cave/tune.js","/remix/parts/sound/score.js","/remix/worlds/cave/speed.js","/remix/worlds/cave/people/mine.js","/remix/worlds/cave/hand/sheet.js","/remix/worlds/cave/people/hands.js","/remix/worlds/cave/stone/paint.js","/remix/worlds/cave/hand/layers.js","/remix/worlds/cave/stops/name.js","/remix/worlds/cave/hand/letters.js","/remix/worlds/cave/beasts/herd.js","/remix/worlds/cave/beasts/beast.js","/remix/worlds/cave/beasts/gait.js","/remix/worlds/cave/beasts/horse.js","/remix/worlds/cave/beasts/bison.js","/remix/worlds/cave/beasts/ibex.js","/remix/worlds/cave/beasts/cat.js","/remix/worlds/cave/people/fetch.js","/remix/worlds/cave/people/botch.js","/remix/worlds/cave/stops/studio.js","/remix/worlds/cave/stops/pigments.js","/remix/parts/marks.js","/remix/worlds/cave/stops/block.js","/remix/worlds/cave/stops/skies.js","/remix/worlds/cave/stops/job.js","/remix/worlds/cave/stops/talks.js","/remix/worlds/cave/people/shadows.js","/remix/worlds/cave/stops/clay.js","/remix/worlds/cave/stops/end.js","/remix/worlds/cave/stops/between.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/cave/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
