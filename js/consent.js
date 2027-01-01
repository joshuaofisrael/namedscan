// Basic consent gate for nonessential analytics (GA4 + Cloudflare Web Analytics).
// Conservative: no gtag/beacon scripts until Accept. Reject and Sec-GPC:1 stay denied.
(function () {
  var KEY = "ns_consent_v1";
  var CF_SRC = "https://static.cloudflareinsights.com/beacon.min.js";
  var state = null;
  var banner = null;

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (o && (o.choice === "accepted" || o.choice === "rejected")) return o;
    } catch (e) {}
    return null;
  }

  function write(choice) {
    state = { choice: choice, ts: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    return state;
  }

  function gpcDenied() {
    try { return !!(navigator.globalPrivacyControl || navigator.globalPrivacyControl === true); } catch (e) { return false; }
  }

  function cleanPath() {
    try { return location.origin + location.pathname; } catch (e) { return "/"; }
  }

  function loadCloudflareBeacon() {
    var cfg = window.NS_TRACK || {};
    var token = String(cfg.CF_BEACON_TOKEN || "").trim();
    if (!token || document.querySelector('script[data-cf-beacon][data-ns-consent="1"]')) return;
    var s = document.createElement("script");
    s.defer = true;
    s.src = CF_SRC;
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    s.setAttribute("data-ns-consent", "1");
    document.head.appendChild(s);
  }

  function apply(choice, opts) {
    opts = opts || {};
    var accepted = choice === "accepted";
    window.NS_CONSENT = {
      choice: choice,
      analytics: accepted,
      advertising: false,
      pageLocation: cleanPath()
    };
    document.documentElement.setAttribute("data-ns-consent", choice);
    if (accepted) {
      if (typeof window.nsLoadAnalytics === "function") window.nsLoadAnalytics();
      loadCloudflareBeacon();
    }
    if (banner) banner.hidden = !opts.forceBanner;
    var live = document.getElementById("ns-consent-status");
    if (live) live.textContent = accepted ? "Analytics cookies accepted." : "Analytics cookies rejected.";
  }

  function decideInitial() {
    if (gpcDenied()) {
      write("rejected");
      apply("rejected");
      return;
    }
    var saved = read();
    if (saved) {
      apply(saved.choice);
      return;
    }
    apply("rejected");
    showBanner();
  }

  function showBanner() {
    if (!banner) return;
    banner.hidden = false;
  }

  function openSettings(e) {
    if (e) e.preventDefault();
    showBanner();
    if (banner) {
      var btn = banner.querySelector("[data-ns-consent-accept]");
      if (btn) btn.focus();
    }
  }

  function buildBanner() {
    banner = document.createElement("div");
    banner.id = "ns-consent-banner";
    banner.className = "ns-consent-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-modal", "false");
    banner.setAttribute("aria-labelledby", "ns-consent-title");
    banner.hidden = true;
    banner.innerHTML =
      '<div class="ns-consent-inner">' +
        '<div class="ns-consent-copy">' +
          '<p id="ns-consent-title"><strong>Cookies and analytics</strong></p>' +
          '<p>We use Google Analytics 4 and cookieless Cloudflare Web Analytics only if you accept. Necessary partner and campaign cookies (ns_ref, ns_attr) stay as described in the <a href="/privacy.html">privacy policy</a>. Equal reject is available.</p>' +
          '<p id="ns-consent-status" class="ns-consent-live" aria-live="polite"></p>' +
        "</div>" +
        '<div class="ns-consent-actions">' +
          '<button type="button" class="btn ghost" data-ns-consent-reject>Reject</button>' +
          '<button type="button" class="btn" data-ns-consent-accept>Accept</button>' +
        "</div>" +
      "</div>";
    banner.addEventListener("click", function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      if (t.getAttribute("data-ns-consent-accept") !== null) {
        write("accepted");
        apply("accepted");
      } else if (t.getAttribute("data-ns-consent-reject") !== null) {
        write("rejected");
        apply("rejected");
      }
    });
    document.body.appendChild(banner);
  }

  function ensureCookieSettingsLinks() {
    var navs = document.querySelectorAll("footer .legal-links");
    Array.prototype.forEach.call(navs, function (nav) {
      if (nav.querySelector("[data-ns-cookie-settings]")) return;
      var a = document.createElement("a");
      a.href = "#cookie-settings";
      a.setAttribute("data-ns-cookie-settings", "1");
      a.textContent = "Cookie settings";
      a.addEventListener("click", openSettings);
      nav.appendChild(a);
    });
  }

  window.nsOpenCookieSettings = openSettings;
  window.nsConsentAllowsAnalytics = function () {
    return !!(window.NS_CONSENT && window.NS_CONSENT.analytics);
  };
  window.nsAnalyticsPageLocation = cleanPath;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      buildBanner();
      ensureCookieSettingsLinks();
      decideInitial();
    });
  } else {
    buildBanner();
    ensureCookieSettingsLinks();
    decideInitial();
  }
})();
