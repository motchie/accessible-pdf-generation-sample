# PDFの構造ツリー(タグ構造)と、文書全体の情報(Lang・XMPなど)を、複数のPDFで比べて、Markdownの表で出力する。
# 使い方: python compare_struct.py a.pdf b.pdf c.pdf
#  - 構造ツリー: 文書カタログの /StructTreeRoot から、構造要素(H1・Table・Figureなど)をたどって、種類ごとに数える
#  - Artifact: ページ内容のストリームに含まれる /Artifact(装飾の印)の数（目安の数え方）
import os
import sys
import collections

import pikepdf


def structure_elements(pdf):
    """構造ツリーをたどって、(役割名, 構造要素)の一覧を返す。"""
    tree = pdf.Root.get("/StructTreeRoot")
    found, seen = [], set()

    def walk(node):
        if isinstance(node, pikepdf.Array):
            for child in node:
                walk(child)
            return
        if not isinstance(node, pikepdf.Dictionary):
            return
        if node.is_indirect:
            if node.objgen in seen:
                return
            seen.add(node.objgen)
        role = node.get("/S")
        if role is not None:
            found.append((str(role)[1:], node))
        kids = node.get("/K")
        if kids is not None:
            walk(kids)

    if tree is not None:
        walk(tree.get("/K"))
    return found


def has_scope(th):
    attrs = th.get("/A")
    if attrs is None:
        return False
    attrs = list(attrs) if isinstance(attrs, pikepdf.Array) else [attrs]
    return any(isinstance(a, pikepdf.Dictionary) and "/Scope" in a for a in attrs)


def has_headers(td):
    attrs = td.get("/A")
    if attrs is None:
        return False
    attrs = list(attrs) if isinstance(attrs, pikepdf.Array) else [attrs]
    return any(isinstance(a, pikepdf.Dictionary) and "/Headers" in a for a in attrs)


def count_artifacts(pdf):
    total = 0
    for page in pdf.pages:
        contents = page.obj.get("/Contents")
        if contents is None:
            continue
        streams = list(contents) if isinstance(contents, pikepdf.Array) else [contents]
        total += sum(s.read_bytes().count(b"/Artifact") for s in streams)
    return total


def analyze(path):
    pdf = pikepdf.open(path)
    root = pdf.Root
    elements = structure_elements(pdf)
    roles = collections.Counter(role for role, _ in elements)
    ths = [node for role, node in elements if role == "TH"]
    tds = [node for role, node in elements if role == "TD"]
    figures = [node for role, node in elements if role == "Figure"]
    no_alt = sum(1 for f in figures if not str(f.get("/Alt", "")).strip())
    # open_metadata() は、XMPがないと空のXMPを作ってしまうので、存在の確認を先に行う
    has_xmp = "/Metadata" in root
    ua_part = None
    if has_xmp:
        with pdf.open_metadata(set_pikepdf_as_editor=False, update_docinfo=False) as meta:
            ua_part = meta.get("pdfuaid:part")
    viewer = root.get("/ViewerPreferences")
    display_title = bool(viewer.get("/DisplayDocTitle")) if viewer is not None else False
    n = lambda *names: ", ".join(f"{name} {roles.get(name, 0)}" for name in names)
    return [
        ("要素のタグ", "見出し", n("H1", "H2", "H3")),
        ("要素のタグ", "リスト", n("L", "LI", "LBody")),
        ("要素のタグ", "リンク", n("Link")),
        ("要素のタグ", "表の数", n("Table")),
        ("要素のタグ", "表の行グループ", n("THead", "TBody", "TFoot")),
        ("要素のタグ", "表の見出しセル(TH)の数 / Scope が付いた数", f"{len(ths)} / {sum(1 for t in ths if has_scope(t))}"),
        ("要素のタグ", "表のデータセル(TD)の数 / Headers が付いた数", f"{len(tds)} / {sum(1 for t in tds if has_headers(t))}"),
        ("画像", "Figureの数 / Alt のない Figure の数", f"{len(figures)} / {no_alt}"),
        ("装飾の扱い", "ページ内容中の /Artifact の数", str(count_artifacts(pdf))),
        ("余計な要素", "NonStruct の数", str(roles.get("NonStruct", 0))),
        ("文書全体の情報", "言語(/Lang)", str(root.get("/Lang", "なし"))),
        ("文書全体の情報", "文書タイトルの表示(DisplayDocTitle)", "あり" if display_title else "なし"),
        ("文書全体の情報", "XMPメタデータ", "あり" if has_xmp else "なし"),
        ("文書全体の情報", "PDF/UA識別子(pdfuaid:part)", str(ua_part) if ua_part else "なし"),
        ("文書全体の情報", "しおり(/Outlines)", "あり" if "/Outlines" in root else "なし"),
    ]


def main(paths):
    results = [analyze(p) for p in paths]
    names = [os.path.basename(p) for p in paths]
    print("| 分類 | 項目 | " + " | ".join(names) + " |")
    print("|---|---|" + "---|" * len(paths))
    for i, (category, label, _) in enumerate(results[0]):
        print(f"| {category} | {label} | " + " | ".join(r[i][2] for r in results) + " |")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
