import pymupdf
d = pymupdf.open('out/Vol2_draft.pdf')
print('pages', d.page_count)
for i, p in enumerate(d):
    t = p.get_text()
    if 'مثال 2.2' in t:
        p.get_pixmap(dpi=110).save('/downloads/vtmp/ex22.png')
        print('example page', i + 1)
d[d.page_count - 1].get_pixmap(dpi=110).save('/downloads/vtmp/last.png')
print('last', d.page_count)
