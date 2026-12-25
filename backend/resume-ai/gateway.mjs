import {createWorker} from './worker.mjs';
import {openai,openAIModel} from './openai.mjs';
import {tasks} from './prompts.mjs';

const origins = new Set(['https://jvenkat2104-debug.github.io','https://learn.sumahaa.com']);
const routes = Object.fromEntries([...tasks.keys()].map(route=>[route,[{provider:'openai',model:openAIModel}]]));
export function consume(counts,id) {
  const used = counts.clients[id] ?? 0;
  if (used>=10 || counts.total>=30) return false;
  counts.clients[id]=used+1;
  counts.total++;
  return true;
}

export async function gateway(request,env,ctx,transport=(url,opts)=>fetch(url,opts)) {
  const headers={'Cache-Control':'no-store','Vary':'Origin'};
  const reply=(status)=>new Response(null,{status,headers});
  const origin=request.headers.get('Origin');
  if (!origins.has(origin)) return reply(403);
  Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST',
    'Access-Control-Allow-Headers':'Content-Type, X-Resume-Consent'});
  if (!tasks.has(new URL(request.url).pathname.slice(1))) return reply(404);
  if (request.method==='OPTIONS') return reply(204);
  if (request.method!=='POST') return reply(405);
  const ip=request.headers.get('CF-Connecting-IP');
  if (!ip || request.headers.get('X-Resume-Consent')!=='adult-openai-v1') return reply(403);
  if (!env.OPENAI_API_KEY?.trim() || !env.LIMITS) return reply(503);
  if (!/^sk-[!-~]+$/.test(env.OPENAI_API_KEY.trim())) return reply(503);
  const app=createWorker({routes,providers:new Map([['openai',openai(env.OPENAI_API_KEY,transport)]]),
    admit:async()=>{
      const allowed=await env.LIMITS.getByName('pilot').take(ip);
      return {allowed,status:429};
    }});
  const response=await app.fetch(request);
  for (const [key,value] of Object.entries(headers)) response.headers.set(key,value);
  return response;
}
