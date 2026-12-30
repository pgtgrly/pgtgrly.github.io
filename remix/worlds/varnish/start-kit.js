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
await (["/remix/worlds/varnish/scene.js","/remix/parts/kit/three.min.js","/remix/worlds/varnish/clock.js","/remix/parts/marks.js","/remix/parts/kit/shape.js","/remix/worlds/varnish/still.js","/remix/parts/kit/geo.js","/remix/worlds/varnish/roman.js","/remix/worlds/varnish/dark.js","/remix/worlds/varnish/paints.js","/remix/worlds/varnish/things.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/varnish/shapes.js","/remix/parts/kit/strokes.js","/remix/worlds/varnish/grapes.js","/remix/parts/kit/studio.js","/remix/parts/speller.js","/remix/parts/kit/world.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/reader.js","/remix/worlds/varnish/easel.js","/remix/worlds/varnish/panel.js","/remix/worlds/varnish/swabs.js","/remix/worlds/varnish/church.js","/remix/worlds/varnish/nave.js","/remix/worlds/varnish/vault.js","/remix/worlds/varnish/air.js","/remix/worlds/varnish/talk.js","/remix/parts/kit/life.js","/remix/worlds/varnish/rack.js","/remix/worlds/varnish/hand.js","/remix/worlds/varnish/wall.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/varnish/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
