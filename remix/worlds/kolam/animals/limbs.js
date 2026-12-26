/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Limbs}from'/remix/parts/kit/life.js';
import{scene,phone,flour}from'../stage.js';
import{T,rng,TAU}from'../floor/things.js';
import{live}from'../live.js';

export const limbs=new Limbs(null,1500,{rough:0.7,fur:0.25,a:8,b:3});
scene.add(limbs.mesh);
export const c3=(c)=>new T.Color(c);
export const GRAIN=c3('#fff6e4');
export const DARK=c3('#0b0908');
export const luck=rng(77);
export const here=()=>live.u>5.9&&live.plan.done;
export const size=()=>(phone()?1.15:1.5);

export const nibble=(x,z,n=26,size=5,r=0.01)=>{
flour.to(true);
for(let i=0;i<n;i++){
const t=Math.random()*TAU,
d=Math.random()*r;
flour.add(x+Math.cos(t)*d,z+Math.sin(t)*d,size,0.5,1,1,1);
}
flour.send();
};
