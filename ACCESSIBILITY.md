# Accessibility

このファイルは、このリポジトリのアクセシビリティについて、目標、確認した内容、確認していない内容、報告と対応の方法をまとめたものです。GitHub が認識する `ACCESSIBILITY.md` として、[GitHub の案内](https://github.blog/open-source/maintainers/accessibility-statements-now-have-a-home-on-github/)にある項目に沿って書いています。

このファイルは、WCAG(Web Content Accessibility Guidelines)への適合宣言ではなく、アクセシビリティ報告書(ACR、VPAT)でもありません。

## 優先事項と目標

このリポジトリは、Web システムが出力する PDF(申込内容の控え、領収書など)のアクセシビリティを、Chromium(Playwright)、Takumi、WeasyPrint で比べるための、検証用のサンプルです。

- 目標は、PDF/UA-1(ISO 14289-1)の機械検査(veraPDF)に合格する PDF を、コードの指定だけで出力できることを、再現できる形で示すことです。
- 優先して見ているのは、構造ツリー(見出し、表、画像の代替テキスト、装飾の扱い)と、日本語の文字(フォント、ルビ、縦書き、外字)です。
- 目標とする規格は、機械検査への合格です。WCAG への適合や、アクセシブルであることを、宣言するものではありません。

### 対象外

- ここにあるコードやサンプルを、そのまま利用者向けの製品に使うことは、想定していません。
- 比較のために、意図して不合格のまま残している PDF があります(「既知の限界」を参照)。これらは、アクセシブルな PDF の見本ではありません。

## コントリビューターへの期待

人にも、コーディングエージェントにも、次のことをお願いします。

- サンプル PDF を作り直したら、veraPDF のレポート(`samples/verapdf/`)と、`samples/structure/comparison.md` も作り直す。
- README と、このファイルの、版や件数の記載を、実際の結果に合わせる。
- 機械検査に合格したことを理由に、「アクセシブル」「適合」と書かない。確認していないことは、確認していないと書く。

## 障壁の報告

読みにくい、操作しにくい、資料が分かりにくいなどの問題や、結果の誤りを見つけた場合は、[Issues](https://github.com/motchie/accessible-pdf-generation-sample/issues) で、お知らせください。`accessibility` ラベルを使えます。

次のような情報があると助かりますが、すべては必要ありません。

- 困った作業(例: どの PDF の、どの部分を読もうとしたか)
- 起きたこと
- 使っているブラウザや PDF ビューア、OS、支援技術(分かる場合)

障害の有無を書く必要はなく、スクリーンショットや録画も、必須ではありません。

## 対応の流れ

- Issues に書かれた報告は、メンテナーが確認して、`accessibility` ラベルを付けて、状況を Issue のコメントでお知らせします。
- 内容によっては、このリポジトリでは直せません(Chromium、Takumi、WeasyPrint の挙動によるものなど)。その場合は、外部の課題へのリンクと、回避策があればそれを、お知らせします。
- 個人が公開しているサンプルのため、対応の時期は約束できません。
- 修正した場合は、報告された方に、確認をお願いすることがあります。

## 確認した環境

| 項目 | 内容 |
|---|---|
| OS | macOS |
| ツール | Chromium 158(Chrome for Testing)、Playwright 1.65、`takumi-pdf` 0.21、WeasyPrint 70.0 |
| 検査 | veraPDF 1.30(PDF/UA-1、PDF/A-2a)、axe-core 4.14.1(入力 HTML のみ。PDF の検査ではない)、pikepdf(構造ツリーの比較)、Poppler(フォントと文字の取り出し) |

正確な版は、[README](README.md) にあります。

### 確認していないこと

- スクリーンリーダー(VoiceOver、NVDA、JAWS など)での読み上げ
- PAC(PDF Accessibility Checker)と、Acrobat のアクセシビリティチェック
- 読み上げ順序、代替テキストの質、ルビや縦書きの読み上げ
- WeasyPrint での外字(私用領域の文字)の扱い
- サンプルは1種類のみで、すべての HTML の挙動は網羅していません。

## 既知の限界

次の出力は、veraPDF 1.30 の PDF/UA-1 の検査に合格しています。機械で判定できる項目だけの結果で、アクセシブルであることの証明ではありません。

- `samples/takumi-ua1.pdf`、`samples/takumi-ua1only.pdf`

出力ごとの結果は、[README](README.md) の表にあります。主な限界は次のとおりです。

- **Chromium(`samples/chromium*.pdf`)：** PDF/UA-1 で不合格です(6 ルール、34 件)。ヘッダー・フッターが装飾として扱われないことなどが原因で、Playwright のオプションでは直せません。
- **WeasyPrint(`samples/weasyprint-*.pdf`)：** `alt=""` の装飾画像が、代替テキストなしの Figure になります。ページをまたぐ表は、ページごとの別の表になります。
- **Takumi(`samples/takumi-*.pdf`)：** ルビと縦書き(`writing-mode`)に未対応です。
- 外部のツールの課題は、このリポジトリでは修正できません。

## 管理者と更新

- 管理者: このリポジトリのメンテナー(`@motchie`)
- 最終確認日: 2026-11-30
- 記載する内容は、メンテナーが維持できる範囲に限っています。実際の結果と違う点を見つけたら、Issues で、お知らせください。

## このファイルへのご意見

このファイルの内容や書き方、このリポジトリのアクセシビリティの取り組みへのご意見も、[Issues](https://github.com/motchie/accessible-pdf-generation-sample/issues) で、お寄せください。
