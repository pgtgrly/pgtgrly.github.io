/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{make}from'./models.js';

onmessage=({data})=>{
for(const name of data)postMessage(make(name));
self.close();
};
