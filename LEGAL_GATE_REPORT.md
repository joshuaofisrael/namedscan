# Legal gate report — namedscan.com (2027-01-01)

Branch: `legal-gate-2027-01` (from `main`). Draft PR only; do not merge or deploy.

## Overlapping open PRs

| PR | Title | Relevance |
| --- | --- | --- |
| **#39** (pending) | Rebrand as Which AI: consumer AI tool lookups | High — AI product pages, accuracy/source dates, affiliation wording regression risk |
| #37 | Deepen AI visibility guides and fix crawler documentation | Content/accuracy overlap |
| #36 | Convert NamedScan into a free AI SEO reference and tools site | **Live site matches this tree more than `main`** — tools + privacy claims |
| #35 | Expand thin pages and add original ChatGPT visibility guides | Content overlap |
| #34 | Differentiate the free check page and noindex private reports | Tool URL overlap |
| #17 (draft) | Add self serve Get started page | Low for this gate |

**Live vs repo:** namedscan.com (fetched 2027-01-01) is ahead of `main` (reference/tools site; paid scan UI retired on live). Repo-side consent/analytics fixes here must be **ported** onto the live/PR #36 tree before deploy (`live-only content, fix must be ported`).

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved requirement / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| namedscan.com | https://namedscan.com/ (live) and all pages loading `js/tracking.js` + Cloudflare beacon | Nonessential GA4 + Cloudflare Web Analytics load with no consent banner; `_ga` cookies set on first paint | P0 | Live consent test `legal-gate-evidence/consent-test.json` → `live_us_current_prod.first_load` lists gtag, GA collect, beacon; repo `js/tracking.js` previously called `loadGtag()` immediately; HTML had unconditional `beacon.min.js` | Added `js/consent.js`; gated GA4 + CF beacon behind Accept; equal Reject; Cookie settings footer link; GPC → rejected; Consent Mode v2 denied defaults; removed static beacon tags; privacy updated | Local US/EEA-like: **zero** tracking requests before interaction and after Reject; after Accept: gtag+beacon+collect. GPC profile: rejected, no tracking. Live prod still ungated until port/deploy | Port to live tree before deploy — **Joshua** |
| namedscan.com | Analytics page_location / query strings | Risk of query strings and campaign params in analytics hits; scanform also forwarded utm/gclid/fbclid to API | P0 | Old `assets/scanform.js` attached `NS_ATTR` fields to `/api/scan`; GA configs had no `page_location` scrub | `tracking.js` forces `page_location` = origin+pathname; `LEGAL_HOLD_SCAN_CAMPAIGN_ATTR=true` omits campaign ids from scan POSTs; privacy text updated | Consent accept hits observed without needing query in page path; hold documented in `_legal_hold/README.md` | Worker-side retention/deletion SLA not verified in this repo — **Joshua / qualified engineer** |
| namedscan.com | https://namedscan.com/tools/ and `/tools/robots-schema-checker/`, `/ai-visibility-check/` (live-only vs `main`) | Validate “runs in your browser / does not upload paste” claims vs network | P0 | Live copy: “Both tools run in your browser. They do not upload the text you paste…”. Probe: no NamedScan API/FormSubmit/OpenAI POSTs for paste/checklist; only ungated GA `g/collect` page_view | Claim for **tool paste content** is accurate; analytics are separate and fixed on branch. Privacy now distinguishes tool local storage vs analytics consent. `_legal_hold/README.md` notes live port | `live_tools_probe.toolUploadOrApiRequests` = GA collect only (no tool-content upload) | Keep claims precise after PR #36/#39 merges — **Joshua** |
| namedscan.com | Scan API `https://namedscan-api.joshofisrael.workers.dev` | Endpoint lockdown / retention; live scans paused (`key_expired`); CORS allows GET/POST from browsers | P0 | `curl` `/api/status` → `live:false`, `reason:key_expired`; ACAO vary Origin; methods GET,POST,OPTIONS | Minimized scan payload attrs; documented hold; no Cloudflare/Worker deploy from this agent | Status endpoint reachable; full authz/rate-limit review not in static repo | Worker auth, CORS lock-down, log redaction, retention — **Joshua / Cloudflare Workers owner** (out of scope: no CF changes) |
| namedscan.com | `/contact/` FormSubmit | Contact endpoint with `_captcha=false` | P1 | `contact/index.html` had `_captcha` false | Set `_captcha=true` | Not submitting forms (house rule); markup check only | FormSubmit processor DPA / retention — **counsel / Joshua** |
| namedscan.com | AI vendor logos / screenshots / affiliation | Need to ensure no implied endorsement | P0 | Live + `main`: text names; disclaimer had OpenAI-only line. Guide images are labeled AI photos, not vendor UI. PR **#39** disclaimer draft **drops** trademark/no-affiliation paragraph | Expanded disclaimer + terms trademark/no-affiliation language; image-policy forbids vendor logos/screenshots | Visual inventory: no vendor logo files in `main` or PR #39 `ai/*` (only site favicon) | PR #39 must restore affiliation language before merge — **Joshua** (overlapping PR) |
| namedscan.com | Accuracy claims about AI products / crawlers | Timestamped / official sources | P0 / monitor | Guides cite OpenAI crawler + ChatGPT search help; light fetch 2027-01-01 found OAI-SearchBot/GPTBot/placement language on OpenAI pages. Live tools cite OpenAI/Perplexity/Anthropic/Google docs. PR #39 pages carry “Last checked 31 December 2026” | No fabricated citations added; disclaimer stresses vendor pages win on conflict | Spot-check only (not every secondary study figure re-verified) | Full re-verify of Doser/Orkkid secondary stats and every PR #39 numeric claim — **Joshua / editorial** |
| namedscan.com | Privacy/ad policy vs behavior | Policy described GA4 without consent gate; live privacy also ungated | P0 | Live + old repo privacy disclosed GA4/CF but scripts always loaded | Privacy rewritten for consent, scrubbed page_location, tool vs scan distinction, empty Ads/Meta ids, certified CMP gap | Local behavior matches updated policy after Accept/Reject | Google-certified CMP if personalized ads in EEA/UK/CH — **Joshua** |
| namedscan.com | ads.txt | Brief: keep ads.txt intact | monitor | Live `/ads.txt` → 404 | No invent; left absent | 404 confirmed | Create only if ads enabled — **Joshua** |
| namedscan.com | Legal pages inventory | LLC operator naming gaps on some repo footers | P1 | Legal-pages check: about/editorial/image-policy/contact lacked LLC string | Added LLC copyright lines | Re-check recommended after commit | Live already mostly OK — port if needed |
| namedscan.com | WCAG 2.2 AA (automated) | Contrast failures on teal links/buttons | P1 | Initial axe: color-contrast on `/`, privacy, ai-visibility-check, disclaimer | Darkened `--teal`/`--teal2`/`--muted` | Re-axe: **no violations** on those four URLs | Manual keyboard/SR full pass not done — **Joshua**; automation ≠ conformance |
| namedscan.com | License / image rights | AI guide photos need asset-level record | P1 | Captions say illustrative AI-generated; no generation receipts in repo | `license-manifest.csv` + image-policy clarification | Manifest complete for inventoried assets | Generation receipts / model proof — **Joshua** |
| namedscan.com | Local-only / no-data-collected overclaim on `main` scan product | `main` still ships email/business scan to Workers (not local-only) | P0 | `assets/scanform.js` POSTs to `NS_API`; privacy disclosed this (adequate if honest) | Kept accurate disclosure; did **not** claim local-only for scan; live tools claims validated separately | n/a | Align `main` vs live product story on merge — **Joshua** |
| namedscan.com | Consent Accept/Reject equality + withdrawal | Required by brief | P0 | Prior: no banner | Banner with Accept + Reject; footer Cookie settings | Local tests show both controls; cookieSettingsCount=1 | Certified CMP still unresolved for ads |
| namedscan.com | Home + key pages legal links | — | monitor | `/privacy.html` `/terms.html` `/disclaimer.html` `/contact/` `/editorial/` `/image-policy/` `/about.html` all 200 locally; live counterparts 200 | no finding (pages present) | `legal-gate-evidence/legal-pages.json` | Keep redirects if PR #39 renames brand |
| namedscan.com | jsPDF vendor | MIT | monitor | `assets/vendor/jspdf.LICENSE.txt` present | no finding | File present | — |
| namedscan.com | Child-directed / COPPA | N/A portfolio animal-site rule | monitor | Privacy: not directed at children under 16; B2B/AI reference audience | no finding | — | — |

## Tests run

| Test | Scope | Result |
| --- | --- | --- |
| Consent (Playwright) | Local branch US + EEA-like + GPC; live prod US; live tools network probe | See `legal-gate-evidence/consent-test.json`. Local gate pass. Live prod **fail** (pre-port). Tools paste not uploaded. |
| axe-core | `/`, `/privacy.html`, `/ai-visibility-check/`, `/disclaimer.html` on local branch | After contrast tweak: **0 violations** (`legal-gate-evidence/a11y-axe.json` refreshed in run) |
| Legal pages | Local + live inventories | All required URLs 200; see `legal-gate-evidence/legal-pages.json` |
| License manifest | Repo assets | `license-manifest.csv` |
| Link/status | Changed legal URLs + live tools | 200s as above; no form submissions / no deploy |

**Note:** Real geo-IP cannot be simulated; EEA-like tests used `de-DE` + `Europe/Berlin` only.

## Unresolved (owners)

1. **Joshua** — Port consent/analytics fixes onto live / PR #36 tree; do not deploy until approved.
2. **Joshua** — Fix PR #39 disclaimer affiliation gap before that rebrand merges.
3. **Joshua / Workers owner** — Scan API CORS/auth/log retention lockdown (no Cloudflare changes in this sprint).
4. **Joshua** — Google-certified CMP before personalized EEA/UK/CH ads; ads.txt if ads enabled.
5. **Joshua / editorial** — Deeper re-verification of secondary AI-visibility study figures and PR #39 vendor limit summaries.
6. **Counsel** — FormSubmit / Stripe / OpenAI processor terms as needed for paid flows if scan product returns.

This report does **not** claim zero risk or legal compliance.
