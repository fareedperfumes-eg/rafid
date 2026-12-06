# رافد exam engine — the code I wrote

Source code only. No generated output and no data: `data/exam-index.js` and
`data/bank-index.js` are left out on purpose, because `tools/build-exam-index.js`
rebuilds them from the chapter files and `data/drills.js`.

## patches/
- `0001-engine-and-bank-code-only.patch` — my first workstream: the engine
  (`assets/js/exam.js`, `assets/css/exam.css`), the index generator
  (`tools/build-exam-index.js`) and the two DOM self-tests. Applies to `f5e3d8d`.
  The repo has since carried a later engine from the site agent, so this patch is
  history, not the engine that ships.
- `0002-wire-engine-to-pages.patch` — loads `exam-index.js`, `bank-index.js`,
  `drills.js` and `exam.js` on `exams.html` and `bank.html`;
  `Pages.exams`/`Pages.bank` hand the page to `window.ExamEngine` and mount it in
  `after()`; adds `ExamEngine.render/mount/refreshIndexes/review/queue/itemKinds`;
  case parts with no expected value go to the manual queue; paper selection
  reserves slots for the non-MCQ kinds; adds `tools/exam-types-selftest.html`.
  Applies to `dd47ef5`.
- `0003-runner-selection-and-inline-ask.patch` — accepted. A selection redraws
  nothing (the radio, one class, the count, the map and the draft are updated in
  place); the two `window.confirm` dialogs became an in-page `.ex-ask` bar.
  Applies to `a328191`.
- `0004-result-css-and-selftests.patch` — accepted. `exam.css` linked on both
  pages (the score block and the verdict chip had no styles at all), the practise
  button drops its count, the stale assertions in the two self-tests updated.
  Applies on top of `0003`.
- `0005-written-case-parts.patch` — a case part with no expected value becomes a
  written answer: a text box, its marks out of the automatic total, and one
  criterion in the manual review queue. Papers of six or more keep up to a
  quarter of their slots for the non-multiple-choice kinds. Adds
  `tools/exam-engine-selftest.html` (27 assertions). Applies to main `945cc55`
  on its own: `0003` and `0004` are already in main.

- `0006-chapter-bank-dedupe.patch` — deletes the 120 repeated questions that sat
  twice inside one chapter (45 chapter files, 5,046 -> 4,926 chapter questions),
  adds `tools/dedupe-topics.js`, and makes `tools/build-exam-index.js` print every
  copy it drops and fail `--check` when the count rises above the recorded
  baseline of 11 (the 11 cross-chapter moves it leaves alone). Applies on top of
  `0005`/`ef6d88a`.

- `0007-exam-item-ids-hash.patch` — item ids become chapter + section + a hash of
  the question's own text instead of its position in the file, so deleting one
  question no longer moves the id of every question after it (and no longer
  breaks a saved attempt's wrong-answer list). Adds a `j` field that keeps the
  bank list in the order each chapter was written. Applies on top of `0006`.
- `0008-exam-types-selftest-entry-points.patch` — the self-test called
  `ExamEngine.mount()`/`render()`, which the engine that ships does not have, so
  it threw and never printed its DONE line; it now boots the page through
  `App.boot()` and `Pages.bank.render()`. 45 pass / 0 fail, no console exception.

## final/
The commit that is ready to push, as one patch plus the files it produces.
- `commit.patch` — `git apply` on main `945cc55`, or read it as the diff.
- `commit-message.txt` — the message it was committed with.
- `commit-2.patch` + `commit-2-message.txt` — the second commit `038ef28`, applies
  on top of `commit.patch`.
- `commit-3.patch` + `commit-3-message.txt` — `d44f8ca`, the hashed item ids.
- `commit-4.patch` + `commit-4-message.txt` — `75b6490`, the exam-types self-test.
- `verify.txt` — the generator checks and the self-test numbers, before and after.
- `files/` — the code the two commits change: `assets/js/exam.js`,
  `tools/exam-engine-selftest.html`, `tools/dedupe-topics.js`,
  `tools/build-exam-index.js`, plus the generated indexes as they stand after the
  second commit (`data/exam-index.js`, `data/bank-index.js`, `data/tutor-index.js`,
  `data/tutor-meta.js`, `data/flash-cards.js`). The 45 edited chapter files are not
  copied here: they are data, and `commit-2.patch` carries every line they lose.

## engine-v1/
My original engine source as authored in commit `e80ff9c`: `exam.js` (989 lines),
`exam.css`, `build-exam-index.js`, `exam-selftest.html`, `bank-selftest.html`.

## harness/
`drive.mjs` + `run.sh` drive headless Chrome over CDP and click with real mouse
events (`Input.dispatchMouseEvent`), not `dispatchEvent`. `steps/*.json` are the
walks: a level paper, a chapter paper with an essay, practice mode, the dialog
hang, computed styles, and the hit test.

    ./harness/run.sh harness/steps/walk-level.json "file:///path/to/exams.html"

## Self-tests
    google-chrome --headless=new --no-sandbox --allow-file-access-from-files \
      --virtual-time-budget=15000 --dump-dom file:///path/to/tools/exam-selftest.html

Then read the `#out` div: it ends with `DONE passes=N fails=M`. Last run on main
`945cc55` + `0005`..`0008`: exam-engine-selftest 27/0, exam-selftest 45/0,
bank-selftest 23/0, exam-types-selftest 45/0 (no console exception).

## Chapters that need questions (content work, not a defect)
The dedupe removed exact copies, which left three chapters far below the rest:
`dsvv408` 25 -> 14, `dsvv409` 25 -> 14, `dwtv311` 26 -> 15 (next smallest in the
site is 19, median 30). Merging them was considered and rejected: it would break
the chapter links. They stay as they are until questions are written for them.

## tools/
`dedupe-topics.js` and `build-exam-index.js` as they stand after `0006` — the
dedupe pass and the generator that now refuses to drop a copy in silence.

    node tools/dedupe-topics.js            # report what it would remove
    node tools/dedupe-topics.js --write    # remove it
    node tools/build-exam-index.js --check # exit 1 when copies rise or the index is stale

## Not in here
The generated indexes, the built topic data, the patches already delivered as
full diffs with data (they were 2.3 MB of mostly generated JSON), screenshots.
