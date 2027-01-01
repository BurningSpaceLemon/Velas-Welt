from build import *
import zipfile,tempfile,shutil
from PIL import Image
from collections import Counter

def project(folder):
    archive=zipfile.ZipFile(folder/'Velas-Welt_V004.zip')
    root='Velas-Welt/Bibliothek/'
    def read(name): return archive.read(root+name)
    editors={}
    for key,(title,name) in sources.items():
        entry=editors[key]=dict(title=title,version=name[-9:-5].upper() if key!='sprites' else 'V001')
        if key in ('sprites','world'): continue
        p=folder/name
        entry['sourceHash']=digest(p.read_bytes())
        convert(p,key,folder,entry)
    world=archive.read('Velas-Welt/Welteditor.html').decode()
    data=read('weltbibliothek.js').decode().split('=',1)[1].strip().rstrip(';')
    lib=json.loads(data)
    if len(lib['objects'])!=311: raise ValueError('V004 erwartet 311 Objekte')
    lib['atlasImage']=externalize(lib['atlasImage'],'terrain')
    for o in lib['objects']:
        key=o['id']
        if not re.fullmatch('[a-zA-Z0-9_-]+',key): raise ValueError(key)
        for ref,where in [('objectRef','models/objects'),('spriteRef','metadata')]:
            raw=read(o[ref])
            json.loads(raw)
            o[ref]='../../'+asset('library/'+where+'/'+key,raw,'json')
    lib=json.loads(externalize(encode(lib).decode(),'objects'))
    update(lib,folder)
    e=editors['world']
    e['sourceHash']=digest(world.encode())
    world=world.replace('<script src="Bibliothek/weltbibliothek.js"></script>','')
    start=world.index('if(!globalThis.VELA_WORLD_LIBRARY)')
    stop=world.index('const LIB=globalThis.VELA_WORLD_LIBRARY;')+len('const LIB=globalThis.VELA_WORLD_LIBRARY;')
    world=world[:start]+'const LIB='+encode(lib).decode()+';'+world[stop:]
    viewer=read('Bibliothek.html').decode()
    start=viewer.index('const CATALOG=')+len('const CATALOG=')
    cat,stop=json.JSONDecoder().raw_decode(viewer,start)
    cat['objects']=[]
    for o in lib['objects']:
        item={k:o[k] for k in ('id','name','category','sizeCm')}
        item['tracks']={}
        for name,t in {'static':o['static'],**o['tracks']}.items():
            frames=t['frames']
            angles=sorted(set(f['angle'] for f in frames))
            frames=sorted(frames,key=lambda f:(f['angle'],f['frame']))
            if not all(len(f['anchor'])==2 for f in frames): raise ValueError(o['id'])
            with Image.open(t['src'][6:]) as atlas: size=list(atlas.size)
            item['tracks'][name]=dict(label='Grundzustand' if name=='static' else name,
                atlas=size,anchor=frames[0]['anchor'],
                variants=dict(color=t['src'],depth=t['depth']),directions=angles,
                count=len(frames)//len(angles),rects=[f['rect'] for f in frames],
                durationMs=(t.get('animation') or {}).get('durationMs',1000))
        cat['objects'].append(item)
    files={}
    for pack in sorted(folder.glob('Vela_Spritebibliothek_V001_*.zip')):
        z=zipfile.ZipFile(pack)
        for path in z.namelist():
            match=re.search(r'(?:^|/)((?:actors/(?:vela|elli)|carry)/[^/]+(?:/[^/]+)*\.(?:webp|png))$',path)
            if match: files[match[1]]=(z,path)
    missing=Counter()
    for group in ('vela','elli','carry','surfaces'):
        keep=[]
        for item in cat[group]:
            valid=True
            for track in item['tracks'].values():
                for layer,path in track['variants'].items():
                    if path in files:
                        z,n=files[path]; raw=z.read(n)
                    elif root+path in archive.namelist(): raw=read(path)
                    else: valid=False;missing[group]+=1;continue
                    kind={'surfaces':'terrain','carry':'objects'}.get(group,group)
                    track['variants'][layer]='../../'+asset('library/sprites/'+kind,raw,path.split('.')[-1])
            if valid:keep.append(item)
        cat[group]=keep
    viewer=viewer[:start]+encode(cat).decode()+viewer[stop:]
    with tempfile.TemporaryDirectory() as tmp:
        p=Path(tmp)/'editor.html'
        for key,html in [('world',world),('sprites',viewer)]:
            p.write_text(html,encoding='utf8')
            convert(p,key,Path(tmp),editors[key])
    counts={k:len(v) for k,v in cat.items()}
    m=dict(version='V001 · '+digest(encode(editors))[:12],editors=editors,counts=counts)
    total=sum(p.stat().st_size for d in ('editors','library','web') for p in Path(d).rglob('*') if p.is_file())
    if total>990000000: raise ValueError('Pages-Budget überschritten')
    tmp=Path('library/manifest.tmp')
    tmp.write_bytes(encode(m));os.replace(tmp,'library/manifest.json')
    print(m['version'],counts,total,'Bytes',missing)
if __name__=='__main__': project(Path(sys.argv[1]))
