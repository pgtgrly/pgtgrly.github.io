/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{STOPS}from'../town/places.js';

export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const ease=(t)=>((t=clamp(t)),t*t*(3-2*t));

export const back=(t,k=1.7)=>((t=clamp(t)-1),1+t*t*((k+1)*t+k));

export class Act{
constructor(film,k){
Object.assign(this,{film,k,t:0});
}

get off(){
return this.film.off(this.k);
}

at(x,y,z,there){
return this.film.stage.seen(STOPS.indexOf(this.film.names[this.k]),x,y,z,there);
}
get here(){
return Math.abs(this.film.u-this.k)<0.12;
}

get card(){
return this.film.box(this.k);
}

shot(w,h,phone){
return phone
?this.above(w,h,2.6,2.7)
:{unit:Math.min(h*0.262,w/5),feet:0.7,eye:1.5,away:8.2,x:0};
}


beside(w,h,high,left,right,{feet,eye=1.4}){
const from=(this.film.words(this.k)?.[2]??0)+24,
free=w-from-8,
unit=Math.min(h*high,free/(left+right));
return{unit,feet,eye,away:8.2,x:(w/2-from-(free*left)/(left+right))/unit};
}


above(w,h,wide,tall,{under=0.3,eye=1.5}={}){
const top=this.film.top(this.k),
unit=Math.min(w/wide,(top-14)/(tall+under));
return{unit,feet:(top-8-under*unit)/h,eye,away:8.2,x:0};
}
step(){}
back(){}
front(){}
}
