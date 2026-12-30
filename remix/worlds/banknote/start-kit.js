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
await (["/remix/worlds/banknote/scene.js","/remix/parts/reader.js","/remix/parts/visible.js","/remix/parts/linking.js","/remix/parts/faces.js","/remix/worlds/banknote/banknote/gl.js","/remix/worlds/banknote/banknote/cut.js","/remix/worlds/banknote/banknote/note.js","/remix/worlds/banknote/banknote/scenes.js","/remix/worlds/banknote/banknote/burin.js","/remix/worlds/banknote/banknote/sheet.js","/remix/worlds/banknote/banknote/plates.js","/remix/worlds/banknote/banknote/front.js","/remix/worlds/banknote/banknote/octopus.js","/remix/worlds/banknote/banknote/forms.js","/remix/worlds/banknote/banknote/side.js","/remix/worlds/banknote/banknote/studio.js","/remix/parts/speller.js","/remix/worlds/banknote/banknote/bomb.js","/remix/worlds/banknote/banknote/botch.js","/remix/worlds/banknote/banknote/bodies.js","/remix/worlds/banknote/banknote/rig.js","/remix/worlds/banknote/banknote/sound.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/banknote/tune.js","/remix/parts/sound/score.js","/remix/worlds/banknote/banknote/coin.js","/remix/parts/marks.js","/remix/worlds/banknote/banknote/dog.js","/remix/worlds/banknote/banknote/guest.js","/remix/worlds/banknote/banknote/machine.js","/remix/worlds/banknote/banknote/wheels.js","/remix/worlds/banknote/banknote/light.js","/remix/worlds/banknote/banknote/vine.js","/remix/worlds/banknote/banknote/dark.js","/remix/worlds/banknote/banknote/glow.js","/remix/worlds/banknote/banknote/tiny.js","/remix/worlds/banknote/banknote/snail.js","/remix/worlds/banknote/banknote/last.js","/remix/worlds/banknote/banknote/press.js","/remix/worlds/banknote/banknote/printing.js","/remix/worlds/banknote/banknote/folding.js","/remix/worlds/banknote/banknote/memory.js","/remix/worlds/banknote/banknote/type.js","/remix/worlds/banknote/banknote/doings.js","/remix/worlds/banknote/banknote/hand.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/banknote/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
