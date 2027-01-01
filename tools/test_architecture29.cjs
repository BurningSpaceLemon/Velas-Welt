const assert=require('assert'),m=require('../library/manifest.json'),lib=require('../'+m.editors.world.catalog),byId=new Map(lib.objects.map(o=>[o.id,o]));
assert(byId.get('atelierWall50').arch.widthCm===50);
for(let i=0;i<5;i++)assert(byId.get('atelierWindow100_'+i).arch.widthCm===100);
const legacy=lib.objects.filter(o=>/^dormerField/.test(o.id));
assert(legacy.length===14);
for(const a of legacy){assert(a.archived===true);assert.deepStrictEqual(a.roof,byId.get(a.arch.parentRoof).roof);}
console.log('PASS short walls and all 14 legacy roof references');
