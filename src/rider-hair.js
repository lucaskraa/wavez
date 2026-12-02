// Each lock follows a curved centerline with a taper and a ridged cross section.
export function dreadlocks(head) {
  const p=[],n=[],uv=[],ix=[],ids=[],weights=[];
  const locks=41,segments=14,sides=7;
  const random=i=>((Math.sin(i*127.1+9.2)*43758.5453)%1+1)%1;
  for(let lock=0;lock<locks;lock++){
    const azimuth=lock*2.39996;
    const ring=.10+.90*Math.sqrt((lock+.5)/locks);
    const side=Math.sin(azimuth),front=Math.cos(azimuth);
    const length=.13+(1-front)*.075+random(lock)*.10;
    const bulk=.007+random(lock+10)*.004;
    const base=p.length/3;
    for(let row=0;row<=segments;row++){
      const u=row/segments;
      const curl=Math.sin(u*5+lock)*.019*u;
      const x=head[0]+front*(.105*ring-.032*u)+curl;
      const y=head[1]+.180-.083*ring*ring-length*u**1.18+(front>0?.055*u:0);
      const z=head[2]+side*(.086*ring+.032*Math.sin(u*2.7))+curl*.6;
      const radius=bulk*(1-.68*u**3)*(1+.12*Math.sin(row*1.2+lock));
      for(let k=0;k<=sides;k++){
        const theta=k/sides*Math.PI*2,c=Math.cos(theta),s=Math.sin(theta);
        const ridge=1+.11*Math.sin(theta*3+u*43+lock);
        p.push(x+radius*c*ridge,y+radius*.17*s,z+radius*s*ridge);
        n.push(c,.12,s);uv.push(k/sides,u,0);ids.push(6,0,0,0);weights.push(1,0,0,0);
        if(row<segments&&k<sides){
          const a=base+row*(sides+1)+k,b=a+sides+1;
          ix.push(a,b,a+1,b,b+1,a+1);
        }
      }
    }
  }
  return {p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),
    joints:new Uint16Array(ids),weights:new Float32Array(weights),ix:new Uint32Array(ix)};
}
