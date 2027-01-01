# NamedScan

Static marketing site for NamedScan, an AI visibility report product.
Hosted free on GitHub Pages from the `main` branch root at https://namedscan.com (CNAME file). No build step; the deployable output is the repository root.

Backend: Cloudflare Worker `namedscan-api` (source in the private workspace, not in this repo). The site only calls https://namedscan-api.joshofisrael.workers.dev; no API keys live in this repo. On-site card payment is retired. Paid work uses `/quote/` (FormSubmit); the owner replies by email with a price and invoices manually. Legacy order confirmation (`/api/activate`, `/api/order`) is no longer called from this site.

* `index.html` home (hero, how it works, sample report, guide pricing, hidden results, FAQ, lead form)
* `quote/` FormSubmit quote request and thank you page
* `privacy.html` privacy policy
* `assets/` CSS, JS, favicon
* `data/results.json` controls the Results section. It stays hidden unless `verified` is `true` and `items` holds real, evidenced numbers. Never add example or projected figures.

Scan form: `assets/scanform.js` posts to the API; `assets/report.js` renders the report and builds the PDF in the browser (jsPDF, MIT, vendored in `assets/vendor`). `thanks.html` is a legacy order-success URL that now points visitors to `/quote/`. `report.html` opens private report links.

Copy rules: no hyphens or dashes in visible copy; never promise or guarantee rankings. Current scans use ChatGPT with live web search only. The audience is small businesses.

Custom domain: namedscan.com (Namecheap DNS: A records to GitHub Pages, www CNAME to joshuaofisrael.github.io).
