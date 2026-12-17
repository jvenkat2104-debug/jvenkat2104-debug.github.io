import {pathToFileURL} from 'node:url';
import {runBenchmark} from './runner.mjs';
import {gemini} from '../../backend/resume-ai/gemini.mjs';
export {gemini};
export {withRetries} from './runner.mjs';
const hydrogen = 'gemini-4-hydrogen';
export function reportPrefix(model) {
  if (model === hydrogen) return 'gemini-';
  if (model === 'gemini-3.5-flash-lite') return model+'-';
  throw Error('Unsupported model');
}

async function main() {
  const model = process.argv[3] ?? 'gemini-3.5-flash-lite';
  await runBenchmark({provider:'google',model,prefix:reportPrefix(model),
    send:gemini(process.env.GEMINI_API_KEY,fetch,model)});
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  main().catch(e=>{console.error(e.status ? 'HTTP '+e.status : e instanceof SyntaxError ? 'Invalid JSON' : e.name==='Error' ? e.message : 'Check network or timeout');process.exitCode=1;});
