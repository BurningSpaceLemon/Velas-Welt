const main=document.querySelector('main'), id=new URLSearchParams(location.search).get('editor')
try{
 const m=await (await fetch('../library/manifest.json',{cache:'no-store'})).json(),e=m.editors[id]
 document.querySelector('span').textContent=(document.title=e.title+' · '+e.version)+' / Bibliothek '+m.version
 if(!e.path)throw Error('Das Original für '+e.title+' '+e.version+' fehlt im lokalen Build.')
 if(id==='sprites'){
 main.innerHTML='<h2>Spritebibliothek</h2><input type="search" placeholder="Name oder ID" aria-label="Suche"><div id="gallery"></div>'
 const lib=await (await fetch('../'+e.path)).json(),input=main.querySelector('input'),grid=main.querySelector('div')
 input.oninput=()=>{
 grid.replaceChildren()
 for(const o of lib.objects.filter(o=>(o.name+' '+o.id).toLowerCase().includes(input.value.toLowerCase()))){
 const f=document.createElement('figure'),im=new Image(),c=document.createElement('figcaption')
 im.loading='lazy';im.src=o.thumb.replace('../../','../');c.textContent=o.name
 f.append(im,c);grid.append(f)
 }}
 input.oninput()
 }else{
 const frame=document.createElement('iframe')
 frame.title=e.title;frame.src='../'+e.path;main.replaceWith(frame)
 }
}catch(error){main.textContent=error.message}
