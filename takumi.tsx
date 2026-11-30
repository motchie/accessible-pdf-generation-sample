import { readFile, writeFile } from "node:fs/promises";
import { render } from "takumi-pdf";
import { PageNumber, TotalPages } from "takumi-pdf/primitives";
import { TITLE, rows, yen, total, IVS, KINSOKU, SAMPLE_DATE, RECEIPT_NO, RECEIPT_DATE_JA, CHART_ALT } from "./data.mjs";

const font = await readFile("fonts/NotoSansJP.ttf");
const logo = await readFile("assets/logo.png");
const chart = await readFile("assets/chart.png");

const doc = (
  <main style={{ fontSize: 14.6, lineHeight: 1.7, color: "#1a1a1a" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <img src="logo.png" width={48} height={48} alt="" />
      <h1 style={{ flex: 1, fontSize: 26, borderBottom: "3px solid #1a5499", paddingBottom: 4, breakAfter: "avoid" }}>{TITLE}</h1>
    </div>
    <p>受付番号 <strong>{RECEIPT_NO}</strong> ／ 受付日 {RECEIPT_DATE_JA}</p>
    <h2 style={{ fontSize: 18, marginTop: 20, color: "#1a5499", breakAfter: "avoid" }}>お申し込みの流れ</h2>
    <ol><li>内容のご確認</li><li>お支払い</li><li>商品の発送</li></ol>
    <p>
      ご不明な点は <a href="https://example.com/support" style={{ color: "#0b4a9e", textDecoration: "underline" }}>サポートページ</a> をご覧ください。English:{" "}
      <span lang="en">Please keep this page for your records.</span>
    </p>
    <h2 style={{ fontSize: 18, marginTop: 20, color: "#1a5499", breakAfter: "avoid" }}>受付件数の推移</h2>
    <figure style={{ margin: 0, textAlign: "center" }}>
      <img src="chart.png" width={480} height={225} alt={CHART_ALT} />
      <figcaption style={{ fontSize: 12 }}>図1 月別受付件数</figcaption>
    </figure>
    <h2 style={{ fontSize: 18, marginTop: 20, color: "#1a5499", breakAfter: "avoid" }}>ご注文明細</h2>
    <table style={{ borderCollapse: "collapse", width: "100%" }}>
      <caption>ご注文明細（{rows.length}点）</caption>
      <thead>
        <tr>{["品番", "品名", "数量", "単価"].map((h, i) => (
          <th key={h} style={{ border: "1px solid #888", padding: "4px 8px", background: "#e8eef7", textAlign: "center" }}>{h}</th>
        ))}</tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.no}>
            <td style={{ border: "1px solid #888", padding: "4px 8px" }}>{r.no}</td>
            <td style={{ border: "1px solid #888", padding: "4px 8px" }}>{r.name}</td>
            <td style={{ border: "1px solid #888", padding: "4px 8px", textAlign: "right" }}>{r.qty}</td>
            <td style={{ border: "1px solid #888", padding: "4px 8px", textAlign: "right" }}>{yen(r.price)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot style={{ display: "table-row-group" }}>
        <tr>
          <th scope="row" colSpan={3} style={{ border: "1px solid #888", padding: "4px 8px", textAlign: "left" }}>合計</th>
          <td style={{ border: "1px solid #888", padding: "4px 8px", textAlign: "right" }}>{yen(total)}</td>
        </tr>
      </tfoot>
    </table>
    <h2 style={{ fontSize: 18, marginTop: 20, color: "#1a5499", breakAfter: "avoid" }}>注意事項</h2>
    <p>このページは控えです。<strong>お申し込みの変更は受付後24時間以内</strong>に限ります。</p>
    <h2 style={{ fontSize: 18, marginTop: 20, color: "#1a5499", breakAfter: "avoid" }}>日本語の表記確認</h2>
    <h3 style={{ breakAfter: "avoid" }}>異体字</h3><p>{IVS}</p>
    <h3 style={{ breakAfter: "avoid" }}>ルビ</h3><p><ruby>控<rt>ひかえ</rt></ruby>の<ruby>内容<rt>ないよう</rt></ruby>をご<ruby>確認<rt>かくにん</rt></ruby>ください。</p>
    <h3 style={{ breakAfter: "avoid" }}>縦書き</h3><div style={{ writingMode: "vertical-rl", height: 150, border: "1px solid #888", padding: 6 }}>お申し込みの控えです。大切に保管してください。</div>
    <h3 style={{ breakAfter: "avoid" }}>禁則処理</h3><p style={{ width: "24em", border: "1px solid #888", padding: 4 }}>{KINSOKU}</p>
  </main>
);

const mode = process.argv[2] ?? "ua1";
// ua1（既定）: PDF/UA-1とPDF/A-2aを同時に指定 / ua1only: PDF/UA-1のみ / pdfaonly: PDF/A-2aのみ / plain: 指定なし（既定はタグ付き）
const conformances = {
  ua1: { pdfa: "2a" as const, tagged: "ua1" as const },
  ua1only: { tagged: "ua1" as const },
  pdfaonly: { pdfa: "2a" as const },
  plain: {},
};
const conformance = conformances[mode as keyof typeof conformances];
const pdf = await render(doc, {
  size: "a4",
  margin: { top: 76, bottom: 76, left: 57, right: 57 },
  fonts: [{ name: "NotoJP", data: font, weight: 400 } as any],
  fontFamilies: ["NotoJP"],
  images: [{ src: "logo.png", data: logo }, { src: "chart.png", data: chart }],
  lang: "ja",
  outline: true,
  metadata: { title: TITLE, creationDate: SAMPLE_DATE },
  header: <div style={{ display: "flex", width: "100%", justifyContent: "flex-end", fontSize: 10 }}>サンプル株式会社</div>,
  footer: <div style={{ display: "flex", width: "100%", justifyContent: "center", fontSize: 10 }}><PageNumber /> / <TotalPages /></div>,
  ...conformance,
});
await writeFile(`out/takumi-${mode}.pdf`, pdf);
console.log(`takumi-${mode}.pdf`, pdf.length);
