import {readdirSync,readFileSync} from 'node:fs';
import {openAIModel} from '../../backend/resume-ai/openai.mjs';
import {cases} from './cases.mjs';
import {score} from './evaluate.mjs';
import {version} from '../../backend/resume-ai/prompts.mjs';

const dir=new URL('../../tmp/',import.meta.url);
function latest(provider,model,prefix) {
  const name=readdirSync(dir).filter(f=>f.startsWith(prefix) && /^\d+\.json$/.test(f.slice(prefix.length))).sort().at(-1);
  if (!name) return new Map();
  const rows=JSON.parse(readFileSync(new URL(name,dir),'utf8'));
  return new Map(rows.filter(r=>r.provider===provider && r.model===model && r.version===version &&
    !r.failed && !r.skipped && r.text).map(r=>[r.id,r]));
}
const flash='gemini-3.5-flash-lite';
const results=[latest('google',flash,flash+'-'),latest('openai',openAIModel,'openai-'+openAIModel+'-')];
const shared=cases.filter(c=>results.every(r=>r.has(c.id)));
console.log('Responses received (Flash-Lite, OpenAI):',results.map(r=>r.size),'Matched cases:',shared.length);
if (shared.length) {
  console.table(results.map(result=>{
    const rows=shared.map(c=>result.get(c.id));
    const checks=shared.map((c,i)=>score(c,rows[i]));
    const elapsed=rows.map(r=>r.ms).sort((a,b)=>a-b);
    const mid=Math.floor(rows.length/2);
    return {model:rows[0].model,valid:checks.filter(c=>c.json).length,
      rawJSON:checks.filter(c=>c.rawJSON).length,reviewIDs:checks.filter(c=>c.flags.length).map(c=>c.id).join(','),
      medianMs:Math.round((elapsed[mid]+elapsed[Math.floor((rows.length-1)/2)])/2),
      estimatedUSD:rows.every(r=>Number.isFinite(r.usd))?rows.reduce((sum,r)=>sum+r.usd,0).toFixed(6):'unknown'};
  }));
  if(process.argv.includes('--answers')) for(const c of shared)
    console.log(c.id,c.input,...results.map(r=>r.get(c.id).text));
}
