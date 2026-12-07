# AI Coding Agents

**Level: Beginner** · Basic Git and Python help with the exercise.

Status: Draft | Tool workflows have yet to be compared hands-on

## Getting Started with AI Coding Agents

An AI coding agent can read project files, propose or make edits, and run commands or tests when its environment and permissions allow it. Start with a task small enough that you can explain the expected behavior and recognize a wrong answer. A single test case is a good first task because you can inspect the entire change and verify the result yourself.

## Choose a tool for your first exercise

Start with a tool you can already access. Pick the workflow you want to practice, whether that means staying in your editor, working in a terminal, or handing off a well-defined issue. The rows describe ways to get started. Product surfaces and access can overlap and change.

| Tool | A useful first workflow | Access and setup |
| --- | --- | --- |
| GitHub Copilot | Stay in a supported editor and ask the agent to explain an existing test before suggesting an edit. | Copilot Free has limited usage. Eligible students can check Copilot Student. [GitHub Copilot plans](https://docs.github.com/en/copilot/get-started/plans) |
| Cursor | Open a practice folder in Cursor, ask for a one-file change, and review the diff beside the code. | The free plan includes limited agent and chat requests. [Cursor pricing](https://cursor.com/en-US/pricing) |
| Google Antigravity | Try Gemini-powered coding in the app, CLI, or supported IDE extension. | Google lists a free individual tier with a weekly quota. Older tutorials may refer to retired consumer access for Gemini Code Assist or Gemini CLI. [Antigravity pricing](https://antigravity.google/pricing/) · [Google migration notice](https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals) |
| OpenCode with Ollama | Run a terminal coding agent with a local model and inspect its proposed commands. | The local route requires a model download and suitable hardware. Check the model requirements before setup. [Ollama OpenCode integration](https://docs.ollama.com/integrations/opencode) |
| OpenAI Codex | Open a repository, ask for a focused change, then review the diff and test results. | Check access through your ChatGPT plan and choose a supported Codex interface. [Codex access](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) · [Codex learning resources](https://developers.openai.com/learn/codex) |
| Anthropic Claude Code | Work through a small repository change in a terminal, reviewing edits and commands as you go. | Check your access and follow setup for your platform. [Claude Code overview](https://code.claude.com/docs/en/overview) |
| **Devin AI (Cognition)** | Hand off a well-defined issue with acceptance criteria, then review the proposed change and evidence. | Check account access and repository setup before starting a session. [Devin introduction](https://docs.devin.ai/get-started/devin-intro) |

If you already use an editor with Copilot, try that first. Cursor is an option if you want to try an agent-focused editor. For a local model experiment, see how Ollama fits into the [LiteLLM lab](litellm-local-gateway.md). The first exercise below needs only one agent.

## First lab — Add one reporting check

Use a practice copy of the [Canteen starter ZIP](../../../downloads/canteen-starter.zip) or work on a new branch in a repository checkout. The starter uses synthetic data. Open the `canteen-starter` folder in your tool and run the existing check before making changes.

```powershell
python check_reporting_scenarios.py
```

If you use the Windows Python launcher, run `py check_reporting_scenarios.py`. If the baseline fails, resolve that before asking for a test change.

1. **Ask for a read-only explanation.** Find out what the existing checks cover and where they build their test data.
2. **Agree on one edge case.** Choose an uncovered reporting behavior and write down its expected result. For example, consider whether an anomaly in one date’s fixture should leave an unaffected date’s result unchanged. Check whether the suite already covers your exact case before adding it.
3. **Allow one focused edit.** Review the proposed change in `check_reporting_scenarios.py`. If the check fails because the behavior differs from your expectation, investigate before changing application or SQL files.
4. **Verify and explain.** Rerun the check and review the diff. If you use Git, run `git status --short` and `git diff`. Explain which regression the new assertion would catch.

Try this opening prompt:

> Read check_reporting_scenarios.py and reporting-scenarios.sql. Explain the existing checks in plain language and propose one uncovered reporting edge case. Describe the fixture, expected result, and why it matters. Wait for my approval before editing any files.

### Try the same lab with Devin AI

Give Devin a small issue with a clear deliverable. Ask it to propose one uncovered reporting case, wait for your approval, then add the approved check in `check_reporting_scenarios.py`. Ask it to report the command it ran and the result. Review the proposed diff and rerun the check yourself before merging. [Devin’s guidance on writing instructions](https://docs.devin.ai/essential-guidelines/instructing-devin-effectively)

Use a practice repo, keep real credentials and data out of agent prompts, and review commands before approving them. The [reporting scenarios lesson](../data-engineering/reporting-worked-scenarios.md) explains the underlying checks.

## What to save for your portfolio

Save the task, a short explanation of the diff, the command you ran, and the result you observed. Write down one suggestion you changed or rejected and why. If you compare several tools later, give them the same task and starting files. Record how easy it was to review the change, whether the check passed, and how much correction you needed.

[Back to AI, Data and Career Pathways](index.md)
