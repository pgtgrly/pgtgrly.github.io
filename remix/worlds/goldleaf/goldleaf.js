/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import{painted}from'/remix/parts/surface.js';
import{clamp}from'./pen.js';
import{tiles}from'/remix/parts/speller.js';
export{$,$$,root,canvas,Q,pin,calm,stops,LAST,later,view,layout};
const $=(s,e=document)=>e.querySelector(s),
$$=(s,e=document)=>[...e.querySelectorAll(s)],
root=document.documentElement,
canvas=$('.leafage'),
Q=new URLSearchParams(location.search),
pin=Q.has('u')?+Q.get('u'):null,
still=Q.has('still'),
calm=still||matchMedia('(prefers-reduced-motion: reduce)').matches,
stops=$$('.stop'),
LAST=stops.length-1,
later=tiles.filter((t)=>t.late),
views=canvas.dataset.view?.split(' '),
view=views?.[canvas.dataset.pick%views.length||0];
const fail=(e)=>{
console.info(
'The picture could not start, so the page is showing its words alone.',
String(e?.stack||e).slice(0,1500),
);
root.classList.remove('deep','lit');
for(const s of $$('.stop, .stop li'))s.removeAttribute('style');
};


function layout(W,H){
let tall=W/H<=0.8;
const L={W,H,tall,D:10};
let mx=tall?clamp(W*0.042,12,40):clamp(W*0.094,60,190),
my=tall?26:clamp(H*0.068,34,90),
foot=tall?clamp(H*0.368,270,470):clamp(H*0.285,176,330);
L.tk=tall?9:clamp(W*0.0115,9,22);
L.mx=mx;
L.my=my;
L.box=[mx,my,W-mx,H-foot];
if(view!==undefined){
const p=clamp(W*0.012,6,18);
L.tall=tall=false;
L.tk=clamp(W*0.0115,7,18);
L.box=[p+L.tk,p+L.tk+clamp(W*0.035,30,50),W-p-L.tk,H-p-L.tk];
mx=p+L.tk;
my=L.box[1];
}
const short=!tall&&view===undefined&&H<520;
if(short){
L.short=true;
L.tk=8;
mx=L.mx=16;
my=L.my=14;

const edge=Math.max(0.5*W,Math.min(0.585*W,W-272));
root.style.setProperty('--edge',edge+'px');
L.box=[mx,my,edge,H-16];
}
const fw=L.box[2]-mx,
fh=L.box[3]-my;
L.X0=mx+fw/2;
L.Y0=L.box[3]+(tall?16:fh*0.05);
L.up=fh*(tall?0.365:0.43);
L.yh=my+L.up;
L.wh=1.75;
L.w1=tall?2.02:2.05;
L.w2=tall?3.75:4.5;
L.fw=fw;
L.fh=fh;
L.turf=tall?0.62:clamp(H*0.00095,0.6,1.2);
const turf=L.turf*40;
L.bas=short
?{x0:L.box[2]+24,x1:W-16,y:H-turf-4,h:clamp(H*0.157,48,84)}
:tall
?{x0:mx+6,x1:W-mx-6,y:H-turf-2,h:clamp(H*0.155,84,190)}
:{
x0:W*0.655,
x1:L.box[2]-4,
y:H-turf-clamp(W*0.009,9,18),
h:foot-L.tk-turf-clamp(W*0.009,9,18)-14,
};
return L;
}

const start=async()=>{
await painted();
return (["/remix/worlds/goldleaf/scene.js","/remix/parts/reader.js","/remix/worlds/goldleaf/state.js","/remix/worlds/goldleaf/desk.js","/remix/worlds/goldleaf/press.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/goldleaf/plates.js","/remix/worlds/goldleaf/stage.js","/remix/worlds/goldleaf/beasts.js","/remix/worlds/goldleaf/shapes.js","/remix/worlds/goldleaf/crew.js","/remix/worlds/goldleaf/rig.js","/remix/worlds/goldleaf/sound.js","/remix/parts/sound/page.js","/remix/worlds/goldleaf/sheet.js","/remix/worlds/goldleaf/places.js","/remix/worlds/goldleaf/plants.js","/remix/worlds/goldleaf/props.js","/remix/worlds/goldleaf/hand.js","/remix/worlds/goldleaf/capitals.js","/remix/worlds/goldleaf/margin.js","/remix/worlds/goldleaf/acts.js","/remix/worlds/goldleaf/heraldry.js","/remix/parts/marks.js","/remix/worlds/goldleaf/bomb.js","/remix/worlds/goldleaf/draw.js","/remix/worlds/goldleaf/studio.js","/remix/worlds/goldleaf/step.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));
};

start().catch(fail);
