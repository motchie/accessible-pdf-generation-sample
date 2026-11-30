import sys, collections, pikepdf
from pikepdf import Name

def walk(node, depth, out, rolemap):
    if isinstance(node, pikepdf.Array):
        for k in node: walk(k, depth, out, rolemap)
        return
    if not isinstance(node, pikepdf.Dictionary): return
    s = node.get("/S")
    if s is not None:
        role = str(s)[1:]
        out.append((depth, role, node))
        for k in node.get("/K", []) if isinstance(node.get("/K"), pikepdf.Array) else ([node.get("/K")] if node.get("/K") is not None else []):
            walk(k, depth + 1, out, rolemap)
    else:
        k = node.get("/K")
        if k is not None: walk(k, depth, out, rolemap)

pdf = pikepdf.open(sys.argv[1])
root = pdf.Root
print("Lang:", root.get("/Lang"))
print("MarkInfo:", root.get("/MarkInfo"))
vp = root.get("/ViewerPreferences"); print("DisplayDocTitle:", vp.get("/DisplayDocTitle") if vp else None)
print("Outlines:", "yes" if "/Outlines" in root else "no")
print("Metadata(XMP):", "yes" if "/Metadata" in root else "no")
with pdf.open_metadata() as m:
    print("pdfuaid:part:", m.get("pdfuaid:part"))
st = root.get("/StructTreeRoot")
out = []
rm = st.get("/RoleMap") if st else None
print("RoleMap:", {str(k): str(v) for k, v in rm.items()} if rm else None)
if st: walk(st.get("/K"), 0, out, rm)
cnt = collections.Counter(r for _, r, _ in out)
print("Roles:", dict(cnt))
for d, r, n in out:
    if r in ("H1","H2","H3","Figure","TH","Link","Table","Caption") and r != "TH":
        extra = ""
        if r == "Figure": extra = " Alt=%r" % (str(n.get("/Alt"))[:30] if n.get("/Alt") is not None else None)
        if r == "Table": pass
        print("  " * 0 + f"{r}{extra}")
ths = [n for _, r, n in out if r == "TH"]
print("TH count:", len(ths), "with Scope:", sum(1 for n in ths if n.get("/A") is not None and "/Scope" in (n.get("/A") if isinstance(n.get("/A"), pikepdf.Dictionary) else {})))
print("Pages:", len(pdf.pages))
for i, p in enumerate(pdf.pages):
    la = [a for a in p.get("/Annots", [])]
    print(f" page {i+1}: annots={len(la)}", [(str(a.get('/Subtype')), a.get('/Contents') and str(a.get('/Contents'))[:20], a.get('/StructParent') is not None) for a in la])
