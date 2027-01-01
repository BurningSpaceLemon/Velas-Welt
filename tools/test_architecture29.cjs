const fs=require('fs'),vm=require('vm'),m=require('../library/manifest.json'),lib=require('../'+m.editors.world.catalog),assert=require('assert'),els={},mk=()=>({add(){},style:{},dataset:{},children:[],classList:{toggle(){},remove(){}},value:'',checked:false,addEventListener(){},replaceChildren(){},append(){},getContext(){return {}},getBoundingClientRect(){return {width:1000,height:700,left:0,top:0}}});
let sandbox={document:{getElementById:id=>els[id]??=mk(),querySelectorAll:()=>[],createElement:mk,createDocumentFragment:mk},window:{__velaData:[lib],addEventListener(){}},Image:class{},Option:class{},ResizeObserver:class{observe(){}},requestAnimationFrame(){},DOMMatrix:class{},devicePixelRatio:1,console,URL,Blob,setTimeout,assert};
vm.createContext(sandbox);let run=s=>vm.runInContext(s,sandbox);
for(let f of [m.editors.objects.path,m.editors.world.path])for(let x of fs.readFileSync(f,'utf8').matchAll(/<script type="text\/vela">([\s\S]*?)<\/script>/g))new vm.Script(x[1]);
run(fs.readFileSync(m.editors.world.path,'utf8').split('<script type="text/vela">')[1].split('</script>')[0]);
run(`assert(LIB.objects.length===356);
 $('snap').value='25';$('crown').value='2.4';plan=true;
 asset='atelierWall50';add({x:500,y:500});let left=objects.get(selected);asset='atelierWindow100_0';add({x:575,y:500});let right=objects.get(selected);
 assert(right.xCm-left.xCm===75);assert(assets.get(left.assetId).arch.widthCm===50);assert(assets.get(right.assetId).arch.widthCm===100);
 for(let id of ['roofGableBay','roofGableBay300','roofGableBay400','slateBay600','reedBay300','reedBay400','reedBay600']){
  asset=id;add({x:1000,y:1000});let orig=objects.get(selected);let variants=matchingDormerFields(assets.get(id));assert(variants.length===3);
  for(let target of variants.slice(1)){
   $('dormerField').onchange({target:{value:target.id}});
   let updated=objects.get(selected);assert(updated.assetId===target.id);assert(orig.xCm===updated.xCm&&orig.yCm===updated.yCm&&orig.zCm===updated.zCm&&orig.group===updated.group);
   assert(JSON.stringify(target.roof)===JSON.stringify(assets.get(id).roof));
   assert(target.static.unlit!==target.static.src);
   updateSimulation({minutes:0});assert(lightStrength({},target)>0);
   updateSimulation({minutes:720});assert(lightStrength({},target)===0);
  }
  $('dormerField').onchange({target:{value:id}});assert(objects.get(selected).assetId===id);
 }
 asset='dormerFieldReed600Peak';add({x:900,y:900});let last=objects.get(selected);load(exportWorld());assert(objects.get(last.id).assetId===last.assetId);
 assert(assets.has('roofDormer400')&&assets.has('dormer0'));
 `);
console.log('PASS 50/100 cm, 7 roof geometries × 2 variants, swap, same placement, lights, save/reload');
