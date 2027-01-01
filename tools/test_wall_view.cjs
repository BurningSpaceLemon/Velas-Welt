const fs=require('fs'),vm=require('vm'),m=require('../library/manifest.json'),lib=require('../'+m.editors.world.catalog),assert=require('assert'),els={},mk=()=>({add(){},style:{},dataset:{},children:[],classList:{toggle(){},remove(){}},value:'',checked:false,addEventListener(){},replaceChildren(){},append(){},getContext(){return {}},getBoundingClientRect(){return {width:1000,height:700,left:0,top:0}}});
let sandbox={document:{getElementById:id=>els[id]??=mk(),querySelectorAll:()=>[],createElement:mk,createDocumentFragment:mk},window:{__velaData:[lib],addEventListener(){}},Image:class{},Option:class{},ResizeObserver:class{observe(){}},requestAnimationFrame(){},DOMMatrix:class{},devicePixelRatio:1,console,URL,Blob,setTimeout,assert};
vm.createContext(sandbox);let run=s=>vm.runInContext(s,sandbox);
for(let f of [m.editors.world.path])for(let x of fs.readFileSync(f,'utf8').matchAll(/<script type="text\/vela">([\s\S]*?)<\/script>/g))new vm.Script(x[1]);
run(fs.readFileSync(m.editors.world.path,'utf8').split('<script type="text/vela">')[1].split('</script>')[0]);

run(`
assert(LIB.objects.length===380);
function putWall(id,assetId,xCm,yCm,yawDeg=0,group='A',zCm=0){objects.set(id,{id,assetId,xCm,yCm,zCm,yawDeg,group,visible:true,level:'architecture'});}
putWall('a','wallPlaster',300,200);
putWall('b','wallShort',450,200);
putWall('c','interiorWall50_0',525,200);
putWall('back','wallPlaster',375,550);
putWall('side','atelierDoor',200,375,90);
putWall('right','atelierWall',550,375,90);
putWall('upper','upperWall200x0',300,200);
putWall('other','wallPlaster',1000,1000,0,'B');
putWall('separate','wallPlaster',725,200,0,'A');
const saved=JSON.stringify([...objects.values()]);
$('autoWallHide').checked=true;camera=315;window.setVelaPosition(370,375);wallView();
assert(wallCuts.has('a')&&wallCuts.has('b')&&wallCuts.has('c')&&wallCuts.has('side'));
assert(!wallCuts.has('back')&&!wallCuts.has('right')&&!wallCuts.has('other')&&!wallCuts.has('separate'));
assert(wallHidden.has('upper'));assert(wallJoined.has('a')&&wallJoined.has('b')&&wallJoined.has('c')&&!wallJoined.has('separate'));
assert(getFrame(objects.get('a'),assets.get('wallPlaster')).t===assets.get('wallPlaster').cutaway);
assert(wallShadowRuns([...objects.values()].filter(showObj).map(o=>({o}))).find(r=>r.members.some(s=>s.o.id==='a')).h===10);
assert(JSON.stringify([...objects.values()])===saved);
camera=135;wallView();assert(wallCuts.has('back')&&wallCuts.has('right')&&!wallCuts.has('a'));
$('wallCut').onclick();wallView();assert(wallCuts.size===0&&wallHidden.size===0);
assert(getFrame(objects.get('a'),assets.get('wallPlaster')).t===assets.get('wallPlaster').seam);
$('clearProbe').onclick();wallView();assert(wallCuts.size===0);
$('wallCut').onclick();wallView();assert(wallCuts.has('back')&&wallCuts.has('right'));
plan=true;wallView();assert(wallCuts.size===0&&wallHidden.size===0);
plan=false;wallMode=null;wallView();assert(wallCuts.size===0);
const d=objects.get('side'),a=assets.get(d.assetId);d.joint={id:'door',value:a.tracks.door.animation.values.at(-1)};assert(getFrame(d,a).t===a.tracks.door);

 const seamPx=new Uint8ClampedArray([100,100,100,255,100,100,100,255,70,70,70,255,100,100,100,255,100,100,100,255,100,100,100,255]);
 const seamIDs=new Int32Array([0,0,0,1,1,1]),seamZ=new Float32Array(6);
 smoothWallSeams(seamPx,seamZ,seamIDs,6,1,[{o:objects.get('a')},{o:objects.get('b')}],1);
 assert(seamPx[8]===100);assert(seamIDs[2]===0&&seamIDs[3]===1);
 assert(shadowHull([{x:0,y:0},{x:0,y:1},{x:1,y:1},{x:1,y:0},{x:2,y:0},{x:2,y:1}]).length===4);
for(const a of LIB.objects)if(a.seam||a.cutaway)for(const t of [a.seam,a.cutaway].filter(Boolean)){assert(t.frames.length===4);assert(t.depth&&t.src);}
`);
console.log('PASS automatic front, rotate, independent manual, plan, seam, shadow run, doors, saved object invariance');
