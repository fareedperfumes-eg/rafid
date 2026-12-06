import pymupdf
d = pymupdf.open('out/Vol2_draft.pdf')
for i, p in enumerate(d):
    t = p.get_text()
    if 'F2-05' in t:
        p.get_pixmap(dpi=110).save('/downloads/vtmp/g05.png')
        print('F2-05 page', i + 1)
