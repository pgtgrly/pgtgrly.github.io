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
await (["/remix/worlds/soap/scene.js","/remix/parts/reader.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/soap/soap/state.js","/remix/worlds/soap/soap/stage.js","/remix/parts/kit/three.min.js","/remix/worlds/soap/soap/house.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/worlds/soap/soap/noise.js","/remix/worlds/soap/soap/morning.js","/remix/worlds/soap/soap/optics.js","/remix/worlds/soap/soap/flow.js","/remix/worlds/soap/soap/foam.js","/remix/worlds/soap/soap/props.js","/remix/parts/kit/studio.js","/remix/parts/speller.js","/remix/parts/faces.js","/remix/worlds/soap/soap/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/soap/tune.js","/remix/parts/sound/score.js","/remix/worlds/soap/soap/lens.js","/remix/worlds/soap/soap/studio.js","/remix/worlds/soap/soap/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/soap/soap/frames.js","/remix/worlds/soap/soap/mark.js","/remix/parts/marks.js","/remix/worlds/soap/soap/wire.js","/remix/parts/kit/strokes.js","/remix/worlds/soap/soap/blow.js","/remix/worlds/soap/soap/letters.js","/remix/worlds/soap/soap/hung.js","/remix/worlds/soap/soap/hands.js","/remix/worlds/soap/soap/shots.js","/remix/worlds/soap/soap/picture.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/soap/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
