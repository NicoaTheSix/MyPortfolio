import fs from 'node:fs';import path from 'node:path';import {checkGame,dir} from './screen-check.mjs';
const args=process.argv.slice(2),at=args.indexOf('--report'),output=at>=0?path.resolve(args[at+1]):null;
console.log('[0/6] Inputs: '+dir+' (five-slot rules, preview, hints, CC0 bank)');console.log('[0/6] Output: '+(output||'terminal only'));
const report=checkGame();if(output)fs.writeFileSync(output,JSON.stringify(report,null,2));