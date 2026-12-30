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
await (["/remix/worlds/kingdom/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/shape.js","/remix/worlds/kingdom/kingdom/engine.js","/remix/parts/kit/three.min.js","/remix/worlds/kingdom/kingdom/land.js","/remix/worlds/kingdom/kingdom/builder.js","/remix/worlds/kingdom/kingdom/bricks.js","/remix/worlds/kingdom/kingdom/map.js","/remix/worlds/kingdom/kingdom/isle-city.js","/remix/worlds/kingdom/kingdom/letters.js","/remix/worlds/kingdom/kingdom/isle-works.js","/remix/worlds/kingdom/kingdom/isle-harbour.js","/remix/worlds/kingdom/kingdom/isle-library.js","/remix/worlds/kingdom/kingdom/life.js","/remix/worlds/kingdom/kingdom/colours.js","/remix/worlds/kingdom/kingdom/folk.js","/remix/worlds/kingdom/kingdom/yard.js","/remix/worlds/kingdom/kingdom/sea.js","/remix/worlds/kingdom/kingdom/works.js","/remix/worlds/kingdom/kingdom/crest.js","/remix/parts/marks.js","/remix/worlds/kingdom/kingdom/workshop.js","/remix/worlds/kingdom/kingdom/duo.js","/remix/parts/kit/mascot.js","/remix/parts/kit/geo.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/kingdom/kingdom/dragon.js","/remix/worlds/kingdom/kingdom/mine.js","/remix/worlds/kingdom/kingdom/sky.js","/remix/parts/reader.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/kingdom/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/kingdom/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
