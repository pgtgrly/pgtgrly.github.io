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
await (["/remix/worlds/outbreak/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/faces.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/outbreak/tune.js","/remix/parts/sound/score.js","/remix/worlds/outbreak/screen.js","/remix/worlds/outbreak/glsl.js","/remix/worlds/outbreak/tiny.js","/remix/worlds/outbreak/tube.js","/remix/worlds/outbreak/machine.js","/remix/parts/kit/geo.js","/remix/parts/kit/studio.js","/remix/worlds/outbreak/matter.js","/remix/worlds/outbreak/room.js","/remix/worlds/outbreak/jar.js","/remix/worlds/outbreak/hues.js","/remix/worlds/outbreak/panels.js","/remix/worlds/outbreak/hand.js","/remix/worlds/outbreak/loose.js","/remix/worlds/outbreak/stand.js","/remix/worlds/outbreak/desktops.js","/remix/worlds/outbreak/pen.js","/remix/parts/kit/strokes.js","/remix/worlds/outbreak/name.js","/remix/worlds/outbreak/sheet.js","/remix/worlds/outbreak/find.js","/remix/worlds/outbreak/talks.js","/remix/worlds/outbreak/files.js","/remix/worlds/outbreak/studio.js","/remix/parts/speller.js","/remix/worlds/outbreak/painter.js","/remix/parts/marks.js","/remix/worlds/outbreak/crew.js","/remix/worlds/outbreak/end.js","/remix/worlds/outbreak/clean.js","/remix/parts/reader.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/outbreak/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
