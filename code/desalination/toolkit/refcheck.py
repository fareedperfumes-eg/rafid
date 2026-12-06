"""Fail-closed source audit. Exempt only explicitly delimited bibliographies.
No exemption is based on a line starting with a bullet or table delimiter.
"""
import pathlib,re,sys,argparse,json
CODE=re.compile(r'\bV(\d)-SR-(\d{3})\b')
# Candidate detectors are deliberately reported as candidates, not proof of identity.
YEAR=re.compile(r'\b[A-Z][A-Za-zÀ-ž\-/&., ]{1,100}\s*\((?:19|20)\d{2}[a-z]?\)|\([A-Z][^()\n]{0,90},\s*(?:19|20)\d{2}[a-z]?\)|\b[A-Z][A-Za-z-]+\s+et\s+al\.,?\s*(?:19|20)\d{2}')
STANDARD=re.compile(r'^(?:ISO|ASTM|EN|IEC|CFR|OSHA)\b')

def teaching_file(p):
 return bool(re.match(r'@chapter\s+\d+\s*\|',p.read_text().splitlines()[0]))

def split_scopes(text):
 """Return body lines and explicit refs-block lines. Bullet/table lines remain body."""
 body=[]; refs=[]; inside=False
 for n,line in enumerate(text.splitlines(),1):
  if line.strip()=='[[refs]]':
   if inside: raise RuntimeError('nested bibliography block')
   inside=True;continue
  if line.strip()=='[[/refs]]':
   if not inside: raise RuntimeError('unmatched bibliography close')
   inside=False;continue
  (refs if inside else body).append((n,line))
 if inside:raise RuntimeError('unclosed bibliography block')
 return body,refs

def check(vol,n,doc_path=None):
 root=pathlib.Path(vol); files=sorted((root/'ch').glob('*.txt')); sr=root/'ch/87_sr.txt'
 if not sr.exists():raise RuntimeError('REFCHECK FAILED: source register absent')
 rows=[]
 for ln,line in enumerate(sr.read_text().splitlines(),1):
  if line.lstrip().startswith('|'):
   cells=line.strip().strip('|').split('|');m=CODE.search(cells[0])
   if m:rows.append(m.group())
 if not rows:raise RuntimeError('REFCHECK FAILED: zero register rows parsed')
 defined=set(rows); problems=[]; cited=set(); body_count=ref_count=0; candidates=[]; rawrefs=[]
 for p in files:
  if p==sr:continue
  t=p.read_text();body,refs=split_scopes(t)
  # Reference appendices are explicitly identified by file, not line formatting.
  appendix=p.name=='91_refs.txt' or (n==4 and p.name=='09.txt')
  for ln,line in body:
   if not appendix:
    body_count+=1
    cited.update(m.group() for m in CODE.finditer(line))
    for m in YEAR.finditer(re.sub('<[^>]+>','',line)):
     if not STANDARD.match(m.group().strip()):candidates.append((p.name,ln,m.group().strip()))
  if teaching_file(p) and not appendix:
   for ln,line in refs:
    if not line.strip():continue
    ref_count+=1
    # Only a generated list of codes is valid here. Raw bibliographic prose fails.
    rest=CODE.sub('',re.sub('<[^>]+>','',line))
    rest=re.sub(r'[\[\]·،,;؛.\s-]|مراجع هذا الفصل:','',rest)
    if rest:rawrefs.append((p.name,ln))
    cited.update(m.group() for m in CODE.finditer(line))
 duplicates=sorted(c for c in defined if rows.count(c)>1)
 unused=sorted(defined-cited);missing=sorted(cited-defined)
 if duplicates:problems.append('duplicate codes: '+str(duplicates))
 if missing:problems.append('undefined codes: '+str(missing))
 if unused:problems.append('unused register rows: '+str(unused))
 if rawrefs:problems.append('chapter bibliography not generated from register: '+str(rawrefs))
 if candidates:problems.append('author-year candidates requiring review: '+str(candidates))
 if doc_path:
  if not pathlib.Path(doc_path).exists():problems.append('assembled HTML absent')
  elif '؟؟' in pathlib.Path(doc_path).read_text():problems.append('unresolved cross-reference in assembled HTML')
 print('refcheck v%d: files=%d register_rows=%d distinct=%d body_lines=%d refs_lines=%d cited=%d missing=%d unused=%d duplicates=%d author_year_candidates=%d raw_refs=%d'%(n,len(files),len(rows),len(defined),body_count,ref_count,len(cited),len(missing),len(unused),len(duplicates),len(candidates),len(rawrefs)))
 if problems:raise RuntimeError('REFCHECK FAILED: '+' | '.join(problems))
 print('refcheck: clean');return True

if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--vol',required=True);ap.add_argument('--n',type=int,required=True);ap.add_argument('--doc');a=ap.parse_args()
 try:check(a.vol,a.n,a.doc)
 except RuntimeError as e:print(e);sys.exit(1)
