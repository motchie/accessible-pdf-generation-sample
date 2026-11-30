import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { TITLE, rows, yen, total, IVS, KINSOKU, SAMPLE_DATE, RECEIPT_NO, RECEIPT_DATE_JA, CHART_ALT } from "./data.mjs";
import { normalizePdfDates } from "./pdf-dates.mjs";

// 引数なし: タグ付きPDF + しおり（out/chromium.pdf）、"default": オプションなし（out/chromium-default.pdf）
const mode = process.argv[2] ?? "tagged";

const font = pathToFileURL(process.cwd() + "/fonts/NotoSansJP.ttf").href;
const logo = pathToFileURL(process.cwd() + "/assets/logo.png").href;
const chart = pathToFileURL(process.cwd() + "/assets/chart.png").href;

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><title>${TITLE}</title>
<style>
@font-face{font-family:"NotoJP";src:url("${font}");font-weight:100 900}
body{font-family:"NotoJP",sans-serif;font-size:11pt;line-height:1.7;color:#1a1a1a}
h1{font-size:20pt;border-bottom:3px solid #1a5499;padding-bottom:4px}
h2{font-size:14pt;margin-top:20px;color:#1a5499}
.hero{display:flex;align-items:center;gap:12px}
table{border-collapse:collapse;width:100%}
th,td{border:1px solid #888;padding:4px 8px;text-align:left}
td.num,th.num{text-align:right}
thead th,thead th.num{background:#e8eef7;text-align:center}
tfoot{display:table-row-group}
h1,h2,h3{break-after:avoid}
a{color:#0b4a9e}
figure{margin:0;text-align:center}figcaption{font-size:9pt}
</style></head><body>
<main>
<div class="hero"><img src="${logo}" width="48" height="48" alt=""><h1 style="flex:1">${TITLE}</h1></div>
<p>受付番号 <strong>${RECEIPT_NO}</strong> ／ 受付日 ${RECEIPT_DATE_JA}</p>
<h2>お申し込みの流れ</h2>
<ol><li>内容のご確認</li><li>お支払い</li><li>商品の発送</li></ol>
<p>ご不明な点は <a href="https://example.com/support">サポートページ</a> をご覧ください。English: <span lang="en">Please keep this page for your records.</span></p>
<h2>受付件数の推移</h2>
<figure><img src="${chart}" width="480" height="225" alt="${CHART_ALT}"><figcaption>図1 月別受付件数</figcaption></figure>
<h2>ご注文明細</h2>
<table><caption>ご注文明細（${rows.length}点）</caption>
<thead><tr><th>品番</th><th>品名</th><th class="num">数量</th><th class="num">単価</th></tr></thead>
<tbody>${rows.map(r => `<tr><td>${r.no}</td><td>${r.name}</td><td class="num">${r.qty}</td><td class="num">${yen(r.price)}</td></tr>`).join("")}</tbody>
<tfoot><tr><th scope="row" colspan="3">合計</th><td class="num">${yen(total)}</td></tr></tfoot></table>
<h2>注意事項</h2>
<p>このページは控えです。<strong>お申し込みの変更は受付後24時間以内</strong>に限ります。</p>
<h2>日本語の表記確認</h2>
<h3>異体字</h3><p>${IVS}</p>
<h3>ルビ</h3><p><ruby>控<rt>ひかえ</rt></ruby>の<ruby>内容<rt>ないよう</rt></ruby>をご<ruby>確認<rt>かくにん</rt></ruby>ください。</p>
<h3>縦書き</h3><div style="writing-mode:vertical-rl;height:150px;border:1px solid #888;padding:6px;display:inline-block">お申し込みの控えです。大切に保管してください。</div>
<h3>禁則処理</h3><p style="width:24em;border:1px solid #888;padding:4px">${KINSOKU}</p>
</main>
</body></html>`;

await writeFile("out/sample.html", html);
// CHROMIUM_EXECUTABLE を指定すると、そのChromiumを使う（未指定ならPlaywright付属のもの）
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const p = await b.newPage();
await p.goto("file://" + process.cwd() + "/assets/logo.html"); // origin for file:// access
await p.setContent(html, { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
const pdf = normalizePdfDates(await p.pdf({
  format: "A4", margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" },
  printBackground: true, ...(mode === "default" ? {} : { tagged: true, outline: true }),
  displayHeaderFooter: true,
  headerTemplate: `<div style="font-size:8px;width:100%;text-align:right;padding-right:15mm">サンプル株式会社</div>`,
  footerTemplate: `<div style="font-size:8px;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
}), SAMPLE_DATE);
const outPath = mode === "default" ? "out/chromium-default.pdf" : "out/chromium.pdf";
await writeFile(outPath, pdf);
await b.close();
console.log(outPath, pdf.length);
