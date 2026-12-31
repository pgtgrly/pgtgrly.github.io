/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



const DRAWS=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'],
ROUNDS=40;

export function rehearsal(gl){
const known=new Set(),
numbers=new Map();
const kind=()=>{
const p=gl.getParameter(gl.CURRENT_PROGRAM);
if(!numbers.has(p))numbers.set(p,numbers.size);
return numbers.get(p)*2+(gl.isEnabled(gl.BLEND)?1:0);
};

return async(picture,rest)=>{
for(let i=0;i<ROUNDS;i++){
const real=DRAWS.map((name)=>gl[name]);
let turn=-1;
DRAWS.forEach((name,n)=>{
gl[name]=(...a)=>{
const k=kind();
if(turn<0&&!known.has(k))turn=k;
if(k===turn)real[n].apply(gl,a);
};
});
try{
picture();
}finally{
DRAWS.forEach((name,n)=>(gl[name]=real[n]));
}
if(turn<0)return;
known.add(turn);
await rest();
}
};
}
