/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const root=document.documentElement,
plain=()=>root.classList.remove('js','lit');


async function able(){
const canvas=document.querySelector('canvas[data-gl]')??document.querySelector('canvas');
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
await (["/remix/worlds/ruins/scene.js","/remix/parts/sound/button.js","/remix/parts/visible.js","/remix/parts/sound/page.js","/remix/parts/dwell.js","/remix/parts/kit/three.min.js","/remix/parts/kit/world.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/kit/warm.js","/remix/parts/linking.js","/remix/parts/reader.js","/remix/parts/kit/geo.js","/remix/parts/kit/nature.js","/remix/worlds/ruins/stone.js","/remix/worlds/ruins/shapes.js","/remix/worlds/ruins/lean.js","/remix/worlds/ruins/bag.js","/remix/worlds/ruins/sight.js","/remix/worlds/ruins/gate.js","/remix/worlds/ruins/font.js","/remix/worlds/ruins/city.js","/remix/worlds/ruins/places.js","/remix/worlds/ruins/green.js","/remix/worlds/ruins/star.js","/remix/worlds/ruins/signs.js","/remix/worlds/ruins/alive.js","/remix/parts/kit/life.js","/remix/parts/kit/studio.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/speller.js","/remix/worlds/ruins/casting.js","/remix/parts/marks.js","/remix/worlds/ruins/words3.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/ruins/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
