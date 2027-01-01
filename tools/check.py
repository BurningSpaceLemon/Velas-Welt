from pathlib import Path
import json,re,hashlib,sys,subprocess
from PIL import Image
def check():
    m=json.loads(Path('library/manifest.json').read_bytes())
    files={'index.html','library/manifest.json','web/start.js','web/style.css','web/view.html','web/view.js'}
    queue=[]
    for e in m['editors'].values():queue.extend([e['path'],*e.get('data',[])])
    while queue:
        path=queue.pop()
        if path in files:continue
        if not re.fullmatch(r'(?:library|editors)/[a-zA-Z0-9_/-]+[.](?:json|html|png|webp|jpeg|gif)',path):raise ValueError(path)
        p=Path(path)
        b=p.read_bytes()
        if hashlib.sha256(b).hexdigest()!=p.stem: raise ValueError(path)
        if p.suffix in ('.html','.json'):
            text=b.decode()
            if re.search(r'zeitkapsel|setcard|github_pat_|gh[pousr]_[A-Za-z0-9]{20}|sk-proj-|BEGIN PRIVATE KEY|Bearer [A-Za-z0-9]{16}|data:image/\w+;base64,',text,re.I):raise ValueError(path)
            queue.extend(re.findall(r'\.\./\.\./(library/(?:sprites|models|metadata)/[a-zA-Z0-9_/-]+\.\w+)',text))
        else:
            with Image.open(p) as im:im.verify()
        files.add(path)
    lib=json.loads(Path(m['editors']['world']['catalog']).read_bytes())
    for o in lib['objects']:
        for t in (o['static'],*o['tracks'].values()):
            with Image.open(t['src'][6:]) as a, Image.open(t['depth'][6:]) as d:
                assert a.size==d.size,o['id']
                assert {f['angle'] for f in t['frames']}=={45,135,225,315},o['id']
                for f in t['frames']:
                    x,y,w,h=f['rect']
                    assert len(f['anchor'])==2 and min(x,y)>=0 and x+w<=a.width and y+h<=a.height,o['id']
    sizes=[Path(p).stat().st_size for p in files]
    assert max(sizes)<104857600 and sum(sizes)<990000000
    print(m['counts'],len(files),sum(sizes),max(sizes))
    if '--stage' in sys.argv:
        subprocess.run(['git','add','-f','--pathspec-from-file=-'],input='\n'.join(sorted(files)).encode(),check=True)
if __name__=='__main__':check()
