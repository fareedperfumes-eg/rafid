# -*- coding: utf-8 -*-
import re,html,os
def dump(htmlpath,outdir):
    s=open(htmlpath,encoding='utf-8').read()
    s=re.sub(r'<style.*?</style>','',s,flags=re.S)
    s=re.sub(r'<sup>(.*?)</sup>',lambda m:'^('+re.sub(r'<[^>]+>','',m.group(1))+')',s,flags=re.S)
    s=re.sub(r'<sub>(.*?)</sub>',lambda m:'_('+re.sub(r'<[^>]+>','',m.group(1))+')',s,flags=re.S)
    s=re.sub(r'</(p|div|h1|h2|h3|li|tr|td|th|table)>','\n',s)
    s=re.sub(r'<br\s*/?>','\n',s)
    s=re.sub(r'<[^>]+>','',s)
    s=html.unescape(s)
    s=s.translate(dict.fromkeys([0x202a,0x202b,0x202c,0x2066,0x2067,0x2068,0x2069,0x200e,0x200f]))
    lines=[re.sub(r'\s+',' ',l).strip() for l in s.split('\n')]
    lines=[l for l in lines if l]
    os.makedirs(outdir,exist_ok=True)
    open(os.path.join(outdir,'volume.txt'),'w',encoding='utf-8').write('\n'.join(lines))
    return len(lines)
for v in ['g0','ir','cl','dm']:
    print(v,dump(f'/tmp/build/{v}/{v}.html',f'/tmp/audit/txt-{v}'),'lines')
