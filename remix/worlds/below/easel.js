/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{paintThing}from'./painter.js';

onmessage=({data})=>{
const done=paintThing(data);
postMessage(done,[...done.pictures,...(done.small??[])]);
};
