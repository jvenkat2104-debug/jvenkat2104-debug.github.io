import {pathToFileURL} from 'node:url';
import {runBenchmark} from './runner.mjs';
import {openai,openAIModel} from '../../backend/resume-ai/openai.mjs';

async function main() {
  await runBenchmark({provider:'openai',model:openAIModel,prefix:'openai-'+openAIModel+'-',
    send:openai(process.env.OPENAI_API_KEY)});
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  main().catch(e=>{console.error(e.status ? 'HTTP '+e.status : e instanceof SyntaxError ? 'Invalid JSON' : e.name==='Error' ? e.message : 'Check network or timeout');process.exitCode=1;});
