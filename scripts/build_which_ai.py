#!/usr/bin/env python3
"""Generate Which AI consumer lookup pages for namedscan.com.

Facts must come from vendor help pages listed in TOOLS[*]['sources'].
Never invent numeric limits. If a vendor does not publish a number, say so.
"""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAST_CHECKED = "31 December 2026"
BRAND = "Which AI"
DOMAIN = "https://namedscan.com"

TRACK = """<script src="/js/tracking-config.js" defer></script>
<script src="/js/tracking.js" defer></script>
<script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "5d61f9937f5f4f67b6356eba1a52abf6"}'></script>"""

HEADER = """<header class="top"><div class="wrap nav">
<a class="logo" href="/"><img src="/assets/favicon.svg" alt="" width="30" height="30">{brand}</a>
<ul>
<li><a href="/ai/">AI tools</a></li>
<li><a href="/guides/get-recommended-by-chatgpt/">Guides</a></li>
<li><a href="/about.html">About</a></li>
<li><a href="/contact/">Contact</a></li>
</ul>
<a class="btn small" href="/ai/">Look up a tool</a>
</div></header>""".format(brand=BRAND)

FOOTER = """<footer>
 <div class="wrap row">
  <div><strong style="color:#fff">{brand}</strong><br>Free consumer lookup pages for popular AI tools: free tier limits, privacy settings, and how to opt out of training. Cited to each vendor. Published by Joshua Israel Ventures LLC.</div>
  <nav class="legal-links" aria-label="Site and legal links">
   <a href="/">Home</a>
   <a href="/ai/">AI tools</a>
   <a href="/guides/get-recommended-by-chatgpt/">ChatGPT guide</a>
   <a href="/about.html">About</a>
   <a href="/editorial/">Editorial policy</a>
   <a href="/image-policy/">Image policy</a>
   <a href="/privacy.html">Privacy</a>
   <a href="/terms.html">Terms</a>
   <a href="/disclaimer.html">Disclaimer</a>
   <a href="/contact/">Contact</a>
  </nav>
 </div>
 <div class="wrap copy"><p>&copy; 2026 Joshua Israel Ventures LLC. {brand} is published on namedscan.com by Joshua Israel Ventures LLC.</p></div>
</footer>
{track}""".format(brand=BRAND, track=TRACK)


def page(title: str, description: str, canonical: str, body: str, og_type: str = "website") -> str:
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{canonical}">
<meta property="og:site_name" content="{BRAND}">
<meta property="og:image" content="{DOMAIN}/assets/og-default.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{DOMAIN}/assets/og-default.png">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
{HEADER}
<main>
{body}
</main>
{FOOTER}
</body>
</html>
"""


def redirect_page(from_path: str, to_path: str, note: str) -> str:
    dest = DOMAIN.rstrip("/") + to_path
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moved | {BRAND}</title>
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="{dest}">
<meta http-equiv="refresh" content="0; url={to_path}">
<script>location.replace({to_path!r}+(location.search||"")+(location.hash||""));</script>
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
</head>
<body>
<p>{note} <a href="{to_path}">Continue to {to_path}</a>.</p>
{TRACK}
</body>
</html>
"""


TOOLS = [
    {
        "slug": "chatgpt",
        "name": "ChatGPT",
        "vendor": "OpenAI",
        "question": "What are ChatGPT free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for ChatGPT on the free tier: what OpenAI publishes about usage limits, where privacy controls live, and how to turn off model training.",
        "free": [
            "OpenAI says ChatGPT is free to use. Free tier users get everyday chat capabilities, and the default model and available limits can change over time.",
            "On the Free tier, OpenAI says you can send unlimited everyday text messages, subject to safeguards against abuse. Tools such as image creation, data analysis, and file or image uploads have separate limits. When you reach a limit, ChatGPT shows when you can try again.",
            "OpenAI does not publish a single fixed message count for free everyday text chat. Treat in product notices as the source of truth for reset times.",
        ],
        "privacy": [
            "Signed in users manage options under Settings, then Data controls. Available controls depend on whether you are signed in, your plan, and workspace settings.",
            "OpenAI also documents a Privacy Center in ChatGPT for signed in Free, Go, Plus, Pro, and Business users on web and mobile.",
            "Temporary Chat is documented separately: while a chat remains temporary it does not appear in history, does not create or update memories, and is not used to improve OpenAI models, though it may be retained for up to 30 days for safety purposes.",
        ],
        "optout": [
            "On personal Free, Plus, or Pro workspaces, data sharing for model improvement is enabled by default. Turn off Improve the model for everyone under Settings > Data controls.",
            "Web (signed in): open your profile menu, select Settings, select Data controls, turn off Improve the model for everyone.",
            "iOS and Android: open Settings from your profile, select Data controls, turn off Improve the model for everyone. When signed in, the setting applies across web and mobile.",
            "You can also use OpenAI's Privacy Portal and choose Do not train on my content. OpenAI says either the Data controls toggle or the Privacy Portal choice is sufficient for ChatGPT conversations.",
            "After you opt out, OpenAI says it will not use your new conversations to improve its models. Turning the setting off does not delete saved chats. If you later submit thumbs up or thumbs down feedback, OpenAI may still use that whole conversation for training.",
            "By default, OpenAI says it does not use content from ChatGPT Business, Enterprise, or Edu workspaces to train models.",
        ],
        "sources": [
            ("ChatGPT Free Tier FAQ", "https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq"),
            ("Data controls in ChatGPT", "https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt"),
            ("How your data is used to improve model performance", "https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance"),
            ("Privacy Center in ChatGPT", "https://help.openai.com/en/articles/20001488-privacy-center-in-chatgpt"),
        ],
    },
    {
        "slug": "gemini",
        "name": "Gemini",
        "vendor": "Google",
        "question": "What are Gemini free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for Gemini Apps on a personal Google Account: free tier usage wording, Gemini History controls, and how to stop chat content from training generative AI models.",
        "free": [
            "Google documents Gemini Apps compute based usage limits that refresh every 5 hours until you reach a weekly limit. Limits factor in prompt complexity, models and features, and chat length.",
            "Without an AI plan, Google lists Standard limits and a 32k token context window. Paid AI Plus, AI Pro, and AI Ultra plans are listed as multiples of those standard limits with larger context windows.",
            "Google does not publish a single fixed free message count on that help page. It states that access may be capped or limited based on testing, experimentation, or availability, and that wording on the page can change.",
        ],
        "privacy": [
            "Gemini Apps Privacy Hub explains Gemini History, auto delete periods, and how chats may be reviewed to protect Google, users, and the public even when generative model training is off.",
            "With History on, chats are saved and are automatically deleted after 18 months by default, with an option to change that period in Settings. Chats reviewed by service providers are separated from your account and kept for up to 3 years.",
            "Work or school Gemini History settings may be controlled by a Google Workspace administrator.",
        ],
        "optout": [
            "For a personal account, open Settings, then Gemini History.",
            "Untick Chat content including text and attachments to stop Google using future chat content to train generative AI models. Google says this setting is on by default if you are over 18, and History must be on to change it.",
            "There is a separate control for Audio and Gemini Live videos and screenshares, which Google says is off by default.",
            "If the training setting is off, Google says future chats will not be used to train generative AI models unless you provide feedback. Google still uses chats to respond to you and for safety and service improvement in other ways.",
        ],
        "sources": [
            ("Gemini Apps limits and feature availability", "https://support.google.com/gemini/answer/16275805?hl=en"),
            ("Manage and delete your history in Gemini Apps", "https://support.google.com/gemini/answer/13278892?hl=en"),
            ("Gemini Apps Privacy Hub", "https://support.google.com/gemini/answer/13594961?hl=en"),
        ],
    },
    {
        "slug": "claude",
        "name": "Claude",
        "vendor": "Anthropic",
        "question": "What are Claude free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for Claude Free on Claude.ai: session usage wording, Privacy settings, and how to turn off Help Improve our AI models.",
        "free": [
            "Anthropic says that on the free Claude plan there is a session based usage limit that resets every five hours. The number of messages you can send varies with demand, and Claude notifies you when you reach a limit.",
            "Anthropic's usage limits article explains usage limits versus length limits (context window). Paid plans have a five hour session limit and weekly limits. Free plan details are covered in Get started with Claude and related Free Claude plan pages.",
            "Anthropic does not publish a fixed free message count that applies to every user. Check Settings > Usage where available, and rely on in product notices.",
        ],
        "privacy": [
            "Consumer plans (Free, Pro, Max, and when those accounts use Claude Code) have Privacy settings that control model improvement. Commercial Team, Enterprise, and API products follow separate policies.",
            "Incognito chats are not used to improve Claude, even when Model Improvement is enabled.",
            "If you allow model improvement, Anthropic may retain de identified data for up to 5 years in training pipelines. If you do not allow it, Anthropic documents a shorter retention path for ordinary chats (deleted chats removed from back end storage within 30 days; see Anthropic Privacy Center retention articles).",
        ],
        "optout": [
            "On desktop or browser: open Settings, select Privacy, and under Help Improve our AI models toggle the control off.",
            "On mobile: open Settings, select Privacy, and toggle Help Improve our AI models off.",
            "Anthropic says that after you turn the setting off, it will not use new chats and coding sessions for future model training, and it will stop using previously stored chats and coding sessions in future training runs (data already used in finished training stays in those models).",
            "Safety flagged conversations may still be used for trust and safety work.",
        ],
        "sources": [
            ("Get started with Claude", "https://support.claude.com/en/articles/8114491-get-started-with-claude"),
            ("How do usage and length limits work?", "https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work"),
            ("How do I change my model improvement privacy settings?", "https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings"),
            ("Is my data used for model training?", "https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training"),
            ("How long do you store my data?", "https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data"),
        ],
    },
    {
        "slug": "copilot",
        "name": "Microsoft Copilot",
        "vendor": "Microsoft",
        "question": "What are Microsoft Copilot free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for Microsoft Copilot for individuals: free access wording, privacy controls Microsoft publishes, and what it says about model training.",
        "free": [
            "Microsoft says Microsoft Copilot is available at no cost at copilot.cloud.microsoft for general questions, web grounded answers, writing help, and related features. Sign in is not required for basic use, but signing in unlocks history and other features.",
            "Microsoft says free use is subject to available capacity and limits. When you hit a limit, Microsoft says you can upgrade or come back later. Microsoft does not publish a single numerical free chat limit that applies to every user on its consumer support pages checked for this lookup.",
        ],
        "privacy": [
            "Microsoft documents privacy and safety topics for Copilot when signed in with a personal Microsoft Account. Work or school (Entra ID) Microsoft 365 Copilot uses Enterprise Data Protection and is out of scope for this consumer page.",
            "Microsoft notes that an updated Copilot app for web, desktop, and mobile shipped on 18 August 2026. Its older privacy controls article applies only to the older app version. If you use the new app or the web experience described there, follow the newer individuals privacy article Microsoft links from that page.",
        ],
        "optout": [
            "On the older Copilot app Microsoft documents, signed in users can control Training on conversation activity and Training on voice conversations under Privacy settings (web: profile > Privacy; desktop: Settings > Privacy; mobile: Account > Privacy).",
            "Microsoft says opting out excludes future conversation activity from generative AI model training. It does not exclude other product improvement, advertising, safety, security, or compliance uses described in the Microsoft Privacy Statement.",
            "Microsoft's Privacy FAQ lists groups excluded from training by policy, including users under 18 who are signed in, users not signed in, Entra ID work or school users, and users who opted out, among others.",
            "Because Microsoft is migrating app versions, confirm the controls you see in your build against Microsoft's current individuals privacy article before you rely on a missing toggle.",
        ],
        "sources": [
            ("What's the difference between Microsoft Copilot (free) and Copilot in Microsoft 365", "https://support.microsoft.com/en-us/microsoft-365-copilot/what-s-the-difference-between-microsoft-copilot-free-and-copilot-in-microsoft-365."),
            ("Copilot App Updates for Personal, Work, and School Accounts", "https://support.microsoft.com/en-us/microsoft-365-copilot/learning/changes-microsoft-copilot-app"),
            ("Microsoft Copilot privacy controls", "https://support.microsoft.com/en-us/microsoft-copilot/microsoft-copilot-privacy-controls"),
            ("Privacy FAQ for Microsoft Copilot", "https://support.microsoft.com/en-us/microsoft-copilot/privacy-faq-for-microsoft-copilot"),
        ],
    },
    {
        "slug": "perplexity",
        "name": "Perplexity",
        "vendor": "Perplexity",
        "question": "What are Perplexity free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for Perplexity Free (Standard): published free tier search limits, Preferences privacy controls, and how to turn off AI data retention.",
        "free": [
            "Perplexity's plan comparison lists Free (Standard) with practically unlimited basic searches, 3 Pro Searches per day, 1 Research Query per month, basic file uploads (limited), and no access to advanced AI models or image generation on Free.",
            "File upload help states a per file size limit of up to 25 MB on Free (higher on Pro and Max).",
        ],
        "privacy": [
            "Perplexity says it does not sell your data. Data may still be processed for service operation, legal compliance, and product improvement even when AI training retention is off.",
            "Account Settings > Preferences includes the AI data retention control under Artificial Intelligence.",
            "Uploaded files for non Enterprise accounts are retained for 90 days (or until deleted if in a Project), per Perplexity's file privacy article. That file retention is separate from the AI data retention training toggle.",
        ],
        "optout": [
            "For Free, Pro, and Max users, AI Data Retention is enabled by default. Enterprise data is never used for AI training.",
            "To opt out: open Settings, go to Preferences, find AI data retention under Artificial Intelligence, and toggle it off.",
            "Perplexity says opt outs apply only to data collected after the opt out date. Previously collected training data cannot be deleted through that toggle.",
        ],
        "sources": [
            ("Which Perplexity Subscription Plan is right for you?", "https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you"),
            ("Data Collection at Perplexity", "https://www.perplexity.ai/help-center/en/articles/11564572-data-collection-at-perplexity"),
            ("Account Settings", "https://www.perplexity.ai/help-center/en/articles/10352993-account-settings"),
            ("Security and Privacy with File Uploads", "https://www.perplexity.ai/help-center/en/articles/10354810-security-and-privacy-with-file-uploads"),
        ],
    },
    {
        "slug": "grok",
        "name": "Grok",
        "vendor": "SpaceX Super Intelligence (xAI)",
        "question": "What are Grok free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for Grok on grok.com and the Grok apps: free access wording, Improve the model controls, and Private Chat. Grok inside X has a separate opt out.",
        "free": [
            "SpaceXSI's Consumer FAQs say that depending on your location, limited free access and paid subscription plans are available for Grok on mobile and grok.com.",
            "SpaceXSI does not publish a fixed free message count on that FAQ. Describe free access as limited, and treat in product notices as the source of truth for any reset timing.",
        ],
        "privacy": [
            "You can view conversation history in the apps and at grok.com/history. Share links are public to anyone with the link until you remove them at grok.com/share-links.",
            "Private Chat (ghost icon) keeps that conversation out of your history and SpaceXSI says it is deleted from systems within 30 days. Private Chat content is not used for model training.",
            "Grok on X is governed by X's terms and privacy policy, not only the SpaceXSI consumer FAQ.",
        ],
        "optout": [
            "Mobile app: Settings > Data Controls > select or deselect Improve the model.",
            "Grok.com: Settings > Data > Improve the Model.",
            "After you opt out, SpaceXSI says new conversations will not be used to train models. Voluntary feedback may still be used for training.",
            "If you use Grok without logging in, SpaceXSI says that in some regions (excluding the EU/UK) you will not have an opt out of model training.",
            "If you use Grok inside X, follow X Help Center instructions for the Grok and third party collaborators data sharing control, which is separate from grok.com.",
            "You can also use the privacy portal at privacy.x.ai to opt out of training and exercise other privacy rights.",
        ],
        "sources": [
            ("SpaceXSI Consumer FAQs", "https://spacexsi.com/legal/faq"),
            ("Privacy portal", "https://privacy.x.ai/"),
        ],
    },
    {
        "slug": "midjourney",
        "name": "Midjourney",
        "vendor": "Midjourney",
        "question": "What are Midjourney free limits, privacy settings, and training opt out?",
        "lead": "A structured lookup for Midjourney: free trial reality, paid plan GPU hours Midjourney publishes, privacy and Stealth Mode, and what Midjourney discloses about training on user interactions.",
        "free": [
            "Midjourney's Free Trials article says a limited trial is available on the niji · journey app for iOS and Android. No free trial is currently available in Discord or on the midjourney.com website.",
            "Paid plans (Basic, Standard, Pro, Mega) are subscriptions. Midjourney's Comparing Midjourney Plans page lists Fast GPU time of 3.3 hr/month on Basic, 15 hr/month on Standard, 30 hr/month on Pro, and 60 hr/month on Mega, with extra GPU time at $4/hr.",
            "Unlimited Relax image generations require Standard, Pro, or Mega. Stealth Mode requires Pro or Mega.",
        ],
        "privacy": [
            "Midjourney's Privacy Policy describes collection of prompts, uploads, usage data, and account details, stored on US servers.",
            "Stealth Mode controls whether your creations are visible to others on the Midjourney website. It is not documented as a training opt out. Stealth Mode is available only on Pro and Mega.",
            "Midjourney's Data Deletion and Privacy FAQ covers retention and deletion requests under applicable law.",
        ],
        "optout": [
            "Midjourney's Amended Public Summary V8 states that data from user interactions with the AI model (user input and prompts) was used to train the model, with processing steps that include privacy filtering.",
            "Midjourney's consumer help pages checked for this lookup do not document a user facing toggle equivalent to Improve the model for everyone. If you need a written confirmation of current training practices, use Midjourney's published Privacy Policy, Terms, and privacy request channels.",
            "Do not invent an opt out path that Midjourney has not published. Stealth Mode only changes visibility of generations, not training policy.",
        ],
        "sources": [
            ("Free Trials", "https://docs.midjourney.com/hc/en-us/articles/27870399340173-Free-Trials"),
            ("Comparing Midjourney Plans", "https://docs.midjourney.com/hc/en-us/articles/27870484040333-Comparing-Midjourney-Plans"),
            ("Stealth Mode", "https://docs.midjourney.com/hc/en-us/articles/32019750070669-Stealth-Mode"),
            ("Privacy Policy", "https://docs.midjourney.com/hc/en-us/articles/32083472637453-Privacy-Policy"),
            ("Data Deletion and Privacy FAQ", "https://docs.midjourney.com/hc/en-us/articles/32084462534541-Data-Deletion-and-Privacy-FAQ"),
            ("Amended Public Summary V8", "https://docs.midjourney.com/hc/en-us/articles/51096804557965-Amended-Public-Summary-V8"),
        ],
    },
]


def tool_body(t: dict) -> str:
    free_li = "".join(f"<li>{x}</li>" for x in t["free"])
    privacy_li = "".join(f"<li>{x}</li>" for x in t["privacy"])
    opt_li = "".join(f"<li>{x}</li>" for x in t["optout"])
    sources = "".join(
        f'<li><a href="{url}" rel="noopener noreferrer">{title}</a></li>'
        for title, url in t["sources"]
    )
    others = "".join(
        f'<li><a href="/ai/{o["slug"]}/">{o["name"]}</a></li>'
        for o in TOOLS
        if o["slug"] != t["slug"]
    )
    return f"""<section><div class="wrap legal prose-tool">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/ai/">AI tools</a></li><li aria-current="page">{t['name']}</li></ol></nav>
<p class="byline">By {BRAND}. Last checked {LAST_CHECKED}. Facts are cited to {t['vendor']} help pages below. Limits change; confirm in the product.</p>
<h1>{t['name']}: free limits, privacy, and training opt out</h1>
<p class="lead-inline">{t['lead']}</p>
<div class="answer"><p><strong>Short answer:</strong> Use the free tier notes for what {t['vendor']} publishes today, then set privacy and training controls in the product settings linked below. We do not invent numeric limits when the vendor leaves them unpublished.</p></div>

<h2>Free tier limits</h2>
<ul>{free_li}</ul>

<h2>Privacy settings</h2>
<ul>{privacy_li}</ul>

<h2>How to opt out of training on your data</h2>
<ul>{opt_li}</ul>

<h2>Sources</h2>
<p>Official vendor pages used for this lookup:</p>
<ol class="sources-list">{sources}</ol>
<p class="note">Last checked {LAST_CHECKED}. If a vendor page disagrees with this summary, trust the vendor page.</p>

<h2>Other AI tool lookups</h2>
<ul class="tool-links">{others}</ul>
</div></section>"""


def write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    print("wrote", path.relative_to(ROOT))


def main() -> None:
    # Homepage
    cards = "".join(
        f'<a class="card tool-card" href="/ai/{t["slug"]}/"><p class="kicker">{t["vendor"]}</p><h3>{t["name"]}</h3><p>Free tier limits, privacy settings, and training opt out, cited to official help.</p></a>'
        for t in TOOLS
    )
    home_body = f"""<section class="hero"><div class="wrap grid">
<div>
<span class="eyebrow">Consumer AI tool lookup</span>
<h1>Which AI tool?</h1>
<p class="lead">Look up free tier limits, privacy settings, and how to opt out of training on your data. One page per popular AI tool, cited to each vendor's official help pages, with a last checked date.</p>
<div class="cta"><a class="btn" href="/ai/">Browse AI tools</a><a class="btn ghost" href="/ai/chatgpt/">Start with ChatGPT</a></div>
<small>No B2B pitch. No service selling. We never invent limits the vendor did not publish.</small>
</div>
<div class="chat" aria-label="Example lookup question">
<div class="tag">Example question</div>
<div class="q">How do I stop ChatGPT from using my chats for training?</div>
<div class="a">Open Settings, open Data controls, and turn off Improve the model for everyone. Cited to OpenAI Help. Last checked {LAST_CHECKED}.</div>
</div>
</div></section>
<section><div class="wrap">
<h2>Popular AI tools</h2>
<p class="sub">Narrow lookups. Same structure on every page: free tier, privacy, opt out, sources.</p>
<div class="guide-grid">{cards}</div>
</div></section>
<section class="alt"><div class="wrap legal">
<h2>How these pages work</h2>
<p>{BRAND} is an evergreen consumer reference on namedscan.com. Each tool page answers one question with vendor citations. Ranking guides that already earn impressions stay at their URLs. Older B2B sales pages redirect here.</p>
<p>Start with <a href="/ai/chatgpt/">ChatGPT</a>, <a href="/ai/gemini/">Gemini</a>, or <a href="/ai/claude/">Claude</a>. For older ChatGPT recommendation guides that still rank, see <a href="/guides/get-recommended-by-chatgpt/">how to get recommended by ChatGPT</a> and <a href="/does-chatgpt-recommend-my-business/">does ChatGPT recommend my business</a>.</p>
</div></section>"""
    write(
        ROOT / "index.html",
        page(
            f"Which AI tool? Free limits, privacy, and training opt out | {BRAND}",
            "Look up free tier limits, privacy settings, and training opt out for ChatGPT, Gemini, Claude, Copilot, Perplexity, Grok, and Midjourney. Cited to official help pages.",
            f"{DOMAIN}/",
            home_body,
        ),
    )

    # AI index
    index_body = f"""<section><div class="wrap legal">
<h1>AI tool lookups</h1>
<p class="byline">By {BRAND}. Last checked {LAST_CHECKED}.</p>
<p>One structured page per popular AI tool. Free tier limits, privacy settings, and how to opt out of training, cited to official vendor help pages.</p>
<div class="guide-grid">{cards}</div>
</div></section>"""
    write(
        ROOT / "ai" / "index.html",
        page(
            f"AI tool lookups | {BRAND}",
            "Browse consumer lookups for ChatGPT, Gemini, Claude, Microsoft Copilot, Perplexity, Grok, and Midjourney.",
            f"{DOMAIN}/ai/",
            index_body,
        ),
    )

    for t in TOOLS:
        write(
            ROOT / "ai" / t["slug"] / "index.html",
            page(
                f"{t['name']}: free limits, privacy, and training opt out | {BRAND}",
                t["question"] + f" Cited to {t['vendor']} help pages. Last checked {LAST_CHECKED}.",
                f"{DOMAIN}/ai/{t['slug']}/",
                tool_body(t),
                og_type="article",
            ),
        )

    # Redirects (client + meta refresh stubs; list also written for PR / Cloudflare 301s)
    redirects = [
        ("ai-visibility-check/index.html", "/ai/", "The AI visibility check page has moved to the AI tool lookup."),
        ("partners.html", "/", "The partner program page has closed."),
        ("dentists/index.html", "/", "The dentists landing page has moved."),
        ("report.html", "/", "Private report links are no longer served from this site."),
        ("thanks.html", "/", "The checkout thanks page has moved."),
        ("guides/brand-mentions-vs-ai-recommendations/index.html", "/guides/ai-visibility-vs-seo/", "This guide moved into the AI visibility vs SEO page."),
        ("guides/google-ai-overviews-local-business/index.html", "/ai/", "This local business guide redirected to the AI tool lookup."),
        ("guides/how-ai-cites-local-businesses/index.html", "/ai/", "This local citations guide redirected to the AI tool lookup."),
        ("news/ai-local-recommendations-change-october-2026/index.html", "/", "This news note redirected to the home page."),
    ]
    lines = ["# Intended HTTP 301 map (after merge, configure in Cloudflare Bulk Redirects or Page Rules)", ""]
    for rel, dest, note in redirects:
        src = "/" + rel.replace("index.html", "").replace(".html", "")
        if not src.endswith("/") and not src.endswith(".html"):
            pass
        # normalize listed paths
        if rel.endswith("index.html"):
            listed_from = "/" + str(Path(rel).parent).replace("\\", "/") + "/"
            if listed_from == "/./":
                listed_from = "/"
        else:
            listed_from = "/" + rel
        lines.append(f"- `{listed_from}` → `{dest}` — {note}")
        write(ROOT / rel, redirect_page(listed_from, dest, note))
    write(ROOT / "REDIRECTS.md", "\n".join(lines) + "\n")

    # sitemap
    urls = [
        "/",
        "/ai/",
        *[f"/ai/{t['slug']}/" for t in TOOLS],
        "/about.html",
        "/contact/",
        "/guides/get-recommended-by-chatgpt/",
        "/does-chatgpt-recommend-my-business/",
        "/chatgpt-seo/",
        "/guides/ai-visibility-vs-seo/",
        "/privacy.html",
        "/terms.html",
        "/disclaimer.html",
        "/editorial/",
        "/image-policy/",
    ]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append(f"<url><loc>{DOMAIN}{u}</loc><lastmod>2026-12-31</lastmod></url>")
    sm.append("</urlset>")
    write(ROOT / "sitemap.xml", "\n".join(sm) + "\n")


if __name__ == "__main__":
    main()
