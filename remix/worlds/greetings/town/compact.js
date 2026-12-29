/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



import*as T from'/remix/parts/kit/three.min.js';
import{Detail}from'/remix/parts/kit/detail.js';

function bytes(g,name,scale,limit){
const a=g.attributes[name];
if(!a||!(a.array instanceof Float32Array))return;
const signed=name==='normal';
const low=signed?-limit:0;
const out=signed?new Int8Array(a.array.length):new Uint8Array(a.array.length);
for(let i=0;i<out.length;i++){
const value=a.array[i]*scale;

if(value<low-0.001||value>limit+0.001)return;
out[i]=Math.round(value);
}
g.setAttribute(name,new T.BufferAttribute(out,3,true));
}

export function compact(g,{source=false,shadow=false,scaled=false}={}){


g.deleteAttribute('uv');
if(g.index?.array instanceof Uint32Array&&g.attributes.position.count<65536)
g.setIndex(new T.BufferAttribute(new Uint16Array(g.index.array),1));
if(shadow){

for(const name of['normal','color','aM'])g.deleteAttribute(name);
return;
}




if(!source)bytes(g,'normal',127,127);
bytes(g,'color',scaled?1:255,255);
}

export class PostcardDetail extends Detail{
constructor(){
super(Infinity,(g,shadow,from)=>compact(g,{shadow,scaled:from.attributes.color?.normalized}));
}
add(mesh,options={}){
compact(mesh.geometry,{source:true});
if(options.dark)compact(options.dark,{source:true});
return super.add(mesh,options);
}
}
