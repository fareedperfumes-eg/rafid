Two throwaway scripts used to answer "where do the 131 duplicates come from".

`instrument-duplicates.py` — run it inside a repo checkout. It rewrites
`tools/build-exam-index.js` into `tools/bi-tmp.js` with a counter that records,
for every question the builder drops as a duplicate, the section (q / b / i),
the chapter and whether the copy is inside the same chapter or across chapters,
then prints one `DUPS {...}` line. Delete `tools/bi-tmp.js` afterwards.

    cd <repo> && python3 <this>/instrument-duplicates.py && node tools/bi-tmp.js

`print-chapter-stems.js` — loads `data/topic-*.js` the way the builder does and
prints, for a few chapter ids, how often each quiz stem repeats.

    node <this>/print-chapter-stems.js
