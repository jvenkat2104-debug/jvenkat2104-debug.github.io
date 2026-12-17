# Resume AI pilot

The Cloudflare entry point is cloudflare.mjs. The checks below use fake providers. No SDK, credentials, network or site build is needed for the checks. Use Node 24 from the repository root.

~~~sh
node --test evaluations/resume-ai/test.mjs
node evaluations/resume-ai/benchmark.mjs
node evaluations/resume-ai/evaluate.mjs
~~~

The second command runs a negative control. All 30 intentionally invalid replies should be rejected. The third prints the exact versioned prompts for inspection. None of these commands measures a real model.

## Worker interface

The unconfigured handler in worker.mjs returns 503 for supported POST requests until configured. Tests inject fake adapters with createWorker. Supply application/json. Inputs are plain strings up to 8,000 characters each.

| Route | Inputs | Result arrays |
| --- | --- | --- |
| /rewrite | notes | bullets, questions |
| /summarize | notes | summary, questions |
| /jd-match | notes, job | supported, missing, questions |
| /review | notes | strengths, improvements, questions |

Each success includes result, provider, model and version. The router takes a server-owned map of route names without leading slashes to ordered arrays of {provider, model}. A provider is an async function registered by name in a Map. It receives {model, system, user, signal} and returns {text, usd}, where text is the raw JSON string and usd is the actual per-call dollar cost for evaluation. Honor the abort signal and translate upstream HTTP failures to errors with numeric status. An explicitly permitted fallback can handle 429, 502, 503 and 504. Invalid JSON and authentication errors stop the request.

Review audience eligibility, spending controls and abuse protection before increasing the pilot limits. Keep credentials in backend secrets. Configure CORS for the Guide, limit output tokens, disable content logging and disclose provider retention. Email and phone masking is partial and can also mask numeric identifiers. Names, addresses and other private details may remain. Send only reviewed, necessary fields. A valid JSON object can still contain false claims. Require user approval before applying any output.

## Comparing models

The 30 synthetic cases cover students (5), freshers (4), professionals (4), leaders (3), mixed or regional language (4), fabrication traps (4), job matching (3) and reviews (3). Add consented anonymised examples before a production decision. Bump the version in prompts.mjs when changing prompts or the benchmark.

1. For each candidate call benchmark(provider, model, adapter) from evaluations/resume-ai/benchmark.mjs. It runs sequentially without fallback. Preserve all rows, including failures. Record actual cost including billed reasoning. Keep outputs under ignored tmp/.
2. Blind the provider names during human review. Compare each response with the source in cases.mjs. Record fabricated as a boolean and rate accuracy, usefulness, writing and instructions from 0 to 5. Use 0 for unusable, 3 for usable after edits and 5 for ready to accept. Mark any unsupported material claim as fabricated. Check translation fidelity with a fluent reviewer.
3. Combine the rows into one UTF-8 JSON array. Run the command below. Supply one complete set per provider and model. A missing grade or unknown cost prevents qualification.

~~~sh
node evaluations/resume-ai/evaluate.mjs tmp/results.json
~~~

Example row before adding the other 29 cases (illustrative figures only)

~~~json
{"provider":"example","model":"sample","version":"resume-1","id":1,"text":"{\"bullets\":[\"Built a Python app to manage library books.\"],\"questions\":[]}","usd":0.001,"ms":750,"fabricated":false,"accuracy":5,"usefulness":5,"writing":5,"instructions":5}
~~~

Weights are accuracy 30, usefulness 20, writing 15, instructions 10, schema success 10, cost 10 and speed 5. Initial full-credit targets are $0.001 per request and 2 seconds on average. Above either target multiply its points by target divided by observed mean. The proposed pilot threshold is 80/100 with zero material fabrications and no unresolved flags. Keyword and numeric checks can miss paraphrases or flag legitimate wording. Investigate any false positives and rerun the same checks for every candidate. Choose the cheapest qualifying candidate after privacy review. A small pilot cannot establish zero risk.
## Live synthetic benchmarks

The optional runners contact the selected provider and may incur charges. Run from PowerShell at the repository root. Enter credentials only at the masked prompt. Omit switches for a single unsaved test. Use -All for a fresh run or -Resume to reuse the latest matching model report. Gemini defaults to Flash-Lite. Add -Hydrogen only for legacy tests.

~~~powershell
.\evaluations\resume-ai\run-openai.ps1 -All
.\evaluations\resume-ai\run-openai.ps1 -Resume
.\evaluations\resume-ai\run-gemini.ps1 -Resume
node evaluations/resume-ai/compare.mjs --answers
~~~

Reports stay in tmp/. Comparison uses only shared completed IDs. Review flagged cases and every factual claim manually. The model receives the same prompt without forced JSON mode. Raw JSON compliance is tracked separately from validation after removing a single Markdown JSON fence. For OpenAI GPT-6 Luna, the adapter requests no reasoning and estimates standard token costs using [published rates](https://developers.openai.com/api/docs/pricing). Verify against billing before relying on estimates. Gemini cost is unknown until billing tier is confirmed. The Cloudflare pilot uses OpenAI only.

## Cloudflare pilot

Deploy from backend/resume-ai with Node 24, npm ci, npx wrangler login and npx wrangler deploy. Set OPENAI_API_KEY using npx wrangler secret put OPENAI_API_KEY in an interactive terminal. Never place secrets in source or the Pages build. Removing this secret disables inference. Keep the Worker URL and the Guide origin in sync with site/assets/resume-studio.js and gateway.mjs.

Only the Guide origin is allowed for browser requests. The consent header represents user self-attestation, not verified age or authentication. Non-browser clients can forge these headers. A single SQLite-backed Durable Object enforces 10 valid attempts per connecting IP and 30 overall each UTC day. Shared networks share a quota. Failed provider calls count. No automatic retries or Gemini fallback. These are request caps, not a dollar budget. Monitor actual costs and set account billing alerts separately.

The object replaces its counters and hashed IP keys on the next valid request after UTC midnight. IP hashes are pseudonymous. The application does not persist resume content on the Worker. Cloudflare processes network traffic and OpenAI receives the approved text with store disabled. Provider retention policies still apply. Review and job matching prefill editable text excluding the dedicated name, contact and links fields. Users should remove sensitive information from free text before sending.
