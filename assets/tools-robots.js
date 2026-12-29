(function () {
  var BOTS = [
    { id: "OAI-SearchBot", role: "ChatGPT search", note: "OpenAI says this crawler surfaces sites in ChatGPT search answers." },
    { id: "GPTBot", role: "OpenAI training", note: "OpenAI uses GPTBot to crawl content that may train foundation models. Independent of OAI-SearchBot." },
    { id: "ChatGPT-User", role: "ChatGPT user fetch", note: "A person asked ChatGPT to open a page. OpenAI says robots.txt may not apply." },
    { id: "PerplexityBot", role: "Perplexity search", note: "Perplexity says this crawler surfaces and links sites in Perplexity search. Not used for foundation-model training." },
    { id: "Perplexity-User", role: "Perplexity user fetch", note: "Perplexity says this fetcher generally ignores robots.txt because a user requested the page." },
    { id: "ClaudeBot", role: "Anthropic training", note: "Anthropic uses ClaudeBot to collect public web content that could contribute to model training." },
    { id: "Claude-SearchBot", role: "Claude search index", note: "Anthropic says disabling Claude-SearchBot prevents indexing for search optimization and may reduce visibility in Claude search." },
    { id: "Claude-User", role: "Claude user fetch", note: "Anthropic says disabling Claude-User stops retrieval in response to a user query and may reduce visibility for user-directed search." },
    { id: "Googlebot", role: "Google Search", note: "Google Search, including AI Overviews, uses the Search index. Googlebot access is the crawl path." },
    { id: "Google-Extended", role: "Gemini training and non-Search grounding", note: "A robots.txt product token, not a separate crawler. Google says it does not affect Search inclusion or ranking." },
    { id: "Bingbot", role: "Bing / Copilot index", note: "Microsoft search crawl. Useful if you want Bing-backed answers to retrieve your pages." }
  ];

  function $(id) { return document.getElementById(id); }

  function parseRobots(text) {
    var groups = [];
    var current = null;
    var sitemaps = [];
    String(text || "").split(/\r?\n/).forEach(function (raw) {
      var line = raw.replace(/#.*$/, "").trim();
      if (!line) return;
      var idx = line.indexOf(":");
      if (idx < 0) return;
      var key = line.slice(0, idx).trim().toLowerCase();
      var value = line.slice(idx + 1).trim();
      if (key === "sitemap") { sitemaps.push(value); return; }
      if (key === "user-agent") {
        if (!current || current.started) {
          current = { agents: [], rules: [], started: false };
          groups.push(current);
        }
        current.agents.push(value);
        return;
      }
      if (!current) {
        current = { agents: ["*"], rules: [], started: true };
        groups.push(current);
      }
      current.started = true;
      if (key === "allow" || key === "disallow") current.rules.push({ type: key, path: value });
    });
    return { groups: groups, sitemaps: sitemaps };
  }

  function pathMatch(rulePath, urlPath) {
    if (rulePath === "") return false;
    if (rulePath === "/") return true;
    return urlPath.indexOf(rulePath) === 0;
  }

  function decisionFor(parsed, agent, urlPath) {
    var specific = parsed.groups.filter(function (g) {
      return g.agents.some(function (a) { return a.toLowerCase() === agent.toLowerCase(); });
    });
    var star = parsed.groups.filter(function (g) {
      return g.agents.some(function (a) { return a === "*"; });
    });
    var groups = specific.length ? specific : star;
    if (!groups.length) return { status: "allowed", via: "no matching group", detail: "No User-agent group matched, so the default is allow." };
    var best = null;
    groups.forEach(function (g) {
      g.rules.forEach(function (rule) {
        if (!pathMatch(rule.path, urlPath) && rule.path !== "") return;
        if (rule.path === "" && rule.type === "disallow") return;
        var len = rule.path.length;
        if (!best || len > best.len || (len === best.len && rule.type === "allow")) {
          best = { type: rule.type, path: rule.path, len: len, agents: g.agents.join(", ") };
        }
      });
    });
    if (!best) return { status: "allowed", via: specific.length ? agent : "*", detail: "A group matched, but no Allow or Disallow rule covered this path." };
    return {
      status: best.type === "disallow" ? "blocked" : "allowed",
      via: best.agents,
      detail: (best.type === "disallow" ? "Disallow: " : "Allow: ") + (best.path || "(empty)")
    };
  }

  function extractJsonLd(html) {
    var blocks = [];
    var re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    var m;
    while ((m = re.exec(html))) {
      try { blocks.push(JSON.parse(m[1])); }
      catch (e) { blocks.push({ __error: "JSON-LD block is not valid JSON: " + e.message }); }
    }
    if (!blocks.length) {
      var trimmed = String(html || "").trim();
      if (trimmed.charAt(0) === "{" || trimmed.charAt(0) === "[") {
        try { blocks.push(JSON.parse(trimmed)); }
        catch (e2) { blocks.push({ __error: "Pasted text looks like JSON but did not parse: " + e2.message }); }
      }
    }
    return blocks;
  }

  function walkTypes(node, out) {
    if (!node) return;
    if (Array.isArray(node)) { node.forEach(function (n) { walkTypes(n, out); }); return; }
    if (typeof node !== "object") return;
    if (node.__error) { out.push(node); return; }
    if (node["@graph"]) walkTypes(node["@graph"], out);
    var t = node["@type"];
    if (t) out.push(node);
    Object.keys(node).forEach(function (k) {
      if (k === "@graph") return;
      if (node[k] && typeof node[k] === "object") walkTypes(node[k], out);
    });
  }

  function typesOf(node) {
    var t = node["@type"];
    return Array.isArray(t) ? t : [t];
  }

  function has(node, key) {
    var v = node[key];
    if (v == null) return false;
    if (typeof v === "string") return v.trim().length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  }

  function checkSchema(nodes) {
    var findings = [];
    var errors = nodes.filter(function (n) { return n.__error; });
    errors.forEach(function (n) { findings.push({ level: "bad", title: "Markup did not parse", text: n.__error }); });
    var typed = nodes.filter(function (n) { return n["@type"]; });
    if (!typed.length && !errors.length) {
      findings.push({ level: "warn", title: "No JSON-LD found", text: "Paste page HTML that contains application/ld+json, or paste a JSON-LD object. Microdata and RDFa are not checked by this tool." });
      return findings;
    }
    var seen = {};
    typed.forEach(function (node) {
      typesOf(node).forEach(function (type) { seen[type] = (seen[type] || 0) + 1; });
    });
    findings.push({ level: "ok", title: "Types found", text: Object.keys(seen).map(function (k) { return k + " × " + seen[k]; }).join(", ") });

    typed.forEach(function (node) {
      var types = typesOf(node);
      if (types.indexOf("Organization") >= 0 || types.indexOf("LocalBusiness") >= 0 || types.indexOf("Corporation") >= 0) {
        ["name", "url"].forEach(function (field) {
          if (!has(node, field)) findings.push({ level: "bad", title: types[0] + " is missing " + field, text: "Answer engines and Google both use a stable name and URL to connect a page to an entity." });
        });
        if (!has(node, "logo") && !has(node, "image")) findings.push({ level: "warn", title: types[0] + " has no logo or image", text: "A logo URL helps people and machines recognize the same brand across pages." });
        if (!has(node, "sameAs")) findings.push({ level: "warn", title: types[0] + " has no sameAs links", text: "sameAs is the usual place to list official profiles, Wikidata, or a Google Business Profile URL. It does not force a citation, but it reduces name collisions." });
      }
      if (types.indexOf("FAQPage") >= 0) {
        var ents = node.mainEntity;
        if (!ents) findings.push({ level: "bad", title: "FAQPage has no mainEntity", text: "Each visible question needs a Question with an acceptedAnswer." });
        else {
          var list = Array.isArray(ents) ? ents : [ents];
          list.forEach(function (q, i) {
            if (!q || !q.name) findings.push({ level: "bad", title: "FAQ question " + (i + 1) + " has no name", text: "The question text should match what a visitor can read on the page." });
            var ans = q && q.acceptedAnswer;
            if (!ans || !(ans.text || (Array.isArray(ans) && ans[0] && ans[0].text))) findings.push({ level: "bad", title: "FAQ question " + (i + 1) + " has no acceptedAnswer text", text: "Google asks that FAQ markup match visible page content." });
          });
        }
      }
      if (types.indexOf("Product") >= 0) {
        if (!has(node, "name")) findings.push({ level: "bad", title: "Product is missing name", text: "A product without a name is hard to cite or show as a rich result." });
        if (!has(node, "offers") && !has(node, "review") && !has(node, "aggregateRating")) {
          findings.push({ level: "warn", title: "Product has no offers, review, or aggregateRating", text: "Google product rich results usually need one of those. Markup still does not guarantee an AI citation." });
        }
      }
      if (types.indexOf("WebSite") >= 0 && !has(node, "name")) {
        findings.push({ level: "warn", title: "WebSite is missing name", text: "Use the public brand name, spelled the same way as Organization.name." });
      }
    });
    if (!seen.Organization && !seen.LocalBusiness && !seen.Corporation) {
      findings.push({ level: "warn", title: "No Organization or LocalBusiness node", text: "A homepage or About page usually needs one clear publisher entity with a stable @id." });
    }
    return findings;
  }

  function generateRobots() {
    var search = $("goal-search").checked;
    var train = $("goal-train").value;
    var sitemap = $("gen-sitemap").value.trim();
    var lines = ["# Generated by NamedScan. Review before publishing.", "# A named User-agent group replaces User-agent: * for that bot.", "# Copy any private-path Disallow lines into each named group.", ""];
    if (search) {
      lines.push("# Search crawlers used by AI answers");
      ["OAI-SearchBot", "PerplexityBot", "Claude-SearchBot", "Googlebot", "Bingbot"].forEach(function (bot) {
        lines.push("User-agent: " + bot);
        lines.push("Allow: /");
        lines.push("");
      });
    }
    if (train === "allow") {
      lines.push("# Training crawlers allowed");
      ["GPTBot", "ClaudeBot", "Google-Extended"].forEach(function (bot) {
        lines.push("User-agent: " + bot);
        lines.push("Allow: /");
        lines.push("");
      });
    } else if (train === "block") {
      lines.push("# Training and non-Search grounding opted out");
      lines.push("# Google-Extended does not control AI Overviews. Use Search Console for Search generative AI.");
      ["GPTBot", "ClaudeBot", "Google-Extended"].forEach(function (bot) {
        lines.push("User-agent: " + bot);
        lines.push("Disallow: /");
        lines.push("");
      });
    }
    lines.push("User-agent: *");
    lines.push("Allow: /");
    if (sitemap) {
      lines.push("");
      lines.push("Sitemap: " + sitemap);
    }
    return lines.join("\n");
  }

  function generateSchema() {
    var name = $("org-name").value.trim();
    var url = $("org-url").value.trim();
    if (!name || !url) return "Enter a public name and an official URL before generating JSON-LD.";
    var logo = $("org-logo").value.trim();
    var same = $("org-sameas").value.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var desc = $("org-desc").value.trim();
    var org = {
      "@context": "https://schema.org",
      "@type": $("org-type").value,
      "@id": url.replace(/\/$/, "") + "/#organization",
      name: name,
      url: url
    };
    if (logo) org.logo = logo;
    if (desc) org.description = desc;
    if (same.length) org.sameAs = same;
    return JSON.stringify(org, null, 2);
  }

  function renderFindings(el, findings) {
    el.innerHTML = findings.map(function (f) {
      return '<div class="finding ' + f.level + '"><strong>' + escapeHtml(f.title) + "</strong><span>" + escapeHtml(f.text) + "</span></div>";
    }).join("");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function analyzeRobots() {
    var parsed = parseRobots($("robots-input").value);
    var path = $("robots-path").value.trim() || "/";
    if (path.charAt(0) !== "/") path = "/" + path;
    var rows = BOTS.map(function (bot) {
      var d = decisionFor(parsed, bot.id, path);
      var level = d.status === "blocked" ? "bad" : "ok";
      if (bot.id === "ChatGPT-User" || bot.id === "Perplexity-User") level = d.status === "blocked" ? "warn" : "ok";
      return '<div class="finding ' + level + '"><strong>' + escapeHtml(bot.id) + " · " + escapeHtml(bot.role) + "</strong><span>" +
        escapeHtml(d.status === "blocked" ? "Blocked for " + path : "Allowed for " + path) +
        ". Matched " + escapeHtml(d.via) + ". " + escapeHtml(d.detail) + " " + escapeHtml(bot.note) + "</span></div>";
    });
    var starDisallows = [];
    parsed.groups.forEach(function (g) {
      if (g.agents.some(function (a) { return a === "*"; })) {
        g.rules.forEach(function (rule) {
          if (rule.type === "disallow" && rule.path) starDisallows.push(rule.path);
        });
      }
    });
    BOTS.forEach(function (bot) {
      var named = parsed.groups.filter(function (g) {
        return g.agents.some(function (a) { return a.toLowerCase() === bot.id.toLowerCase(); });
      });
      if (!named.length || !starDisallows.length) return;
      var namedPaths = [];
      named.forEach(function (g) {
        g.rules.forEach(function (rule) { namedPaths.push((rule.type + ":" + rule.path).toLowerCase()); });
      });
      var missing = starDisallows.filter(function (path) {
        return namedPaths.indexOf("disallow:" + path.toLowerCase()) < 0;
      });
      if (missing.length) {
        rows.push('<div class="finding warn"><strong>' + escapeHtml(bot.id) + ' does not inherit * Disallow rules</strong><span>A named User-agent group replaces User-agent: * for that bot. Repeat these Disallow paths in the named group if they should still apply: ' + escapeHtml(missing.join(", ")) + ".</span></div>");
      }
    });
    if (parsed.sitemaps.length) rows.push('<div class="finding ok"><strong>Sitemap lines</strong><span>' + escapeHtml(parsed.sitemaps.join(", ")) + "</span></div>");
    else rows.push('<div class="finding warn"><strong>No Sitemap line</strong><span>A Sitemap directive is optional in robots.txt, but it helps crawlers find the canonical URL list.</span></div>');
    $("robots-output").innerHTML = rows.join("");
  }

  function analyzeSchema() {
    var nodes = [];
    extractJsonLd($("schema-input").value).forEach(function (block) { walkTypes(block, nodes); });
    renderFindings($("schema-output"), checkSchema(nodes));
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("robots-input")) return;
    $("robots-sample").addEventListener("click", function () {
      $("robots-input").value = "User-agent: GPTBot\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml";
    });
    $("robots-run").addEventListener("click", analyzeRobots);
    $("schema-run").addEventListener("click", analyzeSchema);
    $("gen-robots").addEventListener("click", function () {
      $("robots-generated").value = generateRobots();
    });
    $("gen-schema").addEventListener("click", function () {
      $("schema-generated").value = generateSchema();
    });
    $("copy-robots").addEventListener("click", function () {
      navigator.clipboard && navigator.clipboard.writeText($("robots-generated").value);
    });
    $("copy-schema").addEventListener("click", function () {
      navigator.clipboard && navigator.clipboard.writeText($("schema-generated").value);
    });
  });
})();
