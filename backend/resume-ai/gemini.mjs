const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';

export function gemini(key, transport = fetch, model = 'gemini-3.5-flash-lite') {
  if (!key?.trim()) throw Error('Set GEMINI_API_KEY locally using a new key.');
  return async ({system,user,signal}) => {
    const response = await transport(endpoint,{
      method:'POST', signal, redirect:'error',
      headers:{'Content-Type':'application/json','x-goog-api-key':key.trim()},
      body:JSON.stringify({model, input:user, system_instruction:system, store:false,
        generation_config:{max_output_tokens:2048}})
    });
    if (!response.ok) {
      const retry = response.headers.get('retry-after');
      const delay = retry && !/^\d+$/.test(retry) ? Date.parse(retry)-Date.now() : Number(retry)*1000;
      throw Object.assign(Error('Gemini HTTP '+response.status),{status:response.status,delay});
    }
    const data = await response.json();
    const parts = data.steps?.findLast(s=>s.type==='model_output')?.content ?? data.outputs;
    const text = data.output_text ?? parts?.filter(p=>p.type==='text').map(p=>p.text).join('');
    if (!text || (data.status && data.status!=='completed')) throw Error('No completed text response');
    return {text,usage:data.usage};
  };
}
