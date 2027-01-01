import { chromium } from "playwright";
import fs from "fs";

const base = process.env.LEGAL_BASE || "http://127.0.0.1:8765";
const live = "https://namedscan.com";

const requiredLocal = [
  "/privacy.html",
  "/terms.html",
  "/disclaimer.html",
  "/contact/",
  "/editorial/",
  "/image-policy/",
  "/about.html",
];

const requiredLive = [
  "/privacy",
  "/terms",
  "/disclaimer",
  "/contact/",
  "/editorial/",
  "/image-policy/",
  "/about",
  "/tools/",
  "/tools/robots-schema-checker/",
  "/ai-visibility-check/",
];

async function check(list, root, label) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const rows = [];
  for (const path of list) {
    const url = root + path;
    const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    const status = res ? res.status() : null;
    const title = await page.title();
    const hasContact = /joshuaofisrael@gmail\.com/i.test(await page.content());
    const hasLlc = /Joshua Israel Ventures LLC/i.test(await page.content());
    rows.push({ url, status, title, hasContact, hasLlc });
  }
  await browser.close();
  return { label, rows };
}

const report = {
  ranAt: new Date().toISOString(),
  local: await check(requiredLocal, base, "local_branch"),
  live: await check(requiredLive, live, "live_namedscan"),
};

fs.mkdirSync("legal-gate-evidence", { recursive: true });
fs.writeFileSync("legal-gate-evidence/legal-pages.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
