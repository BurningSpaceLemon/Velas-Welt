const fs=require('fs'),vm=require('vm'),m=require('../library/manifest.json'),lib=require('../'+m.editors.world.catalog),assert=require('assert'),els={},mk=()=>({add(){},style:{},dataset:{},children:[],classList:{toggle(){},remove(){}},value:'',checked:false,addEventListener(){},replaceChildren(){},append(){},getContext(){return {}},getBoundingClientRect(){return {width:1000,height:700,left:0,top:0}}});
let sandbox={document:{getElementById:id=>els[id]??=mk(),querySelectorAll:()=>[],createElement:mk,createDocumentFragment:mk},window:{__velaData:[lib],addEventListener(){}},Image:class{},Option:class{},ResizeObserver:class{observe(){}},requestAnimationFrame(){},DOMMatrix:class{},devicePixelRatio:1,console,URL,Blob,setTimeout,assert};
vm.createContext(sandbox);let run=s=>vm.runInContext(s,sandbox);
for(let f of [m.editors.world.path])for(let x of fs.readFileSync(f,'utf8').matchAll(/<script type="text\/vela">([\s\S]*?)<\/script>/g))new vm.Script(x[1]);
run(fs.readFileSync(m.editors.world.path,'utf8').split('<script type="text/vela">')[1].split('</script>')[0]);


run(`
const a=assets.get('atelierDoubleSliding');
assert(a.arch.detailVersion===5&&a.arch.widthCm===400&&a.doubleDoor.clearWidthCm===184&&a.doubleDoor.clearHeightCm===216);
assert(a.tracks.leafL.animation.values[0]===-96&&a.tracks.leafR.animation.values.at(-1)===96);
const o={id:'sliding',assetId:a.id,xCm:500,yCm:500,zCm:0,yawDeg:0,group:'test',visible:true,level:'architecture'},wall={id:'wall',assetId:'atelierWall',xCm:800,yCm:500,zCm:0,yawDeg:0,group:'test',visible:true,level:'architecture'};
objects.set(o.id,o);objects.set(wall.id,wall);wallView();
assert(wallJoined.has(o.id));assert(getFrame(o,a).t===a.seam);
for(const cameraAngle of [45,135,225,315]){
 camera=cameraAngle;
 for(const id of ['leafL','leafR','doorPair']){
  const t=a.tracks[id];
  for(let n=0;n<t.animation.values.length;n++){
   o.joint={id,value:t.animation.values[n]};const f=getFrame(o,a);
   if(o.joint.value===t.animation.rest){assert(f.t===a.seam);}else{assert(f.t===t&&f.f.frame===n&&f.f.angle===cameraAngle);}
  }
 }
}
o.joint={id:'leafL',value:-96};let frame=getFrame(o,a);assert(frame.t===a.tracks.leafL&&frame.f.frame===0);
o.joint={id:'leafL',value:0};assert(getFrame(o,a).t===a.seam);
objects.delete('wall');wallView();assert(getFrame(o,a).t===a.tracks.leafL&&getFrame(o,a).f.frame===6);
o.joint={id:'doorPair',value:50};load(exportWorld());assert(objects.get(o.id).joint.value===50);
wallMode='cut';wallView();assert(wallCuts.has(o.id));assert(getFrame(objects.get(o.id),a).t===a.cutaway);
wallMode='show';wallView();assert(getFrame(objects.get(o.id),a).t===a.tracks.doorPair);
`);
console.log('PASS door animation tracks, four directions, correct negative travel, joined and cutaway modes, old save format');
