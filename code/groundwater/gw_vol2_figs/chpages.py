import sys, pymupdf
import vbuild
pdf = sys.argv[1] if len(sys.argv)>1 else "v_raw2.pdf"
d = pymupdf.open(pdf)
p = vbuild.measure(pdf)
total = d.page_count
back_start = total + 1
for i in range(total - 1, -1, -1):
    if "ملحق أ" in d[i].get_text():
        back_start = i + 1
        break
starts = {}
for k,v in p.items():
    if k.startswith("CH") and k[2:].isdigit():
        starts[int(k[2:])]=v
ns = sorted(starts)
for i,n in enumerate(ns):
    end = starts[ns[i+1]]-1 if i+1<len(ns) else back_start-1
    print("ch%02d  start %3d  end %3d  pages %3d" % (n, starts[n], end, end-starts[n]+1))
print("back matter:", back_start, "-", total, "=", total-back_start+1, "pp | total", total)
