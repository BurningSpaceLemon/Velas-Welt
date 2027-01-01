const main=document.querySelector('main'), id=new URLSearchParams(location.search).get('editor')
try{
 const m=await (await fetch('../library/manifest.json',{cache:'no-store'})).json(),e=m.editors[id]
 document.querySelector('span').textContent=(document.title=e.title+' · '+e.version)+' / Bibliothek '+m.version
 if(!e.path)throw Error('Das Original für '+e.title+' '+e.version+' fehlt im lokalen Build.')
 {
 const frame=document.createElement('iframe')
 frame.title=e.title;frame.src='../'+e.path;main.replaceWith(frame)
 }
}catch(error){main.textContent=error.message}
