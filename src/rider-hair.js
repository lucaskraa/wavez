const TAU = Math.PI * 2;
const add = (a,b) => a.map((n,i) => n+b[i]);
const sub = (a,b) => a.map((n,i) => n-b[i]);
const scale = (a,s) => a.map(n => n*s);
const dot = (a,b) => a.reduce((n,v,i) => n+v*b[i],0);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => scale(a,1/(Math.hypot(...a)||1));
const mix = (a,b,u) => a+(b-a)*u;
const noise = i => Math.sin(i*127.1+9.2)*43758.5453 % 1 * .5 + .5;

function hairMesh(head) {
  const p=[],n=[],uv=[],ix=[],joints=[],weights=[];
  return {
    get size(){return p.length/3;},
    vertex(position,normal,fiber,length,mobility){
      p.push(...add(head,position));
      n.push(...normal);
      uv.push(fiber,length,mobility);
      joints.push(6,0,0,0);
      weights.push(1,0,0,0);
    },
    grid(base,rows,cols,reverse=false){
      for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
        const a=base+row*(cols+1)+col,b=a+cols+1;
        if(reverse)ix.push(a,b,a+1,a+1,b,b+1);
        else ix.push(a,a+1,b,a+1,b+1,b);
      }
    },
    finish(){
      return {p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),
        joints:new Uint16Array(joints),weights:new Float32Array(weights),ix:new Uint32Array(ix)};
    },
  };
}

function scalp(mesh,profile){
  const rows=19,cols=54,base=mesh.size;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,theta=u*TAU;
    const phi=profile.hem(theta)*v;
    const dir=[Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];
    const grain=1+.016*Math.cos(theta*17-phi*12)+.009*Math.sin(theta*27+phi*21);
    const p=add(profile.center,dir.map((value,axis)=>value*profile.axes[axis]*grain));
    const n=unit(dir.map((value,axis)=>value/profile.axes[axis]));
    mesh.vertex(p,n,u,v,0);
  }
  mesh.grid(base,rows,cols);
}

function strand(mesh,path,frame,section,seed,mobility){
  const rows=18,cols=8,base=mesh.size;
  for(let row=0;row<=rows;row++){
    const u=row/rows,p=path(u);
    const tangent=unit(sub(path(Math.min(1,u+.016)),path(Math.max(0,u-.016))));
    const outside=frame(u);
    const radial=unit(sub(outside,scale(tangent,dot(outside,tangent))));
    const side=unit(cross(tangent,radial));
    const [depth,width]=section(u);
    for(let col=0;col<=cols;col++){
      const s=col/cols,a=s*TAU,c=Math.cos(a),sn=Math.sin(a);
      const r=add(scale(radial,c*depth),scale(side,sn*width));
      const n=unit(add(scale(radial,c/depth),scale(side,sn/width)));
      mesh.vertex(add(p,r),n,s+seed,u,mobility*u*u);
    }
  }
  mesh.grid(base,rows,cols);
}

export function dreadlocks(head) {
  const mesh=hairMesh(head);
  const center=[-.020,.083,0],axes=[.104,.113,.094];
  scalp(mesh,{center,axes,hem:theta=>1.65-.46*Math.cos(theta)});
  const locks=38;
  for(let i=0;i<locks;i++){
    const theta=i*2.39996;
    const ring=.15+.78*Math.sqrt((i+.5)/locks);
    const x=Math.cos(theta),z=Math.sin(theta),front=(x+1)*.5;
    const root=[-.018+x*.092*ring,.186-.073*ring*ring,z*.083*ring];
    const length=mix(.260,.122,front)+noise(i+19)*.067;
    const thickness=.0063+.0045*noise(i+43);
    const swept=(noise(i+91)-.5)*.052;
    const path=u=>{
      const curl=Math.sin(u*6+i*1.7)*.010*u;
      const drop=u**1.43;
      const spread=(.048+.009*noise(i+79))*Math.sin(u*2.16);
      return [root[0]+x*spread-.037*drop+curl,
        root[1]-length*drop+.019*Math.sin(Math.PI*u)*(1-ring),
        root[2]+z*spread+swept*drop+curl*.7];
    };
    const frame=u=>[x+.18*Math.sin(u*7+i),.04,z];
    strand(mesh,path,frame,u=>{
      const taper=(1-.88*u**5)*(1+.08*Math.sin(u*59+i));
      return [thickness*taper,thickness*taper*(.90+.12*Math.sin(u*42+i))];
    },i/locks,.61+.33*noise(i+71));
  }
  return mesh.finish();
}

export function wavyHair(head,light) {
  const mesh=hairMesh(head);
  const center=[-.020,.079,0],axes=[.106,.119,.095];
  const hem=theta=>{
    const front=(Math.cos(theta)+1)*.5;
    const temple=Math.sin(theta);
    return (light?2.34:2.21)-1.15*front+.047*Math.sin(theta*5)+(light?0:.066*temple);
  };
  scalp(mesh,{center,axes,hem});
  const locks=49;
  for(let i=0;i<locks;i++){
    const angle=i/locks*TAU+(noise(i+18)-.5)*.15;
    const front=(Math.cos(angle)+1)*.5;
    const fringe=Math.max(0,Math.cos(angle-.20));
    const sign=Math.sin(angle)<0?-1:1;
    const root=.28+.65*noise(i+60);
    const end=hem(angle)+(light?.12:.09)+.22*(noise(i+31)-.45);
    const lift=(light?.011:.022)*fringe*(noise(i+3)*.64+.36);
    const sweep=light?sign*(.34+.17*front):.43+.43*fringe;
    const furrow=light?.115:.04;
    const wave=light?.099:.060;
    const frame=u=>{
      const theta=angle+sweep*(u-.55)+wave*Math.sin(u*7+i*.48);
      const phi=mix(root,end,u)+furrow*Math.sin(u*5+angle)*u;
      return [Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];
    };
    const path=u=>{
      const dir=frame(u);
      const arch=Math.sin(Math.PI*u);
      const curl=Math.sin(u*10+i*.93)*u*u;
      const layer=.008+(.012+lift)*arch+.005*curl;
      const p=add(center,dir.map((value,axis)=>value*(axes[axis]+layer)));
      p[1]+=(light?.008:.014)*curl;
      if(!light)p[2]+=.015*fringe*u;
      return p;
    };
    const spread=.015+.011*noise(i+13);
    strand(mesh,path,frame,u=>{
      const taper=(.30+.70*Math.sin(Math.PI*u)**.66)*(1-.93*u**7);
      return [Math.max(.0006,spread*taper*.37),Math.max(.0009,spread*taper)];
    },i/locks,(light?.82:.61)*(.53+.47*noise(i+47)));
  }
  return mesh.finish();
}

export function hairMotion(motion,dt,{speed,heading,roll,wet,impact,style}) {
  if(dt<=0)return motion;
  const elapsed=Math.min(dt,.05);
  const immerse=wet?1:0;
  const wetness=motion.wetness+(immerse-motion.wetness)*(1-Math.exp(-elapsed*(wet?3.4:.33)));
  const turn=Math.atan2(Math.sin(heading-motion.heading),Math.cos(heading-motion.heading));
  const accel=(speed-motion.speed)/elapsed;
  const flexibility=style===1?1.0:style===2?.78:.64;
  const x=(Math.max(-.4,Math.min(.4,accel*.022))-speed*.013)*flexibility;
  const z=(Math.max(-.5,Math.min(.5,turn/elapsed*.14))-.10*roll)*flexibility;
  const bend=1-Math.exp(-elapsed*(wet?5:9));
  return {
    wetness,heading,speed,
    x:mix(motion.x,x,bend),
    y:mix(motion.y,impact?-.32:-.072*wetness,bend),
    z:mix(motion.z,z,bend),
  };
}
