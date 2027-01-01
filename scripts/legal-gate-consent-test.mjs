import { chromium } from "playwright";
import fs from "fs";

const TRACK = [
  "googletagmanager.com",
  "google-analytics.com",
  "analytics.google.com",
  "google.com/ccm",
  "pagead2.googlesyndication.com",
  "adsbygoogle",
  "doubleclick.net",
  "fundingchoices",
  "connect.facebook.net",
  "static.cloudflareinsights.com",
];

function isTrack(url) {
  const u = String(url || "").toLowerCase();
  return TRACK.some((x) => u.includes(x));
}

async function collect(page, ms = 2500) {
  const reqs = new Set();
  const onReq = (req) => {
    const url = req.url();
    if (isTrack(url)) reqs.add(url.split("?")[0]);
  };
  page.on("request", onReq);
  await page.waitForTimeout(ms);
  page.off("request", onReq);
  const cookies = await page.context().cookies();
  const storage = await page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      out[k] = localStorage.getItem(k);
    }
    return out;
  });
  return {
    trackingRequests: [...reqs],
    cookies: cookies.map((c) => ({ name: c.name, domain: c.domain })),
    localStorageKeys: Object.keys(storage).sort(),
    consent: storage.ns_consent_v1 || null,
  };
}

async function runContext(base, name, locale, timezoneId, extraHTTPHeaders) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    locale,
    timezoneId,
    extraHTTPHeaders: extraHTTPHeaders || {},
  });
  const page = await context.newPage();
  const results = { context: name, base, steps: [] };
  const pending = new Set();
  page.on("request", (req) => {
    const url = req.url();
    if (isTrack(url)) pending.add(url.split("?")[0]);
  });

  await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2500);
  results.steps.push({
    label: "first_load_before_interaction",
    trackingRequests: [...pending],
    cookies: (await page.context().cookies()).map((c) => c.name).sort(),
    localStorageKeys: await page.evaluate(() => Object.keys(localStorage).sort()),
    consent: await page.evaluate(() => localStorage.getItem("ns_consent_v1")),
    bannerVisible: await page.locator("#ns-consent-banner:not([hidden])").count(),
  });
  pending.clear();

  if (await page.locator("#ns-consent-banner:not([hidden]) [data-ns-consent-reject]").count()) {
    await page.locator("[data-ns-consent-reject]").click();
    await page.waitForTimeout(2000);
    results.steps.push({
      label: "after_reject",
      trackingRequests: [...pending],
      cookies: (await page.context().cookies()).map((c) => c.name).sort(),
      consent: await page.evaluate(() => localStorage.getItem("ns_consent_v1")),
    });
    pending.clear();
  } else {
    results.steps.push({ label: "after_reject", note: "no visible reject control (likely GPC auto-reject or prior state)" });
  }

  await page.evaluate(() => { if (window.nsOpenCookieSettings) window.nsOpenCookieSettings(); });
  await page.waitForTimeout(300);
  if (await page.locator("[data-ns-consent-reject]").count()) {
    await page.locator("[data-ns-consent-reject]").click();
    await page.waitForTimeout(1500);
    results.steps.push({
      label: "after_withdraw_reject",
      trackingRequests: [...pending],
      consent: await page.evaluate(() => localStorage.getItem("ns_consent_v1")),
    });
    pending.clear();
  }

  await page.evaluate(() => { if (window.nsOpenCookieSettings) window.nsOpenCookieSettings(); });
  await page.waitForTimeout(300);
  if (await page.locator("[data-ns-consent-accept]").count()) {
    await page.locator("[data-ns-consent-accept]").click();
    await page.waitForTimeout(3000);
    results.steps.push({
      label: "after_accept",
      trackingRequests: [...pending],
      cookies: (await page.context().cookies()).map((c) => c.name).sort(),
      consent: await page.evaluate(() => localStorage.getItem("ns_consent_v1")),
    });
  }

  results.cookieSettingsCount = await page.locator("[data-ns-cookie-settings]").count();
  results.acceptAndRejectExist = {
    accept: await page.locator("[data-ns-consent-accept]").count(),
    reject: await page.locator("[data-ns-consent-reject]").count(),
  };

  await browser.close();
  return results;
}

async function liveToolsProbe() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "en-US", timezoneId: "America/New_York" });
  const page = await context.newPage();
  const interesting = [];
  page.on("request", (req) => {
    const url = req.url();
    if (/namedscan-api|formsubmit|openai\.com\/v1|api\.anthropic|workers\.dev\/api/i.test(url)) interesting.push(req.method() + " " + url);
    if (req.method() === "POST" && /namedscan\.com/i.test(url)) interesting.push("POST " + url);
  });
  await page.goto("https://namedscan.com/tools/robots-schema-checker/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1000);
  if (await page.locator("#robots-input").count()) {
    await page.fill("#robots-input", "User-agent: *\nDisallow: /private\nSitemap: https://example.com/sitemap.xml\n");
    const btn = page.locator("#run-robots, button:has-text('Check'), button:has-text('Analyze')").first();
    if (await btn.count()) await btn.click().catch(() => {});
  }
  await page.waitForTimeout(1500);
  await page.goto("https://namedscan.com/ai-visibility-check/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1500);
  if (await page.locator('input[type="checkbox"]').count()) {
    await page.locator('input[type="checkbox"]').first().check().catch(() => {});
  }
  await page.waitForTimeout(1000);
  const out = { toolUploadOrApiRequests: [...new Set(interesting)] };
  await browser.close();
  return out;
}

const local = "http://127.0.0.1:8765";
const live = "https://namedscan.com";

const report = {
  note: "Real geo-IP cannot be simulated; EEA-like run uses de-DE + Europe/Berlin locale/timezone only.",
  ranAt: new Date().toISOString(),
  local_us: await runContext(local, "local_us", "en-US", "America/New_York"),
  local_eea_like: await runContext(local, "local_eea_like", "de-DE", "Europe/Berlin"),
  local_gpc: await (async () => {
    // Sec-GPC is not readable from page JS; Chromium exposes GPC via navigator.globalPrivacyControl.
    // We set both the request header and the navigator property for the test profile.
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      locale: "en-US",
      timezoneId: "America/New_York",
      extraHTTPHeaders: { "Sec-GPC": "1" },
    });
    await context.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true });
    });
    const page = await context.newPage();
    const pending = new Set();
    page.on("request", (req) => {
      const url = req.url();
      if (isTrack(url)) pending.add(url.split("?")[0]);
    });
    await page.goto(local + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2500);
    const result = {
      context: "local_gpc",
      note: "Sec-GPC:1 header set; navigator.globalPrivacyControl forced true (header alone is not JS-readable).",
      steps: [{
        label: "first_load_with_gpc",
        trackingRequests: [...pending],
        consent: await page.evaluate(() => localStorage.getItem("ns_consent_v1")),
        bannerVisible: await page.locator("#ns-consent-banner:not([hidden])").count(),
      }],
    };
    await browser.close();
    return result;
  })(),
  live_us_current_prod: await runContext(live, "live_us_current_prod", "en-US", "America/New_York"),
  live_tools_probe: await liveToolsProbe(),
};

fs.mkdirSync("legal-gate-evidence", { recursive: true });
fs.writeFileSync("legal-gate-evidence/consent-test.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
