/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{surface}from'/remix/parts/surface.js';
import{$,$$,canvas,posed,root}from'./page.js';


function fail(e){
console.info(
'The window could not be lit, so the page is showing its plain panes.',
String(e?.stack||e).slice(0,1500),
);
if(posed)document.title+=' ready';
root.classList.remove('js','lit','near','now','developing','tools-open');
root.classList.add('flat');
$('.tip').hidden=$('[data-bench]').hidden=true;
$('.bench').hidden=true;
$('[data-fuse]').hidden=true;
canvas.setAttribute('aria-hidden','true');
canvas.removeAttribute('tabindex');
for(const el of $$('.slab, .slab h2, .slab .text'))el.removeAttribute('style');
}
const start=async()=>{
if(!innerWidth||!innerHeight)addEventListener('resize',start,{once:true});
else{
if(!(await surface(canvas,{depth:true,colour:'half'})))return fail('No WebGL here');
root.classList.add('developing');
try{
const{begin}=await (["/remix/worlds/glass/glass.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/reader.js","/remix/parts/kit/three.min.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/kit/nature.js","/remix/parts/kit/geo.js","/remix/parts/faces.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/glass/tune.js","/remix/parts/sound/score.js","/remix/worlds/glass/world.js","/remix/worlds/glass/drawing/cartoon.js","/remix/worlds/glass/drawing/letters.js","/remix/worlds/glass/drawing/shelf.js","/remix/worlds/glass/drawing/panes.js","/remix/worlds/glass/drawing/pictures.js","/remix/worlds/glass/drawing/plan.js","/remix/worlds/glass/drawing/emblems.js","/remix/worlds/glass/drawing/scene.js","/remix/parts/marks.js","/remix/parts/speller.js","/remix/worlds/glass/hall/light.js","/remix/worlds/glass/hall/hall.js","/remix/worlds/glass/hall/matter.js","/remix/worlds/glass/hall/stone.js","/remix/worlds/glass/hall/oak.js","/remix/worlds/glass/hall/dust.js","/remix/worlds/glass/window/window.js","/remix/worlds/glass/window/sheet.js","/remix/worlds/glass/window/shaders.js","/remix/worlds/glass/window/loose.js","/remix/worlds/glass/crew/crew.js","/remix/worlds/glass/crew/figure.js","/remix/worlds/glass/crew/actor.js","/remix/worlds/glass/crew/mesh.js","/remix/worlds/glass/crew/sheet.js","/remix/worlds/glass/crew/botch.js","/remix/worlds/glass/crew/fetch.js","/remix/worlds/glass/studio.js","/remix/worlds/glass/window/chips.js","/remix/worlds/glass/sky/hours.js","/remix/worlds/glass/sky/daylight.js","/remix/worlds/glass/sky/weather.js","/remix/worlds/glass/sky/birds.js","/remix/worlds/glass/view/camera.js","/remix/worlds/glass/view/slabs.js","/remix/worlds/glass/hands.js","/remix/worlds/glass/keys.js","/remix/worlds/glass/bench.js","/remix/worlds/glass/stops.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./glass.js'));
await begin();
}catch(e){
fail(e);
}
}
};
start();
