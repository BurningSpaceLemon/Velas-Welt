"""Convert a trusted V027 VelaObject export into an input package outside Git."""
from build import *
import zipfile,subprocess,tempfile,io
from PIL import Image
def package(folder,model):
    obj=json.loads(model.read_bytes())
    key=obj['id']
    if not re.fullmatch('[a-zA-Z0-9_-]+',key): raise ValueError('ID')
    z=zipfile.ZipFile(folder/'Velas-Welt_V004.zip')
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        for file in ('core.cjs','export_objects.cjs'):
            (tmp/file).write_bytes(z.read('Velas-Welt/Bibliothek/tools/'+file))
        (tmp/(key+'.json')).write_bytes(encode(obj))
        subprocess.run(['node',str(tmp/'export_objects.cjs'),'all',key],check=True,
            env={**os.environ,'MODELS':str(tmp),'OUT':str(tmp),'WORKSHOP':str((folder/sources['objects'][1]).resolve())})
        base=tmp/'objects'/key
        def uri(b):return 'data:image/png;base64,'+base64.b64encode(b).decode()
        def track(p):
            m=json.loads((p/'sprites.json').read_bytes())
            with Image.open(p/'sprites.png') as a, Image.open(p/'depth.png') as b:
                if a.size!=b.size:raise ValueError('Tiefenkarte')
                for f in m['frames']:
                    x,y,w,h=f['rect']
                    if min(x,y)<0 or x+w>a.width or y+h>a.height:raise ValueError('Frame')
                    f['lights']=[v['pixel'] for v in f.get('anchors',[]) if v.get('type')=='light']
            r=dict(src=uri((p/'sprites.png').read_bytes()),depth=uri((p/'depth.png').read_bytes()),
                   depthRange=m['depth']['rangeProjectedPixels'],frames=m['frames'],animation=m['animation'])
            if (p/'unlit.png').exists():r['unlit']=uri((p/'unlit.png').read_bytes())
            return r
        c=json.loads((base/'catalog.json').read_bytes())
        m=json.loads((base/'sprites.json').read_bytes())
        t=track(base)
        x,y,w,h=next(f['rect'] for f in t['frames'] if f['angle']==315)
        im=Image.open(base/'sprites.png').crop((x,y,x+w,y+h)).convert('RGBA')
        im=im.crop(im.getbbox()); im.thumbnail((100,84))
        b=io.BytesIO();im.save(b,format='PNG')
        entry={k:c[k] for k in ('id','name','category','sizeCm','capabilities')}
        entry.update(static=t,tracks={k:track(base/'joints'/k) for k in c['tracks']},thumb=uri(b.getvalue()),
           arch=m.get('architecture'),roof=m.get('roof'),fire=obj.get('fire'),growthStage=m.get('growthStage'),
           footprint=m.get('footprint') or (m.get('relocation') or {}).get('footprint'),
           functions={k:m.get(k) for k in ('humanUse','storageSlots','surfaceUse','relocation','contactAnchors','animal','interactionRecipes','lightPolicy')})
        entry['functions']['anchors']=obj.get('anchors',[])
        if obj.get('doubleDoor'):entry['doubleDoor']=obj['doubleDoor']
        if 'light' in c['capabilities'] and m.get('light'):entry['light']={**m['light'],'policy':m.get('lightPolicy')}
        out=model.parent/(key+'.package.json')
        out.with_suffix('.tmp').write_bytes(encode(dict(model=obj,catalog=entry)))
        os.replace(out.with_suffix('.tmp'),out)
if __name__=='__main__':package(Path(sys.argv[1]),Path(sys.argv[2]))
