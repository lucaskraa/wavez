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

// Rounded scalp and overlapping tapered locks in the bind frame.
export function wavyHair(head, light) {
  const p=[],n=[],uv=[],ix=[],ids=[],weights=[];
  const tau=Math.PI*2;
  const center=[head[0]-.024,head[1]+.081,head[2]];
  const add=(x,y,z,nx,ny,nz,u,v)=>{
    p.push(center[0]+x,center[1]+y,center[2]+z);
    n.push(nx,ny,nz);uv.push(u,v,0);ids.push(6,0,0,0);weights.push(1,0,0,0);
  };
  const radius=[.111,.125,.102];
  const cols=56,rows=18;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,theta=u*tau;
    const fore=(Math.cos(theta)+1)/2;
    const lower=light?2.42-1.19*fore:2.31-1.10*fore;
    const phi=v*(lower+.045*Math.sin(theta*9-.6));
    const d=[Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];
    const wave=1+.022*Math.cos(theta*13-phi*4)+.015*Math.sin(theta*22+phi*7);
    add(d[0]*radius[0]*wave,d[1]*radius[1]*wave,d[2]*radius[2]*wave,...d,u,v);
    const k=j*(cols+1)+i;
    if(i<cols&&j<rows)ix.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2);
  }
  const locks=43,segments=16,sides=6;
  for(let i=0;i<locks;i++){
    const from=i/locks*tau,fore=(Math.cos(from)+1)/2;
    const start=.47+.38*(.5+.5*Math.sin(i*1.63)),base=p.length/3;
    for(let j=0;j<=segments;j++){
      const v=j/segments;
      const theta=from+(.20+.23*fore)*v+.065*Math.sin(v*5+i);
      const end=(light?2.55:2.39)-1.24*fore+.10*Math.sin(i*3.1);
      const phi=start+(end-start)*v;
      const d=[Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];
      const w=.017*(.4+.60*Math.sin(Math.PI*v)**.6)*(1-.83*v**6);
      const outer=.009+.010*Math.sin(Math.PI*v);
      for(let k=0;k<=sides;k++){
        const a=k/sides*tau,c=Math.cos(a),sn=Math.sin(a);
        const contour=[d[0]*(radius[0]+outer+w*.42*c)-Math.sin(theta)*w*sn,
          d[1]*(radius[1]+outer+w*.42*c),
          d[2]*(radius[2]+outer+w*.42*c)+Math.cos(theta)*w*sn];
        add(...contour,d[0]-Math.sin(theta)*sn*.32,d[1]+c*.22,d[2]+Math.cos(theta)*sn*.32,i/locks+k/sides*.021,v);
        const point=base+j*(sides+1)+k;
        if(j<segments&&k<sides)ix.push(point,point+sides+1,point+1,point+sides+1,point+sides+2,point+1);
      }
    }
  }
  return {p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),
    joints:new Uint16Array(ids),weights:new Float32Array(weights),ix:new Uint32Array(ix)};
}
