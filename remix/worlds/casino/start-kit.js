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
await (["/remix/worlds/casino/scene.js","/remix/parts/sound/button.js","/remix/parts/visible.js","/remix/parts/sound/page.js","/remix/parts/kit/three.min.js","/remix/parts/dwell.js","/remix/parts/kit/world.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/reader.js","/remix/parts/kit/geo.js","/remix/worlds/casino/mats.js","/remix/parts/kit/studio.js","/remix/worlds/casino/nap.js","/remix/worlds/casino/chips.js","/remix/parts/kit/strokes.js","/remix/worlds/casino/body.js","/remix/worlds/casino/stuff.js","/remix/parts/speller.js","/remix/parts/faces.js","/remix/parts/marks.js","/remix/worlds/casino/wheel.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/kit/nature.js","/remix/worlds/casino/ledger.js","/remix/worlds/casino/print.js","/remix/worlds/casino/cards.js","/remix/worlds/casino/art.js","/remix/worlds/casino/end.js","/remix/worlds/casino/play.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/casino/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
