export function ease(from, to, time) {
  const u=Math.max(0,Math.min(1,(time-from)/(to-from)));
  return u*u*(3-2*u);
}

export const waterMountDuration=1.52;

// Each stage has its own support: soles, palms, front knee, then chest.
const mounts=[
  {time:0, hip:[-.39,.85,0], chest:[-.24,1.18,0], hands:[.40,.51,.23], feet:[-.42,.080,.12], tilt:.12},
  {time:.35, hip:[-.45,.69,0], chest:[-.15,.87,0], hands:[.39,.25,.23], feet:[-.46,.082,.135], tilt:.38},
  {time:.66, hip:[-.31,.48,0], chest:[.08,.61,0], hands:[.44,.055,.245], feet:[-.44,.085,.13], tilt:.70},
  {time:.99, hip:[-.24,.31,0], chest:[.14,.40,0], hands:[.46,.055,.23], feet:[-.88,.18,.10], tilt:1.2},
  {time:1.27, hip:[-.24,.19,0], chest:[.20,.26,0], hands:[.48,.095,.23], feet:[-1.02,.14,.10], tilt:1.37},
  {time:1.52, hip:[-.24,.16,0], chest:[.20,.24,0], hands:[.47,.15,.25], feet:[-1.02,.14,.10], tilt:1.37},
];

export function mountPose(time, footLevel) {
  const index=mounts.findIndex(key=>time<key.time);
  const next=index<0?mounts.length-1:Math.max(1,index);
  const a=mounts[next-1], b=mounts[next], f=ease(a.time,b.time,time);
  const mix=(x,y)=>x+(y-x)*f;
  const at=key=>a[key].map((value,i)=>mix(value,b[key][i]));
  const hip=at('hip'),chest=at('chest'),hands=at('hands'),feet=at('feet');
  const tilt=mix(a.tilt,b.tilt), sin=Math.sin(tilt),cos=Math.cos(tilt);
  const up=[sin,cos,0],front=[cos,-sin,0];
  const neck=[chest[0]+up[0]*.19,chest[1]+up[1]*.19,0];
  const head=[neck[0]+.11*up[0],neck[1]+.10+up[1]*.09,0];
  const limbs=[-1,1].map(k=>{
    const release=ease(k<0?.53:.78,k<0?.98:1.2,time);
    const ankle=[-.44+(feet[0]+.44)*release,footLevel+(feet[1]-footLevel)*release,k*feet[2]];
    return {
      k,hip:[hip[0],hip[1],k*.105],
      knee:[ankle[0]+.26,ankle[1]+.22,k*.12],
      ankle,toe:[ankle[0]+.11*(1-release)-.12*release,ankle[1]-.035,k*.115],
      shoulder:[chest[0]+.10*up[0],chest[1]+.10*up[1],k*.18],
      elbow:[hands[0]-.13,hands[1]+.19,k*.33],hand:[hands[0],hands[1],k*hands[2]],
    };
  });
  return {hip,chest,neck,head,front,up,side:[0,0,1],limbs};
}

export function sandalRelease(time,start) {
  const lift=ease(start,start+.17,time)*(1-ease(start+.24,start+.46,time));
  const weight=ease(start-.18,start+.09,time)*(1-ease(start+.29,start+.59,time));
  return {lift,weight,released:time>=start+.23};
}
