/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */












import{whenIdle}from'../visible.js';

const QUIET=170,
LATEST=400,
HERE=0.7,
BREATH=16;

export function ahead(){
const jobs=[];
let here=0,
moved=-1e9,
waiting=false,
took=0;
addEventListener('scroll',()=>(moved=performance.now()),{passive:true});

function step(job){
try{
if(!job.steps){
const out=job.work();
if(typeof out?.next!=='function')return finish(job,out);
job.steps=out;
}
const{done,value}=job.steps.next();
if(done)finish(job,value);
}catch(error){
jobs.splice(jobs.indexOf(job),1);
job.fail(error);
}
}
function finish(job,value){
jobs.splice(jobs.indexOf(job),1);
job.tell(value);
}

const far=(job)=>Math.abs(job.at-here)+(job.at<here?0.3:0)+(job.steps?-0.01:0);
const nearest=()=>jobs.reduce((a,b)=>(far(b)<far(a)?b:a));
function wake(){
if(waiting||!jobs.length)return;
waiting=true;
const quiet=performance.now()-moved;
if(quiet<QUIET){
const needed=far(nearest())<HERE;
setTimeout(
()=>{
waiting=false;
if(needed&&jobs.length){
const from=performance.now();
step(nearest());
took=performance.now()-from;
}
wake();
},
needed?Math.max(BREATH,took):QUIET-quiet,
);
}else
whenIdle(
()=>{
waiting=false;
if(jobs.length&&performance.now()-moved>=QUIET)step(nearest());
wake();
},
{timeout:LATEST},
);
}
return{
add(work,{at=here}={}){
return new Promise((tell,fail)=>{
jobs.push({work,at,tell,fail});
wake();
});
},
go(u){
here=u;
},

async hurry(which=()=>true){
for(let job;(job=jobs.find(which));){
step(job);
await new Promise((go)=>setTimeout(go));
}
},

clear(){
jobs.length=0;
},
now(which=()=>true){
for(const job of jobs.filter(which))while(jobs.includes(job))step(job);
},
get left(){
return jobs.length;
},
};
}
