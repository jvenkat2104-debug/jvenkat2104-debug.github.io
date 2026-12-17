export const openAIModel = 'gpt-6-luna';

// Standard USD rates per million tokens, including billed reasoning in output.
export function estimateUSD(usage) {
  const input = usage?.input_tokens, output = usage?.output_tokens;
  const cached = usage?.input_tokens_details?.cached_tokens ?? 0;
  if (![input,output,cached].every(n=>Number.isSafeInteger(n) && n>=0) || cached>input) return null;
  return ((input-cached)*0.10 + cached*0.01 + output*0.50)/1e6;
}

export function openai(key, transport=fetch) {
  if (!key?.trim()) throw Error('Set OPENAI_API_KEY locally.');
  return async ({model=openAIModel,system,user,signal})=>{
    if (model!==openAIModel) throw Error('Unsupported OpenAI model');
    const response = await transport('https://api.openai.com/v1/responses',{
      method:'POST',redirect:'manual',signal,
      headers:{Authorization:'Bearer '+key.trim(),'Content-Type':'application/json'},
      body:JSON.stringify({model,instructions:system,input:user,store:false,
        reasoning:{effort:'none'},max_output_tokens:2048})
    });
    if (!response.ok) {
      const retry = response.headers.get('retry-after');
      const delay = retry && !/^\d+$/.test(retry) ? Date.parse(retry)-Date.now() : Number(retry)*1000;
      throw Object.assign(Error('OpenAI HTTP '+response.status),{status:response.status,delay});
    }
    const data = await response.json();
    const parts = data.output?.filter(item=>item.type==='message' && item.role==='assistant')
      .flatMap(item=>item.content ?? []) ?? [];
    const text = parts.filter(p=>p.type==='output_text').map(p=>p.text).join('');
    if (data.status!=='completed' || !text.trim() || parts.some(p=>p.type==='refusal'))
      throw Object.assign(Error('No completed text response'),{name:'IncompleteResponse'});
    return {text,usage:data.usage,usd:estimateUSD(data.usage)};
  };
}
