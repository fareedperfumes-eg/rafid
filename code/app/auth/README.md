# Accounts (M1)

Registration, sign-in, session, profile and the student dashboard shell, as the
first slice of the LMS the reference prompt describes.

## What is here

| File | What it does |
|---|---|
| `auth.js` | the account core: no DOM, takes a storage adapter and a clock, returns the API |
| `tests/auth.test.js` | 19 unit tests, `node --test code/app/auth/tests/auth.test.js`, no packages |
| `tests/browser.js` | 30 browser tests that drive `account.html` by clicking and typing, including the achievement paper's download |

The screen lives at `account.html` with `assets/js/pages-account.js`. The account
logic never touches the page; the page never hashes anything.

## The store adapter is the seam

```js
var auth = RafidAuth.create({ store: RafidAuth.localStore("rafid.auth.v1") });
```

`store` needs `read(key)` and `write(key, value)`, both async. Today that is
`localStorage`; when a server exists, a `serverStore()` with the same two methods
replaces it and nothing above changes. The tests run the same core against
`memoryStore()`.

## What the form asks for, and what is required

| Field | Rule |
|---|---|
| name | required, 2 to 80 characters |
| birth year | required, 1940 to 2015; the age is computed from it and never stored, so the two cannot disagree |
| phone | required, Egyptian mobile: `01[0125]` plus 8 digits, accepted as `+20`, `0020` or `01...`, stored as `01XXXXXXXXX` |
| email | required, one per account, compared without letter case |
| university | required: it is part of the identity the achievement paper prints |
| faculty | required, for the same reason |
| study year | required, 1 to 7 |
| specialty | **optional**. A preparatory or first year may not have declared one, and forcing a value would put invented data on a certificate. An empty specialty prints as "غير مذكور" |
| password | required, at least 8 characters with a letter and a digit |

`emailVerified` is always `false`. There is no server to send a verification
message, so there is no verify button: the page shows the unverified state and
says what it waits for.

## What the code does about passwords

- PBKDF2-SHA256, 210,000 iterations (the OWASP 2023 floor), 16-byte random salt
  per account, 256-bit derived key, constant-time comparison.
- A plain password is never written anywhere: the browser test reads the stored
  record and asserts the password is not in it.
- Eight wrong tries on one email lock it for fifteen minutes.
- The session is a random 32-byte token with a seven-day expiry, stored beside
  the users; `current()` expires it on read.
- An unknown email and a wrong password give the same error, so the form does
  not reveal which accounts exist.
- The first account created on a device is the admin, and `listUsers()` refuses
  anyone else. That rule exists because the device is the whole database; a
  server adapter replaces it with a role column.

## What this is not, and the page says so

There is no server. The database is the device, so nothing outside the browser
can refuse a request, and anyone with the device can read the file. The
achievement paper is drawn on the device for the same reason, from the account
and the pass record, and it says on its face that no outside body issued it and
none can verify it. The form
carries that sentence above it in both languages. M2 (server) is a decision for
the owner, not for this module.

## When the paper exists: a finished level, not one lucky attempt

A pass record alone is not enough. `RafidCertificate.build()` also takes
`chapters`: every chapter the spine level holds, with `complete` read from the
progress record (`App.topicComplete`, all three of that chapter's levels). The
paper is refused when any chapter is unfinished, and the refusal names it:

- `NO_CHAPTERS` when the level holds no written chapter, so there is nothing to
  certify;
- `INCOMPLETE` when a chapter is not done; the card lists the level's chapters,
  marks the unfinished ones, and offers the level, not the export button.

The page rebuilds the paper from the same input when the button is pressed, so a
stale screen cannot produce a paper the data no longer supports. Chapter badges
on the achievements page read the same record, so a badge and a paper cannot
disagree about what is finished.

## Dates on the paper

A date a stranger reads is written with its month name: `٤ ديسمبر ٢٠٢٦` on the
Arabic paper, `4 December 2026` on the English one. `4/12/2026` is 12 April to
half the world, and the pass date is the fact a reader checks. `dayOf()` is
exported and the printable HTML sheet uses it too, so the image and the PDF
cannot write the same date two ways.

## Moving progress between devices (code/app/transfer)

`RafidTransfer` makes a code on one device and reads it on another. It is a
transfer, not a sync: one direction, at the moment of the move, and an import
replaces what the other device had (the page shows what will be erased and
offers Cancel). The payload (name, level records, progress record) is encrypted
with AES-GCM under a key derived (PBKDF2, 200,000 rounds) from a phrase the
student types, minimum 6 characters. The phrase keeps the code from being read
at a glance; it is not a defence against hard guessing, and the page says so.
A wrong phrase and a damaged code both open nothing.
