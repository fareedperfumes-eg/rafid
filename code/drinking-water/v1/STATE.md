# Vol 1 build state (workspace box /tmp/v1)
- Renderer: conv.py (DSL) + figs1.py (HTML figures, WeasyPrint cannot shape Arabic in SVG) + style.css + vol1.py
- Chapters: ch/ch01.txt .. ch/ch17.txt (all 17 drafted)
- Front matter: front.html ; back: sources.json (52 entries), glossary.html, audit.html
- Output: /downloads/WTE_V1_Water_Quality_Sources_AR.pdf (132 pages as of 02:54)
- Build: cd /tmp/v1 && python3 vol1.py
- Inspect: pdftoppm -r 80 -png <pdf> /tmp/pg/x && cp /tmp/pg/*.png /downloads/v1pg/ then tools read --file-path /downloads/v1pg/x-NNN.png
# Remaining before delivery
1. Enrichment: add a mind map figure + 12-question table to chapters 1-8 (ch9,12,15 have mind maps; ch1 and ch9 have 12Q tables).
2. Add figure to ch16/17 if useful; check figure list and table list numbering.
3. Full visual QA pass over all pages (cover, TOC, chapters, register, bibliography, glossary, audit).
4. Deliver PDF to parent as attachment with caveats.
# Known constraints
- Egyptian standards: never presented as binding; marked "requires verification".
- Sources: status v/p/u; reading level stated; no invented bibliographic data.
