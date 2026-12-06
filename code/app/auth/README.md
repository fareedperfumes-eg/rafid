# Accounts (M1)

Registration, sign-in, session, profile and the student dashboard shell, as the
first slice of the LMS the reference prompt describes.

## What is here

| File | What it does |
|---|---|
| `auth.js` | the account core: no DOM, takes a storage adapter and a clock, returns the API |
| `tests/auth.test.js` | 17 unit tests, `node --test code/app/auth/tests/auth.test.js`, no packages |
| `tests/browser.js` | 15 browser tests that drive `account.html` by clicking and typing |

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
can refuse a request, and anyone with the device can read the file. The form
carries that sentence above it in both languages. M2 (server) is a decision for
the owner, not for this module.
