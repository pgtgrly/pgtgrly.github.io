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
await (["/remix/worlds/globes/scene.js","/remix/parts/kit/world.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/reader.js","/remix/worlds/globes/room/stuffs.js","/remix/parts/kit/geo.js","/remix/worlds/globes/room/house.js","/remix/worlds/globes/room/plan.js","/remix/worlds/globes/room/lamp.js","/remix/worlds/globes/glass/mini.js","/remix/worlds/globes/glass/bake.js","/remix/worlds/globes/glass/optics.js","/remix/worlds/globes/room/name.js","/remix/parts/kit/strokes.js","/remix/worlds/globes/room/notches.js","/remix/worlds/globes/room/props.js","/remix/worlds/globes/tiny/parts.js","/remix/worlds/globes/room/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/globes/room/collection.js","/remix/worlds/globes/glass/crowd.js","/remix/worlds/globes/glass/sheet.js","/remix/worlds/globes/room/page.js","/remix/worlds/globes/stops/table.js","/remix/worlds/globes/glass/globe.js","/remix/worlds/globes/glass/ball.js","/remix/worlds/globes/glass/shadow.js","/remix/worlds/globes/tiny/scenes.js","/remix/parts/marks.js","/remix/worlds/globes/stops/row.js","/remix/worlds/globes/stops/store.js","/remix/worlds/globes/stops/last.js","/remix/worlds/globes/room/outside.js","/remix/worlds/globes/room/views.js","/remix/worlds/globes/tiny/all.js","/remix/worlds/globes/tiny/workbench.js","/remix/worlds/globes/tiny/enamel.js","/remix/worlds/globes/tiny/initials.js","/remix/worlds/globes/tiny/nursery.js","/remix/worlds/globes/tiny/voyages.js","/remix/worlds/globes/tiny/nature.js","/remix/worlds/globes/tiny/paper.js","/remix/worlds/globes/tiny/things.js","/remix/worlds/globes/tiny/places.js","/remix/worlds/globes/tiny/stuff.js","/remix/worlds/globes/tiny/games.js","/remix/worlds/globes/room/snow.js","/remix/worlds/globes/room/words.js","/remix/worlds/globes/room/hand.js","/remix/worlds/globes/room/way.js","/remix/worlds/globes/room/touch.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/globes/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
