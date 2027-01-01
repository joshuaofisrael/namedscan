(function () {
  var ITEMS = [
    { id: "name", group: "Entity", weight: 8, q: "The public brand name is spelled the same way on the homepage, About page, and main listings.", fix: "Pick one official spelling and use it in the title, H1, Organization schema, and directory listings." },
    { id: "about", group: "Entity", weight: 7, q: "An About page names the legal operator, what the brand does, and how to contact it.", fix: "Publish an About page with the legal name, a one-sentence description, and a working contact method." },
    { id: "sameas", group: "Entity", weight: 6, q: "Official profiles (site, LinkedIn, Wikidata, Google Business Profile, app stores) point at each other.", fix: "Add sameAs URLs in Organization markup and link the same profiles from the site footer or About page." },
    { id: "disambig", group: "Entity", weight: 7, q: "If the brand name is shared with another company, person, or product, the site states the difference in plain text.", fix: "Add a short disambiguation sentence: legal name, city or category, and what you are not." },
    { id: "facts", group: "Facts", weight: 8, q: "Core facts (what you sell, where you operate, price model, support hours) appear as readable HTML, not only in images or PDFs.", fix: "Move the facts a customer would quote into ordinary paragraphs on a crawlable page." },
    { id: "contact", group: "Facts", weight: 5, q: "A contact page or footer lists a real email or form that a person can use.", fix: "Publish a Contact page and keep the address current." },
    { id: "schema-org", group: "Markup", weight: 7, q: "The homepage includes JSON-LD for Organization or LocalBusiness with name, url, and logo.", fix: "Add Organization JSON-LD. Use the free robots and schema checker to validate the fields." },
    { id: "schema-match", group: "Markup", weight: 6, q: "Structured data matches the visible page. FAQ markup is used only where the questions are on the page.", fix: "Remove markup that describes content visitors cannot see. Keep FAQ text identical to the page." },
    { id: "product", group: "Markup", weight: 4, q: "If you sell products, each product page names the product and states offer details in text.", fix: "Add Product markup only on real product pages, with a name and an Offer where you publish a price." },
    { id: "robots", group: "Access", weight: 8, q: "robots.txt does not block the search crawlers you want cited: OAI-SearchBot, PerplexityBot, Claude-SearchBot, Googlebot.", fix: "Allow those search agents. Training crawlers such as GPTBot and ClaudeBot are a separate choice." },
    { id: "index", group: "Access", weight: 7, q: "Important pages are indexable: no accidental noindex, login wall, or robots Disallow on the pages you want cited.", fix: "Open the pages in a private window, view source, and confirm they return 200 with indexable HTML." },
    { id: "sitemap", group: "Access", weight: 4, q: "sitemap.xml lists the canonical URLs of guides, tools, and policy pages.", fix: "Publish a sitemap and reference it from robots.txt." },
    { id: "cite", group: "Citations", weight: 7, q: "Pages that make factual claims link to primary sources: vendor docs, standards, or your own dated measurements.", fix: "Replace unsourced claims with a link to the original document or a dated note of what you measured." },
    { id: "original", group: "Citations", weight: 6, q: "Key pages contain original explanations, examples, or tools, not only rewritten summaries of other sites.", fix: "Add a worked example, a checklist, or a measurement a reader cannot get from a generic rewrite." },
    { id: "reviews", group: "Citations", weight: 4, q: "Third-party pages that mention the brand use the same name and URL as the official site.", fix: "Correct the listings you control. Do not invent reviews or pay for undisclosed mentions." },
    { id: "prompts", group: "Measurement", weight: 6, q: "You have asked ChatGPT, Perplexity, Claude, or Google a branded question and an unbranded category question, and saved the date.", fix: "Run both prompt types in a fresh session, save the cited URLs, and repeat later. One screenshot is not a baseline." }
  ];

  function $(id) { return document.getElementById(id); }

  function renderForm() {
    var host = $("audit-items");
    var groups = [];
    ITEMS.forEach(function (item) {
      if (groups.indexOf(item.group) < 0) groups.push(item.group);
    });
    host.innerHTML = groups.map(function (group) {
      var rows = ITEMS.filter(function (i) { return i.group === group; }).map(function (item) {
        return '<label class="check-item"><input type="checkbox" data-id="' + item.id + '"> <span>' + item.q + "</span></label>";
      }).join("");
      return "<h3>" + group + "</h3>" + rows;
    }).join("");
  }

  function score() {
    var checked = {};
    Array.prototype.forEach.call(document.querySelectorAll("#audit-items input"), function (el) {
      checked[el.getAttribute("data-id")] = el.checked;
    });
    var total = 0, got = 0, actions = [];
    ITEMS.forEach(function (item) {
      total += item.weight;
      if (checked[item.id]) got += item.weight;
      else actions.push(item);
    });
    var pct = Math.round((got / total) * 100);
    var band = pct >= 85 ? "Strong public footing" : pct >= 65 ? "Usable, with gaps" : pct >= 40 ? "Partial" : "Thin";
    $("audit-result").hidden = false;
    $("audit-score").textContent = pct + " / 100 · " + band;
    $("audit-bar").style.width = pct + "%";
    $("audit-summary").textContent = actions.length
      ? "Unchecked items become the action list. This score is a self-audit of public signals. It does not predict whether an AI answer will name you."
      : "Every item is checked. Recheck after site changes, and still verify with live prompts. No checklist controls an AI answer.";
    $("audit-actions").innerHTML = actions.length
      ? actions.map(function (item, i) {
          return "<li><strong>" + (i + 1) + ". " + item.group + ":</strong> " + item.fix + "</li>";
        }).join("")
      : "<li>No open actions from this checklist.</li>";
    try { localStorage.setItem("ns_brand_audit", JSON.stringify(checked)); } catch (e) {}
  }

  function restore() {
    try {
      var saved = JSON.parse(localStorage.getItem("ns_brand_audit") || "null");
      if (!saved) return;
      Array.prototype.forEach.call(document.querySelectorAll("#audit-items input"), function (el) {
        el.checked = !!saved[el.getAttribute("data-id")];
      });
    } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("audit-items")) return;
    renderForm();
    restore();
    $("audit-run").addEventListener("click", score);
    $("audit-reset").addEventListener("click", function () {
      Array.prototype.forEach.call(document.querySelectorAll("#audit-items input"), function (el) { el.checked = false; });
      try { localStorage.removeItem("ns_brand_audit"); } catch (e) {}
      $("audit-result").hidden = true;
    });
  });
})();
