/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


const loads={};
export const load=(name)=>
(loads[name]??=(async()=>{
if(!globalThis.DecompressionStream)return null;
const answer=await fetch(new URL(`./baked/${name}.bin`,import.meta.url));
if(!answer.ok)return null;
return new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
})().catch(()=>null));
