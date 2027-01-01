const fs=require('fs'),vm=require('vm'),m=require('../library/manifest.json'),lib=require('../'+m.editors.world.catalog),assert=require('assert'),els={},mk=()=>({add(){},style:{},dataset:{},children:[],classList:{toggle(){},remove(){}},value:'',checked:false,addEventListener(){},replaceChildren(){},append(){},getContext(){return {}},getBoundingClientRect(){return {width:1000,height:700,left:0,top:0}}});
let sandbox={document:{getElementById:id=>els[id]??=mk(),querySelectorAll:()=>[],createElement:mk,createDocumentFragment:mk},window:{__velaData:[lib],addEventListener(){}},Image:class{},Option:class{},ResizeObserver:class{observe(){}},requestAnimationFrame(){},DOMMatrix:class{},devicePixelRatio:1,console,URL,Blob,setTimeout,assert};
vm.createContext(sandbox);let run=s=>vm.runInContext(s,sandbox);
for(let f of [m.editors.world.path])for(let x of fs.readFileSync(f,'utf8').matchAll(/<script type="text\/vela">([\s\S]*?)<\/script>/g))new vm.Script(x[1]);
run(fs.readFileSync(m.editors.world.path,'utf8').split('<script type="text/vela">')[1].split('</script>')[0]);


run(`
assert(LIB.objects.length===380);
assert(LIB.objects.filter(a=>a.arch?.fit&&a.arch.fit.palette).length===4);
for(const a of LIB.objects.filter(a=>/^dormerField/.test(a.id)))assert(a.archived&&assets.has(a.arch.parentRoof));
for(const [id,run] of [['greenhouseHalf210L',105.1317],['greenhouseHalf210R',105.1317],['greenhouseHalf320L',160],['greenhouseHalf320R',160]]){
 const a=assets.get(id);assert(a.arch.widthCm===run&&Math.abs(a.arch.anchorFromRidgeCm)===(run===160?75:50)&&a.arch.pitchDegrees===25&&defaultLevel(a)==='roof'&&embedded(a)===240);
}
function host(id,yaw=0){objects.clear();objects.set('roof',{id:'roof',assetId:id,xCm:1000,yCm:1000,zCm:0,yawDeg:yaw,group:'test',visible:true,level:'roof'});return objects.get('roof');}
$('snap').value='25';$('mount').value='auto';$('target').value='auto';$('crown').value='2.4';plan=true;
for(const base of ['roofGableBay','roofGableBay300','roofGableBay400','slateBay600','reedBay300','reedBay400','reedBay600']){
 for(const rot of [0,90,180,270]){
  host(base,rot);const r=assets.get(base).roof,k=Math.tan(r.pitchDegrees*RAD);
  for(const sign of [-1,1])for(const kind of ['Peak','Shed']){
   const u=sign*r.spanCm/2,q={x:Math.round(1000+Math.cos(rot*RAD)*u),y:Math.round(1000+Math.sin(rot*RAD)*u)};
   const support=roofHeight(q.x,q.y),request=assets.get('dormerFit'+kind+'Standard34'),fit=fittedDormer(request,support,q);
   assert(fit,'no fit '+base+' '+rot+' '+sign+' '+kind);
   const target=assets.get(fit.assetId),f=target.arch.fit;
   assert(Math.abs(f.pitchDegrees-r.pitchDegrees)<.15&&f.roofMaterial===r.style&&f.rearCm<=Math.abs(u)+1);
   assert(fit.yawDeg===norm(rot+(sign<0?270:90))&&fit.zCm===support.z+1&&fit.group==='test');
   if(base==='roofGableBay')assert(f.size==='compact');
   asset=request.id;const placed=placement(q);assert(placed.assetId===fit.assetId&&placed.yawDeg===fit.yawDeg&&placed.zCm===fit.zCm);
   updateSimulation({minutes:0});assert(lightStrength(placed,target)>0);
   updateSimulation({minutes:720});assert(lightStrength(placed,target)===0);
  }
  assert(!fittedDormer(assets.get('dormerFitPeakStandard34'),roofHeight(1000,1000),{x:1000,y:1000}));
 }
}
host('roofGableBay400');asset='dormerFitPeakStandard34';add({x:1200,y:1000});const placed=objects.get(selected);assert(placed.assetId==='dormerFitPeakStandard25');load(exportWorld());assert(objects.get(placed.id).assetId===placed.assetId);
host('dormerFieldSlate400Peak');load(exportWorld());assert(objects.get('roof').assetId==='dormerFieldSlate400Peak');select('roof');$('plainRoof').onclick();assert(objects.get('roof').assetId==='roofGableBay400');
`);
console.log('PASS 4 half-gables, archive & legacy migration, 7 roof hosts × 4 rotations × 2 sides × 2 gaube types, fit and lighting, save/reload');
