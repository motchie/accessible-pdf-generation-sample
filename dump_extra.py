import sys, pikepdf
pdf = pikepdf.open(sys.argv[1])
st = pdf.Root.StructTreeRoot
def kids(n):
    k = n.get("/K")
    if k is None: return []
    return list(k) if isinstance(k, pikepdf.Array) else [k]
seen = {}
def walk(n):
    if not isinstance(n, pikepdf.Dictionary): return
    s = n.get("/S")
    if s is not None and str(s) == "/TH":
        a = n.get("/A")
        seen.setdefault("TH", []).append(repr(a)[:90].replace("\n"," "))
    if s is not None and str(s) == "/Figure":
        seen.setdefault("Fig", []).append(str(n.get("/Alt")))
    for k in kids(n): walk(k)
walk(st)
print("TH attrs sample:", seen.get("TH", [])[:2], "...", len(seen.get("TH", [])))
print("Figure Alts:", seen.get("Fig"))
# nonstandard names
names=set()
def walk2(n):
    if not isinstance(n, pikepdf.Dictionary): return
    if n.get("/S") is not None: names.add(str(n["/S"]))
    for k in kids(n): walk2(k)
walk2(st); print("types:", sorted(names))
# text stream check for header/footer artifacts
for i,p in enumerate(pdf.pages):
    c = b"".join(s.read_bytes() for s in ([p.Contents] if not isinstance(p.Contents, pikepdf.Array) else p.Contents))
    print(f"page{i+1}: BDC={c.count(b'BDC')} Artifact={c.count(b'/Artifact')} MCID={c.count(b'/MCID')}")
