/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{painted}from'/remix/parts/kit/geo.js';
import{thinStuff}from'/remix/parts/kit/nature.js';
import{palms,shade,teaGarden,thorns}from'./trees.js';
import{farms,milestones,poles}from'./roadside.js';
import{lamps,shops}from'./town.js';


export function props(w,signs){
const rows=[];
const inst=(g,m,n,sh=true)=>{
const o=new T.InstancedMesh(g,m,n);
o.frustumCulled=false;
o.castShadow=sh;
o.receiveShadow=true;
w.scene.add(o);
return o;
};
const lm=thinStuff(w.wind,{color:'#ffffff',colours:true,vary:0.22,rough:0.5,back:1.5});
const k={inst,rows,lm,signs,bark:painted({}),scene:w.scene,low:w.low};
for(const make of[shade,thorns,palms,teaGarden,poles,farms,milestones,shops])make(k);
const glow=lamps(k);
return{
glow,
run(S){
for(const r of rows)r.run(S);
},
reset(){
for(const r of rows)r.last=-1;
},
};
}
