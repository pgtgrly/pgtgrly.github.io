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
await (["/remix/worlds/exhibit/scene.js","/remix/parts/visible.js","/remix/parts/reader.js","/remix/worlds/exhibit/exhibit/gl.js","/remix/worlds/exhibit/exhibit/paint.js","/remix/worlds/exhibit/exhibit/clay.js","/remix/worlds/exhibit/exhibit/players.js","/remix/worlds/exhibit/exhibit/cast.js","/remix/worlds/exhibit/exhibit/sewing.js","/remix/worlds/exhibit/exhibit/cast-one.js","/remix/worlds/exhibit/exhibit/workshop.js","/remix/worlds/exhibit/exhibit/hallpaint.js","/remix/worlds/exhibit/exhibit/glass.js","/remix/worlds/exhibit/exhibit/mason.js","/remix/worlds/exhibit/exhibit/halls.js","/remix/worlds/exhibit/exhibit/rooms.js","/remix/parts/faces.js","/remix/worlds/exhibit/exhibit/trim.js","/remix/worlds/exhibit/exhibit/glasshouse.js","/remix/worlds/exhibit/exhibit/props.js","/remix/worlds/exhibit/exhibit/desk.js","/remix/worlds/exhibit/exhibit/greenroom.js","/remix/worlds/exhibit/exhibit/round.js","/remix/worlds/exhibit/exhibit/enamel.js","/remix/parts/marks.js","/remix/worlds/exhibit/exhibit/crew.js","/remix/parts/speller.js","/remix/worlds/exhibit/exhibit/company.js","/remix/worlds/exhibit/exhibit/plans.js","/remix/worlds/exhibit/exhibit/sound.js","/remix/parts/sound/page.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/exhibit/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
