"""Build an editorial review report from official job feeds and guide links."""

import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
import json
import os
import re
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, quote, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / "content/engineering-roadmap/03-the-ai-impact/job-market-snapshot.md"
INDIA_TIME = timezone(timedelta(hours=5, minutes=30))
PUBLIC_PLACEHOLDER = "<!-- verified-opportunities -->"
BOARDS = {
    "HackerRank": "hackerrank",
    "Databricks": "databricks",
    "Stripe": "stripe",
    "Cloudflare": "cloudflare",
}
JOOBLE_QUERIES = (
    "software engineer intern",
    "data analyst intern",
    "new graduate software engineer",
    "graduate engineer trainee",
    "mechanical engineering internship",
    "electrical engineering internship",
    "AI developer internship",
    "embedded software intern",
)
ROLE = re.compile(r"\b(?:intern(?:s|ship|ships)?|freshers?|new grad(?:uate)?s?|graduate trainee|early careers?|apprentice(?:ship)?)\b", re.I)
INDIA = re.compile(r"\b(?:India|Bengaluru|Bangalore|Hyderabad|Chennai|Mumbai|Pune|Delhi|Gurugram|Gurgaon|Noida|Kolkata|Ahmedabad)\b", re.I)
JOB_LINK = re.compile(
    r"https://(?:www\.amazon\.jobs/[^)\s]+/jobs/\d+[^)\s]*|"
    r"job-boards\.greenhouse\.io/[^/\s]+/jobs/\d+|"
    r"boards-api\.greenhouse\.io/v1/boards/[^/\s]+/jobs/\d+)"
)


def fetch(url):
    return urlopen(Request(url, headers={"User-Agent": "EngineeringGuide job review"}), timeout=15)


def discover(employer, board, week_start):
    url = f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs"
    with fetch(url) as response:
        jobs = json.load(response)["jobs"]
    candidates = []
    for job in jobs:
        title = job["title"]
        location = job["location"]["name"] or ""
        target = job["absolute_url"]
        if not ROLE.search(title) or not INDIA.search(location):
            continue
        if urlsplit(target).scheme != "https":
            continue
        updated = job.get("updated_at")
        updated_recently = bool(
            updated and datetime.fromisoformat(updated).astimezone(INDIA_TIME).date() >= week_start
        )
        candidates.append((employer, title, location, target, updated, updated_recently))
    return candidates


def posting_id(url):
    target = urlsplit(url)
    path_id = re.search(r"/jobs/(\d+)", target.path)
    if path_id:
        return path_id.group(1)
    return next(iter(parse_qs(target.query).get("gh_jid", [])), None)


def check_posting(url):
    try:
        with fetch(url) as response:
            original = urlsplit(url)
            final = urlsplit(response.geturl())
            job_id = posting_id(url)
            if final.hostname != original.hostname or not job_id or posting_id(response.geturl()) != job_id:
                return False, "Redirected — review destination"
            return True, "Reachable — review eligibility and application status"
    except HTTPError as error:
        if error.code in (404, 410):
            return False, f"Unavailable (HTTP {error.code})"
        return False, f"Needs recheck (HTTP {error.code})"
    except (URLError, TimeoutError):
        return False, "Needs recheck (connection error)"


def cell(value):
    plain = " ".join(str(value or "Unreported").split()).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return re.sub(r"([\\|`*_[\]()])", r"\\\1", plain)


def search_jooble(api_key, week_start, today):
    endpoint = "https://in.jooble.org/api/" + quote(api_key, safe="")
    leads = {}
    undated = set()
    failures = []
    for query in JOOBLE_QUERIES:
        payload = {"keywords": query, "location": "India", "page": "1", "ResultOnPage": 15}
        request = Request(endpoint, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
        try:
            with urlopen(request, timeout=15) as response:
                for job in json.load(response)["jobs"]:
                    title = job.get("title", "").strip()
                    if not ROLE.search(title):
                        continue
                    employer = job.get("company") or "Unreported"
                    location = job.get("location") or "Unreported"
                    identity = (employer.casefold(), title.casefold(), location.casefold())
                    try:
                        updated = datetime.fromisoformat(job.get("updated") or "")
                        if updated.tzinfo is not None:
                            updated = updated.astimezone(INDIA_TIME)
                        updated_date = updated.date()
                    except (ValueError, TypeError):
                        undated.add(identity)
                        continue
                    if week_start <= updated_date <= today:
                        lead = (employer, title, location, updated_date.isoformat())
                        if identity not in leads or leads[identity][-1] < lead[-1]:
                            leads[identity] = lead
        except HTTPError as error:
            failures.append((query, f"HTTP {error.code}"))
            if error.code in (401, 403, 429):
                break
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
            failures.append((query, type(error).__name__))
    return sorted(leads.values(), key=lambda lead: tuple(part.casefold() for part in lead)), failures, len(undated - leads.keys())


def append_cross_employer_leads(lines, api_key, week_start, today):
    lines.extend(["", "## Cross-employer leads from Jooble India", ""])
    if not api_key:
        lines.append("Skipped. The JOOBLE_INDIA_API_KEY secret is not configured.")
        return
    leads, failures, undated_count = search_jooble(api_key, week_start, today)
    lines.append(f"Jooble updates from {week_start} to {today} (India time). This is the feed update date, which can differ from the original posting date.")
    lines.append("Search leads only. Find the original employer posting and verify the India location, eligibility and application status before publishing.")
    if undated_count:
        lines.append(f"Excluded {undated_count} distinct leads with missing or unreadable update timestamps.")
    for query, reason in failures:
        lines.append(f"- Search for {cell(query)} could not complete ({cell(reason)}).")
    if not leads:
        lines.append("No matching titles with an update date in this window from successful searches.")
        return
    lines.extend(["", "| Employer | Role | Reported location | Feed updated |", "| --- | --- | --- | --- |"])
    for employer, title, location, updated in leads:
        lines.append(f"| {cell(employer)} | {cell(title)} | {cell(location)} | {cell(updated)} |")


def build_report(now, snapshot, jooble_key=""):
    cutoff = now.date() - timedelta(days=6)
    lines = [
        "# Weekly India opportunity review",
        "",
        f"Checked on {now.date().isoformat()} (India time).",
        "",
        "Confirm the full job description, eligibility, India work location and application link before updating the public guide.",
        "Feed update dates can reflect edits. A feed update does not establish when a job was first posted.",
        "",
        "## Employer feeds",
        "",
    ]
    candidates = []
    for employer, board in BOARDS.items():
        try:
            matches = discover(employer, board, cutoff)
        except (OSError, ValueError, KeyError, TypeError) as error:
            lines.append(f"- {employer}: check failed ({type(error).__name__}).")
            continue
        candidates.extend(matches)
        lines.append(f"- {employer}: {len(matches)} title and location matches.")

    reachable = []
    excluded = []
    for row in sorted(set(candidates), key=lambda item: (item[0], item[1], item[3])):
        ok, status = check_posting(row[3])
        if ok:
            reachable.append(row)
        else:
            excluded.append(f"- {cell(row[0])} · {cell(row[1])} — {status}")

    for recent, heading in ((True, "Updated in the last seven calendar days"), (False, "Other matching feed entries")):
        lines.extend(["", f"## {heading}", ""])
        rows = [row for row in reachable if row[-1] == recent]
        if not rows:
            lines.append("No candidates in this group from successful feed checks.")
            continue
        lines.extend(["| Employer | Role | Location | Feed updated | Official posting |", "| --- | --- | --- | --- | --- |"])
        for employer, title, location, url, updated, _ in rows:
            lines.append(f"| {cell(employer)} | {cell(title)} | {cell(location)} | {cell(updated)} | {cell(url)} |")

    lines.extend(["", "## Excluded candidates", "", *(excluded or ["None."])])
    lines.extend(["", "## Links already in the guide", ""])
    published_links = sorted(set(JOB_LINK.findall(snapshot)))
    if not published_links:
        lines.append("No direct posting links to recheck.")
    for url in published_links:
        ok, status = check_posting(url)
        target = url if ok else f"`{url}`"
        lines.append(f"- {status} — {target}")
    append_cross_employer_leads(lines, jooble_key, cutoff, now.date())
    return "\n".join(lines) + "\n"


def public_listings(now):
    lines = [
        f"**Official feeds checked: {now.date().isoformat()} (India time).**",
        "",
        "These listings come from the employer feeds checked by the guide. Confirm eligibility, deadlines, and application availability on the employer’s page.",
        "",
    ]
    entries = []
    unavailable = []
    for employer, board in BOARDS.items():
        try:
            candidates = discover(employer, board, now.date() - timedelta(days=6))
        except (OSError, ValueError, KeyError, TypeError):
            unavailable.append(employer)
            continue
        for _, title, location, url, _, recent in candidates:
            # Publish only explicit graduate roles and internships with an unambiguous job URL.
            if not re.search(r"\b(?:new grad(?:uate)?|graduate trainee|intern(?:ship)?)\b", title, re.I):
                continue
            if re.search(r"\b(?:senior|research(?:er)?|lead|staff|principal|manager)\b", title, re.I):
                continue
            target = urlsplit(url)
            job_id = posting_id(url)
            is_board_link = target.hostname in {"job-boards.greenhouse.io", "boards.greenhouse.io"} and target.path.startswith(f"/{board}/jobs/")
            is_stripe_link = board == "stripe" and target.hostname == "stripe.com" and target.path == "/jobs/search"
            if not job_id or not (is_board_link or is_stripe_link):
                continue
            if not job_id.isdecimal() or not check_posting(url)[0]:
                continue
            # The job comes from this employer's current public board and its direct URL passed.
            direct_link = (
                f"https://stripe.com/jobs/search?gh_jid={job_id}" if is_stripe_link
                else f"https://{target.hostname}/{board}/jobs/{job_id}"
            )
            entries.append((not recent, employer, title, location, direct_link))
    if unavailable:
        lines.extend(["Feeds unavailable on this run: " + ", ".join(unavailable) + ".", ""])
    if not entries:
        lines.append("No matching listings passed the link check in this run.")
        return "\n".join(lines)

    lines.extend(["| Employer | Role | Location | Official posting |", "| --- | --- | --- | --- |"])
    for _, employer, title, location, link in sorted(set(entries)):
        lines.append(f"| {cell(employer)} | {cell(title)} | {cell(location)} | [View role]({link}) |")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "output/weekly-opportunities.md")
    parser.add_argument("--public-page", type=Path, help="Insert current listings into the staged site page.")
    args = parser.parse_args()
    now = datetime.now(INDIA_TIME)
    if args.public_page:
        page = args.public_page.read_text(encoding="utf-8")
        if page.count(PUBLIC_PLACEHOLDER) != 1:
            parser.error("expected exactly one verified-opportunities placeholder")
        args.public_page.write_text(page.replace(PUBLIC_PLACEHOLDER, public_listings(now)), encoding="utf-8")
        return
    report = build_report(now, SNAPSHOT.read_text(encoding="utf-8"), os.environ.get("JOOBLE_INDIA_API_KEY", "").strip())
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(report, encoding="utf-8")
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
