/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{apps}from'/remix/parts/apps.js';
import{KINDS,POSTS,still,STUDIO}from'./page.js';
import{Letters}from'./studio/letters.js';
import{odd}from'./studio/odd.js';
import{ride}from'./studio/ride.js';
import{tanker}from'./studio/tanker.js';
import{Tailgate}from'./studio/tailgate.js';
import{eyelids}from'./trucks/eyelids.js';
import{truck}from'./trucks/truck.js';


function studio(w,flowers){
const{WD,HT,PX,tall}=w;
const g=tanker(WD,HT*(tall?1.02:1.12),PX);
const{planks,bh}=g.userData;
const letters=new Letters(g,{
wide:WD*0.66,
most:WD*(tall?0.172:0.128),
aside:-0.075*WD,
list:apps.list,
app:apps.app,
});
const gate=
planks.app&&
new Tailgate(g,{rect:planks.app,wide:WD,high:bh,px:PX,list:apps.list,app:apps.app});
return{g,letters,gate,odd:odd(w,{flowers,letters}),words:gate&&ride(gate,{still})};
}


export function fleet(w,flowers){
let made={};
const all={
studio:null,
lids:null,
get(i,show=true){
if(!made[i]){
if(i===STUDIO)all.studio=studio(w,flowers);
made[i]=i===STUDIO?all.studio.g:truck(KINDS[i],w.WD,w.HT,w.PX,i%3);
if(i===POSTS)all.lids=eyelids(made[i],w.WD,w.HT,w.PX);
made[i].visible=false;
w.scene.add(made[i]);
}
if(show)for(const k in made)made[k].visible=Number(k)===i;
return made[i];
},

scrap(){
for(const g of Object.values(made)){
g.removeFromParent();
g.traverse((o)=>{
o.geometry?.dispose();
for(const m of[o.material].flat()){
m?.map?.dispose();
m?.dispose();
}
});
}
made={};
all.studio=all.lids=null;
},

rest(i=1){
if(i<KINDS.length){
all.get(i,false);
setTimeout(all.rest,500,i+1);
}else apps.list.forEach((_,k)=>setTimeout(()=>all.studio.gate?.ready(k),300*k));
},
};
return all;
}
