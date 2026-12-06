#!/usr/bin/env python3
"""Every page number printed in the table of contents must be the page where that heading
really sits in the finished pdf.

Measured from the pdf, not from the build's own page counter:
  - a heading line is a line that carries a span in the heading colour 0x16697f at
    size >= 10.5 pt (body text is 9.2-10.3 pt in another colour, the amber decision-case
    heading is 9.4 pt in 0x7a5a12, so neither can be mistaken for a heading);
  - a chapter entry (cN) is matched to the Nth page that carries a 21 pt title line, in
    document order, and the count of such pages must equal the count of chapter entries;
  - a section entry (sX-Y-Z) is matched to the one page whose heading lines contain the
    dotted number X.Y.Z as a whole number (not a prefix of a longer one).

Printed page N is pdf page N+1: the cover carries no number.
"""
import re, sys, pymupdf

HEAD_COLORS = (0x0d3b4a, 0x16697f)   # h1/h2 teal, h3 lighter teal
HEAD_MIN    = 10.5
CHAP_MIN    = 20.0
CHAP_MAX    = 22.5
BIDI = re.compile(r"[\u200e\u200f\u2066-\u2069\u200b\u00ad]")

def clean(s):
    return BIDI.sub("", s)

def nz(s):
    return re.sub(r"\s+", "", clean(s))

def main(html_path, pdf_path):
    h = open(html_path, encoding="utf-8").read()

    heads = {}
    for m in re.finditer(r'<h[123][^>]*id="([^"]+)"[^>]*>(.*?)</h[123]>', h, re.S):
        heads[m.group(1)] = re.sub(r"\s+", " ", clean(re.sub(r"<[^>]+>", " ", m.group(2)))).strip()
    for m in re.finditer(r'<div class="chap" id="(c\d+)">', h):
        t = re.search(r"<h1>(.*?)</h1>", h[m.end(): m.end() + 600], re.S)
        if t:
            heads[m.group(1)] = re.sub(r"\s+", " ", clean(re.sub(r"<[^>]+>", " ", t.group(1)))).strip()

    toc = re.findall(r'<a href="#([^"]+)">.*?</a><span class="pg" data-pg="[^"]+">(\d+)</span>', h, re.S)
    if not toc or not heads:
        print("TOCCHECK UNMEASURED: %d TOC entries, %d headings found in the html" % (len(toc), len(heads)))
        return 2

    d = pymupdf.open(pdf_path)
    n_pdf = d.page_count
    head_lines = []      # (page1based, size, nztext)
    chap_pages = []      # (page1based, title text)
    for i, page in enumerate(d):
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                spans = l["spans"]
                if not spans:
                    continue
                size = max(s["size"] for s in spans)
                txt = "".join(s["text"] for s in spans)
                is_head = any(s["color"] in HEAD_COLORS and s["size"] >= HEAD_MIN for s in spans)
                if is_head:
                    head_lines.append((i + 1, round(size, 1), nz(txt)))
                    if CHAP_MIN <= size <= CHAP_MAX:
                        chap_pages.append((i + 1, re.sub(r"\s+", " ", clean(txt)).strip()))

    if not head_lines:
        print("TOCCHECK UNMEASURED: no heading line in the pdf carries a heading colour at >=%.1f pt"
              % HEAD_MIN)
        return 2

    chap_toc = [t for t in toc if re.fullmatch(r"c\d+", t[0])]
    sec_toc = [t for t in toc if re.fullmatch(r"s\d+-\d+-\d+", t[0])]
    seen, uniq = set(), []
    for pg, title in chap_pages:          # an h1 that wraps gives two 21 pt lines on one page
        if pg not in seen:
            seen.add(pg); uniq.append((pg, title))
    chap_pages = sorted(uniq)

    if len(chap_pages) != len(chap_toc):
        print("TOCCHECK UNMEASURED: %d chapter entries in the contents, %d 21 pt title pages in the pdf"
              % (len(chap_toc), len(chap_pages)))
        for p, t in chap_pages:
            print("   pdf page %-4d %s" % (p, t[:70]))
        return 2

    bad = []
    # chapters: order in the pdf must be the order in the contents
    for (anchor, printed), (pg, title) in zip(chap_toc, chap_pages):
        if int(printed) + 1 != pg:
            bad.append((anchor, printed, "chapter title sits on pdf page %d (printed %d): %s"
                        % (pg, pg - 1, title[:60])))

    # sections: the dotted number must appear whole in a heading line on one page only
    located = 0
    for anchor, printed in sec_toc:
        x, y, z = re.fullmatch(r"s(\d+)-(\d+)-(\d+)", anchor).groups()
        key = "%s.%s.%s" % (x, y, z)
        pat = re.compile(r"(?<![\d.])" + re.escape(key) + r"(?![\d])")
        pages = sorted({p for p, sz, t in head_lines if pat.search(t)})
        if not pages:
            bad.append((anchor, printed, "no heading line in the pdf carries %s" % key))
            continue
        if len(pages) > 1:
            bad.append((anchor, printed, "heading %s appears on %d pages: %s" % (key, len(pages), pages)))
            continue
        located += 1
        if pages[0] != int(printed) + 1:
            bad.append((anchor, printed, "%s sits on pdf page %d (printed %d)" % (key, pages[0], pages[0] - 1)))

    wrong = [b for b in bad if "sits on" in b[2] or "appears on" in b[2]]
    print("TOC entries %d (%d chapters + %d sections) | pdf pages %d | heading lines found %d"
          % (len(toc), len(chap_toc), len(sec_toc), n_pdf, len(head_lines)))
    print("chapters located %d | sections located %d | wrong page %d | unmeasurable %d"
          % (len(chap_toc), located, len(wrong), len(bad) - len(wrong)))
    for b in bad[:15]:
        print("   %-10s printed %-4s %s" % b)
    if bad:
        print("TOCCHECK FAIL")
        return 1
    print("TOCCHECK PASS: every printed contents number is the page where its heading sits")
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
