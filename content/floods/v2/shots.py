import pymupdf
d = pymupdf.open('out/Vol2_draft.pdf')
print('pages', d.page_count)
for i, p in enumerate(d):
    t = p.get_text()
    if 'F2-03' in t:
        p.get_pixmap(dpi=115).save('/downloads/vtmp/f23b.png')
        print('F2-03 page', i + 1)
    if 'F2-02' in t:
        p.get_pixmap(dpi=115).save('/downloads/vtmp/f22b.png')
        print('F2-02 page', i + 1)
print([(i + 1, len(p.get_text().strip())) for i, p in enumerate(d)])
