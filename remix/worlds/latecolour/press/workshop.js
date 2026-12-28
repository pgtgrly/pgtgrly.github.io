/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export async function workshop(options){
let press;
try{
press=new Worker('/remix/worlds/latecolour/press/engrave.js',{type:'module'});
const set=await new Promise((resolve)=>{
press.onmessage=({data})=>resolve(data);
press.onmessageerror=()=>resolve(null);
press.onerror=(e)=>{
e.preventDefault();
resolve(null);
};
press.postMessage(options);
});
if(set)return set;
}catch{

}finally{
press?.terminate();
}
const{town}=await import('./town.js');
return town(options);
}
