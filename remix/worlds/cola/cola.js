/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{open}from'./glass.js';
export{band,root,$,q,canvas,still,pinned,TAU,clamp,mix,smooth,G,turned};
const band=document.querySelector('canvas.drink')?.dataset.drink==='band',
root=document.documentElement,
$=(s)=>[...document.querySelectorAll(s)],
q=new URLSearchParams(location.search),
canvas=document.querySelector('canvas.drink'),
calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const still=q.has('still')||calm,
pinned=q.has('u'),
TAU=Math.PI*2,
clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),
mix=(a,b,t)=>a+(b-a)*t,
smooth=(t,a=0,b=1)=>((t=clamp((t-a)/(b-a))),t*t*(3-2*t));
const G=canvas&&open(canvas);
const start=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',start,{once:true});
begin().catch((e)=>{
root.classList.remove('js','on','lit');
throw e;
});
};
if(G)setTimeout(start,0);
else{
root.classList.remove('js');
console.info('No 3D here, so the page is showing its words without the cola.');
}
function turned(a,b,c){
const ca=Math.cos(a),
sa=Math.sin(a),
cb=Math.cos(b),
sb=Math.sin(b),
cc=Math.cos(c),
sc=Math.sin(c);
return[
cb*cc,
cb*sc,
-sb,
sa*sb*cc-ca*sc,
sa*sb*sc+ca*cc,
sa*cb,
ca*sb*cc+sa*sc,
ca*sb*sc-sa*cc,
ca*cb,
];
}
const begin=()=>(["/remix/worlds/cola/scene.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/visible.js","/remix/worlds/cola/state.js","/remix/worlds/cola/sound.js","/remix/parts/sound/page.js","/remix/worlds/cola/stage.js","/remix/worlds/cola/froth.js","/remix/worlds/cola/toys.js","/remix/parts/kit/mascot-sdf.js","/remix/worlds/cola/bubbles.js","/remix/worlds/cola/flow.js","/remix/worlds/cola/pictures.js","/remix/worlds/cola/mark.js","/remix/parts/faces.js","/remix/parts/speller.js","/remix/parts/marks.js","/remix/worlds/cola/places.js","/remix/worlds/cola/letters.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/cola/bomb.js","/remix/worlds/cola/hands.js","/remix/worlds/cola/step.js","/remix/worlds/cola/draw.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));
