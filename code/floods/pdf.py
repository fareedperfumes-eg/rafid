import json, subprocess, time, sys, os, urllib.request, websocket, base64

def cdp_print(html_path, pdf_path, footer_html=None, header_html=None, margin=(18,18,22,20)):
    chrome = subprocess.Popen(["google-chrome","--headless=new","--disable-gpu","--no-sandbox",
        "--remote-debugging-port=9223","--hide-scrollbars","--allow-file-access-from-files","about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ws_url=None
        for _ in range(80):
            try:
                data=json.load(urllib.request.urlopen("http://127.0.0.1:9223/json/list"))
                for t in data:
                    if t.get("type")=="page":
                        ws_url=t["webSocketDebuggerUrl"]; break
                if ws_url: break
            except Exception: pass
            time.sleep(0.25)
        if not ws_url: raise RuntimeError("no target")
        ws=websocket.create_connection(ws_url, timeout=60)
        mid=[0]
        def send(method, params=None):
            mid[0]+=1
            ws.send(json.dumps({"id":mid[0],"method":method,"params":params or {}}))
            while True:
                msg=json.loads(ws.recv())
                if msg.get("id")==mid[0]:
                    if "error" in msg: raise RuntimeError(msg["error"])
                    return msg.get("result",{})
        send("Page.enable")
        send("Page.navigate",{"url":"file://"+html_path})
        time.sleep(3)
        params={"printBackground":True,"preferCSSPageSize":True,
                "displayHeaderFooter":bool(footer_html or header_html),
                "marginTop":margin[0]/25.4,"marginBottom":margin[2]/25.4,
                "marginLeft":margin[1]/25.4,"marginRight":margin[3]/25.4,
                "paperWidth":8.27,"paperHeight":11.69}
        if header_html: params["headerTemplate"]=header_html
        if footer_html: params["footerTemplate"]=footer_html
        res=send("Page.printToPDF",params)
        open(pdf_path,"wb").write(base64.b64decode(res["data"]))
        ws.close()
    finally:
        chrome.terminate()
        try: chrome.wait(timeout=5)
        except Exception: chrome.kill()

if __name__=="__main__":
    footer = """<div style="width:100%;font-family:'Noto Naskh Arabic';font-size:8pt;color:#5b6b78;padding:0 16mm;display:flex;justify-content:space-between;direction:rtl;">
    <span>الموسوعة الهندسية الشاملة للسيول · المرحلة الأولى</span><span class="pageNumber"></span><span>/</span><span class="totalPages"></span></div>"""
    cdp_print("/tmp/enc/test.html","/tmp/enc/test.pdf",footer_html=footer)
    print("done", os.path.getsize("/tmp/enc/test.pdf"))
