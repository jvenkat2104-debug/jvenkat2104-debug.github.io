import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {requests,evaluate} from './evaluate.mjs';

// Evaluate raw output before validation so failed calls stay in the denominator.
export async function benchmark(provider,model,adapter,timeoutMs=15000,checkpoint=()=>{},previous=[]) {
  const rows = [];
  for (const {id,version,system,user} of requests) {
    const saved = previous.find(r=>r.id===id && r.provider===provider && r.model===model &&
      r.version===version && !r.failed && !r.skipped && r.text);
    if (saved) { rows.push(saved); continue; }
    const start = performance.now();
    const row = {id,version,provider,model};
    try {
      const response = await adapter({system,user,model,signal:AbortSignal.timeout(timeoutMs)});
      row.text = response.text;
      if (response.usage) row.usage = response.usage;
      row.usd = response.usd ?? null;
    } catch (error) {
      row.text = '';
      row.usd = null;
      if (error?.message === 'Stopped') row.skipped = true;
      else row.failed = true;
    }
    row.ms = performance.now()-start;
    rows.push(row);
    checkpoint(rows);
  }
  return rows;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = await benchmark('fixture','intentionally-invalid',async()=>({text:'{}',usd:0}));
  const [report] = evaluate(rows);
  console.log('Offline negative control. No model was called.');
  console.log({cases:rows.length,rejected:report.flagged.length,eligible:report.eligible});
  if (report.eligible || report.flagged.length !== rows.length) process.exitCode=1;
}
