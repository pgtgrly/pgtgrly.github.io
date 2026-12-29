/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const root=document.documentElement;
const plain=(e)=>{
if(e)console.info('The glass could not start, so the page is showing its words alone.',e);
root.classList.remove('js','lit');
fill();
};
function fill(){

const parts=[...document.querySelectorAll('.tube .fill path')],
out=document.querySelector('.count span');
if(!parts.length)return;
root.classList.add('filling');
let was=-1;
const show=()=>{
const h=document.documentElement.scrollHeight-innerHeight,
p=h>40?Math.min(1,scrollY/h):1;
if(Math.abs(p-was)<0.0005)return;
was=p;
for(const e of parts){
const a=+e.dataset.a,
b=+e.dataset.b,
k=Math.max(0,Math.min(1,(p-a)/(b-a)));
e.style.strokeDasharray=k+' 2';
e.style.visibility=k?'':'hidden';
}
if(out){
const read=Math.round(p*100)+'%';
if(out.textContent!==read){
out.textContent=read;
out.parentElement.style.setProperty('--filled',read);
}
}
};
let asked=0;
const soon=()=>{
if(!asked)
asked=requestAnimationFrame(()=>{
asked=0;
show();
});
};
addEventListener('scroll',soon,{passive:true});
addEventListener('resize',soon);
show();
}
const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
(["/remix/worlds/loading/scene.js","/remix/parts/dwell.js","/remix/parts/reader.js","/remix/worlds/loading/state.js","/remix/worlds/loading/tube.js","/remix/worlds/loading/loading.js","/remix/worlds/loading/stage.js","/remix/worlds/loading/glass.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/loading/layout.js","/remix/worlds/loading/things.js","/remix/worlds/loading/cells.js","/remix/worlds/loading/ages.js","/remix/worlds/loading/folk.js","/remix/worlds/loading/show.js","/remix/worlds/loading/stamp.js","/remix/parts/marks.js","/remix/worlds/loading/out.js","/remix/worlds/loading/bell.js","/remix/parts/sound/page.js","/remix/worlds/loading/draw.js","/remix/worlds/loading/places.js","/remix/worlds/loading/text.js","/remix/worlds/loading/hands.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch(plain);
};
if(!document.querySelector('.front'))fill();
else if(await surface(document.querySelector('.glass'),{depth:true,colour:'half'}))go();
else plain();
