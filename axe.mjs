// samples/sample.html を axe-core でアクセシビリティ検査し、結果を samples/axe-report.json に保存する。
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const { version } = require("axe-core/package.json");

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const page = await browser.newPage();
await page.goto(pathToFileURL(process.cwd() + "/samples/sample.html").href);
await page.evaluate(() => document.fonts.ready);
await page.evaluate(axeSource);
const results = await page.evaluate(() => axe.run(document));
await browser.close();

const summarize = (items) =>
  items.map((r) => ({
    id: r.id, impact: r.impact, help: r.help, helpUrl: r.helpUrl, tags: r.tags,
    nodes: r.nodes.map((n) => ({ target: n.target, html: n.html, summary: n.failureSummary })),
  }));
const report = {
  axeVersion: version,
  url: "samples/sample.html",
  violations: summarize(results.violations),
  incomplete: summarize(results.incomplete),
  passes: results.passes.map((r) => r.id),
  inapplicable: results.inapplicable.map((r) => r.id),
};
await writeFile("samples/axe-report.json", JSON.stringify(report, null, 2) + "\n");

console.log(`axe-core ${version}: violations=${report.violations.length} incomplete=${report.incomplete.length} passes=${report.passes.length}`);
for (const v of report.violations) console.log(` [violation/${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`);
for (const v of report.incomplete) console.log(` [incomplete/${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`);
