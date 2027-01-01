// Prefill the quote form "what they want" field from ?want= or ?product= links.
(function () {
  var input = document.getElementById("quote-want");
  if (!input) return;
  var q;
  try { q = new URLSearchParams(location.search); } catch (e) { return; }
  var labels = {
    single_report: "AI visibility report (from $5 guide price)",
    starter_management: "Starter Guided monthly plan (from $199/mo guide price)",
    done_for_you: "Done For You monthly plan (from $300/mo guide price)",
    growth_management: "Growth monthly plan (from $500/mo guide price)",
    partner: "Partner program / referral partnership",
    advertise: "Advertise with NamedScan",
    sponsorship: "Sponsorship",
    custom_report: "Custom AI visibility report"
  };
  var want = (q.get("want") || "").trim();
  var product = (q.get("product") || "").trim();
  if (!want && product && labels[product]) want = labels[product];
  else if (!want && product) want = product.replace(/_/g, " ");
  if (want) input.value = want.slice(0, 300);
})();
