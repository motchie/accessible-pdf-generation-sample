# WeasyPrint で Chromium と同じ HTML を PDF にする（ヘッダー・フッターは @page のマージンボックスで再現）
import sys
from weasyprint import HTML, CSS

PAGE_CSS = CSS(string="""
@page { size: A4; margin: 20mm 15mm;
  @top-right { content: "サンプル株式会社"; font-size: 8px; font-family: NotoJP }
  @bottom-center { content: counter(page) " / " counter(pages); font-size: 8px; font-family: NotoJP } }
""")
# pdfa2a-crisp: PDF/A-2a で、画像の Interpolate true による不合格（6.2.8-3）を避けるための CSS 指定を加える
CRISP_CSS = CSS(string="html { image-rendering: crisp-edges }")
mode = sys.argv[1]
opts = {"default": {}, "tags": {"pdf_tags": True}, "ua1": {"pdf_variant": "pdf/ua-1"},
        "pdfa2a": {"pdf_variant": "pdf/a-2a"}, "pdfa2a-crisp": {"pdf_variant": "pdf/a-2a"}}[mode]
stylesheets = [PAGE_CSS, CRISP_CSS] if mode == "pdfa2a-crisp" else [PAGE_CSS]
HTML("out/sample.html").write_pdf(f"out/weasyprint-{mode}.pdf", stylesheets=stylesheets, presentational_hints=True, **opts)
print("ok", mode)
