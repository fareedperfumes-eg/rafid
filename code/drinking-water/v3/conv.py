# -*- coding: utf-8 -*-
import re, html, json, os
LAT = re.compile(r"[A-Za-z0-9][A-Za-z0-9\-\+/&:'\.%²³°µ·=<>≥≤×±]*(?:[ ,]+[A-Za-z0-9][A-Za-z0-9\-\+/&:'\.%²³°µ·=<>≥≤×±]*)*\.?")
def bidi(s):
    # wrap latin runs in bdi; do not touch inside tags or html entities
    s = s.replace('&amp;','\x01A\x01').replace('&lt;','\x01L\x01').replace('&gt;','\x01G\x01').replace('&quot;','\x01Q\x01')
    parts = re.split(r'(<[^>]+>)', s)
    out=[]
    for p in parts:
        if p.startswith('<') and p.endswith('>'): out.append(p); continue
        out.append(LAT.sub(lambda m: '<bdi dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">'+m.group(0)+'</bdi>', p))
    r = ''.join(out)
    return r.replace('\x01A\x01','&amp;').replace('\x01L\x01','&lt;').replace('\x01G\x01','&gt;').replace('\x01Q\x01','&quot;')
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\[\[([A-Z0-9\-]+)\]\]', lambda m: '<bdi class="src" dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">['+m.group(1)+']</bdi>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\{\{(.+?)\}\}', lambda m: '<span class="m" dir="ltr">'+html.unescape(m.group(1)).replace('&','&amp;')+'</span>', s)
    return bidi(s)
BOX = {'info':'معلومة هندسية','site':'نصيحة مهندس الموقع','eq':'معادلة مهمة','ex':'مثال محلول','warn':'تحذير هندسي','mistake':'خطأ شائع','q':'سؤال مقابلة','egypt':'مثال مصري','research':'أحدث الأبحاث','health':'تنبيه صحة عامة','case':'حالة قرار المهندس'}
ROLE = {'J':'مبتدئ','S':'مهندس الموقع','D':'مهندس التصميم','R':'مراجع أول','X':'مراجعة متخصصة'}
class Ctx:
    def __init__(s, vol):
        s.vol=vol; s.eq=0; s.tb=0; s.fg=0; s.chno=0; s.figs=[]; s.tabs=[]; s.chs=[]; s.sec=0; s.ex=0
def render(path, ctx):
    L = open(path, encoding='utf-8').read().split('\n')
    H=[]; i=0; para=[]
    def flush():
        nonlocal para
        if para:
            H.append('<p>'+inline(' '.join(para))+'</p>'); para=[]
    while i < len(L):
        l = L[i].rstrip()
        i+=1
        if l.startswith('@ch '):
            flush()
            n,ar,en = (l[4:].split('|')+['',''])[:3]
            ctx.chno=int(n); ctx.eq=0; ctx.tb=0; ctx.fg=0; ctx.sec=0
            ctx.chs.append((ctx.chno,ar,en,[]))
            H.append(f'<section class="chap" id="ch{ctx.chno}"><div class="chtag">الفصل {ctx.chno}</div><h1 class="chtitle">{inline(ar)}</h1><div class="chen" dir="ltr">{html.escape(en)}</div>')
        elif l.startswith('@endch'):
            flush(); H.append('</section>')
        elif l.startswith('## '):
            flush(); ctx.sec+=1
            sid=f'c{ctx.chno}s{ctx.sec}'
            ctx.chs[-1][3].append((ctx.sec,l[3:],sid))
            H.append(f'<h2 id="{sid}"><span class="sn" dir="ltr">{ctx.chno}.{ctx.sec}</span> {inline(l[3:])}</h2>')
        elif l.startswith('### '):
            flush(); H.append('<h3>'+inline(l[4:])+'</h3>')
        elif l.startswith('- '):
            flush()
            items=[l[2:]]
            while i<len(L) and L[i].startswith('- '): items.append(L[i][2:]); i+=1
            H.append('<ul>'+''.join('<li>'+inline(x)+'</li>' for x in items)+'</ul>')
        elif l.startswith('+ '):
            flush()
            items=[l[2:]]
            while i<len(L) and L[i].startswith('+ '): items.append(L[i][2:]); i+=1
            H.append('<ol>'+''.join('<li>'+inline(x)+'</li>' for x in items)+'</ol>')
        elif l.startswith('@role '):
            flush(); k=l[6:].strip()
            H.append(f'<div class="role r{k}">{ROLE[k]}</div>')
        elif l.startswith('@box '):
            flush()
            kind,_,title = l[5:].partition('|')
            body=[]
            while L[i].strip()!='@end': body.append(L[i]); i+=1
            i+=1
            lab = BOX[kind]
            t = f': {inline(title)}' if title else ''
            if kind=='ex': ctx.ex+=1; lab=f'مثال محلول {ctx.chno}-{ctx.ex}'
            inner=[]; p=[]
            for b in body:
                if b.strip()=='' :
                    if p: inner.append('<p>'+inline(' '.join(p))+'</p>'); p=[]
                elif b.startswith('= '):
                    if p: inner.append('<p>'+inline(' '.join(p))+'</p>'); p=[]
                    inner.append('<div class="calc" dir="ltr">'+b[2:]+'</div>')
                elif b.startswith('- '):
                    if p: inner.append('<p>'+inline(' '.join(p))+'</p>'); p=[]
                    inner.append('<div class="bl">• '+inline(b[2:])+'</div>')
                else: p.append(b)
            if p: inner.append('<p>'+inline(' '.join(p))+'</p>')
            _id = (f' id="ex-{ctx.chno}-{ctx.ex}"' if kind=='ex' else '')
            H.append(f'<div class="box b-{kind}"{_id}><div class="bh">{lab}{t}</div>'+''.join(inner)+'</div>')
        elif l.startswith('@eq '):
            flush()
            name,_,rest = l[4:].partition('|'); nature,_,valid = rest.partition('|')
            expr=L[i]; i+=1
            body=[]
            while L[i].strip()!='@end': body.append(L[i]); i+=1
            i+=1
            ctx.eq+=1; num=f'{ctx.chno}.{ctx.eq}'
            bodyh=''.join(('<div class="calc" dir="ltr">'+b[2:]+'</div>') if b.startswith('= ') else ('<p>'+inline(b)+'</p>') for b in body if b.strip())
            H.append(f'<div class="eqbox"><div class="eqh"><b>{inline(name)}</b> <span class="nat">{inline(nature)}</span></div><div class="eqrow"><div class="expr" dir="ltr">{expr}</div><div class="eqn" dir="ltr">({num})</div></div><div class="eqt">'+bodyh+(f'<p class="valid"><b>حدود الصلاحية:</b> {inline(valid)}</p>' if valid else '')+'</div></div>')
        elif l.startswith('@table '):
            flush()
            cap=l[7:]; rows=[]
            while L[i].strip()!='@end': rows.append(L[i].split('|')); i+=1
            i+=1
            ctx.tb+=1; tid=f'T{ctx.chno}-{ctx.tb}'
            ctx.tabs.append((tid,cap,ctx.chno))
            h=''.join(f'<th>{inline(c)}</th>' for c in rows[0])
            b=''.join('<tr>'+''.join(f'<td>{inline(c)}</td>' for c in r)+'</tr>' for r in rows[1:])
            H.append(f'<div class="tcap" id="t{tid}"><b>جدول {tid.replace("T","")}</b> {inline(cap)}</div><table><tr>{h}</tr>{b}</table>')
        elif l.startswith('@fig '):
            flush()
            name,cap = l[5:].split('|',1)
            ctx.fg+=1; fid=f'{ctx.chno}-{ctx.fg}'
            ctx.figs.append((fid,cap,ctx.chno))
            import figs1, figkit
            if name in figs1.FIG:
                inner = figs1.FIG[name]()
            else:
                svg=open(f'/tmp/v3b/figs/{name}.svg',encoding='utf-8').read()
                svg=re.sub(r'<\?xml[^>]*\?>','',svg)
                inner = svg
            H.append(f'<div class="fig" id="f{fid}">{inner}<div class="fcap"><b>الشكل {fid}</b> {inline(cap)} <span class="fsrc">(رسم توضيحي أصلي)</span></div></div>')
        elif l.startswith('@frontier'):
            flush(); items=[]
            while L[i].strip()!='@end': items.append(L[i]); i+=1
            i+=1
            H.append('<div class="box b-research"><div class="bh">أحدث الأبحاث (Research Frontier)</div>'+''.join('<div class="rf"><b>'+inline(x.split('|')[0])+'</b> '+inline(x.split('|',1)[1])+'</div>' for x in items if '|' in x)+'</div>')
        elif l.startswith('@qa'):
            flush(); items=[]
            while L[i].strip()!='@end': items.append(L[i]); i+=1
            i+=1
            H.append('<h3>أسئلة المراجعة والحلول المختصرة</h3><ol class="qa">'+''.join('<li>'+inline(x.split('|')[0])+'<div class="ans"><b>الحل المختصر:</b> '+inline(x.split('|',1)[1])+'</div></li>' for x in items if '|' in x)+'</ol>')
        elif l.startswith('@raw'):
            flush(); body=[]
            while L[i].strip()!='@end': body.append(L[i]); i+=1
            i+=1; H.append('\n'.join(body))
        elif l.strip()=='' : flush()
        else: para.append(l)
    flush()
    return '\n'.join(H)
