/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
export default async function ({ site, name, out }) {
  const p = spawn('node', ['tools/loader-test.mjs', site, name]);
  let said = '';
  p.stdout.on('data', (d) => (said += d)); p.stderr.on('data', (d) => (said += d));
  await new Promise((go) => p.on('close', go));
  fs.writeFileSync(`${out}/${name}.test.txt`, said);
}
