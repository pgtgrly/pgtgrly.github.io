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
await (["/remix/worlds/foxtrot/scene.js","/remix/parts/visible.js","/remix/worlds/foxtrot/film/stage.js","/remix/parts/linking.js","/remix/parts/kit/three.min.js","/remix/parts/kit/fetch.js","/remix/worlds/foxtrot/town/land.js","/remix/worlds/foxtrot/town/cut.js","/remix/parts/kit/shape.js","/remix/worlds/foxtrot/town/houses.js","/remix/worlds/foxtrot/town/places.js","/remix/worlds/foxtrot/town/rig.js","/remix/worlds/foxtrot/film/stuff.js","/remix/worlds/foxtrot/film/lens.js","/remix/worlds/foxtrot/draw/ink.js","/remix/worlds/foxtrot/film/dirt.js","/remix/worlds/foxtrot/cast/bits.js","/remix/worlds/foxtrot/cast/sheet.js","/remix/worlds/foxtrot/draw/hose.js","/remix/worlds/foxtrot/cast/parts.js","/remix/worlds/foxtrot/cast/steps.js","/remix/worlds/foxtrot/cast/stars.js","/remix/worlds/foxtrot/cast/botch.js","/remix/worlds/foxtrot/cast/fetch.js","/remix/worlds/foxtrot/acts/list.js","/remix/worlds/foxtrot/acts/title.js","/remix/worlds/foxtrot/cast/poses.js","/remix/worlds/foxtrot/acts/act.js","/remix/worlds/foxtrot/acts/letters.js","/remix/worlds/foxtrot/cast/letter.js","/remix/worlds/foxtrot/draw/alphabet.js","/remix/worlds/foxtrot/cast/body.js","/remix/worlds/foxtrot/acts/post.js","/remix/worlds/foxtrot/cast/things.js","/remix/worlds/foxtrot/acts/stand.js","/remix/worlds/foxtrot/cast/mike.js","/remix/worlds/foxtrot/acts/view.js","/remix/worlds/foxtrot/acts/boss.js","/remix/parts/speller.js","/remix/worlds/foxtrot/cast/clock.js","/remix/worlds/foxtrot/draw/glyph.js","/remix/parts/marks.js","/remix/worlds/foxtrot/acts/palace.js","/remix/worlds/foxtrot/cast/mark.js","/remix/worlds/foxtrot/cast/projector.js","/remix/worlds/foxtrot/acts/news.js","/remix/parts/faces.js","/remix/worlds/foxtrot/acts/end.js","/remix/worlds/foxtrot/page.js","/remix/parts/reader.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/foxtrot/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/foxtrot/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
