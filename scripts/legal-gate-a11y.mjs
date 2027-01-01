import { chromium } from "playwright";
import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const base = process.env.A11Y_BASE || "http://127.0.0.1:8765";
const pages = ["/", "/privacy.html", "/ai-visibility-check/", "/disclaimer.html"];

const browser = await chromium.launch({ headless: true });
const out = [];
for (const path of pages) {
  const page = await browser.newPage();
  await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.addScriptTag({ content: axeSource });
  const results = await page.evaluate(async () => await axe.run(document, {
    runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
  }));
  out.push({
    path,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodes: v.nodes.length,
      sample: v.nodes.slice(0, 3).map((n) => n.target),
    })),
    passes: results.passes.length,
    incomplete: results.incomplete.length,
  });
  await page.close();
}
await browser.close();
fs.mkdirSync("legal-gate-evidence", { recursive: true });
fs.writeFileSync("legal-gate-evidence/a11y-axe.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
