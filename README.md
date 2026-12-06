# رافد · Rafid — Irrigation & Hydraulics

A static teaching site for water engineering. Arabic RTL by default, English
toggle, no server, no build step, no dependencies.

Open `index.html` in a browser. That is the whole installation.

## What is in this folder

```
index.html            home: tracks, how a unit is taught, progress
tracks.html           all nine tracks
track.html            one track: stages and topics  (?track=canal-lining)
topic.html            one topic, three levels  (?topic=cl-seepage&level=2)
board.html            assessment board: levels passed, best scores, weak concepts
library.html          our volumes, and the way into the shelf index
volume.html           one volume  (?id=vol-dw-1)
shelf.html            the personal library index: 252 files, filter and search
references.html       external references
reference.html        one reference  (?id=fao-tm7)
search.html           search over topics, lessons, questions, references, shelf
approach.html         content model and rights policy
DEPLOY.md             how to publish, and what to check afterwards
tools/build-shelf.py  regenerates data/shelf.js from the catalogue CSV

data/exam-index.js            every exam item (generated from the chapters and drills.js)
data/drills.js                authored drill items in eight question kinds
data/bank-index.js            every open question and interview item (generated)
data/brand.js                 name and interface strings (ar + en)
data/curriculum-a.js          tracks 1-4 and their topics
data/curriculum-b.js          tracks 5-9 and their topics
data/references.js            reference objects + which topic cites which
data/library.js               the ten volumes we write
data/shelf.js                 the personal library index (generated)
data/topic-canal-lining.js    built topic: cl-seepage, three levels
data/topic-flood-peak.js      built topic: fl-peak, three levels

assets/css/style.css
assets/js/core.js        state, language, progress (v2), header/footer
assets/js/deck.js        the slide deck: build slides, controller, keyboard, swipe
assets/js/pages.js       home, tracks, track, approach
assets/js/pages-topic.js the three-level topic page and its interactions
assets/js/pages-learn.js assessment board, library, volume, shelf
assets/js/pages-refs.js  references and search
assets/js/exam.js        the question bank, the exam runner, marking, analysis
assets/css/exam.css      styles for those two pages only
tools/build-exam-index.js  regenerates the two question indexes
tools/exam-selftest.html   browser self-test: a whole exam, end to end
tools/bank-selftest.html   browser self-test: search, filters, drill

assets/js/mindmap.js     SVG mind map renderer
assets/fonts/            IBM Plex Sans Arabic + Noto Naskh Arabic (OFL)
screenshots/             renders of the key pages
```

## The content model

Four separate objects, deliberately:

- **Topic** (`curriculum-*.js`): what is taught, its track, its stage, and a
  three-point outline. A topic with `status: "built"` also has a content file.
- **Content** (`topic-*.js`): the three levels of one built topic. Written for
  this platform, no text copied from any book.
- **Reference** (`references.js`): an external book or manual, as data. Title,
  author, year, publisher, coverage, a link to where it can be obtained, and a
  rights note. No file.
- **Volume** (`library.js`): a book *we* write. Series, volume number, page
  count, coverage, the track it feeds, chapter list, and a file slot. These may
  be hosted and downloaded because they are ours.

The personal library (`shelf.js`) is a fifth thing: an index of the owner's own
252 files. Title, specialty, type, author, pages, size, shelf. **No file links
and no local paths** are generated into it, on purpose. See `DEPLOY.md`.

## Three levels per topic

| level | what the reader does | opens when |
|---|---|---|
| 1 · تفهم / understand | lesson deck, mind map, 6-question test | always open |
| 2 · تحسب / compute | lesson deck, worked example step by step, 10-question exam | level 1 passed at 80% |
| 3 · تقرر / decide | lesson deck, field decision case, written note, 5 interview questions | level 2 passed at 70% |

Thresholds live in one place: `PASS_RATIO` in `assets/js/core.js`, and the
strings that state them in `data/brand.js` (`lvl1_rule`, `lvl2_rule`).

## Progress

Stored in `localStorage` under `rafid.progress.v2`:

```js
{ v: 2, topics: { "<topicId>": {
    levels: { "1": {best, total, passed, tries, at},
              "2": {...},
              "3": {passed, at} },
    wrong: [{q, tag, lvl}],   // wrong answers, grouped by concept on the board
    bank: [ids],              // bank questions reviewed
    interview: [indices],     // interview answers opened
    decision: true            // level 3 note written
} } }
```

A v1 record is migrated on first load. The board page computes every number
from this record; nothing on it is typed by hand. "Clear the progress record"
on the board wipes it.

## The deck

`assets/js/deck.js` turns lesson blocks into slides: one idea per slide, a
heading, a line or two, and a visual (list, formula, table, or an SVG figure
that draws itself). Controls: next/previous, progress bar, contents panel,
arrow keys (RTL-aware), swipe, Home/End. Entry animation is staggered; with
`prefers-reduced-motion` everything appears at once and nothing animates. At
390 px the slides stack vertically.

## Rights

No book file is in this folder. Not one. External references are cited as
metadata with a link to the publisher or agency that issues them. The personal
library is indexed, never hosted. If a book file is ever added here, the site
stops being publishable.


## The question bank and the exams

`bank.html` and `exams.html` do not read the chapter files directly. They read
two indexes built from them:

```
node tools/build-exam-index.js          # rebuild after editing any chapter
node tools/build-exam-index.js --check  # exit 1 if the indexes are stale
```

`data/exam-index.js` holds every exam item: the multiple-choice quiz of each
chapter plus the authored drills in `data/drills.js`. `data/bank-index.js` holds
every open question from the chapter bank and every interview item. Each record keeps its chapter id, its tag and its
explanation, so a marked exam can point back at the chapter that teaches it.
Nothing is invented by the generator; it copies what the chapter file says.

What the two pages do:

- **بنك الأسئلة** — search (Arabic folding: hamza, taa marbuta, diacritics),
  filter by track, chapter, question type and skill, reveal the answer with its
  explanation, then drill up to 15 questions from the current result set.
- **الامتحانات** — chapter exams (all of a chapter's questions), track exams
  (20), level exams (15, from the level's own chapters) and a 30-question mock,
  each with a timer. Answers survive a refresh, questions can be flagged, and
  marking is automatic at 70%. The result page names the chapters to revisit,
  breaks the mistakes down by question type, reviews every question with its
  explanation, and offers "practise my mistakes". Attempts are kept in
  localStorage on that device only, and the page says so.

### Beyond multiple choice: seven more kinds, and a manual queue

`data/drills.js` holds authored items in the same bilingual shape as the chapter
files (`q`, `options`, `answer`, `explain`, plus the fields each kind needs).
`tools/build-exam-index.js` merges them into `data/exam-index.js`, so they sit in
the same bank and the same exams as the chapter questions; each one names a real
chapter id, so it still links back to the chapter that teaches it.

| kind | what it is | how it is marked |
| --- | --- | --- |
| `q` | multiple choice | in the browser |
| `tf` | true / false | in the browser |
| `num` | a number, accepted inside a tolerance | in the browser |
| `fill` | blanks, each with its accepted answers | in the browser, per blank |
| `match` | pair each term with its definition (right-hand list shuffled) | in the browser, per pair |
| `label` | name the numbered parts of a drawing (three SVG figures) | in the browser, per part |
| `case` | an engineering case in parts, numeric and written | the numeric parts, in the browser |
| `rub` | an essay with its criteria | **never automatically** |

A `rub` item, and any written part of a `case`, is never guessed at. The attempt
is stored as `state: "pending"`, its percentage covers the auto-marked part only,
and the result page says exactly that in a box above the score. `exams.html` then
lists the attempt under **المراجعة اليدوية**: every criterion gets a mark, and
only when each criterion has one does the attempt become a finished result with
a final percentage and a pass/fail verdict. The marks live in the same per-device
localStorage as the attempt, and nothing is sent anywhere.

Practice mode checks each new kind as you go: a "تحقق من إجابتي" button under the
question reveals whether it was right, the correct answer or pairing, the working,
and the explanation, without waiting for the end of the drill.


## البطاقات التعليمية — flashcards

`flashcards.html` turns what the site already has into review cards and schedules
them with SM-2, the algorithm from Wozniak's 1987 paper. The deck is generated,
never written by hand:

```
node tools/build-cards.js          # rebuild data/flash-cards.js
node tools/build-cards.js --check  # exit 1 if the deck is stale
```

`data/flash-cards.js` holds 5,686 cards, each one a front, a back, and the
chapter it came from:

| set | cards | front | back |
| --- | --- | --- | --- |
| `bank` | 4,880 | a question from the bank or the exams, as written | its answer, then the explanation |
| `formula` | 573 | a formula as the lesson writes it | what it says and what the symbols mean |
| `map` | 215 | a branch of a chapter map | the items under that branch |
| `terms` | 18 | a term the lesson defines in bold | that definition |

The bank set is one card per question, so a card is only as good as the question
it came from: this reviews the bank, it does not reword it. Every card keeps its
chapter id and links back to the chapter that teaches it.

The schedule is SM-2 proper. Every review takes a grade from 0 to 5. A pass
(3 and above) moves the card out 1 day, then 6, then the previous interval × the
ease factor. A miss puts the repetitions back to the start, leaves the ease
factor alone, and shows the card again at the end of the same session. The ease
factor moves by `0.1 − (5 − q)(0.08 + (5 − q)0.02)` and never drops below 1.3.
`tools/cards-selftest.html` runs the scheduler against the intervals the paper
prescribes and prints a pass/fail row per case; open it in a browser.

One sitting stops at 100 cards, and the page says how many are still due, so a
first visit to a 5,686-card deck is still a review and not a wall. Each card is
scheduled on its own. The state lives in localStorage on that device only, under
`rafid.cards.v1`, with the same "وضع محلي" note as the rest of the platform:
nothing is sent anywhere, it does not follow the learner to another device, and
there is a button that clears it. Keyboard: space flips, 0 to 5 grades.
