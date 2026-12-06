#!/usr/bin/env python3
"""Coverage gate: every checker must report what it SAW, not only what it found.

For each volume it prints: check / saw / expected / how expected was counted.
Exit 1 if a check saw zero while the independent count says there should be
more than zero. That is the "checker looked at nothing and called it clean"
failure this gate exists to stop.
"""
import glob, os, re, sys, json

def vol_dirs():
    return sorted(d for d in glob.glob("/downloads/v[1-9]") if os.path.isdir(d))

def chapters(v):
    """Every chapter file, including reference chapters; classification happens after counting."""
    return sorted(glob.glob(f"{v}/ch/*.txt"))

EXEMPT = {"86_cm", "87_sr", "88_dec", "89_app", "89_aud", "90_gloss", "91_refs",
          "92_bridge", "93_colophon"}

def row(v):
    chs = chapters(v)
    teaching = [f for f in chs if os.path.basename(f)[:-4] not in EXEMPT]
    exempt = len(chs) - len(teaching)
    refs = 0; withfig = 0
    for f in chs:
        t = open(f, encoding="utf-8").read()
        n = len(re.findall(r"\[\[fig:", t))
        refs += n
        withfig += 1 if n else 0
    name = os.path.basename(v); html_path = f"{v}/vol{name[1]}.html"
    svg = img = 0
    if os.path.exists(html_path):
        h = open(html_path, encoding="utf-8").read()
        svg = h.count("<svg"); img = h.count("<img")
    tw = sum(1 for f in teaching if "[[fig:" in open(f, encoding="utf-8").read())
    return {
        "teaching_chapters_with_figure": (tw, len(teaching), "teaching chapters carrying [[fig:]] vs teaching chapters"),
        "teaching_chapters": (len(teaching), len(teaching), "teaching chapters found (exempt: %d)" % exempt),
        "exempt_chapters": (exempt, exempt, "reference chapters excluded by name"),
        "figures_in_book": (svg + img, refs + 1, "svg+img in HTML vs [[fig:]] refs + 1 cover"),
    }

def main():
    dirs = sys.argv[1:] or vol_dirs()
    fails = []
    for v in dirs:
        v = v.rstrip("/")
        for name, (saw, exp, how) in row(v).items():
            flag = "FAIL" if (saw == 0 and exp > 0) else ("WARN" if saw < exp else "ok")
            print(f"{os.path.basename(v):4s} {name:22s} saw={saw:<4d} expected={exp:<4d} {flag:4s} ({how})")
            if flag == "FAIL":
                fails.append((v, name, saw, exp))
    if fails:
        print("\nCOVERAGE FAILED: a check saw nothing while the count says there is something")
        for f in fails:
            print("  ", f)
        sys.exit(1)
    print("\ncoverage ok")

if __name__ == "__main__":
    main()
