# AI Coding Agents

**Level: Beginner** · Basic Git and Python help with the exercise.

Status: Draft | Tool workflows have yet to be compared hands-on

## Getting Started with AI Coding Agents

An AI coding agent can read project files, propose or make edits, and run commands or tests when its environment and permissions allow it. Start with a task small enough that you can explain the expected behavior and recognize a wrong answer. A single test case is a good first task because you can inspect the entire change and verify the result yourself.

[Choose a tool](#choose-a-tool-for-your-first-exercise) · [Start the lab](#first-lab-add-one-reporting-check) · [Get unstuck](#get-unstuck) · [Save your work](#what-to-save-for-your-portfolio)

**Your first goal:** explain one existing test, add one new check, and show that it catches the intended problem. You can follow the lab with one tool and an extracted ZIP. A GitHub account or a pull request is optional for the local exercise, though your chosen coding tool may still require sign-in.

A **repository** is the project folder and its Git history. A **diff** shows the lines that changed. A **fixture** is the controlled data a test uses to check a specific result. In this exercise, the fixture is a synthetic report row.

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

Extract the [Canteen starter ZIP](../../../downloads/canteen-starter.zip) to a practice folder, or work on a new branch if you already have the repository. Open the folder that contains `check_reporting_scenarios.py` in your tool and terminal. The starter uses synthetic data and requires Python 3.9 or later. Run the existing check before making changes.

```powershell
python check_reporting_scenarios.py
```

If you use the Windows Python launcher, run `py check_reporting_scenarios.py`. A healthy baseline starts its final line with `PASS: reference totals`. If you see an error, use the troubleshooting table below before asking the agent to edit files.

1. **Ask for a read-only explanation.** Find out what the existing checks cover and where they build their test data.
2. **Agree on one edge case.** Use the report-only date below or choose another uncovered behavior. Write down the expected result before asking for an edit.
3. **Allow one focused edit.** Review the proposed change in `check_reporting_scenarios.py`. If the check fails because the behavior differs from your expectation, investigate before changing application or SQL files.
4. **Verify and explain.** Rerun the check and review the diff. If you use Git, run `git status --short` and `git diff`. Explain which regression the new assertion would catch.

Try this opening prompt:

> Read check_reporting_scenarios.py and reporting-scenarios.sql. Explain the existing checks in plain language and propose one uncovered reporting edge case. Describe the fixture, expected result, and why it matters. Wait for my approval before editing any files.

### A worked example — Catch a date that exists only in the report

The existing suite deletes a date from the report and checks that the reconciliation query flags the missing row. Try the reverse case. Insert a synthetic daily report row for `2099-01-01` with one order, 100 paise ordered, zero settled and 100 outstanding. Leave the order facts alone. The reconciliation query should return exactly one row for that date, with a missing fact total and a report total of 100 paise.

Once you understand the expected result, try this implementation prompt:

> In check_reporting_scenarios.py, add one case for a date present only in daily_report. Use the existing temporary database and the per-date reconciliation query. Assert that the result is exactly [('2099-01-01', None, 100)] and roll back the fixture change afterward. Keep the edit in this test file. Run python check_reporting_scenarios.py and report the result.

If the agent proposes changing the SQL, ask it to explain why the current query’s union of dates would miss the new row. First run the existing query against the proposed fixture and compare the actual result with the expected tuple.

### Review the change before you keep it

- **Scope.** Check that the diff touches the test file you approved. If you extracted the starter ZIP without Git, compare the changed file with a fresh copy from the ZIP.
- **Assertion.** Confirm the test checks the date and both amounts. A test that only checks that the query returned something could pass for an unrelated mismatch.
- **Isolation.** Confirm the fixture change uses the temporary database and is rolled back before the next case.
- **Evidence.** Run the check yourself. If the test passes, temporarily change the expected report total to 101 in your practice copy and confirm the assertion fails. Restore 100 and rerun the suite.

### Try the same lab with Devin AI

Give Devin a small issue with a clear deliverable. Ask it to propose one uncovered reporting case, wait for your approval, then add the approved check in `check_reporting_scenarios.py`. Ask it to report the command it ran and the result. Review the proposed diff and rerun the check yourself before merging. [Devin’s guidance on writing instructions](https://docs.devin.ai/essential-guidelines/instructing-devin-effectively)

Use a practice repo, keep real credentials and data out of agent prompts, and review commands before approving them. The [reporting scenarios lesson](../data-engineering/reporting-worked-scenarios.md) explains the underlying checks.

## Get unstuck

| What you see | What to try |
| --- | --- |
| Python cannot find `check_reporting_scenarios.py` | Run `Get-ChildItem` in PowerShell and open the extracted folder that actually contains the file. |
| PowerShell cannot find `python` | Try `py --version`. Use `py check_reporting_scenarios.py` if the launcher is available. |
| The agent cannot edit files or run commands | Ask it to show the proposed diff and test command. Apply the change in your practice copy and run the command yourself. |
| The agent changed more files than you approved | Pause. Compare the diff with the original and ask for a new proposal limited to the test file. Preserve any unrelated work already in your folder. |
| The agent says the test passed, but shows no output | Ask for the exact command it ran and rerun it yourself. Save the result you observe. |
| Your free quota runs out halfway through | Save your current diff and the last test result. You can finish the review and run the Python check yourself. |

## What to save for your portfolio

Save the task, a short explanation of the diff, the command you ran, and the result you observed. Write down one suggestion you changed or rejected and why. If you compare several tools later, give them the same task and starting files. Record how easy it was to review the change, whether the check passed, and how much correction you needed.

A portfolio entry for the worked example could read: “I added a regression test for report dates with no underlying orders. I checked the expected row against the original SQL, reviewed the one-file diff, and ran the reporting suite. I also changed the expected total temporarily to confirm the new assertion could fail.”

[Back to AI, Data and Career Pathways](index.md)
