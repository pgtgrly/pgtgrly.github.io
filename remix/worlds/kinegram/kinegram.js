/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
import{canvas,pin,root}from'./page.js';

const plain=()=>root.classList.remove('js','lit');

const sized=()=>
new Promise((go)=>{
const look=()=>{
if(!innerWidth||!innerHeight)return;
removeEventListener('resize',look);
go();
};
addEventListener('resize',look);
look();
});

async function begin(){
await sized();
const{Scene}=await (["/remix/worlds/kinegram/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/kit/geo.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/kinegram/discs/index.js","/remix/worlds/kinegram/discs/apps.js","/remix/parts/kit/studio.js","/remix/parts/speller.js","/remix/worlds/kinegram/plaster.js","/remix/worlds/kinegram/parts.js","/remix/worlds/kinegram/turntable.js","/remix/parts/faces.js","/remix/worlds/kinegram/discs/bang.js","/remix/worlds/kinegram/discs/fizz.js","/remix/worlds/kinegram/discs/letters.js","/remix/parts/kit/letters.js","/remix/parts/kit/strokes.js","/remix/worlds/kinegram/discs/job.js","/remix/worlds/kinegram/discs/name.js","/remix/worlds/kinegram/discs/studio.js","/remix/worlds/kinegram/cast/botch.js","/remix/worlds/kinegram/figures/botch.js","/remix/worlds/kinegram/figures/clay.js","/remix/worlds/kinegram/cast/eyes.js","/remix/worlds/kinegram/cast/fetch.js","/remix/worlds/kinegram/figures/fetch.js","/remix/worlds/kinegram/signs.js","/remix/parts/marks.js","/remix/worlds/kinegram/discs/talks.js","/remix/worlds/kinegram/discs/writing.js","/remix/worlds/kinegram/change.js","/remix/worlds/kinegram/edge.js","/remix/worlds/kinegram/disc.js","/remix/worlds/kinegram/eye.js","/remix/worlds/kinegram/pace.js","/remix/worlds/kinegram/room.js","/remix/worlds/kinegram/sculptor.js","/remix/worlds/kinegram/stops.js","/remix/parts/reader.js","/remix/worlds/kinegram/tune.js","/remix/parts/sound/score.js","/remix/worlds/kinegram/views.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')),
scene=new Scene();
const fall=()=>{
const section=scene.lose();
plain();
if(section)section.scrollIntoView({block:'center',behavior:'instant'});
};
canvas.addEventListener('webglcontextlost',fall,{once:true});
try{
const discs=scene.open();
window.loading?.wait(discs);
await discs;
}catch(e){
fall();
return;
}
if(scene.lost)return;
if(pin!=null)(await import('./photograph.js')).pose(scene);
}
if(await surface(canvas,{depth:true,colour:'half'}))begin().catch(plain);
else plain();
