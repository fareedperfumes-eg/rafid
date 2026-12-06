# Deploying مَجْرَى / Rafid

The site is a folder of plain files. No server, no build step, no database, no
package manager. Double-click `index.html` and it opens; that is also how you
check a change before publishing.

Everything is relative-path linked, so the folder works at a domain root
(`https://example.com/`) or in a subfolder (`https://example.com/rafid/`).

---

## Before you publish

**1. The name.** It lives in one place: `data/brand.js`. Four values:

```js
ar: "مَجْرَى", en: "MAJRA ACADEMY",
tagAr: "منصة الري والهيدروليكا", tagEn: "Irrigation & Hydraulics"
```

Change those and the header, footer, page titles and search results follow.

**2. The content.** Tracks and topics are in `data/curriculum-a.js` and
`data/curriculum-b.js`. The two built topics are `data/topic-canal-lining.js`
(cl-seepage) and `data/topic-flood-peak.js` (fl-peak), each in three levels.
References are in `data/references.js`; our own volumes in `data/library.js`.

**3. The rule that must not change.** No book file goes into this folder. The
252 files in the personal library stay off the site. References are title,
author, year and a link. If a book is ever uploaded here, the site stops being
publishable.

The personal library index is `data/shelf.js`, generated from the catalogue CSV
by `tools/build-shelf.py`. The generator reads title, specialty, type, author,
pages, size, note and the shelf folder, and deliberately drops the catalogue's
file-link column and local-path column. If the catalogue is updated, regenerate
rather than editing by hand, and check that the output contains no link at all:

```
grep -c "http" data/shelf.js     # must print 0
```

**3b. The question indexes.** `bank.html` and `exams.html` read
`data/exam-index.js` and `data/bank-index.js`, both generated from the chapter
files. After adding or editing a chapter, rebuild them, and check before
pushing:

```
node tools/build-exam-index.js
node tools/build-exam-index.js --check   # exits 1 when stale
```

**4. Thresholds.** The pass mark is **not** one constant. It lives in three
places, and this file said one until 2026-12-06:

| Where | What it holds | Who reads it |
|---|---|---|
| `data/spine.js` → `SPINE.pass` | `70` | the level page, the gate that locks the next level, the level cards |
| `assets/js/core.js` → `PASS_RATIO` | `{1: 0.8, 2: 0.7, 3: null}` | per-chapter tests; `null` means that level has no gate |
| `assets/js/exam.js` → `PASS` | `70` | the exam engine's verdict on a paper |

The strings that state the ratios to the reader are `lvl1_rule` and `lvl2_rule`
in `data/brand.js`. Changing a threshold means changing the constant and the
sentence that states it, in the same commit. The values above are the ones in
the code today; this table records them, it does not decide them.

---

## Option 1: Netlify Drop (fastest, about three minutes)

1. Open <https://app.netlify.com/drop>.
2. Drag the whole `platform` folder onto the page.
3. It publishes immediately and gives a URL like `random-name-123.netlify.app`
   with HTTPS already on.
4. Create a free account to keep the site, rename it, and update it later
   (Site settings, then change site name). To publish a change, drag the folder
   again; each drop is a new deploy.

Free tier terms are Netlify's to change; check the plan page before you depend
on it for a large public launch.

## Option 2: GitHub Pages (best if you want history and review)

1. Create a GitHub account and a new **public** repository.
2. Upload the *contents* of `platform` to the repository root, not the parent
   folder.
3. Repository Settings, then Pages, then Source: *Deploy from a branch*,
   branch `main`, folder `/ (root)`. Save.
4. Wait one to two minutes. The address is
   `https://<username>.github.io/<repository>/`.

A public repository makes the HTML, CSS and JS public. That is the same
material the site serves anyway. It must not contain book files.

## Option 3: Cloudflare Pages (fast in Egypt and the Gulf, easy custom domain)

1. Open <https://pages.cloudflare.com/> and sign in.
2. Create a project, choose *Direct Upload*, upload the folder.
3. Each upload is a deployment; you can roll back to an earlier one.

Custom domains are supported on all three. Buy a domain from any registrar and
follow the host's DNS instructions; HTTPS is automatic.

---

## After publishing, check these eight things

1. Open the site on a phone. Arabic must read right to left and the menu button
   must open the navigation.
2. Open a built topic and step through the lesson with the arrow keys and with a
   swipe. One idea per slide, a progress bar, and the contents panel jumping to
   the right slide.
3. Pass the level 1 test with 5 of 6 or more. Level 2 must unlock on the same
   page and the level card must change to "مكتمل".
4. Pass the level 2 exam with 7 of 10. Level 3 must unlock, and the worked
   example must step through its calculation one line at a time.
5. Write two lines in the level 3 decision box and press the button. The topic
   must reach 100%, and reloading must keep it. Progress lives in the visitor's
   own browser, so it does not travel between devices.
6. Open `board.html`. Every number must match what you just did: levels passed,
   best score per level, wrong answers grouped by concept, next step.
7. Open `shelf.html`, search a title, then filter by specialty. Every row must
   carry the note that the book is in the personal library and not downloadable.
   No row may link anywhere.
8. Open a reference page and press a link. It must go to the publisher or agency
   (fao.org, usbr.gov, fhwa.dot.gov, archive.org), never to a file on your own
   site.

---

## What this build does not include

| Missing | What it would need |
| --- | --- |
| Accounts, paid courses, certificates | a server or a course platform, and a payment provider |
| Video lessons | a video host (unlisted YouTube, Vimeo); the site embeds a player per topic |
| Site-wide analytics | a privacy-respecting counter, added in one script tag |
| Content editing without code | a small admin tool, or a move to a headless CMS |
| Search at hundreds of topics | a prebuilt index file instead of the in-browser index |
| Chapter lists inside our volumes | the volume PDFs; the lists are transcribed from their own tables of contents, never guessed |

None of these change the content model: topics, references and progress stay
three separate objects.

---

## ملخص عربي سريع

1. افتح مجلد `platform` واسحب محتواه إلى <https://app.netlify.com/drop>. يظهر رابط فورًا.
2. أنشئ حسابًا مجانيًا لتحتفظ بالموقع وتغيّر اسم الموقع.
3. لتغيير اسم المنصة: عدّل `data/brand.js` فقط، فأربع قيم تحكم الاسم في كل الصفحات.
4. لا ترفع أي ملف كتاب إلى المجلد. المراجع تُذكر بالعنوان والمؤلف والرابط، والملفات تبقى على مصدرها.
5. بعد النشر، جرّب الموقع على الهاتف: العربية من اليمين إلى اليسار، والشرائح تتقلب بالأسهم وبالسحب، والمستويات تُفتح بالاجتياز، ولوحة التقييمات تعرض ما فعلته فعلًا.
6. لا يوجد في المجلد أي ملف كتاب ولا أي رابط لنسخة. فهرس مكتبتك في `data/shelf.js` بيانات فقط، ويُعاد توليده من ملف الفهرس ولا يُحرَّر يدويًا.

GitHub Pages مناسب إن أردت سجل تعديلات؛ Cloudflare Pages مناسب للنطاق الخاص والسرعة. الثلاثة مجانية للاستخدام الشخصي أو التعليمي.
