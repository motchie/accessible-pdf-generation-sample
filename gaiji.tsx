// 外字（私用領域の文字）など、フォントに無い文字をどう扱うかの確認
import { writeFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { render } from "takumi-pdf";
import { chromium } from "playwright";
import { GAIJI, TITLE, SAMPLE_DATE } from "./data.mjs";
import { normalizePdfDates } from "./pdf-dates.mjs";

const font = await readFile("fonts/NotoSansJP.ttf");
const doc = (<main style={{ fontSize: 14 }}><h1>外字の確認</h1><p>{GAIJI}</p></main>);
const base = { size: "a4" as const, fonts: [{ name: "NotoJP", data: font, weight: 400 } as any], fontFamilies: ["NotoJP"], lang: "ja", metadata: { title: TITLE, creationDate: SAMPLE_DATE } };

for (const [label, opts] of [
  ["default", { }],
  ["ua1", { pdfa: "2a" as const, tagged: "ua1" as const }],
  ["placeholder", { uncoveredText: "placeholder" as const }],
] as const) {
  try {
    const pdf = await render(doc, { ...base, ...opts } as any);
    await writeFile(`out/gaiji-takumi-${label}.pdf`, pdf);
    console.log(`takumi ${label}: OK (${pdf.length} bytes)`);
  } catch (e: any) {
    console.log(`takumi ${label}: ERROR ${String(e.message ?? e).slice(0, 300)}`);
  }
}

const b = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE }); const p = await b.newPage();
await p.setContent(`<!doctype html><html lang="ja"><meta charset="utf-8"><title>${TITLE}</title><body style="font-size:14px"><h1>外字の確認</h1><p>${GAIJI}</p>`);
await writeFile("out/gaiji-chromium.pdf", normalizePdfDates(await p.pdf({ format: "A4", tagged: true }), SAMPLE_DATE));
await b.close(); console.log("chromium: OK (no error)");
