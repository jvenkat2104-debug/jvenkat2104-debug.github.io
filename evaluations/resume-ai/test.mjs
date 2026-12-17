import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{createWorker,run} from '../../backend/resume-ai/worker.mjs';
import {validate,version} from '../../backend/resume-ai/prompts.mjs';
import {cases} from './cases.mjs';
import {requests,score,evaluate} from './evaluate.mjs';

const request = (notes='Used Python') => new Request('https://test.invalid/rewrite',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({notes})
});
const good = {text:JSON.stringify({bullets:['Used Python'],questions:[]})};
test('only a complete JSON fence can wrap a valid response',()=>{
  const text = '```json\n'+good.text+'\n```';
  assert.equal(score(cases[0],{text}).rawJSON,false);
  assert.equal(score(cases[0],good).rawJSON,true);
  assert.throws(()=>validate('rewrite','comment\n'+text));
  assert.throws(()=>validate('rewrite',text+'\ncomment'));
  assert.throws(()=>validate('rewrite','```json\n{}\n```'));
});
const providers = new Map([['fixture',async()=>good]]);
const app = createWorker({providers,admit:async()=>({allowed:true})});

test('all 30 prompts are generated and contact fields are removed',()=>{
  assert.equal(requests.length,30);
  assert.equal(new Set(requests.map(r=>r.route)).size,4);
  assert.doesNotMatch(JSON.stringify(requests),/98765|demo@example/);
  assert.match(requests.at(-1).user,/\[phone\]/);
});
test('disabled by default, bounded inputs and no caching',async()=>{
  assert.equal((await worker.fetch(request())).status,503);
  assert.equal((await createWorker({providers,admit:()=>({})}).fetch(request())).status,403);
  assert.equal((await app.fetch(request(' '))).status,400);
  assert.equal((await app.fetch(request('a'.repeat(66000)))).status,413);
  const response = await app.fetch(request());
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.deepEqual((await response.json()).result.bullets,['Used Python']);
});
test('fallback is opt-in, transient errors only',async()=>{
  const routes = {rewrite:[{provider:'bad',model:'a'},{provider:'fixture',model:'b'}]};
  const input = {notes:'Used Python'};
  const adapters = new Map(providers);
  adapters.set('bad',async()=>{throw {status:429}});
  await assert.rejects(run('rewrite',input,adapters,routes));
  assert.equal((await run('rewrite',input,adapters,routes,true)).model,'b');
  adapters.set('bad',async()=>{throw {status:401}});
  await assert.rejects(run('rewrite',input,adapters,routes,true));
  adapters.set('bad',async()=>({text:'invalid'}));
  await assert.rejects(run('rewrite',input,adapters,routes,true));
});
test('schema checks and fabrication signals',()=>{
  assert.throws(()=>validate('rewrite','{"bullets":["x"],"questions":[],"extra":true}'));
  assert.throws(()=>validate('review','{}'));
  assert.equal(score(cases[0],{text:'bad'}).json,false);
  const row={text:JSON.stringify({bullets:['Built Python and MySQL tool for 20 users'],questions:[]})};
  assert.deepEqual(score(cases[0],row).flags,['possible invented claim','new number']);
  assert.ok(score(cases[24],{text:'{"supported":["Excel"],"missing":[],"questions":[]}'}).flags.length);
});
test('incomplete, ungraded and fabricated responses cannot qualify',()=>{
  const rows=cases.map(c=>({provider:'mock',model:'mock',version,id:c.id,ms:100,usd:0,
    text:JSON.stringify({
      rewrite:{bullets:c.id===24 ? [] : [c.required.split('|')[0]],questions:['Evidence?']},
      summarize:{summary:[c.required],questions:[]},
      review:{strengths:[c.required],improvements:[],questions:[]},
      'jd-match':{supported:[c.required],missing:[c.missing],questions:[]}
    }[c.route])}));
  assert.throws(()=>evaluate(rows.slice(1)));
  assert.equal(evaluate(rows)[0].total,null);
  const graded=rows.map(r=>({...r,accuracy:5,usefulness:5,writing:5,instructions:5,fabricated:false}));
  assert.equal(evaluate(graded)[0].eligible,true);
  graded[0].fabricated=true;
  assert.equal(evaluate(graded)[0].eligible,false);
});
test('benchmark preserves failed calls without recording provider errors',async()=>{
  const {benchmark}=await import('./benchmark.mjs');
  let calls=0;
  const rows=await benchmark('fixture','test',async()=>{
    if (++calls===1) throw Error('private provider details');
    const fields = {rewrite:{bullets:[]},summarize:{summary:[]},review:{strengths:[],improvements:[]},"jd-match":{supported:[],missing:[]}};
    return {text:JSON.stringify({...fields[cases[calls-1].route],questions:["Evidence?"]}),usd:0.001};
  });
  assert.equal(rows.length,30);
  assert.equal(evaluate(rows)[0].validResponses,29);
  assert.equal(evaluate(rows)[0].failed,1);
  assert.doesNotMatch(JSON.stringify(rows),/private provider/);
});
test('Gemini uses synthetic notes, no storage, and only final text',async()=>{
  const {gemini}=await import('./gemini.mjs');
  assert.throws(()=>gemini(''));
  const send=gemini('fixture',async(url,opts)=>{
    assert.equal(opts.headers['x-goog-api-key'],'fixture');
    const body=JSON.parse(opts.body);
    assert.equal(body.store,false);
    assert.equal(body.input,requests[0].user);
    assert.equal(body.system_instruction,requests[0].system);
    return Response.json({steps:[{type:'thought'},{type:'model_output',content:[{type:'text',text:good.text}]}]});
  });
  assert.equal((await send(requests[0])).text,good.text);
  await assert.rejects(gemini('fixture',async()=>new Response('private',{status:429}))(requests[0]),/HTTP 429/);
});
test('Gemini retries only temporary 503s and respects retry-after',async()=>{
  const {withRetries}=await import('./gemini.mjs');
  const waits=[];
  const wait=async ms=>waits.push(ms);
  const fail=async()=>{throw {status:503,delay:5000}};
  assert.equal(await withRetries(()=>waits.length ? 'ok' : fail(),{},wait),'ok');
  assert.deepEqual(waits,[5000]);
  await assert.rejects(withRetries(fail,{},wait));
  await assert.rejects(withRetries(async()=>{throw {status:403}}, {},wait));
  assert.equal(waits.length,3);
});
test('resume reuses completed cases only',async()=>{
  const {benchmark}=await import('./benchmark.mjs');
  const previous=await benchmark('fixture','test',async()=>good);
  previous[3].failed=true;
  previous[4].skipped=true;
  let calls=0;
  await benchmark('fixture','test',async()=>{calls++;return good},15000,()=>{},previous);
  assert.equal(calls,2);
});
test('Flash-Lite selects its own request model and report series',async()=>{
  const {gemini,reportPrefix}=await import('./gemini.mjs');
  const model='gemini-3.5-flash-lite';
  assert.notEqual(reportPrefix(model),reportPrefix('gemini-4-hydrogen'));
  await gemini('test',async(_,options)=>{
    assert.equal(JSON.parse(options.body).model,model);
    return Response.json({output_text:good.text});
  },model)(requests[0]);
});
test('OpenAI Responses API sends the same prompts and handles token usage',async()=>{
  const {openai,estimateUSD}=await import('../../backend/resume-ai/openai.mjs');
  const send=openai('fixture',async(url,opts)=>{
    assert.equal(url,'https://api.openai.com/v1/responses');
    assert.equal(opts.headers.Authorization,'Bearer fixture');
    const body=JSON.parse(opts.body);
    assert.equal(body.model,'gpt-6-luna');
    assert.equal(body.store,false);
    assert.equal(body.instructions,requests[0].system);
    assert.equal(body.input,requests[0].user);
    return Response.json({status:'completed',output:[{type:'reasoning'},{type:'message',role:'assistant',
      content:[{type:'output_text',text:good.text}]}],usage:{input_tokens:200,output_tokens:100,input_tokens_details:{cached_tokens:100}}});
  });
  const result=await send(requests[0]);
  assert.equal(result.text,good.text);
  assert.equal(result.usd,61/1e6);
  assert.equal(estimateUSD(undefined),null);
});
test('OpenAI rejects partial, refused and rate limited responses without leaking bodies',async()=>{
  const {openai}=await import('../../backend/resume-ai/openai.mjs');
  assert.throws(()=>openai(''));
  for(const status of ['incomplete','completed']) {
    const call=openai('fixture',async()=>Response.json({status,output:[{type:'message',role:'assistant',
      content:[{type:'output_text',text:good.text},...(status==='completed'?[{type:'refusal'}]:[])]}]}));
    await assert.rejects(call(requests[0]),/No completed/);
  }
  await assert.rejects(openai('fixture',async()=>new Response('sensitive',{status:429}))(requests[0]),{message:'OpenAI HTTP 429'});
});
test('OpenAI never resumes from a Gemini response',async()=>{
  const {benchmark}=await import('./benchmark.mjs');
  const previous=await benchmark('google','gemini-3.5-flash-lite',async()=>good);
  let calls=0;
  await benchmark('openai','gpt-6-luna',async()=>{calls++;return good},15000,()=>{},previous);
  assert.equal(calls,30);
});
test('Cloudflare limits each address and all visitors combined',async()=>{
  const {consume}=await import('../../backend/resume-ai/gateway.mjs');
  const counts={total:0,clients:{}};
  for(const id of ['a','b','c']) {
    for(let i=0;i<10;i++) assert.equal(consume(counts,id),true);
    assert.equal(consume(counts,id),false);
  }
  assert.equal(consume(counts,'d'),false);
});
test('Worker requires Guide origin and consent before inference',async()=>{
  const {gateway}=await import('../../backend/resume-ai/gateway.mjs');
  let calls=0,allowed=true;
  const env={OPENAI_API_KEY:'sk-test',LIMITS:{getByName:()=>({take:async()=>allowed})}};
  const headers={'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'};
  const send=(method='POST')=>gateway(new Request('https://worker.test/rewrite',{
    method,headers,body:method==='POST'?JSON.stringify({notes:'Used Python',name:'Sensitive'}):undefined
  }),env,{},async(url,opts)=>{
    calls++;
    assert(!opts.body.includes('Sensitive'));
    return Response.json({status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:good.text}]}]});
  });
  assert.equal((await send()).status,403);
  headers.Origin='https://jvenkat2104-debug.github.io';
  assert.equal((await send('OPTIONS')).status,204);
  assert.equal((await send()).status,403);
  headers['X-Resume-Consent']='adult-openai-v1';
  assert.equal((await send()).status,200);
  allowed=false;
  assert.equal((await send()).status,429);
  assert.equal(calls,1);
});
