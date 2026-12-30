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
await (["/remix/worlds/below/scene.js","/remix/parts/reader.js","/remix/parts/faces.js","/remix/worlds/below/glass.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/below/paint.js","/remix/parts/kit/shape.js","/remix/worlds/below/pages.js","/remix/worlds/below/painter.js","/remix/worlds/below/pen.js","/remix/worlds/below/curve.js","/remix/worlds/below/things/all.js","/remix/worlds/below/things/iron.js","/remix/worlds/below/things/town.js","/remix/worlds/below/things/growth.js","/remix/worlds/below/things/rock.js","/remix/worlds/below/things/street.js","/remix/worlds/below/things/alphabet.js","/remix/worlds/below/things/exchange.js","/remix/worlds/below/things/garden.js","/remix/worlds/below/things/house.js","/remix/worlds/below/things/shops.js","/remix/worlds/below/things/shore.js","/remix/worlds/below/crew.js","/remix/worlds/below/place.js","/remix/worlds/below/stack.js","/remix/worlds/below/places/shaft.js","/remix/worlds/below/town.js","/remix/worlds/below/places/rim.js","/remix/worlds/below/places/exchange.js","/remix/worlds/below/places/tram.js","/remix/worlds/below/places/column.js","/remix/worlds/below/places/garden.js","/remix/worlds/below/places/workshop.js","/remix/worlds/below/places/shops.js","/remix/worlds/below/row.js","/remix/worlds/below/places/water.js","/remix/worlds/below/mood.js","/remix/worlds/below/timeline.js","/remix/worlds/below/way.js","/remix/worlds/below/walkers.js","/remix/worlds/below/cars.js","/remix/worlds/below/far.js","/remix/worlds/below/front.js","/remix/worlds/below/signs.js","/remix/worlds/below/hands.js","/remix/worlds/below/bang.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/below/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/below/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
