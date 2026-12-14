import assert from 'node:assert/strict';
import {beachSet,coastStops} from '../src/coast-art.js';
import {shoreLine,barrelSpace,waveCenter,seabedDepth} from '../src/ocean.js';
import {advanceTrim,crossStep} from '../src/longboard.js';
import {beachCollision} from '../src/matinhos.js';
const ground=(x,z)=>z>shoreLine(x)?-seabedDepth(x,z):.048*(shoreLine(x)-z);
const normal=(a,b,c)=>{
 const v=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);
 return v.map((_,i)=>v[(i+1)%3]*w[(i+2)%3]-v[(i+2)%3]*w[(i+1)%3]);
};
for(const chapter of coastStops.keys()){
 const m=beachSet(chapter,shoreLine,ground,normal);
 for(const a of Object.values(m))assert(a.every(Number.isFinite));
 assert.equal(m.p.length,m.colors.length);
 assert.equal(m.p.length,m.n.length);
 assert(m.ix.every(i=>i>=0&&i<m.p.length/3));
 console.log(chapter,m.ix.length/3,'triângulos');
}
assert(barrelSpace(0,0,waveCenter(0,0,2)-3.6,2,true)>1.08);
assert.equal(barrelSpace(0,31,waveCenter(0,31,2)-3.6,2,true),0);
assert.notDeepEqual(beachCollision(50,-25,0,shoreLine),[50,-25]);
const ride={};
let hits=0;
for(let i=0;i<240;i++)if(advanceTrim(ride,1/60,true,true))hits++;
assert.equal(hits,1);
const point=()=>[0,0,0];
const q={hip:point(),chest:point(),head:point(),neck:point(),
 limbs:[-1,1].map(k=>({k,ankle:point(),toe:point(),hip:point(),shoulder:point(),elbow:point(),hand:point()}))};
crossStep(q,1/3);
assert.equal(q.limbs[0].ankle[0],0);
assert(q.limbs[1].ankle[0]>.9);
for(let i=0;i<60;i++)advanceTrim(ride,1/60,false,true);
assert.equal(ride.trim,0);
