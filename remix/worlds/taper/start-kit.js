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
await (["/remix/worlds/taper/scene.js","/remix/parts/reader.js","/remix/parts/visible.js","/remix/worlds/taper/aside.js","/remix/worlds/taper/hands.js","/remix/parts/kit/three.min.js","/remix/worlds/taper/wax/matter.js","/remix/worlds/taper/light.js","/remix/worlds/taper/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/taper/tune.js","/remix/parts/sound/score.js","/remix/worlds/taper/world.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/worlds/taper/breath.js","/remix/worlds/taper/smoke.js","/remix/worlds/taper/eye.js","/remix/worlds/taper/flame.js","/remix/worlds/taper/pins.js","/remix/worlds/taper/places/apps.js","/remix/worlds/taper/mould.js","/remix/parts/marks.js","/remix/worlds/taper/stuff.js","/remix/worlds/taper/places/place.js","/remix/worlds/taper/places/comb.js","/remix/worlds/taper/places/end.js","/remix/worlds/taper/places/name.js","/remix/worlds/taper/wax/glyph.js","/remix/parts/kit/strokes.js","/remix/worlds/taper/places/pile.js","/remix/worlds/taper/seal.js","/remix/worlds/taper/places/studio.js","/remix/parts/speller.js","/remix/worlds/taper/drops.js","/remix/worlds/taper/puppet.js","/remix/worlds/taper/places/talks.js","/remix/worlds/taper/river.js","/remix/worlds/taper/wax/spill.js","/remix/worlds/taper/wax/skin.js","/remix/worlds/taper/wax/volume.js","/remix/worlds/taper/room.js","/remix/worlds/taper/steps.js","/remix/worlds/taper/wood.js","/remix/worlds/taper/timeline.js","/remix/worlds/taper/wax/foundry.js","/remix/worlds/taper/wax/kinds.js","/remix/worlds/taper/wax/candle.js","/remix/worlds/taper/wax/figure.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/taper/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
