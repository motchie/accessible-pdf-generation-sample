# accessible-pdf-generation-sample

ブログ記事「[Webシステムが出力するPDFをアクセシブルにする -- ChromiumによるPDF生成の問題と、その解決案](https://dev.classmethod.jp/articles/accessible-pdf-generation/)」の検証に使ったコードです。

申込内容の控え（日本語、見出し・表・画像・リンク・ヘッダー/フッターなどを含む）を、**同じ内容・同じフォント（Noto Sans JP）** で次の3通りの方法で出力し、PDF/UA-1の機械検査（veraPDF）で比較します。

| 方法 | スクリプト | 出力 |
|---|---|---|
| Chromium（Playwright）のHTML→PDF | `chromium.mjs` | `out/chromium.pdf` |
| [Takumi](https://github.com/kane50613/takumi) の `takumi-pdf` | `takumi.tsx` | `out/takumi-{plain,ua1only,pdfaonly,ua1}.pdf`（`ua1` は PDF/UA-1 と PDF/A-2a を同時に指定） |
| [WeasyPrint](https://weasyprint.org/) | `weasy.py` | `out/weasyprint-{default,tags,ua1,pdfa2a,pdfa2a-crisp}.pdf` |

## サンプルPDFと検査結果

実行しなくても、結果は [`samples/`](samples/) で確認できます。

| ファイル | PDF/UA-1（veraPDF） | 内容 |
|---|---|---|
| `samples/chromium-default.pdf` | 不合格（9ルール／2,155件） | オプションなし（タグなし） |
| `samples/chromium.pdf` | 不合格（6ルール／34件） | `tagged: true`, `outline: true` |
| `samples/takumi-plain.pdf` | 不合格（2ルール／2件） | 既定（`tagged: true`） |
| `samples/takumi-ua1only.pdf` | **合格**（PDF/A-2aとしては不合格） | `tagged: "ua1"` のみ |
| `samples/takumi-pdfaonly.pdf` | 不合格（2ルール／2件）（PDF/A-2aとしては**合格**） | `pdfa: "2a"` のみ |
| `samples/takumi-ua1.pdf` | **合格**（PDF/A-2aも合格） | `tagged: "ua1"` + `pdfa: "2a"` |
| `samples/weasyprint-default.pdf` | 不合格（9ルール／477件） | 既定（タグなし） |
| `samples/weasyprint-tags.pdf` | 不合格（2ルール／2件） | `pdf_tags=True` |
| `samples/weasyprint-ua1.pdf` | 不合格（1ルール／1件） | `pdf_variant="pdf/ua-1"` |
| `samples/weasyprint-pdfa2a.pdf` | 不合格（2ルール／2件）。PDF/A-2aとしても不合格（1ルール／2件） | `pdf_variant="pdf/a-2a"` |
| `samples/weasyprint-pdfa2a-crisp.pdf` | 不合格（2ルール／2件）。PDF/A-2aは**合格** | `pdf_variant="pdf/a-2a"` + CSS `image-rendering: crisp-edges`（画像の `Interpolate true` を避ける回避策） |

- veraPDFのレポート（`ua1-*.xml` / `ua1-*.txt`、PDF/A-2aは `pdfa2a-*.txt`（一部は `.xml` もあります））は [`samples/verapdf/`](samples/verapdf/) にあります。
- `samples/sample.html` は、ChromiumとWeasyPrintに渡したHTMLです。`npm run chromium` が生成する `out/sample.html` の、参照パスを相対パスに直し、prettierで整形したコピーです（`npm run sample-html` で作れます）。整形しても、PDFの文字・見た目・veraPDFの結果は変わらないことを確認しています。Takumiには、同じ構造を `takumi.tsx` でJSXとして記述しています。
- `samples/axe-report.json` は、`samples/sample.html` を [axe-core](https://github.com/dequelabs/axe-core) 4.14.1 で検査した結果です（`npm run axe`）。結果は、違反0件（要確認0件）です。HTMLの検査であり、PDFの検査ではありません。
- `samples/gaiji/` は、外字（私用領域の文字）の扱いを確認したPDFです（`gaiji.tsx`）。
- 機械検査の結果であり、スクリーンリーダーでの読み上げは確認していません。

## 検証した環境

| | バージョン |
|---|---|
| Node.js | 26.13.1 |
| Playwright | 1.65.1 |
| Chromium | 158.0.8127.88（[Chrome for Testing](https://googlechromelabs.github.io/chrome-for-testing/) の Stable の `chrome-headless-shell`。環境変数 `CHROMIUM_EXECUTABLE` で指定） |
| takumi-pdf | 0.21.3 |
| WeasyPrint | 70.0 |
| veraPDF | 1.30 |
| axe-core | 4.14.1 |
| pikepdf | 構造ツリーの確認用（`requirements.txt`、バージョン指定なし） |
| Poppler | `pdfinfo`、`pdffonts`、`pdftotext` によるメタデータ・フォントの確認用 |

バージョンが変わると結果も変わる可能性があります。

## 実行方法

```bash
npm install
npx playwright install chromium   # Playwright付属のChromium（1.65.1では159）を使う場合
# 検証と同じChromium 158を使う場合は、Chrome for Testingから `chrome-headless-shell` の158.0.8127.88を入手し、
# 環境変数 CHROMIUM_EXECUTABLE にその実行ファイルのパスを指定する（例: CHROMIUM_EXECUTABLE=/path/to/chrome-headless-shell npm run chromium）
# fonts/NotoSansJP.ttf を配置（fonts/README.md を参照）

npm run chromium       # out/chromium.pdf と out/sample.html
npm run chromium:default  # out/chromium-default.pdf（オプションなし。タグなし）
npm run takumi              # out/takumi-ua1.pdf（PDF/UA-1とPDF/A-2aを同時に指定）
npm run takumi:ua1only      # out/takumi-ua1only.pdf（PDF/UA-1のみ）
npm run takumi:pdfaonly     # out/takumi-pdfaonly.pdf（PDF/A-2aのみ）
npm run takumi:plain        # out/takumi-plain.pdf（指定なし）
npm run gaiji          # out/gaiji-*.pdf（外字の確認）

pip install -r requirements.txt   # WeasyPrintには pango が必要です
# WeasyPrintの入力 out/sample.html は、npm run chromium（または chromium:default）が作ります。先に実行してください
python weasy.py default            # out/weasyprint-default.pdf（指定なし）
python weasy.py tags               # out/weasyprint-tags.pdf（`pdf_tags=True`）
python weasy.py ua1                # out/weasyprint-ua1.pdf（`pdf_variant="pdf/ua-1"`）
python weasy.py pdfa2a             # out/weasyprint-pdfa2a.pdf（`pdf_variant="pdf/a-2a"`）
python weasy.py pdfa2a-crisp       # out/weasyprint-pdfa2a-crisp.pdf（上に `image-rendering: crisp-edges` を加える）

verapdf --flavour ua1 --format text out/takumi-ua1.pdf
verapdf --flavour 2a --format text out/takumi-ua1.pdf
```

HTMLの整形とaxe-coreでの検査は、次のとおりです。

```bash
npm run chromium       # out/sample.html を生成
npm run sample-html    # samples/sample.html を作る（相対パス化 + 整形）
npm run axe            # samples/axe-report.json を作る
```

## タグ構造とメタデータの比較

記事の「タグ構造とメタデータの比較」の表は、次の手順で作っています。

1. PDFを出力する（上の「実行方法」）。
2. `compare_struct.py` が、[pikepdf](https://github.com/pikepdf/pikepdf) で、各PDFの構造ツリー（文書カタログの `/StructTreeRoot` から、`H1`、`Table`、`Figure` などの構造要素をたどったもの）の、要素の種類ごとの数と、文書全体の情報（`/Lang`、XMPなど）を取り出して、Markdownの表にします。

```bash
python compare_struct.py samples/chromium.pdf samples/takumi-ua1.pdf samples/weasyprint-ua1.pdf
```

出力は、[`samples/structure/comparison.md`](samples/structure/comparison.md) に保存しています。

### 比べているPDF（記事の表の列）

| 記事の列 | ファイル | テストケース |
|---|---|---|
| Chromium | `samples/chromium.pdf` | 2（`tagged: true` + `outline: true`） |
| Takumi(ua1) | `samples/takumi-ua1.pdf` | 5（`tagged: "ua1"` + `pdfa: "2a"`） |
| WeasyPrint(`pdf/ua-1`) | `samples/weasyprint-ua1.pdf` | 3（`pdf_variant="pdf/ua-1"`） |

各ツールで、指定できた、最も良い条件の出力を比べています。

### 記事の表の行と、出力の項目の対応

| 記事の表の行 | `compare_struct.py` の項目 | 記事での読み方 |
|---|---|---|
| 見出し・リスト・表・リンク | 見出し、リスト、リンク、表の数 | 数が0でなければ「あり」 |
| 表の `THead`/`TBody`/`TFoot` | 表の行グループ | 数の通りに書く（0なら「なし」） |
| 表の見出しセルの `Scope` | 表の見出しセル(TH)の数 / Scope が付いた数 | すべてに付いていれば「あり」、0なら「なし」 |
| 表のデータセルの `Headers` | 表のデータセル(TD)の数 / Headers が付いた数 | すべてに付いていれば「あり」、0なら「なし」(`Headers` は、データセルから、対応する見出しセルのIDを参照する属性) |
| 表の数 | 表の数 | そのまま |
| 装飾画像（`alt=""`） | Figureの数 / Alt のない Figure の数 | Alt のない Figure があれば「Figureとして出力（Altなし）」、なければ「構造に含まれない」 |
| 意味のある画像のAlt | 同上 | Alt のない Figure を除いた Figure に、Alt がある |
| ヘッダー・フッター | ページ内容中の /Artifact の数 | 0なら「タグも装飾マークもなし」、0より大きければ「Artifactとして除外」 |
| リストの本文（`LBody`） | リスト | `LBody` の数 |
| `NonStruct` 要素 | NonStruct の数 | そのまま |
| 文書の言語、文書タイトルの表示、XMPメタデータ・PDF/UA識別子、しおり | 同名の項目 | そのまま |

- 「ページ内容中の /Artifact の数」は、ページの内容のストリームに出てくる `/Artifact` の数（目安）です。ヘッダー・フッターだけでなく、ほかの装飾も含みます。Chromium の「タグも装飾マークもなし」は、この数が0であることと、veraPDF の 7.1-3（Artifact でもタグ付きでもない内容）の不合格を、合わせて判断しています。
- 構造ツリーの形（どの構造要素が、どの親にぶら下がっているか）まで見たい場合や、`TH` の属性、`Figure` の `Alt` の中身、ページごとの `/Artifact` の数を見たい場合は、次のスクリプトを使います。

```bash
python dump_struct.py samples/chromium.pdf   # 言語、MarkInfo、構造要素の数、Figure の Alt、リンクの注釈など
python dump_extra.py samples/chromium.pdf    # TH の属性(Scope)、Figure の Alt、ページごとの Artifact・MCID の数
```

### 記事の他の表の確認方法

| 記事の節 | 確認方法 |
|---|---|
| veraPDFによる検査結果 | `verapdf`（レポートは `samples/verapdf/`） |
| 日本語フォントの確認 | `pdffonts samples/chromium.pdf`（フォントの形式、埋め込み・サブセット化・Unicodeへのマッピングの列）、`pdftotext -layout samples/chromium.pdf -`（日本語を取り出せるか） |
| 日本語の表記の確認、見た目の比較 | `pdftoppm -r 90 -png samples/chromium.pdf 出力名` でページを画像にして、目で確認。外字は `gaiji.tsx` |

## ファイル

- `data.mjs` — 明細などのサンプルデータ（日本語表記の確認用テキストを含む）と、サンプルの日付（`SAMPLE_DATE`、`RECEIPT_NO`、`RECEIPT_DATE_JA`、`CHART_ALT`）
- `pdf-dates.mjs` — ChromiumのPDFの作成日時を、サンプルの日付にそろえる処理
- `make-sample-html.mjs` / `axe.mjs` — `samples/sample.html` の作成と、axe-coreでの検査
- `compare_struct.py` — PDFの構造ツリーと文書全体の情報の比較（記事の「タグ構造とメタデータの比較」）。`dump_struct.py` / `dump_extra.py` は、その詳細を見るためのスクリプト
- `assets/` — ロゴとグラフの画像（`scripts-shot.mjs` で生成）
- `out/` — 生成物の出力先（Git管理外）

## 注意

- サンプルの会社名・受付番号・商品名・URL（`example.com`）はすべて架空です。
- サンプルの日付は、ブログ記事の公開日（2026年12月1日）にそろえています。受付番号・受付日・グラフの月（公開日から見た直近の5か月）・PDFの作成日時が対象です。
  - 日付の記載は、`data.mjs` に集約しています。
  - TakumiのPDFの作成日時は、`creationDate` オプションで指定しています。
  - ChromiumのPDFには、作成した時刻が書き込まれるので、`pdf-dates.mjs` で、同じ長さの文字列に置き換えています（PDFの構造や、veraPDFの結果は、変わりません）。
  - WeasyPrintのPDFには、作成日時が入りません。
  - veraPDFのレポートの `buildDate` は、veraPDFのビルド日で、サンプルの日付とは関係ありません。
- このリポジトリのアクセシビリティの対象範囲、確認した内容、確認していない内容、報告の方法は、[ACCESSIBILITY.md](ACCESSIBILITY.md) にまとめています。
- ライセンスは [MIT License](LICENSE) です。ただし、`fonts/` に置く Noto Sans JP は SIL Open Font License 1.1 が適用されます（[`fonts/README.md`](fonts/README.md) を参照）。
