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
await (["/remix/worlds/kabuto/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/kabuto/kabuto/form.js","/remix/parts/kit/three.min.js","/remix/worlds/kabuto/kabuto/hammer.js","/remix/parts/kit/shape.js","/remix/parts/reader.js","/remix/parts/kit/look.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/kit/detail.js","/remix/parts/kit/geo.js","/remix/parts/kit/gather.js","/remix/parts/speller.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/kabuto/tune.js","/remix/parts/sound/score.js","/remix/worlds/kabuto/kabuto/air.js","/remix/worlds/kabuto/kabuto/light.js","/remix/worlds/kabuto/kabuto/controls.js","/remix/worlds/kabuto/kabuto/gallery.js","/remix/worlds/kabuto/kabuto/mask.js","/remix/worlds/kabuto/kabuto/finish.js","/remix/worlds/kabuto/kabuto/hair.js","/remix/worlds/kabuto/kabuto/many.js","/remix/worlds/kabuto/kabuto/tempers.js","/remix/worlds/kabuto/kabuto/matter.js","/remix/worlds/kabuto/kabuto/helmets.js","/remix/worlds/kabuto/kabuto/crests.js","/remix/worlds/kabuto/kabuto/helmet.js","/remix/worlds/kabuto/kabuto/silk.js","/remix/worlds/kabuto/kabuto/scales.js","/remix/worlds/kabuto/kabuto/lace.js","/remix/worlds/kabuto/kabuto/mirror.js","/remix/worlds/kabuto/kabuto/spring.js","/remix/worlds/kabuto/kabuto/last.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/kabuto/kabuto/room.js","/remix/worlds/kabuto/kabuto/suit.js","/remix/worlds/kabuto/kabuto/name.js","/remix/worlds/kabuto/kabuto/pattern.js","/remix/parts/kit/strokes.js","/remix/worlds/kabuto/kabuto/masks.js","/remix/worlds/kabuto/kabuto/workshop.js","/remix/parts/marks.js","/remix/worlds/kabuto/kabuto/crew.js","/remix/parts/kit/mascot.js","/remix/worlds/kabuto/kabuto/mark.js","/remix/parts/kit/studio.js","/remix/worlds/kabuto/kabuto/studio.js","/remix/parts/dwell.js","/remix/worlds/kabuto/kabuto/walk.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/kabuto/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
