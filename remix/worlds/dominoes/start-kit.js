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
await (["/remix/worlds/dominoes/scene.js","/remix/parts/visible.js","/remix/worlds/dominoes/gpu.js","/remix/parts/linking.js","/remix/parts/reader.js","/remix/worlds/dominoes/stage.js","/remix/worlds/dominoes/hall/room.js","/remix/worlds/dominoes/hall/floor.js","/remix/worlds/dominoes/hall/scuffs.js","/remix/worlds/dominoes/hall/pen.js","/remix/worlds/dominoes/hall/props.js","/remix/worlds/dominoes/tiles.js","/remix/worlds/dominoes/topple.js","/remix/worlds/dominoes/things.js","/remix/worlds/dominoes/film.js","/remix/worlds/dominoes/bits.js","/remix/worlds/dominoes/live.js","/remix/worlds/dominoes/giants.js","/remix/worlds/dominoes/balloons.js","/remix/worlds/dominoes/studio/board.js","/remix/worlds/dominoes/course/course.js","/remix/parts/kit/shape.js","/remix/worlds/dominoes/course/ink.js","/remix/worlds/dominoes/course/sea.js","/remix/worlds/dominoes/course/lines.js","/remix/worlds/dominoes/course/bloom.js","/remix/worlds/dominoes/course/maze.js","/remix/worlds/dominoes/course/walls.js","/remix/worlds/dominoes/studio/pictures.js","/remix/parts/marks.js","/remix/worlds/dominoes/studio/crew.js","/remix/worlds/dominoes/crew/botch.js","/remix/worlds/dominoes/crew/puppet.js","/remix/worlds/dominoes/crew/fetch.js","/remix/worlds/dominoes/tour.js","/remix/parts/faces.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/dominoes/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/dominoes/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
