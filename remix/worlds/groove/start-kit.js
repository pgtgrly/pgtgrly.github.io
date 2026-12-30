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
await (["/remix/worlds/groove/scene.js","/remix/worlds/groove/gpu.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/groove/crate.js","/remix/worlds/groove/jackets.js","/remix/parts/marks.js","/remix/worlds/groove/letters.js","/remix/worlds/groove/bake.js","/remix/worlds/groove/sizes.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/groove/ride.js","/remix/worlds/groove/look/crate.js","/remix/worlds/groove/crew.js","/remix/parts/speller.js","/remix/worlds/groove/cut.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/groove/tune.js","/remix/parts/sound/score.js","/remix/worlds/groove/hands.js","/remix/worlds/groove/motes.js","/remix/worlds/groove/pace.js","/remix/worlds/groove/page.js","/remix/worlds/groove/sights.js","/remix/worlds/groove/film.js","/remix/worlds/groove/look/lens.js","/remix/worlds/groove/look/scene.js","/remix/worlds/groove/look/common.js","/remix/worlds/groove/look/label.js","/remix/worlds/groove/look/vinyl.js","/remix/worlds/groove/look/deck.js","/remix/worlds/groove/look/wall.js","/remix/worlds/groove/look/weather.js","/remix/worlds/groove/look/gem.js","/remix/worlds/groove/look/canyon.js","/remix/worlds/groove/sleeve.js","/remix/worlds/groove/look/sleeve.js","/remix/worlds/groove/stand.js","/remix/worlds/groove/look/room.js","/remix/worlds/groove/look/crew.js","/remix/parts/kit/mascot-sdf.js","/remix/worlds/groove/look/things.js","/remix/worlds/groove/tape.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/groove/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
