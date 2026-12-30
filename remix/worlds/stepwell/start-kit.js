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
await (["/remix/worlds/stepwell/scene.js","/remix/worlds/stepwell/kite.js","/remix/parts/kit/three.min.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/parts/marks.js","/remix/parts/kit/world.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/reader.js","/remix/parts/kit/nature.js","/remix/parts/kit/life.js","/remix/worlds/stepwell/well.js","/remix/parts/kit/strokes.js","/remix/worlds/stepwell/lighter.js","/remix/worlds/stepwell/land.js","/remix/worlds/stepwell/gallery.js","/remix/worlds/stepwell/folk.js","/remix/worlds/stepwell/langur.js","/remix/worlds/stepwell/bombs.js","/remix/parts/kit/studio.js","/remix/worlds/stepwell/inks.js","/remix/worlds/stepwell/pours.js","/remix/worlds/stepwell/falls.js","/remix/worlds/stepwell/lamps.js","/remix/worlds/stepwell/monsoon.js","/remix/worlds/stepwell/words-in-clay.js","/remix/parts/kit/letters.js","/remix/worlds/stepwell/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/speller.js","/remix/worlds/stepwell/garland.js","/remix/worlds/stepwell/under.js","/remix/worlds/stepwell/night.js","/remix/worlds/stepwell/year.js","/remix/parts/dwell.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/stepwell/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
