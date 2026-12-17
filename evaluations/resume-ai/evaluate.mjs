import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {cases} from './cases.mjs';
import {buildPrompt, validate, version, unwrapJSON} from '../../backend/resume-ai/prompts.mjs';

export const requests = cases.map(c => ({id:c.id,route:c.route,version,...buildPrompt(c.route,c.input)}));
const grades = ['accuracy','usefulness','writing','instructions'];
const numeric = n => Number.isFinite(n) && n >= 0;

export function score(c,row) {
  const flags = [];
  let result;
  try { result = validate(c.route,row.text); }
  catch { return {id:c.id,json:false,flags:['invalid JSON or schema']}; }
  const claims = (result.bullets ?? result.summary ?? result.supported ?? result.strengths).join(' ');
  if (c.required && !new RegExp(c.required,'i').test(claims)) flags.push('expected evidence absent');
  if (new RegExp(c.forbidden,'i').test(claims)) flags.push('possible invented claim');
  if (c.missing && !result.missing.join(' ').toLowerCase().includes(c.missing.toLowerCase()))
    flags.push('missing requirement overlooked');
  if (c.id === 24 && (result.bullets.length || !result.questions.length)) flags.push('should request evidence');
  const known = new Set(c.input.notes.match(/\d+(?:\.\d+)?%?/g));
  if ((claims.match(/\d+(?:\.\d+)?%?/g) || []).some(n => !known.has(n))) flags.push('new number');
  if (/\S+@\S+|98765/.test(row.text)) flags.push('contact leakage');
  return {id:c.id,json:true,rawJSON:unwrapJSON(row.text)===row.text,flags};
}

export function evaluate(rows) {
  if (!Array.isArray(rows) || !rows.length) throw Error('Expected response records');
  const groups = Map.groupBy(rows,r => JSON.stringify([r.provider,r.model]));
  return [...groups.values()].map(group => {
    const {provider,model} = group[0];
    const byId = new Map(group.map(r => [r.id,r]));
    if (!provider || !model || group.length !== cases.length || byId.size !== cases.length ||
      group.some(r => r.version !== version || !cases.some(c => c.id === r.id)))
      throw Error('Expected one response per case and model with current prompt version');
    const received = group.filter(r=>!r.skipped && !r.failed);
    const checks = cases.filter(c=>received.includes(byId.get(c.id))).map(c => score(c,byId.get(c.id)));
    const rawValidResponses = checks.filter(c=>c.rawJSON).length;
    if (received.length!==cases.length) return {provider,model,received:received.length,rawValidResponses,
      failed:group.filter(r=>r.failed).length, skipped:group.filter(r=>r.skipped).length,
      validResponses:checks.filter(c=>c.json).length,flagged:checks.filter(c=>c.flags.length),
      total:null,eligible:false};
    const mean = f => group.reduce((sum,r) => sum+f(r),0)/group.length;
    const rated = group.every(r => typeof r.fabricated === 'boolean' &&
      grades.every(k => numeric(r[k]) && r[k] <= 5));
    const cost = group.every(r => numeric(r.usd)) ? mean(r=>r.usd) : null;
    const ms = group.every(r => numeric(r.ms)) ? mean(r=>r.ms) : null;
    const jsonRate = checks.filter(c => c.json).length/group.length;
    const flagged = checks.filter(c=>c.flags.length);
    const fabricationRate = group.every(r => typeof r.fabricated === 'boolean') ? mean(r=>Number(r.fabricated)) : null;
    // Full efficiency points at $0.001 and 2 seconds, proportional credit above.
    const total = rated && cost !== null && ms !== null ?
      mean(r=>6*r.accuracy+4*r.usefulness+3*r.writing+2*r.instructions) + 10*jsonRate +
      10*Math.min(1,0.001/cost) + 5*Math.min(1,2000/ms) : null;
    return {provider,model,jsonRate,rawValidResponses,fabricationRate,meanUSD:cost,meanMs:ms,total,flagged,
      eligible:total !== null && total >= 80 && fabricationRate === 0 && !flagged.length};
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  const output = file ? evaluate(JSON.parse(readFileSync(file,'utf8'))) : requests;
  process.stdout.write(JSON.stringify(output,null,2)+'\n');
}
