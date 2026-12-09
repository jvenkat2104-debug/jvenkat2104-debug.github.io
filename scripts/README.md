# Scripts

Validation and publishing helpers are planned.

## Weekly India opportunity review

Run `python scripts/review_opportunities.py` to check the configured employer feeds and the job links already in the guide. The report is written to `output/weekly-opportunities.md`.

The GitHub Actions workflow runs on Mondays at 8:47 a.m. IST and can also be started manually. Open the run summary or download its report artifact, which is retained for seven days. Review each candidate's eligibility and official application link before changing the public snapshot. The workflow has read-only repository access.
