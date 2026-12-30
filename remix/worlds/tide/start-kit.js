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
await (["/remix/worlds/tide/scene.js","/remix/parts/reader.js","/remix/worlds/tide/windows.js","/remix/parts/kit/three.min.js","/remix/parts/marks.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/parts/speller.js","/remix/parts/kit/world.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/worlds/tide/time.js","/remix/worlds/tide/land.js","/remix/parts/kit/strokes.js","/remix/parts/kit/letters.js","/remix/parts/kit/studio.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/tide/plots.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/tide/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
