// Loads Google and Meta tags only when js/tracking-config.js has an id
// AND the visitor has accepted analytics via js/consent.js.
// Events: generate_lead / Lead, begin_checkout / InitiateCheckout, purchase / Purchase.
// page_location is always origin+pathname (no query string or hash).
(function () {
  var cfg = window.NS_TRACK || {};
  var VALUES = { single_report: 5, starter_management: 199, done_for_you: 300, growth_management: 500 };
  function filled(v) { return String(v || "").trim(); }
  var ga4 = filled(cfg.GA4_ID);
  var ads = filled(cfg.GOOGLE_ADS_ID);
  var previewLabel = filled(cfg.GOOGLE_ADS_PREVIEW_LABEL);
  var purchaseLabel = filled(cfg.GOOGLE_ADS_PURCHASE_LABEL);
  var pixel = filled(cfg.META_PIXEL_ID);
  var loaded = false;

  function pageLocation() {
    if (typeof window.nsAnalyticsPageLocation === "function") return window.nsAnalyticsPageLocation();
    try { return location.origin + location.pathname; } catch (e) { return "/"; }
  }

  function configParams() {
    return {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: true,
      page_location: pageLocation(),
      page_title: document.title || ""
    };
  }

  function loadGtag() {
    if (window.gtag || (!ga4 && !ads)) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    // Consent Mode v2 defaults: denied until Accept already gated script load.
    window.gtag("consent", "default", {
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      wait_for_update: 500
    });
    window.gtag("consent", "update", {
      ad_storage: "denied",
      analytics_storage: "granted",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4 || ads);
    document.head.appendChild(s);
    window.gtag("js", new Date());
    if (ga4) window.gtag("config", ga4, configParams());
    if (ads) window.gtag("config", ads, configParams());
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

  window.nsLoadAnalytics = function () {
    if (loaded) return;
    if (window.nsConsentAllowsAnalytics && !window.nsConsentAllowsAnalytics()) return;
    loaded = true;
    loadGtag();
    loadPixel();
  };

  function planValue(plan) { return Object.prototype.hasOwnProperty.call(VALUES, plan) ? VALUES[plan] : null; }

  window.nsTrackLead = function () {
    if (!(window.nsConsentAllowsAnalytics && window.nsConsentAllowsAnalytics())) return;
    if (!loaded) window.nsLoadAnalytics();
    if (window.gtag && ga4) window.gtag("event", "generate_lead", { page_location: pageLocation() });
    if (window.gtag && ads && previewLabel) window.gtag("event", "conversion", { send_to: ads + "/" + previewLabel, page_location: pageLocation() });
    if (window.fbq && pixel) window.fbq("track", "Lead");
  };

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || !a.href || a.href.indexOf("https://buy.stripe.com/") !== 0) return;
    if (!(window.nsConsentAllowsAnalytics && window.nsConsentAllowsAnalytics())) return;
    if (!loaded) window.nsLoadAnalytics();
    var plan = a.getAttribute("data-plan") || "";
    var value = planValue(plan);
    var params = { currency: "USD", page_location: pageLocation() };
    if (value !== null) params.value = value;
    if (plan) params.plan = plan;
    if (window.gtag && (ga4 || ads)) window.gtag("event", "begin_checkout", params);
    if (window.fbq && pixel) {
      var meta = { currency: "USD" };
      if (value !== null) meta.value = value;
      if (plan) meta.content_name = plan;
      window.fbq("track", "InitiateCheckout", meta);
    }
  }, true);

  function trackPurchase() {
    if (!(window.nsConsentAllowsAnalytics && window.nsConsentAllowsAnalytics())) return;
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var sid = q.get("session_id") || "";
    var plan = q.get("plan") || "";
    var value = planValue(plan);
    if (!/^cs_(live|test)_/.test(sid) || value === null) return;
    if (!loaded) window.nsLoadAnalytics();
    if (!((window.gtag && (ga4 || ads)) || (window.fbq && pixel))) return;
    var key = "ns_purchase_" + sid;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) { return; }
    if (window.gtag && (ga4 || ads)) window.gtag("event", "purchase", { transaction_id: sid, value: value, currency: "USD", plan: plan, page_location: pageLocation() });
    if (window.gtag && ads && purchaseLabel) window.gtag("event", "conversion", { send_to: ads + "/" + purchaseLabel, transaction_id: sid, value: value, currency: "USD", page_location: pageLocation() });
    if (window.fbq && pixel) window.fbq("track", "Purchase", { value: value, currency: "USD", content_name: plan }, { eventID: sid });
  }
  if (/thanks\.html$/i.test(location.pathname)) trackPurchase();
})();
