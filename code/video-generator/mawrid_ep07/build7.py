# -*- coding: utf-8 -*-
import json, os, subprocess, sys, wave, array
P = "/downloads/mawrid_ep07"
sys.path.insert(0, P)
import render7 as R
ORDER = ["s%d" % i for i in range(1, 13)]
LEAD = {"s1": 0.55, "s12": 0.35}
TAIL = {"s1": 0.35, "s12": 1.80}
FPS = 25
GAIN = "volume=-1.6dB"
AUD = json.load(open(P + "/durations.json"))

def durs():
    return {k: round(AUD[k] + LEAD.get(k, 0.25) + TAIL.get(k, 0.35), 3) for k in ORDER}

def render_scene(k):
    D = durs()[k]
    n = int(round(D * FPS))
    seg = "%s/seg_%s.mp4" % (P, k)
    cmd = ["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24",
           "-s","1280x720","-r",str(FPS),"-i","-","-c:v","libx264","-preset","veryfast",
           "-crf","20","-pix_fmt","yuv420p","-an",seg]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    fn = R.SCENES[k]
    T_ACT = 12.6
    for i in range(n):
        t = (i / FPS) * T_ACT / max(6.0, D - 0.8)
        cv = R.Cv(1.0)
        fn(cv, t, D)
        pr.stdin.write(cv.img.convert("RGB").tobytes())
    pr.stdin.close(); pr.wait()
    print(k, "frames", n, "dur", D, "rc", pr.returncode, flush=True)

def build_audio():
    sr = 24000
    D = durs(); total = sum(D.values())
    buf = array.array("h", bytes(2 * int(total * sr) + 2))
    off = 0.0
    for k in ORDER:
        w = wave.open("%s/audio/%s.wav" % (P, k))
        assert w.getframerate() == sr and w.getnchannels() == 1, (k, w.getframerate(), w.getnchannels())
        data = array.array("h"); data.frombytes(w.readframes(w.getnframes())); w.close()
        start = int((off + LEAD.get(k, 0.25)) * sr)
        buf[start:start+len(data)] = data
        off += D[k]
    out = "%s/audio_full.wav" % P
    wo = wave.open(out, "wb"); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(sr)
    wo.writeframes(buf.tobytes()); wo.close()
    print("audio", round(total, 2), "s ->", out)

def concat():
    lst = P + "/segs.txt"
    with open(lst, "w") as f:
        for k in ORDER: f.write("file '%s/seg_%s.mp4'\n" % (P, k))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",lst,"-c","copy",P+"/video.mp4"], check=True)
    print("concat done")

def mux():
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",P+"/video.mp4","-i",P+"/audio_full.wav",
                    "-c:v","copy","-af",GAIN,"-c:a","aac","-b:a","160k","-shortest",P+"/mawrid_gw_ep07.mp4"], check=True)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",P+"/audio_full.wav","-af",GAIN,"-c:a","aac","-b:a","160k",P+"/mawrid_gw_ep07_audio.m4a"], check=True)
    print("mux done")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "durs":
        print(json.dumps(durs(), ensure_ascii=False))
    elif a[0] == "render":
        for k in a[1:]: render_scene(k)
    elif a[0] == "audio": build_audio()
    elif a[0] == "concat": concat()
    elif a[0] == "mux": mux()
