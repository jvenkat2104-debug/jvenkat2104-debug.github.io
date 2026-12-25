import test from 'node:test';
import assert from 'node:assert/strict';
import {serve} from './index.mjs';
import {gateway} from '../resume-ai/gateway.mjs';

const learn='https://learn.sumahaa.com';
const pages='https://jvenkat2104-debug.github.io';
test('same path and query, no cookies, local redirects',async()=>{
  const res=await serve(new Request(learn+'/resume-studio?v=1',{headers:{Cookie:'private'}}),async(url,opts)=>{
    assert.equal(url,pages+'/resume-studio?v=1');
    assert.equal(opts.headers.has('Cookie'),false);
    return new Response(null,{status:301,headers:{Location:pages+'/resume-studio/?v=1','Set-Cookie':'private'}});
  });
  assert.equal(res.headers.get('Location'),learn+'/resume-studio/?v=1');
  assert.equal(res.headers.has('Set-Cookie'),false);
});
test('only Guide origins can preflight resume API',async()=>{
  for(const origin of [learn,pages,'https://other.sumahaa.com']){
    const res=await gateway(new Request('https://example.org/rewrite',{method:'OPTIONS',headers:{Origin:origin}}),{});
    assert.equal(res.headers.get('Access-Control-Allow-Origin'),origin.includes('other')?null:origin);
  }
});
test('static requests cannot change upstream or post',async()=>{
  const res=await serve(new Request(learn+'//example.com/'),async url=>{
    assert.equal(new URL(url).origin,pages);
    return new Response('missing',{status:404});
  });
  assert.equal(res.status,404);
  assert.equal((await serve(new Request(learn,{method:'POST'}))).status,405);
});
