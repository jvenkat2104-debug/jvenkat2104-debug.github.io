# Engineering Guide for Indian Students

**Choose your branch. Make the most of engineering. Prepare for your career.**

**[Read the website](https://jvenkat2104-debug.github.io/)** · [For parents](https://jvenkat2104-debug.github.io/choose-your-branch/for-parents/) · [Branch reality check](https://jvenkat2104-debug.github.io/choose-your-branch/branch-reality-check/)

Repository: `jvenkat2104-debug.github.io`. Public website: **Engineering Guide for Indian Students**. The original local workspace name remains `AIEngineeringGuide`.

Practical guides for Indian Intermediate/Class 11–12 students, parents and engineering students. The initiative covers engineering broadly, including computing, electronics, electrical, mechanical and civil disciplines.

## Choose your starting point

| Still deciding what to study? | Already studying engineering? |
| --- | --- |
| **[Choose Your Engineering Branch](content/choose-your-branch/index.md)** | **[Your Engineering Roadmap](content/engineering-roadmap/index.md)** |
| Explore interests, understand subjects, try activities and compare colleges and costs. | Follow a year-wise learning path, understand systems, build projects and prepare for your next step. |
| [Interest explorer](content/choose-your-branch/interests.md) · [College checklist](content/choose-your-branch/evaluate-colleges.md) · [Decision worksheet](content/choose-your-branch/shortlist.md) | [Year 1](content/engineering-roadmap/year-1/README.md) · [Year 2](content/engineering-roadmap/year-2/README.md) · [Year 3](content/engineering-roadmap/year-3/README.md) · [Year 4](content/engineering-roadmap/year-4/README.md) |

## Engineering roadmap chapters

| Chapter | What you can read now |
| --- | --- |
| [00 — Start here](content/engineering-roadmap/00-start-here/what-is-engineering.md) | Engineering mindset, how an app works, learning habits and a first project |
| [01 — Core concepts](content/engineering-roadmap/01-core-concepts/architecture-and-system-design.md) | Architecture, software layers, data roles and [DSA](content/engineering-roadmap/01-core-concepts/data-structures-and-algorithms.md) |
| [02 — Branch guide](content/engineering-roadmap/02-branch-guide/branch-guide.md) | Foundations, practice and project evidence across pathways |
| [03 — AI, Data and Career Pathways](content/engineering-roadmap/03-the-ai-impact/index.md) | AI/ML, integration, MLOps, roles, dated job-market evidence and a canteen project |
| [04 — Career exploration](content/engineering-roadmap/careers/README.md) | EV, renewable energy and chip-design connections |
| [05 — Practical tools](content/engineering-roadmap/05-technical-grinding/application-logic.md) | Git, APIs, data formats and advanced telemetry design |
| [06 — Industry exposure](content/engineering-roadmap/industry-exposure/README.md) | Learning plans for Hyderabad, Bengaluru and Chennai, with remote alternatives |
| [Communication](content/engineering-roadmap/communication/communication-and-soft-skills.md) | Clear explanations, project presentations and internship communication |
| [Checklists](content/engineering-roadmap/checklists/year-by-year.md) | Adaptable milestones for each year |

## How this repository is organised

```text
content/
  choose-your-branch/       Short linked chapters and decision worksheets
  engineering-roadmap/
    00-start-here/          Mindset, systems and learning habits
    01-core-concepts/      Architecture, software layers, data roles and DSA
    02-branch-guide/       Branch foundations and practice
    03-the-ai-impact/      AI applications and development workflow
    04-growth-careers/     EV, renewable energy and chip design
    05-technical-grinding/ Git, APIs, data and edge/cloud concepts
    06-industry-tours/     Three city learning plans
    communication/        Practice throughout the four years
    checklists/           Year-wise milestones
    year-1/ … year-4/      Reading paths through the chapters
    branches/             Branch navigation
    careers/              Career navigation
    projects/             Project navigation
    industry-exposure/    Industry-learning navigation
  shared/                 Glossary and learning resources
downloads/                Original supplied PDF editions
archive/                  Raw source imports for traceability
templates/                Contribution templates
publishing/               Future PDF build arrangements
site/                     Future reading website
scripts/                  Future publishing helpers
translations/             Translation planning
```

## Downloads and source coverage

[Download the supplied draft PDFs](downloads/README.md). These preserve the original editions; they have not yet been regenerated from the edited chapters. [Source map](SOURCE_MAP.md) explains where the blueprint material now lives and which work remains.

## Run the guide on Windows

From the repository root in PowerShell, create the local environment once with Python 3.12 or later.

```powershell
python -m venv .venv-guide
.\.venv-guide\Scripts\python.exe -m pip install -r requirements-site.txt -r requirements-printables.txt
```

Build, check and serve the guide.

```powershell
.\.venv-guide\Scripts\python.exe scripts/preview_site.py
```

Open [the local guide](http://127.0.0.1:8000/) in your browser. Stop the server with Ctrl+C. After editing the source Markdown in `content/`, rerun the preview command. Use `--build-only` to validate without starting a server, or `--port 8001` if port 8000 is in use.

## Status and contribution

The chapters are readable **drafts**, not independently reviewed guidance. Mechanical/Civil roadmap additions need specialist review. Advanced telemetry code remains in the source archive/PDF and is not claimed as tested. Named industry venues require current access checks.

Read [CONTRIBUTING.md](CONTRIBUTING.md), use the [module template](templates/module.md), or propose a sourced correction through an issue. [Project plan](PROJECT_PLAN.md) records the broader scope. [Licensing: CC BY 4.0 for content; Apache 2.0 for code](LICENSE.md).

The website uses `/choose-your-branch/` and `/engineering-roadmap/` at the GitHub Pages account root. It is built with free, open-source Zensical and published by GitHub Actions. See [publishing instructions](publishing/README.md).


## Student support: 12 November 2026

[Scholarships](content/shared/scholarships.md) · [Virtual labs](content/shared/virtual-labs.md) · [Internships](content/engineering-roadmap/careers/finding-internships.md) · [Regional-language resources](content/shared/resources.md) · [Project environments](content/shared/project-environments.md)

[Today’s review](reviews/2026-11-12.md) records sources, changes and verification limits.


## Internships and fresher opportunities

The [checked opportunity page](https://jvenkat2104-debug.github.io/engineering-roadmap/03-the-ai-impact/job-market-snapshot/) now lists student/fresher application pointers. The original [market evidence](content/engineering-roadmap/03-the-ai-impact/job-market-evidence.md) remains a separate reference.

## Navigation and printable update

Five main navigation areas now include [admissions guidance](content/choose-your-branch/admissions-and-counselling.md), Mechanical/Civil/Electrical pathways and [three printable sheets](downloads/README.md). Technical material is grouped under College Roadmap. [Feedback](content/feedback.md) and a [review record](templates/review-record.md) support bounded independent reviews, which remain pending.

## Beginner Data Engineering pathway

The [learning pathway](content/engineering-roadmap/data-engineering/index.md) now includes SQL/Python, validation, persistent replay, source-versioned corrections, reporting/reconciliation, incremental checkpoints, local operations, recovery and a capstone. The downloadable starter is generated from `examples/canteen-starter/`; four automated check suites run during publication. The [implementation review](reviews/2026-11-13-data-engineering-operations.md) records assumptions and verification limits. Independent review remains pending.
