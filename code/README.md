# Project code

Build code, generators and checkers for the content projects that feed the
platform. The platform itself is at the repository root; this folder holds the
pipeline that produced the written material, kept here so it survives a lost
working machine.

Each project is stored exactly as delivered. Nothing is restyled or reorganised,
because the generators read their own folders by relative path.

| Project | Path | What it is | Files | Archive (sha256, first 16) | Date |
|---|---|---|---|---|---|
| Groundwater encyclopedia | `code/groundwater/` | Volume generators for the groundwater encyclopedia: per-volume builders, figure generation, the checkers (`exmpl_check.py`, `srcset.py`, `pagecheck.py`, `refcheck.py`, `fontcheck.py`) and the shared CSS. Volumes 1 to 4. | 168 | `c7c2e5e070f13563` | 2026-12-06 |
| Floods, volume 2 | `code/floods/` | Generator, templates, gates and checkers for flood volume 2 (`v2/`), plus the PDF step. Final delivery: all 19 figures translated to Arabic and checked by eye, 129 pages, every gate green. | 60 | `ef3892f3ba938a55` | 2026-12-06 |
| Desalination | `code/desalination/` | Five volumes (`v1` to `v5`), the `toolkit/` of checkers (`refcheck`, `glyphcheck`, `dircheck`, `arith_audit`, `coverage`, `fingerprint`, `verify_stamp`, `nums`, `freshness`, `svgcheck`, `unisolated_scan`, `dash_ref_check`) and `master/`. | 224 | `bd0e53bcc7cb61bb` | 2026-12-06 |
| Drinking water | `code/drinking-water/` | Volumes 1 to 4: chapter sources in `v*/ch/`, the builders (`conv.py`, `figkit.py`, `svgkit.py`, `mkfigs1.py`), the figures and the built pages and PDFs. Delivered in three archives. | 128 | `a1a257b1a27c0498`, `f10b880f1733db3c`, `4ffb8360b8680dc7` | 2026-12-06 |
| Ten-domain encyclopedia (master tree) | `code/ten-domain/` | The master encyclopedia tree: `build/` (generators, templates, gates) and `audit/` (the checkers). Code and gates only, no built output. | 162 | `4c2e126004a1fe9c` | 2026-12-06 |
| Exam engine and question bank | `code/exam-engine/` | The bank and exam engine as it was wired into the platform: `engine-v1/` (the original code), `patches/` (the five patches that took it onto the site), `wired/` (the files as they landed), `final/` (the four patches applied on top, with their messages) and `harness/` (the browser-driven test steps). | 61 | `9e17da687cda8b13` | 2026-12-06 |
| Video generator (Rafid) | `code/video-generator/` | The episode renderer: the drawing engine after the text fix, with the episode folders. | 11 | `292353d810c703a0` | 2026-12-06 |
| Library and search module | `code/library-search/` | The library and site-search module, as delivered by the library agent. | 10 | `9455bd17bfc0df68` | 2026-12-06 |

**`code/ten-domain/` is a working state, not a finished release.** As delivered on
2026-12-06, G0 holds 16 written chapters across 79 pages, and two gates are still
incomplete: the index gate reports 161 of 162 and the numbers gate 106 of 162.

**Eight projects, 824 files** (plus this README, 825). The counts are the files
actually tracked under each path, and the table above adds up to the total.

The platform's own modules sit beside them under `code/app/`: accounts (4 files),
the track gate and its access machine (4), and the achievement paper (2). That is
10 more, so `code/` holds **835 files** in all.

## Chapter text

Chapter text is the part that is expensive to lose, so it lives in the repository too.

- Floods: `content/floods/` (67 files), from the sources archive `vol2_sources`
  (sha256 `65ed7c62128c08d1`).
- Desalination: inside `code/desalination/v1..v5/ch/`. They stay there rather than in
  `content/` because each volume's `build.py` reads `{ROOT}/ch/[0-9][0-9]*.txt` by
  relative path; moving them would break the generator.
- Drinking water: `code/drinking-water/v*/ch/`, same reason.
- Groundwater and the ten-domain tree: the chapter sources travel with their
  generators inside `code/`.

## Keeping the newest copy

Every project arrives in several deliveries. The fingerprint in the table above is
the archive that is actually in the tree. When a newer archive arrives, replace the
folder wholesale rather than merging, then update the fingerprint and the date in
the same commit, so the table never describes a version that is no longer here.

## Running a project

Every project is plain Python 3 with no third-party packages beyond what its own
README names. Each folder's own README is the authoritative instruction.

The checkers are run from the project root, for example `python3 toolkit/refcheck.py`
inside `code/desalination/`.

## The exam indexes are generated

`data/exam-index.js` and `data/bank-index.js` at the repository root are build
output, not source. Regenerate them after any chapter edit:

```
node tools/build-exam-index.js
```

The generator reads every `data/topic-*.js` and `data/drills.js` and rewrites both
index files. Committing a stale index means the bank and exam pages serve fewer
questions than the chapters contain.
