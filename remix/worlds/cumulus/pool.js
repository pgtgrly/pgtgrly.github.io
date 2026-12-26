/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const MOST=2;

export class Pool{
constructor(){
const many=Math.min(MOST,Math.max(1,(navigator.hardwareConcurrency||2)-1));
this.queue=[];
this.free=[];
for(let i=0;i<many;i++){
const worker=new Worker(new URL('./cloud/bake.js',import.meta.url),{type:'module'});
worker.addEventListener('error',(e)=>console.error('worker',e.message,e.filename,e.lineno));
worker.addEventListener('message',({data})=>{
const{done}=worker.job;
this.free.push(worker);
this.next();
done(data);
});
this.free.push(worker);
}
}


ask(what,rest={}){
return new Promise((done)=>{
this.queue.push({what,rest,done});
this.next();
});
}

next(){
if(!this.queue.length||!this.free.length)return;
const worker=this.free.shift();
worker.job=this.queue.shift();
worker.postMessage({what:worker.job.what,...worker.job.rest});
}
}
