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
await (["/remix/worlds/fossil/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/faces.js","/remix/parts/reader.js","/remix/worlds/fossil/fossil/stage.js","/remix/worlds/fossil/fossil/ground.js","/remix/parts/kit/geo.js","/remix/worlds/fossil/fossil/look.js","/remix/worlds/fossil/fossil/state.js","/remix/worlds/fossil/fossil/doings.js","/remix/worlds/fossil/fossil/plan.js","/remix/worlds/fossil/fossil/walker.js","/remix/worlds/fossil/fossil/bones.js","/remix/worlds/fossil/fossil/finds.js","/remix/worlds/fossil/fossil/name.js","/remix/worlds/fossil/fossil/tools.js","/remix/parts/kit/studio.js","/remix/worlds/fossil/fossil/letters.js","/remix/parts/speller.js","/remix/worlds/fossil/fossil/hands.js","/remix/worlds/fossil/fossil/sound.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/fossil/tune.js","/remix/parts/sound/score.js","/remix/worlds/fossil/fossil/studio.js","/remix/worlds/fossil/fossil/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/fossil/fossil/botch.js","/remix/worlds/fossil/fossil/dog.js","/remix/worlds/fossil/fossil/moves.js","/remix/worlds/fossil/fossil/beasts.js","/remix/worlds/fossil/fossil/tiles.js","/remix/parts/marks.js","/remix/worlds/fossil/fossil/frame.js","/remix/worlds/fossil/fossil/wind.js","/remix/worlds/fossil/fossil/beetle.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/fossil/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
