import sys, json, hashlib
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(sys.argv[1])
dist = root / 'Hibiyasumi'
expected = {'使い方.txt','体験版.html'} | {'Hibiyasumi/'+x for x in (
  'manifest.json','content.js','popup.html','popup.js','settings.js','surface.js','worker.js',
  'glass.js','lake.svg','popup.css','icons/16.png','icons/32.png','icons/48.png','icons/128.png')}
assert {p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file()} == expected
manifest=json.loads((dist/'manifest.json').read_text(encoding='utf-8'))
assert manifest['permissions']==['storage']
assert manifest['manifest_version']==3
assert manifest['content_scripts'][0]['matches'] and '<all_urls>' not in str(manifest)
assert all((dist/p).read_bytes()==(Path('extension')/p).read_bytes() for p in [str(x.relative_to(dist)) for x in dist.rglob('*') if x.is_file()])
result = root/'Hibiyasumi.zip'
with ZipFile(result,'x',compression=ZIP_DEFLATED,compresslevel=9) as z:
 for name in sorted(expected):
  z.write(root/name,name)
with ZipFile(result) as z:
 assert set(z.namelist())==expected and z.testzip()==None
 assert all(z.read(n)==(root/n).read_bytes() for n in z.namelist())
print('ZIP verified',len(expected),result.stat().st_size,hashlib.sha256(result.read_bytes()).hexdigest())
