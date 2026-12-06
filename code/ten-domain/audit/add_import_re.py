import subprocess

for f in ('/tmp/build/ir/ch5.py', '/tmp/build/cl/ch5.py', '/tmp/build/dm/ch5.py', '/tmp/build/g0/ch17.py'):
    s = open(f, encoding='utf-8').read()
    if '\nimport re' not in s:
        s = s.replace('import json', 'import json\nimport re', 1)
        open(f, 'w', encoding='utf-8').write(s)
        print(f, 'import re added')
    else:
        print(f, 'has import re')
print(subprocess.run(['python3', '-c', 'import ast,sys;ast.parse(open("/tmp/build/cl/ch5.py").read())'],
                     capture_output=True, text=True).stderr[:200])
