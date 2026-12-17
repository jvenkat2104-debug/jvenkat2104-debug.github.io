import {buildPrompt, validate, version, tasks} from './prompts.mjs';

// Replace these test bindings only when approved providers are configured.
export const config = Object.fromEntries([...tasks.keys()].map(route =>
  [route, [{provider:'fixture', model:'offline'}]]));

export async function run(route, input, providers, routes = config, allowFallback = false) {
  const prompt = buildPrompt(route,input);
  const choices = routes[route] ?? [];
  for (const [index, choice] of choices.entries()) {
    if (index && !allowFallback) break;
    const adapter = providers.get(choice.provider);
    if (!adapter) throw Error('configuration');
    let response;
    try {
      response = await adapter({...prompt, model:choice.model, signal:AbortSignal.timeout(15000)});
    } catch (error) {
      if ([429,502,503,504].includes(error?.status) && allowFallback && index+1<choices.length) continue;
      const code = Number.isInteger(error?.status) ? 'provider '+error.status :
        ['TypeError','TimeoutError','SyntaxError','IncompleteResponse'].includes(error?.name)
          ? error.name : 'provider unavailable';
      throw Object.assign(Error('provider'),{code});
    }
    return {result:validate(route,response.text), version, ...choice};
  }
  throw Error('unavailable');
}

// No default public provider. Admission must enforce consent and quotas before inference.
export function createWorker({providers, routes = config, admit} = {}) {
  return {async fetch(request) {
    const reply = (status,body) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
    const route = new URL(request.url).pathname.slice(1);
    if (!tasks.has(route)) return reply(404,{error:'unknown route'});
    if (request.method !== 'POST') return reply(405,{error:'POST required'});
    if (!admit || !providers) return reply(503,{error:'AI disabled'});
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
      return reply(415,{error:'JSON required'});
    let input;
    try {
      const reader = request.body.getReader();
      const decoder = new TextDecoder();
      let size = 0, body = '';
      while (true) {
        const {value,done} = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 65536) {
          await reader.cancel();
          return reply(413,{error:'too large'});
        }
        body += decoder.decode(value,{stream:true});
      }
      input = JSON.parse(body + decoder.decode());
      buildPrompt(route,input);
    } catch { return reply(400,{error:'invalid input'}); }
    let policy;
    try { policy = await admit(request,route); } catch { return reply(503,{error:'unavailable'}); }
    if (policy?.allowed !== true) return reply(policy?.status===429 ? 429 : 403,{error:'access denied'});
    try {
      return reply(200,await run(route,input,providers,routes,policy.allowFallback === true));
    } catch (e) { return reply(502,{error:e.code ?? 'invalid model output'}); }
  }};
}

export default createWorker();
