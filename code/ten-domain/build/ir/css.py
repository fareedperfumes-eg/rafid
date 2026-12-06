CSS = r"""

.eq, .ex, .chk, .fig, .note, .warn, .lo { break-inside: avoid; }
.callout { break-inside: auto; }
table { break-inside: auto; }
.fig img { display:block; margin:0 auto; }

@page {
  size: A4;
  margin: 21mm 16mm 18mm 16mm;
  @top-right { content: string(chap); font-family:"Noto Naskh Arabic"; font-size:8pt; color:#7a8b90; }
  @top-left { content: "الموسوعة الهندسية العربية للمياه · المجلد IR · الري"; font-family:"Noto Naskh Arabic"; font-size:8pt; color:#a8b4b8; }
  @bottom-center { content: "صفحة " counter(page) " من " counter(pages); font-family:"Noto Naskh Arabic"; font-size:8.5pt; color:#5c6b70; }
  @bottom-left { content: "المجلد IR · الري · مسودة تراكمية · 6 ديسمبر 2026"; font-family:"Noto Naskh Arabic"; font-size:7.5pt; color:#a8b4b8; }
}
@page cover { margin:0; @top-right{content:none} @top-left{content:none} @bottom-center{content:none} @bottom-left{content:none} }
@page toc { @top-right{content:"المحتويات"} }
html { direction: rtl; }
body { font-family:"Noto Naskh Arabic", serif; font-size:10.2pt; line-height:1.62; color:#1d2a2e; }
h1 { font-family:"Noto Kufi Arabic"; font-size:16pt; color:#0f4c5c; string-set: chap content(); break-before:page; margin:0 0 4mm 0; padding-bottom:2mm; border-bottom:2.2pt solid #0f4c5c; }
h1.nobreak { break-before:auto; }
h2 { font-family:"Noto Kufi Arabic"; font-size:11.6pt; color:#12596b; margin:6mm 0 2mm 0; break-after:avoid; }
h3 { font-family:"Noto Kufi Arabic"; font-size:10.4pt; color:#1d2a2e; margin:4mm 0 1.5mm 0; break-after:avoid; }
p { margin:0 0 2.2mm 0; text-align:justify; }
ul, ol { margin:0 0 2.5mm 0; padding-inline-start:6mm; }
li { margin-bottom:1mm; }
table { border-collapse:collapse; width:100%; margin:2mm 0 3.5mm 0; font-size:8.9pt; line-height:1.42; }
thead { display:table-header-group; }
tr { break-inside:avoid; }
th { background:#0f4c5c; color:#fff; font-weight:normal; padding:1.6mm 1.8mm; text-align:right; border:0.4pt solid #0f4c5c; }
td { padding:1.5mm 1.8mm; border:0.4pt solid #b9c6ca; vertical-align:top; }
tbody tr:nth-child(even) td { background:#f3f6f6; }
.tight td, .tight th { padding:1.1mm 1.4mm; font-size:8.4pt; }
.num { text-align:center; white-space:nowrap; }
.ltr { direction:ltr; unicode-bidi:embed; display:inline-block; }
.small { font-size:8.8pt; color:#405055; }
.caption { font-size:8.6pt; color:#4a5a5f; margin:-1mm 0 3mm 0; }
.callout { border-right:3.5pt solid #c9a227; background:#fbf8ee; padding:2.4mm 3mm; margin:2.5mm 0 3.5mm 0; font-size:9.4pt; }
.callout .ct { font-family:"Noto Kufi Arabic"; font-size:9.2pt; color:#8a6d12; display:block; margin-bottom:1mm; }
.note { border-right:3.5pt solid #0f4c5c; background:#eef4f5; padding:2.4mm 3mm; margin:2.5mm 0 3.5mm 0; font-size:9.4pt; }
.warn { border-right:3.5pt solid #a63a2a; background:#fbeeeb; padding:2.4mm 3mm; margin:2.5mm 0 3.5mm 0; font-size:9.4pt; }
.kpi { display:flex; gap:3mm; margin:3mm 0 4mm 0; }
.kpi div { flex:1; border:0.6pt solid #c3d0d3; border-top:3pt solid #0f4c5c; padding:2.5mm; text-align:center; background:#fafcfc; }
.kpi b { display:block; font-family:"Noto Kufi Arabic"; font-size:15pt; color:#0f4c5c; }
.kpi span { font-size:8.4pt; color:#4a5a5f; }
.toc { font-size:9.2pt; }
.toc a { color:#1d2a2e; text-decoration:none; }
.toc li { list-style:none; margin:0; padding:0.2mm 0; border-bottom:0.3pt dotted #c3d0d3; padding-inline-start:3mm; text-indent:-3mm; }
.toc li.l1 { font-family:"Noto Kufi Arabic"; font-size:8.7pt; color:#0f4c5c; margin-top:1mm; break-after:avoid; }
.toc li.l2 { padding-inline-start:7mm; font-size:8.2pt; border-bottom:none; }
.toc li { position:relative; padding-inline-end:12mm; }
.toc a::after { content: target-counter(attr(href), page); position:absolute; inset-inline-end:0; top:0.3mm; width:11mm; text-align:left; color:#5c6b70; }
ul.toc { padding:0; column-count:2; column-gap:7mm; }
.box { border:0.6pt solid #c3d0d3; padding:3mm 3.5mm; margin:3mm 0; background:#fafcfc; }
.box h3 { margin-top:0; }
.cover { page:cover; height:297mm; position:relative; background:#0f4c5c; color:#fff; }
.cover .band { position:absolute; top:0; right:0; left:0; height:150mm; background:#0f4c5c; }
.cover .inner { position:absolute; top:66mm; right:20mm; left:20mm; }
.cover h1 { border:none; color:#fff; font-size:26pt; line-height:1.35; break-before:auto; string-set:none; margin:0 0 5mm 0; padding:0; }
.cover .sub { font-size:13pt; color:#cfe3e7; line-height:1.6; margin-bottom:10mm; }
.cover .meta { position:absolute; bottom:26mm; right:20mm; left:20mm; font-size:9.5pt; color:#cfe3e7; border-top:0.8pt solid #3d7683; padding-top:4mm; }
.cover .tag { display:inline-block; border:0.8pt solid #c9a227; color:#f0d98a; padding:1.2mm 3mm; font-size:9pt; margin-bottom:8mm; }
.cover .rule { width:38mm; height:2.5pt; background:#c9a227; margin:0 0 8mm 0; }
.pagebreak { break-before:page; }
.two { column-count:2; column-gap:6mm; }
.grid2 { display:flex; flex-wrap:wrap; gap:2.5mm; }
.grid2 > div { width:48%; border:0.6pt solid #c3d0d3; padding:2.2mm 2.6mm; font-size:9pt; background:#fafcfc; }
.flow { display:flex; flex-wrap:wrap; align-items:center; gap:1.5mm; margin:2mm 0 3mm 0; font-size:9pt; }
.flow .n { border:0.6pt solid #0f4c5c; background:#eef4f5; padding:1.4mm 2.2mm; }
.flow .a { color:#c9a227; font-weight:bold; }
.sig { border-top:0.6pt solid #b9c6ca; margin-top:8mm; padding-top:2mm; font-size:8.6pt; color:#5c6b70; }

.eq { margin:2.5mm 0 3mm 0; padding:2.6mm 3mm; background:#f6f9fa; border-right:3pt solid #12596b; font-size:9.6pt; }
.eq .f { direction:ltr; text-align:center; font-size:10.6pt; margin:1.6mm 0; }
.eq .n { float:left; color:#5c6b70; font-size:8.6pt; }
.ex { border:0.8pt solid #0f4c5c; margin:3mm 0 4mm 0; }
.ex .hd { background:#0f4c5c; color:#fff; padding:1.8mm 3mm; font-family:"Noto Kufi Arabic"; font-size:9.6pt; }
.ex .bd { padding:2.6mm 3mm; font-size:9.5pt; }
.ex .bd p { margin:0 0 1.8mm 0; }
.chk { background:#f2f7f3; border-right:3pt solid #2e7d4f; padding:2mm 3mm; margin:2mm 0; font-size:9.2pt; }
.fig { border:0.6pt solid #c3d0d3; padding:3mm; margin:3mm 0; background:#fcfdfd; }
.fig .cap2 { font-size:8.6pt; color:#4a5a5f; text-align:center; margin-top:2mm; }
.cycle { display:flex; flex-wrap:wrap; gap:2mm; justify-content:center; }
.cycle div { border:0.6pt solid #0f4c5c; background:#eef4f5; padding:1.6mm 2.4mm; font-size:8.8pt; }
.cycle .ar { border:none; background:none; color:#c9a227; font-size:12pt; padding:0 1mm; }
.lo { border:0.6pt solid #c3d0d3; background:#fafcfc; padding:2.6mm 3mm; margin:0 0 4mm 0; font-size:9.4pt; }
.lo b { font-family:"Noto Kufi Arabic"; color:#0f4c5c; }
"""

# the box label must sit on its own line for every callout kind
CSS += "\n.warn .ct, .note .ct, .lo .ct { display:block; font-family:\"Noto Kufi Arabic\"; font-size:9.2pt; margin-bottom:1mm; }\n"
CSS += "\n.ex { break-inside: auto; }\n"
