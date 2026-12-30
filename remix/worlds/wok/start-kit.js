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
await (["/remix/worlds/wok/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/fetch.js","/remix/worlds/wok/wok/light.js","/remix/worlds/wok/wok/strands.js","/remix/worlds/wok/wok/noodles.js","/remix/worlds/wok/wok/fire.js","/remix/worlds/wok/wok/pass.js","/remix/worlds/wok/wok/lens.js","/remix/worlds/wok/wok/pan.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/worlds/wok/wok/air.js","/remix/worlds/wok/shots/list.js","/remix/worlds/wok/shots/name.js","/remix/worlds/wok/wok/bits.js","/remix/worlds/wok/wok/name.js","/remix/parts/kit/strokes.js","/remix/worlds/wok/page.js","/remix/worlds/wok/shots/egg.js","/remix/worlds/wok/wok/egg.js","/remix/worlds/wok/wok/cloth.js","/remix/worlds/wok/wok/sticks.js","/remix/worlds/wok/shots/plate.js","/remix/worlds/wok/wok/plated.js","/remix/worlds/wok/wok/ware.js","/remix/worlds/wok/shots/toss.js","/remix/worlds/wok/wok/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/wok/shots/studio.js","/remix/parts/speller.js","/remix/worlds/wok/wok/bowl.js","/remix/worlds/wok/wok/dumpling.js","/remix/parts/kit/studio.js","/remix/worlds/wok/wok/fizz.js","/remix/worlds/wok/wok/mark.js","/remix/parts/marks.js","/remix/worlds/wok/wok/steamer.js","/remix/worlds/wok/shots/talks.js","/remix/worlds/wok/wok/halfegg.js","/remix/worlds/wok/shots/writing.js","/remix/worlds/wok/shots/end.js","/remix/parts/reader.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/wok/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/wok/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
