# NamedScan

Static marketing site for NamedScan, an AI visibility report product.
Hosted free on GitHub Pages from the `main` branch root at https://namedscan.com (CNAME file). No build step.

Backend: Cloudflare Worker `namedscan-api` (source in the private workspace, not in this repo). The site only calls https://namedscan-api.joshofisrael.workers.dev; no API keys live in this repo.

* `index.html` home (hero, how it works, sample report, pricing, hidden results, FAQ, lead form)
* `ai-visibility-check/` method notes for the free check (how questions are chosen, how to read a miss, failure cases) plus the free preview form. The retired wording is in `archive/ai-visibility-check/` and is noindex
* `privacy.html` privacy policy
* `assets/` CSS, JS, favicon
* `data/results.json` controls the Results section. It stays hidden unless `verified` is `true` and `items` holds real, evidenced numbers. Never add example or projected figures.

Scan form: `assets/scanform.js` posts to the API; `assets/report.js` renders the report and builds the PDF in the browser (jsPDF, MIT, vendored in `assets/vendor`). `thanks.html` is the Stripe success page (access key and first report). `report.html` opens private report links. Both send noindex and stay out of the sitemap. `_headers` repeats that noindex for Cloudflare Pages.

Copy rules: no hyphens or dashes in visible copy; never promise or guarantee rankings. Current scans use ChatGPT with live web search only. The audience is small businesses.

Custom domain: namedscan.com (Namecheap DNS: A records to GitHub Pages, www CNAME to joshuaofisrael.github.io).
