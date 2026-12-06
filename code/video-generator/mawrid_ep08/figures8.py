import sys, json
P="/downloads/mawrid_ep08"; sys.path.insert(0,P)
import render8 as R
DUR=json.load(open(P+"/durations.json"))
for k in ["s%d"%i for i in range(1,13)]:
    cv=R.Cv(2.0); R.SCENES[k](cv, 13.0, DUR[k]+0.6); cv.img.convert("RGB").save("%s/figures/%s.png"%(P,k))
print("figs ok")
