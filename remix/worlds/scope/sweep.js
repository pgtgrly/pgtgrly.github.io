/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{mix,smooth}from'/remix/parts/kit/shape.js';
import{apps}from'/remix/parts/apps.js';
import{state}from'./state.js';
import{sound}from'./noise.js';
import{still,signal}from'./page.js';
import{even}from'./curves.js';

const LONG=0.38;

export const swept=(strokes,at,old,flat,near=1.1)=>{
const out=[];
for(const k of strokes){
let run=[];
const end=()=>{
if(run.length>1)out.push({...k,p:run});
run=[];
};
for(const[x,y]of even(k.p,0.09)){
if(old?x<at:x>at)end();
else run.push([x,mix(flat,y,smooth(0,near,Math.abs(x-at)))]);
}
end();
}
return out;
};

let finish=null;
apps.words=(old,now)=>{
finish?.();
if(still||!state.ready)return;
const from=[...now.parentElement.querySelectorAll('.app')].indexOf(old);
state.sweep={from,p:0};
sound.play('sweep');
return new Promise((done)=>{

finish=()=>{
clearTimeout(timer);
finish=null;
state.sweep=null;


state.freshSignal=true;
done();
};
const timer=setTimeout(finish,440);
});
};
signal.addEventListener(
'abort',
()=>{
finish?.();
apps.words=null;
},
{once:true},
);
export const advance=(dt)=>{
if(!state.sweep)return;
state.sweep.p+=dt/LONG;
if(state.sweep.p>=1)finish();
};
