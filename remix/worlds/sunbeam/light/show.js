/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */





import{sceneRatio}from'/remix/parts/surface.js';
import{card}from'/remix/parts/stage/card.js';
import{lantern}from'/remix/parts/stage/lantern.js';
import{sheets}from'/remix/parts/stage/sheets.js';
import{ahead}from'/remix/parts/stage/ahead.js';
import{LIT}from'../moods.js';
import{pen as penOn,rgb}from'./pen.js';
import{cast as castWith}from'./cast.js';
import{sun}from'./sun.js';
import{space}from'./space.js';
import{leaf}from'./leaf.js';
import{mind}from'./mind.js';
import{edge}from'./edge.js';
import{flights}from'./flights.js';
import{PAGE}from'../colours.js';
import{forget}from'../finish.js';
import{marks}from'../light.js';

const DOTS=470000;
const VIEWS={sun,space,leaf,mind,edge};

export async function show(canvas,s,{places}){
const gl=canvas.getContext('webgl2',{
alpha:false,
antialias:false,
depth:false,
powerPreference:'low-power',
});
if(!gl)return null;
const kit=card(gl),
lamp=lantern(kit),
S=sheets(kit,{light:lamp,pages:7,most:1600}),
next=ahead(),
names=Object.keys(places);
let views={},
air=null,
pen=null,
tidy=false;
await kit.ready();
const own={

size(){
Object.assign(s,{light:true,near:null,fire:null});
s.sharp=sceneRatio(s.W,s.H,Math.min(devicePixelRatio||1,1.25),1,DOTS,4096);
canvas.width=Math.round(s.W*s.sharp);
canvas.height=Math.round(s.H*s.sharp);
lamp.size(s.W,s.H);
},

sized(){
for(const v of Object.values(views))v.putAway?.();
air?.putAway();
next.clear();
tidy=false;
S.empty();
pen=penOn(S,kit,next,s.sharp);
pen.paint();
const cast=castWith(pen,next,s.sharp),
tools={s,S,pen,next,cast,dogs:{},ships:cast.rocket((s.phone?88:118)*s.e,0.6)};
tools.dogs.space=Object.assign(
cast.dog('leap',s.phone?84*s.e:112*s.e,0,{glass:true,boots:true}),
{size:s.phone?84*s.e:112*s.e},
);
views=Object.fromEntries(names.map((n)=>[n,VIEWS[n]?.(places[n],tools)]));
air=flights(places,views,tools);
},

async ready(u,all=false){
next.go(u);
if(u%1||!all)air.keep(u);
if(all)next.now();
else await next.hurry((job)=>job.at<=u&&job.at>u-1);
},

warm:()=>next.hurry(()=>window.loading?.spare()),
show(i,k){
next.go(i+k);
if(!tidy&&!next.left){
tidy=true;
forget();
}
s.mood=LIT.plain;
s.lamp=s.hearth=s.flash=null;
pen.at(i);
if(air.keep(i+k))tidy=false;
if(!k||!air.draw(i,k))views[names[k<0.5?i:i+1]].draw();
S.look();
pen.how({lit:0});
marks(pen,s,i,names[i]==='space'?0:places[names[i]].lift,k);

lamp.light(S,[s.lamp,(s.flash?.[2]??0)>(s.hearth?.[2]??0)?s.flash:s.hearth],s.mood,s.e);
kit.onto(null);
gl.clearColor(...rgb(PAGE).slice(0,3),1);
gl.clear(gl.COLOR_BUFFER_BIT);
S.draw(s.W,s.H);
},
putAway(){
next.clear();
for(const v of Object.values(views))v?.putAway?.();
air?.putAway();
forget();
S.putAway();
kit.putAway();
canvas.width=canvas.height=1;
},
};
canvas.addEventListener('webglcontextlost',()=>own.gone?.(),{once:true});
return own;
}
