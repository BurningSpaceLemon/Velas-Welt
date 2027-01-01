"""Generate immutable editor snapshots. Run from repository root with Python 3.10+."""
from pathlib import Path
import base64, hashlib, json, re, sys, os

sources = {
 'vela': ('Vela-Figureneditor','Vela_Mesh_Editor_v035.html'),
 'elli': ('Elli-Editor','Elli_Testwelt_V011.html'),
 'objects': ('Objektwerkstatt','Vela_Objektwerkstatt_V027.html'),
 'world': ('Welteditor','Vela_Welteditor_V004.html'),
 'sprites': ('Spritebibliothek','Spritebibliothek_V001')}
def encode(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
def digest(data):
    return hashlib.sha256(data).hexdigest()
def asset(folder,data,ext):
    if len(data)>=100*1024**2: raise ValueError('Datei zu groß')
    path=Path(folder)/(digest(data)+'.'+ext)
    path.parent.mkdir(parents=True,exist_ok=True)
    if path.exists():
        if path.read_bytes()!=data: raise ValueError('Defekter Bestand '+str(path))
    else: path.write_bytes(data)
    return path.as_posix()
def externalize(text,kind):
    def image(match):
        data=base64.b64decode(match[2],validate=True)
        return '../../'+asset('library/sprites/'+kind,data,match[1])
    return re.sub(r'data:image/(png|webp|jpeg|gif);base64,([A-Za-z0-9+/=]+)',image,text)
def update(lib,folder):
    seen=set()
    entries={o['id']:o for o in lib['objects']}
    if len(entries)!=len(lib['objects']): raise ValueError('Doppelte ID')
    for p in sorted(folder.glob('*.package.json')):
        package=json.loads(p.read_bytes())
        model=package['model']
        obj=json.loads(externalize(encode(package['catalog']).decode(),'objects'))
        key=obj['id']
        if not re.fullmatch(r'[a-zA-Z0-9_-]+',key) or key in seen or model['id']!=key or model['units']!='cm' or model['format']!='VelaObject':
            raise ValueError('ID oder Modell ungültig')
        seen.add(key)
        for t in [obj['static'],*obj['tracks'].values()]:
            if {f['angle'] for f in t['frames']}!={45,135,225,315}: raise ValueError('Ansichten fehlen')
            for f in t['frames']:
                if len(f['rect'])!=4 or len(f['anchor'])!=2: raise ValueError('Anker fehlt')
            for url in (obj['thumb'],t['src'],t['depth']):
                if not re.fullmatch(r'\.\./\.\./library/sprites/objects/[a-f0-9]{64}\.(png|webp)',url) or not Path(url[6:]).is_file(): raise ValueError('Grafik fehlt')
        obj['objectRef']='../../'+asset('library/models/objects/'+key,encode(model),'json')
        obj['spriteRef']='../../'+asset('library/metadata/'+key,encode({k:obj[k] for k in ('static','tracks')}),'json')
        entries[key]=obj
    lib['objects']=list(entries.values())
def convert(source,key,folder,entry):
    text=source.read_text(encoding='utf-8-sig')
    if re.search(r'zeitkapsel|setcard|gh[pousr]_|github_pat_|sk-proj-|BEGIN PRIVATE KEY',text,re.I):
        raise ValueError('Manuelle Datenschutzprüfung erforderlich')
    text=externalize(text,'objects' if key=='world' else key)
    if 'base64,' in text: raise ValueError('Unbekannte eingebettete Daten')
    parts=[];pos=0
    for m in re.finditer(r'\b(?:const|let|var)\s+(\w+)\s*=\s*(?=[\[{])',text):
        if m.start()<pos: continue
        try: data,end=json.JSONDecoder().raw_decode(text,m.end())
        except ValueError: continue
        if end-m.end()<4096 and m[1] not in ('LIB','ASSETS','META'): continue
        dest='library/metadata' if key=='world' or m[1] in ('META','ASSETS') else 'library/models/'+key
        if key=='sprites' and m[1]=='CATALOG': dest='library/metadata'
        if key=='world' and m[1]=='LIB':
            update(data,folder)
            entry['count']=len(data['objects'])
        path=asset(dest,encode(data),'json')
        if key=='world' and m[1]=='LIB': entry['catalog']=path
        parts.extend((text[pos:m.end()],"window.__velaData["+str(len(entry.get('data',[])))+"]"))
        entry.setdefault('data',[]).append(path)
        pos=end
    text=''.join(parts)+text[pos:]
    if key=='world' and 'catalog' not in entry: raise ValueError('Katalogformat unbekannt')
    if parts:
        # Load JSON before running the original classic scripts in their global scope.
        bootstrap="""<script>window.__velaData=[];window.__velaReady=(async()=>{
        const m=await (await fetch('../../library/manifest.json',{cache:'no-store'})).json()
        const e=m.editors['%s']
        if(!location.pathname.endsWith('/'+e.path))throw Error('Neue Version verfügbar. Bitte erneut öffnen.')
        await Promise.all(e.data.map(async(path,i)=>{
        const r=await fetch('../../'+path);if(!r.ok)throw Error(path);window.__velaData[i]=await r.json()
        }))})()</script>"""%key
        text=text.replace('<script>','<script type="text/vela">')
        if 'type="text/vela"' not in text: raise ValueError('Skriptstruktur prüfen')
        text=text.replace('</html>',bootstrap+"""<script type="module">
        try{await window.__velaReady;for(const src of document.querySelectorAll('script[type="text/vela"]')){
        const s=document.createElement('script');s.textContent=src.textContent;document.body.append(s)}}
        catch(e){document.body.textContent='Bibliothek nicht verfügbar: '+e.message}</script></html>""")
    entry['path']=asset('editors/'+key,text.encode(),'html')
def build(folder,partial=False):
    editors={}
    for key,(title,name) in sources.items():
        entry=editors[key]=dict(title=title,version=name[-9:-5].upper() if key!='sprites' else 'V001')
        if key=='sprites':
            if 'catalog' in editors['world']:entry['path']=editors['world']['catalog']
            continue
        p=folder/name
        if not p.exists() and partial: continue
        entry['sourceHash']=digest(p.read_bytes())
        convert(p,key,folder,entry)
    m=dict(version='V001 · '+digest(encode(editors))[:12],editors=editors)
    Path('library').mkdir(exist_ok=True)
    total=sum(p.stat().st_size for d in ['editors','library','web'] for p in Path(d).rglob('*') if p.is_file())
    if total>990000000: raise ValueError('Pages-Budget überschritten')
    tmp=Path('library/manifest.tmp')
    tmp.write_bytes(encode(m));os.replace(tmp,'library/manifest.json')
    print(m['version'],total,'Bytes')
if __name__=='__main__': build(Path(sys.argv[1]),'--partial' in sys.argv)
