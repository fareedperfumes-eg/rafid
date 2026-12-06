# -*- coding: utf-8 -*-
import sys, os, re, json, importlib
sys.path.insert(0, "/tmp/enc")
sys.path.insert(0, "/tmp/enc/v2")
from pdf import cdp_print
import frame
from tocgate import toc_gate

# STANDING CHAPTER TEMPLATE (applies to volumes 2-8 and to any later chapter):
# every chapter checklist must end with the two figure items added in ch16 (16.7 items 12-13):
# envelope widened with distance and no crossing branches; every label inside the canvas, uncropped.
MODS = [f"ch{i:02d}" for i in range(1,21) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"ch{i:02d}.py"))]

def load():
    chs, meta = [], []
    for m in MODS:
        mod = importlib.import_module(m)
        importlib.reload(mod)
        chs.append(mod.html()); meta.append(mod.META)
    return chs, meta

LRI, PDI = "\u2066", "\u2069"
PAT = re.compile(
    r"(?P<code>\(?[A-Z]{1,3}[0-9]{0,3}[\-\u2013][0-9]{1,3}\)?)"
    r"|(?P<eq>[A-Za-z\u0370-\u03ff\u1f00-\u1fff][A-Za-z0-9\u0370-\u03ff\u1f00-\u1fff\s.,\u00d7\u00f7=+\-\u2212\u2013/().^]*?(?=[\u0600-\u06FF]|$))"
    r"|(?P<num>[(\u2212+-]?[0-9][0-9\s.,\u066b\u066c\u00d7\u00f7=+\-\u2212\u2013/()%^\u00b2\u00b3\u2070-\u209f\u2248\u2260\u2264\u2265\u00b1]*[0-9%)]|[0-9])"
)

def _repl(m):
    t = m.group(0)
    if m.lastgroup == "code":
        return LRI + t + PDI
    core = t.rstrip()
    if m.lastgroup == "eq" and not ("=" in core or "\u00d7" in core or "\u00f7" in core):
        return t
    return LRI + core + PDI + t[len(core):]

def bidi_fix(html):
    parts = re.split(r"(<[^>]*>)", html)
    out = []
    for i, seg in enumerate(parts):
        out.append(seg if i % 2 == 1 else PAT.sub(_repl, seg))
    return "".join(out)

OPS = "\u00d7\u00f7=+\-\u2212^/\u2248\u2260\u2264\u2265\u00b1"
MERGE = [
    (re.compile(r"\u2069([" + OPS + r"])\u2066"), r"\1"),
    (re.compile(r"\u2069(\s*)([" + OPS + r"])(\s*)\u2066"), r"\1\2\3"),
    (re.compile(r"\u2069<sup>\u2066"), "<sup>"),
    (re.compile(r"\u2069<sub>\u2066"), "<sub>"),
    (re.compile(r"\u2069</sup>(\s*)([" + OPS + r"])(\s*)\u2066"), r"</sup>\1\2\3"),
    (re.compile(r"\u2069</sub>(\s*)([" + OPS + r"])(\s*)\u2066"), r"</sub>\1\2\3"),
    (re.compile(r"\u2069<sup>\u2069"), "</sup>"),
]
def merge_runs(html):
    for _ in range(4):
        before = html
        for pat, rep in MERGE:
            html = pat.sub(rep, html)
        if html == before:
            break
    return html

def inject(html):
    for m in MODS:
        mod = importlib.import_module(m)
        a = mod.META["anchor"]; n = mod.META["num"]
        html = html.replace(f'id="{a}">', f'id="{a}"><span class="anc">zzc{n}zz</span>', 1)
        for _, _, _, san in mod.META["subs"]:
            html = html.replace(f'id="{san}">', f'id="{san}"><span class="anc">zz{san}zz</span>', 1)
    return html

def fix_tables(html):
    def rep(m):
        inner = m.group(1)
        if inner.count("<tr") <= 9:
            return m.group(0)
        cap = ""
        mc = re.search(r"<caption>.*?</caption>", inner, re.S)
        if mc:
            cap = mc.group(0)
            inner = inner.replace(cap, "", 1)
        i = inner.find("</tr>")
        if i < 0 or "<th" not in inner[:i]:
            return m.group(0)
        head = inner[:i+5].strip()
        rest = inner[i+5:]
        return '<table class="long">' + cap + "<thead>" + head + "</thead>" + rest + "</table>"
    return re.sub(r"<table>(.*?)</table>", rep, html, flags=re.S)



def norm_refs(html):
    """Put each Latin citation at the head of a reference item into one LTR run,
    so journal/year order cannot be scrambled by bidi. Arabic-first items are left alone."""
    def rep(m):
        inner = m.group(1)
        items = re.findall(r"<li>(.*?)</li>", inner, re.S)
        out = []
        for it in items:
            if re.match(r"\s*[\u0600-\u06FF]", it):
                out.append("<li>" + it + "</li>")
                continue
            parts = re.split(r"\s\u2014\s", it, maxsplit=1)
            head = re.sub(r"</?i>", "", parts[0])
            head = head.replace("<span class='en'>", "").replace('<span class="en">', "").replace("</span>", "")
            tail = (" \u2014 " + parts[1]) if len(parts) > 1 else ""
            out.append("<li><span class='en'>" + head.strip() + "</span>" + tail + "</li>")
        return '<ul class="plain">' + "".join(out) + "</ul>"
    return re.sub(r'<ul class="plain">(.*?)</ul>', rep, html, flags=re.S)

MATHCH = re.compile(r"[0-9.,()\+\-\u2212\u00d7\u00f7*/^= \u2066\u2067\u2068\u2069\u200e\u200f]{7,}")
def wrap_math(html):
    parts = re.split(r"(<[^>]+>)", html)
    for i, p in enumerate(parts):
        if p.startswith("<"): continue
        def rep(m):
            seg = m.group(0)
            if "=" not in seg or not re.search(r"[\u00d7\u00f7+\-\u2212*/^]", seg): return seg
            if len(re.findall(r"\d", seg)) < 3: return seg
            lead = seg[:len(seg)-len(seg.lstrip())]
            trail = seg[len(seg.rstrip()):]
            core = seg.strip()
            if not core or "inl" in core: return seg
            return lead + '<span class="inl">' + core + "</span>" + trail
        parts[i] = MATHCH.sub(rep, p)
    return "".join(parts)

MARKS=re.compile(r"[\u2066-\u2069\u200e\u200f]")
def fix_inl(html):
    for _ in range(3):
        html = re.sub(r'<span class="inl">(.*?)</span>',
                      lambda m: '<span class="inl" dir="ltr">' + MARKS.sub("", m.group(1)) + "</span>",
                      html, flags=re.S)
        if '<span class="inl" dir="ltr">' not in html: break
    return html

import auditgen
import numreg
AUDIT_D = {}

def arith_count(pdf):
    import subprocess, json as _j
    try:
        out = subprocess.run(["python3","arithchk2.py",pdf],capture_output=True,text=True,timeout=300).stdout
        m = re.search(r"chains tested (\d+) \| flags (\d+) \| not testable (\d+)", out)
        if m: return {"chains":int(m.group(1)),"arith_flags":int(m.group(2)),"arith_untestable":int(m.group(3))}
        print("WARNING: arithchk2 printed no counts; its row will not be used")
    except Exception as exc:
        print("WARNING: arithchk2 could not run (%s); its row will not be used" % exc)
    return {"chains":"—","arith_flags":"—","arith_untestable":"—"}

def build(pagemap, out_html):
    chs, meta = load()
    body = norm_refs("".join(chs))
    body = merge_runs(bidi_fix(body))
    body = inject(body)
    body = re.sub(r'(<h2 class="s" id="s\d+-\d+">)(\d+\.\d+)', r'\1&#x200F;\2', body)
    body = re.sub(r'(<h3 class="ss">)(\d+\.\d+\.\d+)', r'\1&#x200F;\2', body)
    body = fix_tables(body)
    body = re.sub(r'(<h2 class="s" id="s\d+-\d+">)(\d+\.\d+)', r'\1&#x200F;\2', body)
    body = re.sub(r'(<h3 class="ss">)(\d+\.\d+\.\d+)', r'\1&#x200F;\2', body)
    body = fix_tables(body)
    toc = [(m["num"], m["title"], m["anchor"], [(s[1], s[2], s[3]) for s in m["subs"]]) for m in meta]
    figs, tabs = [], []
    for ch, m in zip(chs, meta):
        for cap in re.findall(r'<div class="cap">(.*?)</div>', ch, re.S):
            t = re.sub(r'<[^>]+>', '', cap)
            t = re.sub(r'\s+', ' ', t).strip()
            mm = re.match(r'الشكل\s*([0-9]+\.[0-9]+)\s*—\s*(.*)', t)
            if mm:
                body_t = re.sub(r'\s*F1-[0-9]+\s*$', '', mm.group(2)).strip()
                body_t = re.split(r'(?<=[\.\u061F])\s', body_t)[0]
                if len(body_t) > 95:
                    body_t = body_t[:95].rsplit(' ', 1)[0] + ' …' 
                figs.append((mm.group(1), body_t, str(m["num"])))
        for cap in re.findall(r'<caption>(.*?)</caption>', ch, re.S):
            t = re.sub(r'<[^>]+>', '', cap)
            t = re.sub(r'\s+', ' ', t).strip()
            mm = re.match(r'الجدول\s*([0-9]+\.[0-9]+)\s*—\s*(.*)', t) or re.match(r'جدول\s*([0-9]+\.[0-9]+)\s*—\s*(.*)', t)
            if mm:
                bt = re.split(r'(?<=[\.\u061F])\s', mm.group(2).strip())[0]
                if len(bt) > 95:
                    bt = bt[:95].rsplit(' ', 1)[0] + ' …'
                tabs.append((mm.group(1), bt, str(m["num"])))
    nfig = sum(ch.count('<div class="fig">') for ch in chs)
    ntab = sum(ch.count("<caption>") for ch in chs)
    if len(figs) != nfig or len(tabs) != ntab:
        raise SystemExit("BUILD STOPPED: the front-matter lists do not match the chapters "
                         "(figures %d listed vs %d drawn, tables %d listed vs %d captioned)"
                         % (len(figs), nfig, len(tabs), ntab))
    print("front-matter lists: %d figures, %d tables (every drawn figure and captioned table is listed)" % (len(figs), len(tabs)))
    html = f"""<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>{frame.V['ar']}</title>
<style>{frame.CSS}</style></head><body>
{frame.front(toc, figs, tabs, AUDIT_D)}
{body}
{numreg.page("/tmp/enc/v2/out/derive.json")}
</body></html>"""
    toc_gate(html)
    html = re.sub(r'data-pg="([^"]+)">—</span>', lambda m: f'data-pg="{m.group(1)}">{pagemap.get(m.group(1),"—")}</span>', html)
    open(out_html, "w").write(html)
    return html

def find_pages(pdf_path):
    import pymupdf
    d = pymupdf.open(pdf_path); out = {}
    keys = []
    amap = {}
    for m in MODS:
        mod = importlib.import_module(m)
        amap[f'zzc{mod.META["num"]}zz'] = mod.META["anchor"]
        for s in mod.META["subs"]:
            amap[f'zz{s[3]}zz'] = s[3]
    keys = list(amap)
    for i, p in enumerate(d):
        t = p.get_text()
        for k in keys:
            if k not in out and k in t:
                out[amap[k]] = i + 1
    d.close(); return out

FOOTER = """<div style="width:100%;font-family:'Noto Kufi Arabic';font-size:7.2pt;color:#5d6f78;padding:0 18mm;display:flex;justify-content:space-between;align-items:center;">
<span>الموسوعة الهندسية الشاملة للسيول · المجلد الثاني</span>
<span style="font-family:'DejaVu Sans Mono';font-size:7.4pt;"><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>"""
HEADER = """<div style="width:100%;font-family:'Noto Naskh Arabic';font-size:6.8pt;color:#9aaaaa;padding:0 18mm;display:flex;justify-content:space-between;align-items:center;">
<span>تحديد الأحواض ونظم المعلومات الجغرافية والاستشعار عن بعد</span><span>النسخة الأولى · ديسمبر 2026</span></div>"""


def derive_counts(body_html):
    """Re-derive every worked example from its own inputs; stop if one differs."""
    import subprocess
    r = subprocess.run([sys.executable, "tools/derive_check.py", body_html],
                       capture_output=True, text=True, timeout=300)
    print(r.stdout.strip())
    import re as _re
    bad = _re.search(r"differed: (\d+)", r.stdout)
    miss = _re.search(r"inputs missing: (\d+)", r.stdout)
    # An example with no registered law is reported on the audit page, not hidden
    # and not treated as a failure; an example that differs from its own inputs is
    # a defect and stops the build.
    if (bad and int(bad.group(1))) or (miss and int(miss.group(1))):
        raise SystemExit("BUILD STOPPED: an example did not re-derive to the printed value")
    def grab(pat):
        m = _re.search(pat, r.stdout)
        return int(m.group(1)) if m else "\u2014"
    return {"derive_examples": grab(r"worked examples checked: (\d+)"),
            "derive_ok": grab(r"checks matched: (\d+)"),
            "derive_bad": grab(r"differed: (\d+)"),
            "derive_missing": grab(r"inputs missing: (\d+)")}


def audit_tools_gate(pdf, html):
    from auditkit import audit_tools
    return audit_tools(pdf, html)


def ref_gate():
    """Author-year citations: every register row must be cited, every mention must resolve."""
    import subprocess, json as _json
    r = subprocess.run([sys.executable, "tools/refcheck.py", "out/body.html",
                        "--json", "out/refcheck.json"], capture_output=True, text=True, timeout=300)
    print(r.stdout.strip())
    if r.returncode != 0:
        raise SystemExit("BUILD STOPPED: a register row is unused, or a citation has no target")
    d = _json.load(open("out/refcheck.json", encoding="utf-8"))
    return {"ref_rows": d["rows"], "ref_cites": d["cites"], "ref_docs": d["docs"],
            "ref_authors": d["authors"], "ref_xref": d["xref"], "ref_suppressed": d["suppressed"]}


def toc_pdf_gate(pdf_path):
    """The printed contents number must be the page where the heading really sits."""
    import subprocess
    r = subprocess.run([sys.executable, "tools/toccheck.py", "out/body.html", pdf_path],
                       capture_output=True, text=True, timeout=300)
    print(r.stdout.strip())
    if r.returncode != 0:
        if r.stderr.strip():
            print(r.stderr.strip()[-600:])
        raise SystemExit("BUILD STOPPED: a printed contents number is not the page of its heading")


def coverage_gate():
    """Every checker must say what it looked at; refuse a build where one saw nothing."""
    import subprocess
    r = subprocess.run([sys.executable, "tools/coverage.py", "out/body.html", "out/Vol2_draft.pdf"],
                       capture_output=True, text=True, timeout=300)
    print(r.stdout.strip())
    if r.returncode != 0:
        # A checker that crashed has said nothing: show why instead of an empty table.
        if r.stderr.strip():
            print(r.stderr.strip()[-800:])
        raise SystemExit("BUILD STOPPED: a checker looked at nothing, or its count disagrees with the source")


def write_stamp(pdf_path, pages):
    import hashlib, json as _json, time as _time, glob as _glob
    from srcset import sources as _sources
    srcs = _sources()
    h = hashlib.sha1(); newest = 0.0
    from srcset import ROOT as _ROOT
    for f in srcs:
        path = os.path.join(_ROOT, f)
        b = open(path, "rb").read()
        h.update(f.encode() + b)
        newest = max(newest, os.path.getmtime(path))
    rec = {"built_at": _time.strftime("%Y-%m-%d %H:%M:%S"),
           "built_at_epoch": _time.time(),
           "sources_sha1": h.hexdigest()[:12],
           "newest_source_mtime": _time.strftime("%Y-%m-%d %H:%M:%S", _time.localtime(newest)),
           "newest_source_epoch": newest,
           "sources_count": len(srcs),
           "pages": pages,
           "pdf": os.path.abspath(pdf_path),
           "pdf_mtime": _time.strftime("%Y-%m-%d %H:%M:%S", _time.localtime(os.path.getmtime(pdf_path)))}
    open("out/BUILD.json", "w", encoding="utf-8").write(_json.dumps(rec, ensure_ascii=False, indent=1))
    print("BUILD STAMP  built_at=%s  newest_source=%s  sources_sha1=%s  files=%d  pages=%d"
          % (rec["built_at"], rec["newest_source_mtime"], rec["sources_sha1"], rec["sources_count"], pages))
    return rec

def main():
    os.makedirs("/tmp/enc/v2/out", exist_ok=True)
    import pymupdf as _pm
    prev = {}
    pm2 = {}
    for it in range(5):
        build(prev, "/tmp/enc/v2/out/body.html")
        cdp_print("/tmp/enc/v2/out/body.html", "/tmp/enc/v2/out/body2.pdf", footer_html=FOOTER, header_html=HEADER, margin=(21,18,19,18))
        pm2 = find_pages("/tmp/enc/v2/out/body2.pdf")
        d = _pm.open("/tmp/enc/v2/out/body2.pdf")
        n = d.page_count
        last = d[n-1].get_text().strip().split()
        d.close()
        tot = last[-1] if last else "?"
        global AUDIT_D
        newA = auditgen.compute("/tmp/enc/v2/out/body2.pdf")
        chained = arith_count("/tmp/enc/v2/out/body2.pdf")
        newA.update(chained)
        newA.update(audit_tools_gate("/tmp/enc/v2/out/body2.pdf", "/tmp/enc/v2/out/body.html"))
        newA.update(derive_counts("/tmp/enc/v2/out/body.html"))
        newA.update(ref_gate())
        if newA != AUDIT_D:
            AUDIT_D = newA
            prev = {}
            print("audit changed -> rebuilding")
            continue
        print("iter", it, "pages", n, "footer_total", tot, "changed", pm2 != prev)
        if pm2 == prev and tot == str(n):
            break
        prev = pm2
    import pymupdf as _pm
    _n = _pm.open("/tmp/enc/v2/out/body2.pdf").page_count
    cover_html = f"""<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>{frame.CSS}</style>
<style>@page{{size:A4;margin:0}} html,body{{margin:0;padding:0}} .cover{{page-break-after:auto}}</style></head><body>{frame.cover(len(MODS),_n)}</body></html>"""
    open("/tmp/enc/v2/out/cover.html","w").write(cover_html)
    cdp_print("/tmp/enc/v2/out/cover.html", "/tmp/enc/v2/out/cover.pdf", margin=(0,0,0,0))
    import pymupdf as _pm
    _n = _pm.open("/tmp/enc/v2/out/body2.pdf").page_count
    cover_html = f"""<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>{frame.CSS}</style>
<style>@page{{size:A4;margin:0}} html,body{{margin:0;padding:0}} .cover{{page-break-after:auto}}</style></head><body>{frame.cover(len(MODS),_n)}</body></html>"""
    open("/tmp/enc/v2/out/cover.html","w").write(cover_html)
    cdp_print("/tmp/enc/v2/out/cover.html", "/tmp/enc/v2/out/cover.pdf", margin=(0,0,0,0))
    from pypdf import PdfWriter, PdfReader
    w = PdfWriter()
    for f in ["/tmp/enc/v2/out/cover.pdf", "/tmp/enc/v2/out/body2.pdf"]:
        for pg in PdfReader(f).pages: w.add_page(pg)
    out = "/tmp/enc/v2/out/Vol2_draft.pdf"
    with open(out,"wb") as fh: w.write(fh)
    import pymupdf
    d = pymupdf.open(out); print("PAGES", d.page_count)
    coverage_gate()
    toc_pdf_gate(out)
    write_stamp(out, d.page_count)
    for i in range(d.page_count):
        d[i].get_pixmap(dpi=96).save(f"/tmp/enc/v2/out/p{i+1:02d}.png")
    d.close()

if __name__ == "__main__":
    main()
