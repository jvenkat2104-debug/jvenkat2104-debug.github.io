import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs';
import {benchmark} from './benchmark.mjs';
import {requests,evaluate} from './evaluate.mjs';
import {validate} from '../../backend/resume-ai/prompts.mjs';
import {setTimeout as sleep} from 'node:timers/promises';

export async function withRetries(send,args,wait=sleep) {
  for (let attempt=0; ; attempt++) {
    try { return await send(args); }
    catch (e) {
      if (e.status!==503 || attempt>=2 || e.delay>30000) throw e;
      const delay=Math.max(e.delay || 0, [3000,9000][attempt]+Math.round(Math.random()*1000));
      if (wait===sleep) console.log('HTTP 503. Retrying in',Math.ceil(delay/1000),'seconds.');
      await wait(delay,undefined,{signal:args.signal});
    }
  }
}

export async function runBenchmark({provider,model,prefix,send}) {
  const mode = process.argv[2];
  if (!['--smoke','--all','--resume'].includes(mode)) throw Error('Choose --smoke, --resume or --all.');
  mkdirSync(new URL("../../tmp/",import.meta.url),{recursive:true});
  console.log('Testing',model);
  if (mode==='--smoke') {
    const first = requests[0];
    const response = await withRetries(send,{...first,signal:AbortSignal.timeout(90000)});
    console.log(validate(first.route,response.text));
    return;
  }
  let stopped = false, diagnostic, previous=[];
  if (mode==='--resume') {
    const dir = new URL('../../tmp/',import.meta.url);
    const latest = readdirSync(dir).filter(f=>f.startsWith(prefix) && /^\d+\.json$/.test(f.slice(prefix.length))).sort().at(-1);
    if (!latest) throw Error('No previous report');
    previous = JSON.parse(readFileSync(new URL(latest,dir),'utf8'));
    console.log('Resuming from',latest);
  }
  const path = new URL('../../tmp/'+prefix+Date.now()+'.json', import.meta.url);
  function save(rows) {
    const last = rows.at(-1);
    if (last.failed) last.diagnostic = diagnostic;
    if (!last.skipped) {
      writeFileSync(path,JSON.stringify(rows,null,2));
      console.log('Case',last.id,'of',requests.length,last.failed ? diagnostic : 'received');
    }
  }
  const rows = await benchmark(provider,model,async args=>{
    if (stopped) throw Error('Stopped');
    try { return await withRetries(send,args); }
    catch (e) {
      stopped = true;
      diagnostic = e.status ? 'HTTP '+e.status : e.name==='TimeoutError' ? 'timeout' :
        e.name==='TypeError' ? 'network error' : 'unexpected response';
      console.error('Stopped:',diagnostic);
      throw e;
    }
  },90000,save,previous);
  writeFileSync(path,JSON.stringify(rows,null,2));
  console.log(path.pathname, stopped ? {failed:1, skipped:rows.filter(r=>r.skipped).length} : evaluate(rows));
  if (stopped) process.exitCode=1;
}
