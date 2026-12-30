/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{PMREMGenerator}from'./three.min.js';
const makers=new WeakMap();
function maker(r){
let one=makers.get(r);
if(!one){
one=new PMREMGenerator(r);
makers.set(r,one);
}
return one;
}
function release(r){
makers.get(r)?.dispose();
makers.delete(r);
}
const waiting=new WeakSet();

export function reflection(r,scene,...how){
const{shadowMap}=r,
{autoUpdate}=shadowMap;

shadowMap.autoUpdate=false;
shadowMap.needsUpdate=true;
try{
return maker(r).fromScene(scene,...how);
}finally{
shadowMap.autoUpdate=autoUpdate;
if(!window.loading?.on)release(r);
else if(!waiting.has(r)){
waiting.add(r);
window.loading.opened.then(()=>release(r));
}
}
}
