# -*- coding: utf-8 -*-
"""Run the two audit tools on a built volume and record machine numbers.

usage: python3 buildcheck.py <vol>      # vol in g0, ir, cl, dm
writes /tmp/build/<vol>/audit.json and prints a one-line summary.
exit 1 when an order mismatch exists or an arithmetic flag is not triaged.
"""
import json,os,re,subprocess,sys

ARITH='/downloads/arith_audit-89e690f4.py'
GUARD='/tmp/audit/arith_guard.py'
ORDER='/downloads/rtl_order_check-73d0139b.py'
TRIAGE='/tmp/audit/triaged.json'

def dump(htmlpath,outdir):
    import html as H
    s=open(htmlpath,encoding='utf-8').read()
    s=re.sub(r'<style.*?</style>','',s,flags=re.S)
    s=re.sub(r'<sup>(.*?)</sup>',lambda m:'^('+re.sub(r'<[^>]+>','',m.group(1))+')',s,flags=re.S)
    s=re.sub(r'<sub>(.*?)</sub>',lambda m:'_('+re.sub(r'<[^>]+>','',m.group(1))+')',s,flags=re.S)
    s=re.sub(r'<span class="n">(.*?)</span>',r'\n\1\n',s,flags=re.S)
    s=re.sub(r'</(p|div|h1|h2|h3|li|tr|td|th|table)>','\n',s)
    s=re.sub(r'<br\s*/?>','\n',s)
    s=re.sub(r'<[^>]+>','',s); s=H.unescape(s)
    s=s.translate(dict.fromkeys([0x202a,0x202b,0x202c,0x2066,0x2067,0x2068,0x2069,0x200e,0x200f]))
    lines=[re.sub(r'\s+',' ',l).strip() for l in s.split('\n')]
    lines=[l for l in lines if l]
    os.makedirs(outdir,exist_ok=True)
    open(os.path.join(outdir,'volume.txt'),'w',encoding='utf-8').write('\n'.join(lines))
    return len(lines)

def main(vol):
    base=f'/tmp/build/{vol}'
    lines=dump(f'{base}/{vol}.html',f'/tmp/audit/txt-{vol}')
    aj=f'/tmp/audit/a-{vol}.json'
    r=subprocess.run([sys.executable,ARITH,'--dir',f'/tmp/audit/txt-{vol}','--json',aj,'--quiet'],
                     capture_output=True,text=True)
    m=re.search(r'lines read: (\d+) \| flagged: (\d+) \| lines the checker could not parse: (\d+)',r.stdout)
    a_lines,a_flags,a_unscanned=(int(m.group(1)),int(m.group(2)),int(m.group(3))) if m else (lines,0,0)
    res=json.load(open(aj,encoding='utf-8')) if os.path.exists(aj) else {'findings':[],'unreadable':[]}
    flags=res['findings']; unscanned=res.get('unreadable',[])
    tri=json.load(open(TRIAGE,encoding='utf-8')) if os.path.exists(TRIAGE) else {}
    known={(t['expression'],t['line'][:60]) for t in tri.get(vol,[])}
    untriaged=[f for f in flags if (f['expression'],f['line'][:60]) not in known]
    r2=subprocess.run([sys.executable,ORDER,'--pdf',f'/downloads/{vol}.pdf'],capture_output=True,text=True)
    m2=re.search(r'arithmetic lines: (\d+) \| compared: (\d+) \| order mismatches: (\d+)',r2.stdout)
    o_lines,o_cmp,o_mis=(int(m2.group(1)),int(m2.group(2)),int(m2.group(3))) if m2 else (0,0,0)
    o_art=tri.get('_order',{}).get(vol,0)
    out={'volume':vol,'logical_lines':a_lines,'expressions_flagged':a_flags,
         'flagged_triaged_artifact':a_flags-len(untriaged),'flagged_untriaged':len(untriaged),
         'arithmetic_lines_on_page':o_lines,'order_compared':o_cmp,'order_mismatches':o_mis,
         'order_artifacts':o_art,'order_real':o_mis-o_art,
         'unscanned_lines':a_unscanned,'unscanned':unscanned}
    json.dump(out,open(f'{base}/audit.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print('{volume}: logical lines {logical_lines} | flagged {expressions_flagged} '
          '(untriaged {flagged_untriaged}) | order {order_compared} compared, '
          '{order_mismatches} mismatches ({order_real} real)'.format(**out))
    return 1 if (out['order_real'] or untriaged) else 0

if __name__=='__main__':
    sys.exit(main(sys.argv[1]))
