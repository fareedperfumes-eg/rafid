# Volume 3 — literature reconnaissance (2026-12-06, 03:03 Cairo)

Volume 3 topics are operational/practice topics: plant operation, performance monitoring, fouling, CIP, autopsy, troubleshooting, control, P&ID, maintenance, EHS.

## What the searches show
Searched Crossref (bibliographic + container-title bias to Membranes/Water) and MDPI direct pages. Result: the open-access journal literature for these ten topics is thin and skewed:
- Fouling/biofouling: good OA coverage (MDPI Membranes, Water).
- Autopsy: one OA study (Water 11(6):1116) plus an SSRN preprint.
- Operation experience, troubleshooting, SCADA, P&ID, EHS: the core literature is in closed journals (Desalination/Elsevier) or in standards and vendor documents, not in OA papers.
- Maintenance/reliability: one closed Desalination paper on RBD vs Markov (abstract only); one OA pipeline RCM paper (Water 15(24):4283).

## Read in full so far (boxes written)
- ch03: Membranes 12(12):1271 (biofouling review); Membranes 14(9):185 (online flow cytometry).
- ch05: Water 11(6):1116 (autopsy, UPW).
- ch09: Water 15(24):4283 (RCM pipelines); Desalination 2013 RBD vs Markov = abstract only, tagged (يتطلب تحققاً).
- Fetched but judged off-topic: Membranes 11(10):16 (PVDF/TiO2 UF), Membranes 14(12):251 (submerged UF), Membranes 12(3):253 (hemodialysis), Membranes 11(10):781 (403).

## Still to do for Volume 3
1. Boxes for ch01, ch02, ch04, ch06, ch07, ch08, ch10. Search precisely per topic, accept 2 where OA is thin, declare it in the State of the Art chapter.
2. Chapter 11 file (ch/11.txt) = State of the Art and Research Gaps, 8 sections.
3. Parts: ch/86_cm.txt, ch/87_sr.txt, ch/89_aud.txt; wire in assemble.py with PREF dec E, sr F, cm G, aud H, app P, gloss A, refs B, bridge C, colo D; ORDER dec,sr,cm,aud,app,gloss,refs,bridge,colo; the sp loop must use PREF.get(k,"R").
4. Split ch/91_refs.txt into 5 sections.
5. Build, copy qa.py from v1, inspect, deliver.

## Lessons carried from v1/v2
- Every [[table:]] needs [[/table]] or build.py raises IndexError.
- .box.note{display:inline-block;width:100%} prevents a 2-line spill page at chapter ends.
- MDPI URLs: https://www.mdpi.com/<issn>/<vol>/<issue>/<article> with ints (strip leading zeros). doi.org fetches return NO_CONTENT.
- Some MDPI articles return CRAWL_HTTP_403; skip them, do not retry more than twice.
