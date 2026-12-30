/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'./tune.js';

const root=document.documentElement;
const canvas=document.querySelector('.watch');
const proof=document.querySelector('.proof');
const sound=new Sound(plan);
const pinned=new URLSearchParams(location.search).has('u');
let timer;
function setTime(){
clearTimeout(timer);
if(!proof||document.hidden||root.classList.contains('lit'))return;
const now=new Date();
const m=now.getMinutes();
proof.querySelector('.hour').setAttribute('transform',`rotate(${now.getHours()*30+m/2})`);
proof.querySelector('.minute').setAttribute('transform',`rotate(${m*6})`);
timer=setTimeout(setTime,60030-(Date.now()%60000));
}
document.addEventListener('visibilitychange',setTime);
canvas.addEventListener('webglcontextlost',()=>queueMicrotask(setTime));
setTime();

async function go(){
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
if(await surface(canvas,{depth:true,colour:'half'})){
try{
root.classList.add('developing');
const{begin}=await (["/remix/worlds/exploded/watch.js","/remix/parts/visible.js","/remix/parts/reader.js","/remix/parts/kit/press.js","/remix/parts/kit/geo.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/worlds/exploded/parts.js","/remix/parts/faces.js","/remix/worlds/exploded/parts/front.js","/remix/parts/kit/strokes.js","/remix/worlds/exploded/metal.js","/remix/worlds/exploded/finish.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/worlds/exploded/parts/dial.js","/remix/worlds/exploded/parts/where.js","/remix/worlds/exploded/parts/window.js","/remix/parts/speller.js","/remix/worlds/exploded/parts/ice.js","/remix/worlds/exploded/parts/letters.js","/remix/worlds/exploded/parts/guest.js","/remix/worlds/exploded/parts/works.js","/remix/worlds/exploded/parts/jewels.js","/remix/worlds/exploded/parts/stranger.js","/remix/parts/kit/studio.js","/remix/worlds/exploded/parts/bridges.js","/remix/worlds/exploded/parts/outside.js","/remix/worlds/exploded/parts/strap.js","/remix/worlds/exploded/stage.js","/remix/worlds/exploded/clockwork.js","/remix/worlds/exploded/turntable.js","/remix/parts/marks.js","/remix/worlds/exploded/crew.js","/remix/worlds/exploded/place.js","/remix/worlds/exploded/crew/botch.js","/remix/worlds/exploded/crew/toy.js","/remix/worlds/exploded/crew/fetch.js","/remix/worlds/exploded/fuse.js","/remix/worlds/exploded/sparks.js","/remix/worlds/exploded/hand.js","/remix/worlds/exploded/parts/say.js","/remix/worlds/exploded/notes.js","/remix/worlds/exploded/poses.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./watch.js'));
await begin(sound);
clearTimeout(timer);
return;
}catch(e){
console.info(
'The movement could not start. Keeping the dial on the sheet.',
String(e?.stack||e).slice(0,1500),
);
}
}
if(pinned)document.title+=' ready';
root.classList.remove('js','lit','developing');
root.classList.add('flat');
for(const hold of document.querySelectorAll('.hold'))hold.replaceWith(...hold.childNodes);
setTime();
}
go();
