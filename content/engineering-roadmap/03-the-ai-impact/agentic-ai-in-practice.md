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

## What has been verified

The offline Python tests and the browser lab’s simulated state checks passed in review. The framework examples passed syntax checks. LangGraph’s runtime behavior and live LangChain and Google ADK calls still need verification. The fuel-station exercise is a paper exercise. The static site and browser simulation run independently of the Python backend described in the production lesson.

[AI Coding Agents](ai-coding-agents.md) · [Back to AI, Data and Career Pathways](index.md)
