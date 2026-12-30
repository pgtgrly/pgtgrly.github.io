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
await (["/remix/worlds/instant/scene.js","/remix/parts/visible.js","/remix/worlds/instant/instant/gl.js","/remix/worlds/instant/instant/light.js","/remix/worlds/instant/instant/things.js","/remix/worlds/instant/instant/blast.js","/remix/parts/kit/mascot-sdf.js","/remix/worlds/instant/instant/drops.js","/remix/worlds/instant/instant/name.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/instant/instant/second.js","/remix/worlds/instant/instant/tiles.js","/remix/parts/marks.js","/remix/parts/faces.js","/remix/parts/dwell.js","/remix/parts/reader.js","/remix/worlds/instant/instant/sound.js","/remix/parts/sound/page.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/instant/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
