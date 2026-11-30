# タグ構造とメタデータの比較

`python compare_struct.py samples/chromium.pdf samples/takumi-ua1.pdf samples/weasyprint-ua1.pdf` の出力です(pikepdf 10.18.3)。

| 分類 | 項目 | chromium.pdf | takumi-ua1.pdf | weasyprint-ua1.pdf |
|---|---|---|---|---|
| 要素のタグ | 見出し | H1 1, H2 5, H3 4 | H1 1, H2 5, H3 4 | H1 1, H2 5, H3 4 |
| 要素のタグ | リスト | L 1, LI 3, LBody 0 | L 1, LI 3, LBody 3 | L 1, LI 3, LBody 3 |
| 要素のタグ | リンク | Link 1 | Link 1 | Link 1 |
| 要素のタグ | 表の数 | Table 1 | Table 1 | Table 2 |
| 要素のタグ | 表の行グループ | THead 0, TBody 0, TFoot 0 | THead 1, TBody 2, TFoot 0 | THead 2, TBody 2, TFoot 1 |
| 要素のタグ | 表の見出しセル(TH)の数 / Scope が付いた数 | 5 / 5 | 5 / 5 | 9 / 0 |
| 要素のタグ | 表のデータセル(TD)の数 / Headers が付いた数 | 113 / 113 | 113 / 0 | 113 / 113 |
| 画像 | Figureの数 / Alt のない Figure の数 | 2 / 1 | 1 / 0 | 2 / 1 |
| 装飾の扱い | ページ内容中の /Artifact の数 | 0 | 330 | 296 |
| 余計な要素 | NonStruct の数 | 157 | 0 | 10 |
| 文書全体の情報 | 言語(/Lang) | ja | ja | ja |
| 文書全体の情報 | 文書タイトルの表示(DisplayDocTitle) | あり | あり | あり |
| 文書全体の情報 | XMPメタデータ | なし | あり | あり |
| 文書全体の情報 | PDF/UA識別子(pdfuaid:part) | なし | 1 | 1 |
| 文書全体の情報 | しおり(/Outlines) | あり | あり | あり |
