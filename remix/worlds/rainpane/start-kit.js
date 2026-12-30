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
await (["/remix/worlds/rainpane/scene.js","/remix/parts/reader.js","/remix/parts/visible.js","/remix/parts/kit/shape.js","/remix/parts/dwell.js","/remix/parts/linking.js","/remix/worlds/rainpane/page.js","/remix/worlds/rainpane/hours.js","/remix/worlds/rainpane/town.js","/remix/parts/kit/strokes.js","/remix/worlds/rainpane/glass.js","/remix/worlds/rainpane/gl.js","/remix/worlds/rainpane/street.js","/remix/worlds/rainpane/mist.js","/remix/worlds/rainpane/pane.js","/remix/worlds/rainpane/frame.js","/remix/worlds/rainpane/drops.js","/remix/worlds/rainpane/written.js","/remix/worlds/rainpane/script.js","/remix/worlds/rainpane/hand.js","/remix/worlds/rainpane/more.js","/remix/worlds/rainpane/breath.js","/remix/worlds/rainpane/sign.js","/remix/parts/marks.js","/remix/worlds/rainpane/storm.js","/remix/worlds/rainpane/crew.js","/remix/worlds/rainpane/crew-form.js","/remix/worlds/rainpane/idle.js","/remix/worlds/rainpane/doodles.js","/remix/worlds/rainpane/fingers.js","/remix/worlds/rainpane/controls.js","/remix/worlds/rainpane/heard.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/rainpane/tune.js","/remix/parts/sound/score.js","/remix/worlds/rainpane/stops.js","/remix/worlds/rainpane/drop.js","/remix/worlds/rainpane/studio.js","/remix/parts/speller.js","/remix/worlds/rainpane/talks.js","/remix/worlds/rainpane/race.js","/remix/worlds/rainpane/hello.js","/remix/worlds/rainpane/sill.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/rainpane/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
