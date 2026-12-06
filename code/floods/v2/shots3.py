import pymupdf
d = pymupdf.open('out/Vol2_draft.pdf')
for i, p in enumerate(d):
    t = p.get_text()
    if 'F2-04' in t:
        p.get_pixmap(dpi=110).save('/downloads/vtmp/g04.png')
        print('F2-04 page', i + 1)
    if 'مثال 2.3' in t:
        p.get_pixmap(dpi=110).save('/downloads/vtmp/ex23.png')
        print('example 2.3 page', i + 1)
