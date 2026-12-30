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
await (["/remix/worlds/spray/scene.js","/remix/worlds/spray/run/now.js","/remix/parts/reader.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/spray/spray/gl.js","/remix/worlds/spray/spray/props.js","/remix/worlds/spray/spray/press.js","/remix/worlds/spray/spray/tins.js","/remix/worlds/spray/spray/palette.js","/remix/worlds/spray/spray/paper.js","/remix/worlds/spray/spray/mark.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/parts/speller.js","/remix/parts/marks.js","/remix/worlds/spray/run/room.js","/remix/worlds/spray/pieces/pieces.js","/remix/worlds/spray/pieces/past.js","/remix/worlds/spray/spray/art.js","/remix/worlds/spray/spray/letters.js","/remix/worlds/spray/pieces/tools.js","/remix/worlds/spray/pieces/name.js","/remix/worlds/spray/pieces/studio.js","/remix/worlds/spray/pieces/work.js","/remix/worlds/spray/pieces/talks.js","/remix/worlds/spray/pieces/written.js","/remix/worlds/spray/pieces/last.js","/remix/worlds/spray/spray/sound.js","/remix/parts/sound/page.js","/remix/worlds/spray/run/sheets.js","/remix/worlds/spray/spray/light.js","/remix/worlds/spray/spray/wall.js","/remix/worlds/spray/spray/paint.js","/remix/worlds/spray/spray/can.js","/remix/worlds/spray/run/alive.js","/remix/worlds/spray/run/places.js","/remix/worlds/spray/run/layers.js","/remix/worlds/spray/run/stencil.js","/remix/worlds/spray/run/stuck.js","/remix/worlds/spray/run/posters.js","/remix/worlds/spray/run/time.js","/remix/parts/dwell.js","/remix/worlds/spray/run/air.js","/remix/worlds/spray/run/strokes.js","/remix/worlds/spray/run/bang.js","/remix/worlds/spray/run/crew.js","/remix/worlds/spray/run/spots.js","/remix/worlds/spray/crew/can.js","/remix/worlds/spray/crew/botch.js","/remix/worlds/spray/crew/fetch.js","/remix/worlds/spray/crew/acts.js","/remix/worlds/spray/run/paper.js","/remix/worlds/spray/run/controls.js","/remix/worlds/spray/run/draw.js","/remix/worlds/spray/run/loose.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/spray/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
