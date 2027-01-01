// Loads Google and Meta tags only when js/tracking-config.js has an id.
// Events: generate_lead / Lead for free preview and quote request clicks.
(function () {
  var cfg = window.NS_TRACK || {};
  function filled(v) { return String(v || "").trim(); }
  var ga4 = filled(cfg.GA4_ID);
  var ads = filled(cfg.GOOGLE_ADS_ID);
  var previewLabel = filled(cfg.GOOGLE_ADS_PREVIEW_LABEL);
  var pixel = filled(cfg.META_PIXEL_ID);

  function loadGtag() {
    if (window.gtag || (!ga4 && !ads)) return;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4 || ads);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    if (ga4) window.gtag("config", ga4);
    if (ads) window.gtag("config", ads);
  }
  function loadPixel() {
    if (!pixel || window.fbq) return;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", pixel);
    window.fbq("track", "PageView");
  }
  loadGtag();
  loadPixel();

  window.nsTrackLead = function () {
    if (window.gtag && ga4) window.gtag("event", "generate_lead");
    if (window.gtag && ads && previewLabel) window.gtag("event", "conversion", { send_to: ads + "/" + previewLabel });
    if (window.fbq && pixel) window.fbq("track", "Lead");
  };

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || !a.href) return;
    var href = a.href;
    if (href.indexOf("/quote/") === -1 && href.indexOf("/quote?") === -1) return;
    var plan = a.getAttribute("data-plan") || "";
    var params = { currency: "USD" };
    if (plan) params.plan = plan;
    if (window.gtag && ga4) window.gtag("event", "generate_lead", params);
    if (window.fbq && pixel) {
      var meta = {};
      if (plan) meta.content_name = plan;
      window.fbq("track", "Lead", meta);
    }
  }, true);
})();
