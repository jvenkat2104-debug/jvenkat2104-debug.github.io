# Parallel Guide addresses

GitHub Pages publishes the Guide at https://jvenkat2104-debug.github.io/. Cloudflare serves that same build at https://learn.sumahaa.com/ through the sumahaa-learn Worker. Leave the Pages custom domain unset during parallel operation. Cloudflare manages the subdomain record and certificate. The original Pages URL remains canonical.

Content updates go through the existing GitHub Actions workflow. Only changes to this proxy require a separate Wrangler deployment from this directory. The Resume Studio API has its own Worker and allows both origins. Its daily limits are shared. Browser storage is separate per origin.

Run `node --test backend/learn/test.mjs evaluations/resume-ai/test.mjs` from the repository root. Check both homepages, search, the contribution links and Resume Studio after changes.
