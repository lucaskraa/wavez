export const isLongboard=id=>[7,15,22].includes(id);
const clamp=x=>Math.max(0,Math.min(1,x));
export function advanceTrim(ride,dt,held,stable){
  const before=ride.trim||0;
  ride.trim=clamp(before+dt*(held&&stable?.78:-1.18));
  if(!ride.trim)ride.noseTime=0;
  if(ride.trim===1&&held&&stable){
    ride.noseTime=(ride.noseTime||0)+dt;
    if(ride.noseTime>=.55&&!ride.scoredNose){
      ride.scoredNose=true;
      return true;
    }
  }else ride.noseTime=0;
  return false;
}
// Alternate support feet. Each planted foot stays fixed in board space.
export function crossStep(q,trim){
  const travel=trim*3;
  for(const key of ['hip','chest','neck','head'])q[key][0]+=1.04*trim;
  for(const l of q.limbs){
    const front=l.k<0;
    const progress=clamp(travel-(front?1:0));
    const final=front?0:clamp(travel-2);
    const lift=Math.sin(Math.PI*progress)+Math.sin(Math.PI*final);
    const offset=front?.97*progress:.94*progress+.56*final;
    for(const key of ['ankle','toe']){
      l[key][0]+=offset;
      l[key][1]+=.115*lift;
      l[key][2]+=l.k*(.075*lift+.04*trim);
    }
    for(const key of ['hip','shoulder','elbow','hand'])l[key][0]+=1.04*trim;
    l.hand[1]+=.19*trim+.05*l.k*lift;
    l.elbow[1]+=.09*trim;
  }
}
