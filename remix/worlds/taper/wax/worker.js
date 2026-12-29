/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{mould}from'./kinds.js';

const kept=new Map();
onmessage=({data:{id,spec,burnt,drop}})=>{
if(drop){
kept.delete(id);
return;
}
if(spec)kept.set(id,mould(spec));
const made=kept.get(id)?.at(burnt);
if(!made)return;
postMessage({id,burnt,...made},[made.pos.buffer,made.nor.buffer,made.idx.buffer]);
};
