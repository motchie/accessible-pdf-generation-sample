// out/sample.html（chromium.mjs が生成）を、公開用の samples/sample.html にする。
//  1. 絶対パスの file:// 参照を、samples/ からの相対パスに直す
//  2. prettier で整形する（インライン要素の空白は変えない）
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import prettier from "prettier";

const root = pathToFileURL(process.cwd() + "/").href;
const html = (await readFile("out/sample.html", "utf8")).replaceAll(root, "../");
const pretty = await prettier.format(html, { parser: "html", printWidth: 100 });
await writeFile("samples/sample.html", pretty);
console.log("samples/sample.html", pretty.length);
