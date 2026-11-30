import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const html=readFileSync(new URL('../rider-lab.html',import.meta.url),'utf8');
const start=html.indexOf('const presets=')+'const presets='.length;
const end=html.indexOf(';\nlet renderer',start);
const specs=JSON.parse(html.slice(start,end));
mkdirSync('rider-build/specs',{recursive:true});mkdirSync('rider-build/models',{recursive:true});
const summary=[];
for(const [i,spec] of specs.entries()){
 const f='rider-build/specs/rider-'+i+'.json';writeFileSync(f,JSON.stringify(spec,null,2));
 const out='rider-build/models/rider-'+i;mkdirSync(out,{recursive:true});
 const run=spawnSync('npx',['--yes','ara3d@0.22.0','export','--params',f,'--formats','glb','--detail','low','--animations','idle,walk,run,jump','--out',out],{stdio:'inherit',shell:process.platform==='win32'});
 if(run.status!==0)throw Error('Character export failed: '+spec.params.name);
 const files=readdirSync(out).filter(n=>n.endsWith('.glb'));if(files.length!==1)throw Error('Expected one GLB for '+spec.params.name);
 const data=readFileSync(out+'/'+files[0]);if(data.readUInt32LE(0)!==0x46546c67||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length)throw Error('Invalid GLB header');
 const size=data.readUInt32LE(12);if(data.readUInt32LE(16)!==0x4e4f534a||20+size>data.length)throw Error('Invalid GLB JSON');
 const g=JSON.parse(data.subarray(20,20+size).toString());
 const names=(g.animations||[]).map(a=>a.name||'');
 if(!g.skins?.length||!g.meshes?.length||!g.images?.length||names.length<3)throw Error('Missing rig, meshes, textures or clips: '+spec.params.name);
 let triangles=0;for(const m of g.meshes)for(const p of m.primitives){const acc=g.accessors[p.indices??p.attributes.POSITION];triangles+=Math.floor(acc.count/3);}
 if(!triangles||triangles>200000)throw Error('Unexpected triangle budget');
 summary.push({name:spec.params.name,file:out+'/'+files[0],triangles,skins:g.skins.length,textures:g.images.length,animations:names});
}
writeFileSync('rider-build/manifest.json',JSON.stringify(summary,null,2));console.log(summary);
