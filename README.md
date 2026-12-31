# Which AI (namedscan.com)

Static consumer reference site: one lookup page per popular AI tool covering free tier limits, privacy settings, and training opt out, cited to official vendor help pages.

Hosted from the `main` branch root at https://namedscan.com (CNAME). No build step required for deploy. Optional generator:

```bash
python3 scripts/build_which_ai.py
```

Brand in the UI is **Which AI**. Legal entity is Joshua Israel Ventures LLC. Domain remains namedscan.com.

## Rules

* Never invent numeric limits. If a vendor does not publish a number, say so and cite the page.
* No B2B or service selling.
* Leave `js/tracking-config.js`, `js/tracking.js`, and Cloudflare beacon tags alone unless analytics work is requested.
* Ranking URLs that still earn impressions stay live; other retired paths use redirect stubs listed in `REDIRECTS.md`.

## Key paths

* `/` and `/ai/` — lookup hub
* `/ai/{tool}/` — ChatGPT, Gemini, Claude, Copilot, Perplexity, Grok, Midjourney
* Ranking guides kept: `/guides/get-recommended-by-chatgpt/`, `/does-chatgpt-recommend-my-business/`, `/chatgpt-seo/`, `/guides/ai-visibility-vs-seo/`
