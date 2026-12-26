/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{duck,penguin}from'./figures/birds.js';
import{botch}from'./figures/botch.js';
import{fetch}from'./figures/fetch.js';
import{fish}from'./figures/fish.js';
import{horse}from'./figures/horse.js';
import{puff}from'./figures/puff.js';
import{runner}from'./figures/runner.js';

const FIGURES={botch,duck,fetch,fish,horse,penguin,puff,runner};

export const sculpt=(name,args)=>FIGURES[name](...args);

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)
self.onmessage=({data:{id,name,args}})=>{

const{pos,nor,idx,col,...rest}=sculpt(name,args);
const m={pos,nor,idx,col,...JSON.parse(JSON.stringify(rest))};
self.postMessage({id,m},[pos.buffer,nor.buffer,idx.buffer,col.buffer]);
};
