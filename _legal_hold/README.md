# Legal hold notes (reversible)

These holds are config- or copy-level. Nothing was deleted.

## Active holds

| Flag / hold | Default | Effect | How to reverse |
| --- | --- | --- | --- |
| `LEGAL_HOLD_SCAN_CAMPAIGN_ATTR` in `js/tracking-config.js` | `true` | Free/paid scan POSTs omit `utm_*`, `gclid`, and `fbclid` | Set the flag to `false` |
| Cloudflare Web Analytics + GA4 script tags | gated | Scripts load only after Accept (or Cookie settings → Accept). Reject and GPC keep them off | Do not bypass `js/consent.js` |
| FormSubmit captcha on `/contact/` | `_captcha=true` | Contact posts require FormSubmit's captcha | Set `_captcha` back to `false` only after counsel review |

## Live-only content (not fully present on `main`)

The production site at namedscan.com (as of 1 January 2027) already publishes `/tools/`, `/tools/robots-schema-checker/`, and a client-side `/ai-visibility-check/` checklist. Those files are ahead of this repo's `main` (see open PR #36). Repo-side consent/analytics fixes in this branch must be ported onto that live tree before deploy.

Observed live tool claims (validated in the legal-gate report): paste/checklist content stays in-browser; analytics are separate and must remain consent-gated after this PR is ported.
