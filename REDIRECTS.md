# Redirects for the Which AI rebrand

This PR ships HTML redirect stubs (meta refresh + `location.replace`) so old URLs stop serving B2B copy immediately after merge.

For true HTTP **301** responses, add the same map in Cloudflare Bulk Redirects or Redirect Rules after merge (namedscan.com is proxied through Cloudflare in front of GitHub Pages). Do not deploy from this agent.

## Kept at their URLs (ranking / impressions)

- `/`
- `/guides/get-recommended-by-chatgpt/`
- `/does-chatgpt-recommend-my-business/`
- `/chatgpt-seo/`
- `/guides/ai-visibility-vs-seo/`
- `/about.html`, `/contact/`, `/privacy.html`, `/terms.html`, `/disclaimer.html`, `/editorial/`, `/image-policy/`

## Redirect map

- `/ai-visibility-check/` → `/ai/` — The AI visibility check page has moved to the AI tool lookup.
- `/partners.html` → `/` — The partner program page has closed.
- `/dentists/` → `/` — The dentists landing page has moved.
- `/report.html` → `/` — Private report links are no longer served from this site.
- `/thanks.html` → `/` — The checkout thanks page has moved.
- `/guides/brand-mentions-vs-ai-recommendations/` → `/guides/ai-visibility-vs-seo/` — This guide moved into the AI visibility vs SEO page.
- `/guides/google-ai-overviews-local-business/` → `/ai/` — This local business guide redirected to the AI tool lookup.
- `/guides/how-ai-cites-local-businesses/` → `/ai/` — This local citations guide redirected to the AI tool lookup.
- `/news/ai-local-recommendations-change-october-2026/` → `/` — This news note redirected to the home page.
