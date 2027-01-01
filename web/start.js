const paths=[
'M14 55Q13 38 32 38T50 55M21 21a11 11 0 1 0 22 0a11 11 0 1 0-22 0M9 10V5H16M48 5H55V10M5 48V56H11M53 56H59V48',
'M16 32Q12 56 32 55Q52 56 48 32M16 33Q4 44 5 31L10 12Q18 7 24 16Q32 13 40 16Q46 7 54 12L59 31Q60 44 48 33L40 16M24 16L16 33M24 30V32M40 30V32M28 40H36L32 44Z',
'M6 19L32 6L58 19V45L32 58L6 45ZM6 19L32 32L58 19M32 32V58M19 13L45 26V36',
'M4 40L32 26L60 40L32 54ZM4 47L32 61L60 47M20 38V21H14L23 5L32 21H26V35M38 31V25H34L42 11L50 25H46V34',
'M8 8H28V28H8ZM36 8H56V28H36ZM8 36H28V56H8ZM46 35V57M35 46H57M39 39L53 53M53 39L39 53']
try{
 const m=await (await fetch('library/manifest.json',{cache:'no-store'})).json()
 document.querySelector('#version').textContent='Bibliothek · '+m.version
 Object.entries(m.editors).forEach(([id,e],i)=>{
 const a=document.createElement('a')
 a.href='web/view.html?editor='+id
 a.innerHTML='<small>0'+(i+1)+' / '+e.version+'</small><svg viewBox="0 0 64 64"><path d="'+paths[i]+'"/></svg><h2>'+e.title+'</h2><footer>'+(e.path?'Öffnen':'Original ausstehend')+' <strong>↗</strong></footer>'
 document.querySelector('nav').append(a)
 })
}catch{document.querySelector('p').textContent='Bibliothek nicht erreichbar. Bitte den lokalen HTTP-Server starten.'}
