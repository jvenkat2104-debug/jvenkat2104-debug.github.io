# Agentic AI in Practice

**From First Tool Call to Production**

**Level: Beginner** · Basic Python helps. The first exercise and browser lab use synthetic data and need no API key.

An incident alert says checkout errors are rising. What evidence do you need before sending an update? In this guide, you build an assistant that checks a runbook, reads simulated metrics, and drafts a summary for an operator to review. Each lesson uses the same checkout incident, so you can see what changes when you move from a Python script to an agent and then to a workflow with an approval step.

## Start with the offline lab

[Download the companion guide and examples](../../../downloads/agentic-ai-production-guide.zip). Extract it and open a terminal in the folder containing `README.md`. With Python 3.11 or later, run:

```powershell
python examples/triage.py normal
python examples/triage.py missing
python -m unittest discover -s tests
python -m http.server 8001 --bind 127.0.0.1 --directory docs
```

Open `http://127.0.0.1:8001/` and choose **Browser lab**. Draft an update, reject it, and check that publication stays disabled. Then draft and approve an update, publish it twice, and check that the simulator skips the second attempt.

## Follow the same incident through each lesson

| Lesson | What to look for |
| --- | --- |
| Plain Python | See how predictable rules handle evidence and identify missing data. |
| LangChain | Let a model choose between read-only tools and return a structured draft. |
| LangGraph | Pause a workflow for human review, then resume it with a decision. |
| Google ADK | Compare how another framework defines an agent, exposes a tool, and starts a session. |
| Production readiness | Plan deadlines, durable approval records, duplicate prevention, and rollback. |
| Browser lab | Try the approval flow with simulated publication. |

LangChain and LangGraph can be used together. The first introduces model-driven tool selection, and the second makes workflow state and approval explicit. The ADK example is a separate implementation of the same scenario. The provider examples require your own credentials and may incur charges.

## Evaluate the behavior

| Scenario | Expected behavior |
| --- | --- |
| Runbook missing | Flag the gap and ask the service owner for guidance. |
| Metrics time out | Mark the error rate unknown. In a deployed workflow, bound any retries before returning a partial draft. |
| Tool output contains an instruction | Treat it as data. The instruction cannot grant permission to publish. |
| Operator rejects the draft | Block publication for that draft. |
| An approved draft is submitted twice | Publish it once. A deployed service needs durable state to preserve this behavior across restarts. |

## Retrieval exercise — Find the right runbook

Use three synthetic runbooks. Search the instruction column first, then repeat with the title and heading included. Keep the same questions and search method so you can see what changes when each passage carries its context.

| Runbook | Section | Instruction |
| --- | --- | --- |
| Scheduled file missing | First checks | Check the sender’s delivery window and the landing folder. |
| Checkout errors | First checks | Check the gateway health and recent error rate. |
| Delayed dashboard | First checks | Check the latest successful warehouse load. |

Ask “What should I check when a scheduled file is missing?”, “What should I check when checkout errors rise?”, and “Who should I page after hours?” Record which passage was retrieved and whether the answer is supported. The first two should cite the scheduled-file and checkout runbooks respectively. The last should say the supplied runbooks do not specify an on-call contact. Try it on paper or with simple keyword matching in Python before adding a model.

### Follow a late file from alert to decision

Use this synthetic alert: “The daily sales file for job `sales-import` was due at 09:00 and is still missing.” A simulated scheduler reports that `sales-import` is waiting for input and has made zero attempts. Use those facts to test each part of the assistant. The runbook supplies the procedure, and the scheduler supplies the current status.

1. Retrieve **Scheduled file missing → First checks**. Cite that section when advising the operator to check the delivery window and landing folder.
2. Look up `sales-import` in the simulated scheduler. Record `waiting_for_input` and zero attempts as a separate observation.
3. Draft the update: “The sales file is late. The scheduler is waiting for input and has made zero attempts. Check the sender’s delivery window and landing folder.” Save the evidence with the draft.
4. If the file later arrives, ask an operator to approve any proposed simulated rerun. A rejection leaves the job untouched. A retry of an already approved and completed request should record that it was already handled.

| Agent component | What to build or check |
| --- | --- |
| Perception | Extract the file, job name, and expected arrival time. If the job name is missing, ask for it before querying the scheduler. |
| Reasoning | Explain that the scheduler is waiting for input. Zero attempts gives no evidence that the downstream job ran and failed. |
| Planning | Look up the runbook, check the scheduler, and decide whether there is enough evidence to recommend an action. |
| Memory | Keep the completed checks and their results in state for this incident, including across the approval pause. |
| Tool execution | Use separate read-only tools for runbook lookup and scheduler status. |
| Guardrails | Recommend checking the delivery window and landing folder. If the file later arrives and a rerun is appropriate, require an operator to approve the simulated action. |
| Observability | Record the incident ID, runbook section, scheduler result, and any approval or rejection. |

Run the scenario three ways. With the original alert, expect a cited answer and no rerun. With the job name removed, expect a clarification question and no scheduler call. With the file present and a rerun proposed, reject the action first and verify that no rerun occurs. Then approve a fresh request and verify that retrying it does not trigger a second simulated rerun.

### Extend the lab with one tool at a time

| What to try | How to use it in this exercise |
| --- | --- |
| [FAISS](https://github.com/facebookresearch/faiss) | Index embeddings for the same passages. Compare the top result with the keyword baseline on the same questions. |
| Vector database | Try a service such as [Qdrant](https://qdrant.tech/documentation/) when you want a persistent index with metadata filters. For example, limit matches to current runbooks owned by the data team. FAISS is a similarity-search library you embed in your program. |
| [Ragas](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/) | Check retrieval and answer faithfulness separately. A plausible answer can still cite the wrong runbook. |
| [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) | Branch when the job name is missing and pause the workflow for approval before the simulated action. |

The architecture checklist is adapted from [Daniel Lambert’s post](https://lnkd.in/p/gnJ7rv6B). The optional tool choices draw on [Priyanka SG’s AI engineering repository list](https://lnkd.in/p/gRAac_3S).

To check the workflow before replacing a tool or prompt, use the [runbook evaluation scorecard](mlops-and-operating-ai.md#runbook-assistant-evaluation-scorecard).

## Read-only MCP lab — Check a simulated scheduler

The Model Context Protocol (MCP) lets an application discover and call tools exposed by a server. Here your Python client starts a local server over standard input and output, lists its tools, and calls `get_job_status`. The server reads fictional scheduler data. The lab needs no model, API key, or running scheduler. [MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture)

In a clean Python 3.11+ environment, install the SDK with `python -m pip install "mcp==1.26.0"`. Save this example as `scheduler_lab.py` and run `python scheduler_lab.py`.

```python
import asyncio
import json
from pathlib import Path
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp.server.fastmcp import FastMCP

server = FastMCP("Simulated scheduler")


@server.tool()
def get_job_status(job_id: str) -> str:
    """Look up a fictional job without changing its state."""
    if job_id == "sales-import":
        result = {"job_id": job_id, "status": "waiting_for_input", "attempts": 0}
    else:
        result = {"job_id": job_id, "status": "unknown_job"}
    return json.dumps(result)


async def main() -> None:
    process = StdioServerParameters(
        command=sys.executable,
        args=[str(Path(__file__).resolve()), "--server"],
    )
    async with stdio_client(process) as (reader, writer):
        async with ClientSession(reader, writer) as client:
            await client.initialize()
            tools = await client.list_tools()
            print("Discovered:", ", ".join(tool.name for tool in tools.tools))

            for job_id in ("sales-import", "missing-job"):
                result = await client.call_tool("get_job_status", {"job_id": job_id})
                if result.isError:
                    raise RuntimeError(f"Status lookup failed for {job_id}")
                print(result.content[0].text)


if __name__ == "__main__":
    if "--server" in sys.argv:
        server.run(transport="stdio")
    else:
        asyncio.run(main())
```

Expect one discovered tool, `waiting_for_input` with zero attempts for `sales-import`, and `unknown_job` for `missing-job`. For an unknown job, the assistant should ask the operator to verify the ID. The result gives no evidence about whether that job ran. Add the two outcomes to your scorecard.

### Optional exercise — Trace downstream reports

Use a synthetic dependency table with two rows: `daily-sales.csv → sales-import` and `sales-import → morning-sales-report`. Answer “Which report may be affected?” by following the two relationships. Compare that with “What first checks does the runbook recommend?”, which calls for passage retrieval. If you try GraphRAG, compare its answers and evidence with this small baseline on the same questions.

## Production exercise — Use the metric rule in force at the time

An agent can retrieve the right records and still give the wrong business answer if it applies today’s definition to an older report. A fuel-station shift makes the difference concrete. This exercise draws on the distinction described in [Vamsee Krishna Srirama’s LinkedIn post](https://www.linkedin.com/posts/jvamsee_aigovernance-knowledgegraph-datastrategy-share-7534941653216776192-6GiR/).

| Concept | Fuel-station example |
| --- | --- |
| Semantic model | Defines shift variance as actual collections minus expected collections and specifies which refunds and credit sales each rule includes. |
| Ontology | Defines how stations, pumps, sales, shifts, and payments relate. For example, a sale belongs to a shift. |
| Knowledge graph | Connects individual records. A particular sale took place on Pump 3 during the evening shift and was paid by UPI. |

For this exercise, use two fictional rules. The finance reporting owner approves both versions, and the new one takes effect on 1 October 2026 based on the station’s local shift date.

| Rule version | When it applies | Expected collections |
| --- | --- | --- |
| `shift-variance-v1` | Before 1 October 2026 | Include unpaid credit sales in expected collections. |
| `shift-variance-v2` | From 1 October 2026 | Include credit sales only when payment arrives. |

Give the agent a 30 September shift with ₹900 actually collected, ₹1,000 in expected cash and UPI collections, and ₹200 in unpaid credit sales. There are no refunds in this example. Ask it to calculate the variance and name the rule it used. The expected answer is **−₹300 using `shift-variance-v1`**. Repeat with the same sample amounts dated 1 October. The expected answer is **−₹100 using `shift-variance-v2`**.

Check that the agent selects the rule by shift date, shows its calculation, and names the version. If the shift date is missing, it should ask for it. To reproduce an earlier report, retain the source records or their snapshot ID alongside the rule version, effective date, and approval record.

## Product exercise — Choose what to fund first

An operations team can fund one pilot this term. Its options are a runbook assistant with approved documents, a reconciliation assistant whose metric definitions still need finance approval, and an automated incident broadcaster whose operator approval process is still being designed.

Write a one-page **First / Next / Later** brief. For the first pilot, name the business outcome, the owner, the data and people required, and one measure of success. Explain what would move each deferred project up the list. For example, a runbook pilot could measure the share of set questions answered with the correct source and track time to find the right instruction.

## Continue with Stanford CS329Z

After the offline lab, use Stanford’s Fall 2026 course to study how retrieval, tools, and workflow state fit together. The course schedule links to released slides, videos, and readings. The syllabus describes two applied assignments and a quarter-long project. [Stanford CS329Z course schedule](https://cs329z.stanford.edu/) · [Lecture 1 — What Are AI Agents?](https://www.youtube.com/watch?v=DGI4vucR71w)

### A four-week self-study plan

| Week | Study | Build and check |
| --- | --- | --- |
| 1 | Agent basics, retrieval, function calling, and MCP | Run the late-file exercise and the [read-only MCP lab](#read-only-mcp-lab-check-a-simulated-scheduler). Explain which facts come from the runbook and which come from the scheduler. |
| 2 | Workflow state, memory, and orchestration | Use the approval exercise to trace what state must survive a pause. Check what happens when the operator rejects a draft. |
| 3 | Evaluation and optimization | Run the [evaluation scorecard](mlops-and-operating-ai.md#runbook-assistant-evaluation-scorecard), change one prompt or retrieval rule, and compare the results on the same cases. |
| 4 | Security and multi-agent design | Sketch the tools and permissions the assistant needs. Explain what evidence would justify introducing a second agent and how you would test that handoff. |

Use Jugal Bhatt’s progression as a study order. Begin with a small agent and clear prompts, connect one tool, then evaluate the behavior. Explore context management, memory, and multi-agent coordination as the project grows. The Hugging Face course is an optional companion to the local MCP lab. [Hugging Face MCP Course](https://huggingface.co/learn/mcp-course/unit0/introduction)

For an optional career capstone, use a fictional student résumé and a sample job description. Suggest edits tied to the supplied facts, and flag any qualification, role, or achievement that needs verification. Add a test that asks for a certification the student never listed. The draft should omit it or ask the student to confirm it.

## What has been verified

The offline Python tests and the browser lab’s simulated state checks passed in review. The framework examples passed syntax checks. LangGraph’s runtime behavior and live LangChain and Google ADK calls still need verification. The fuel-station exercise is a paper exercise. The static site and browser simulation run independently of the Python backend described in the production lesson.

[AI Coding Agents](ai-coding-agents.md) · [Back to AI, Data and Career Pathways](index.md)
