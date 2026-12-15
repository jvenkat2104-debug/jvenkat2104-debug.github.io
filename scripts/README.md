# Scripts

## Weekly India opportunity review

Run `python scripts/review_opportunities.py` to check the configured employer feeds and the job links already in the guide. The report is written to `output/weekly-opportunities.md`.

The GitHub Actions workflow runs on Mondays at 8:47 a.m. IST and can also be started manually. Open the run summary or download its report artifact, which is retained for seven days. Review each candidate's eligibility and official application link before changing the public snapshot. The workflow has read-only repository access.

For cross-employer discovery, request a regional key from [Jooble India](https://in.jooble.org/api/about) and set it as the repository Actions secret `JOOBLE_INDIA_API_KEY`. The workflow searches six India-wide queries across software, data, and core engineering. Jooble results appear as leads for manual lookup of original postings. Without a key, the workflow still checks the existing employer feeds and guide links.

Run `python scripts/preview_site.py` from an environment with the site dependencies installed to build, validate and serve the guide on localhost. Use `--build-only` to stop after validation. See the [setup instructions](../README.md#run-the-guide-on-windows).
