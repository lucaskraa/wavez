const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const ease=v=>{const u=clamp(v,0,1);return u*u*(3-2*u);};
const tau=Math.PI*2;

function afloat(rival,swimming) {
  const breath=Math.sin(rival.paddle*2.5)*.019;
  const pose={
    hip:[-.23,.15,0],chest:[.20,.28+breath,0],neck:[.34,.36+breath,0],head:[.47,.43+breath,0],
    front:[.12,-1,0],up:[1,.13,0],side:[0,0,1],limbs:[],
  };
  const speed=Math.hypot(rival.vx,rival.vz);
  const reach=.30+clamp(speed*.38,0,.69);
  for(const k of [-1,1]){
    const cycle=rival.paddle*tau+(k>0?Math.PI:0);
    const sweep=Math.sin(cycle)*reach;
    const recovery=Math.max(0,Math.cos(cycle));
    const kick=swimming?Math.sin(cycle*2+k)*.11:0;
    pose.limbs.push({
      k,hip:[-.26,.16,k*.107],knee:[-.63,.16+Math.max(0,kick),k*.10],
      ankle:[-.96,.11+kick,k*.10],toe:[-1.075,.085+kick,k*.10],
      shoulder:[.30,.28,k*.16],elbow:[.34+sweep*.21,.13+recovery*.36,k*(.21+reach*.095)],
      hand:[.31+sweep*.53,.015+recovery*.27,k*(.20+reach*.15)],
    });
  }
  return pose;
}

export function rivalPose(rival,time) {
  const swimming=rival.phase==='wipe'||rival.phase==='swim'||rival.phase==='recover';
  const prone=afloat(rival,swimming);
  if(rival.phase!=='ride')return prone;
  const crouch=.18*rival.crouch+.12*clamp(rival.air,0,1);
  const edge=rival.edge,anticipation=Math.sin(Math.PI*clamp(rival.moveTime/.96,0,1));
  const load=rival.trick?.length?anticipation:0;
  const hip=[.03+edge*.08,.78-crouch-load*.09,.03+edge*.045];
  const chest=[.07+edge*.12,1.095-crouch-load*.12,.06-edge*.035];
  const upright={
    hip,chest,neck:[chest[0]+.03,chest[1]+.18,chest[2]+.02],head:[chest[0]+.05,chest[1]+.33,chest[2]+.006],
    front:[.16*rival.direction,-.05,.99],up:[edge*.09,1,-edge*.12],side:[-.95,0,.08],limbs:[],
  };
  for(const k of [-1,1]){
    const lead=k===-1;
    const drift=Math.sin(time*3.1+k)*.023;
    const extension=(lead?.39:.30)+load*.13;
    const grip=rival.trick==='air'&&rival.air>.20&&k===1;
    upright.limbs.push({
      k,hip:[hip[0]-k*.12,hip[1]-.025,hip[2]],
      knee:[-k*.29,.48-crouch*.36,.22+edge*.04],ankle:[-k*.43,.105,-k*.028],toe:[-k*.43+.03,.061,.106],
      shoulder:[chest[0]-k*.19,chest[1]+.095,chest[2]],elbow:[-k*extension,.94-crouch,lead?.10:.17],
      hand:grip?[-.27,.13,.20]:[-k*(extension+.11),.83-crouch+(lead?.14:0)+drift,lead?.21:.23],
    });
  }
  const blend=ease(rival.stand);
  const pose={};
  for(const part of ['hip','chest','neck','head','front','up','side'])pose[part]=mix(prone[part],upright[part],blend);
  pose.limbs=prone.limbs.map((limb,i)=>{
    const result={k:limb.k};
    for(const part of ['hip','knee','ankle','toe','shoulder','elbow','hand'])result[part]=mix(limb[part],upright.limbs[i][part],blend);
    const palms=ease((rival.stand-.06)/.22)*(1-ease((rival.stand-.5)/.27));
    result.hand=mix(result.hand,[.34,.055,.185*limb.k],palms);
    result.elbow=mix(result.elbow,[.21,.27,.26*limb.k],palms);
    return result;
  });
  return pose;
}

export function interviewPose(pose,time,won,guest) {
  const breathing=Math.sin(time*2.1)*.016;
  pose.hip[2]+=.019*Math.sin(time*.7);
  pose.chest[1]+=breathing;
  pose.neck[1]+=breathing;
  pose.head[2]+=.015*Math.sin(time*1.45);
  for(const limb of pose.limbs){
    const k=limb.k;
    if(won){
      limb.elbow=[.12,1.30,k*.31];
      limb.hand=[.18,1.66+k*.08+Math.sin(time*3+k)*.035,k*.33];
    }else if(guest&&k===1){
      const gesture=.5+.5*Math.sin(time*2.2);
      limb.elbow=[.12,1.08,.27];
      limb.hand=[.27+.06*gesture,1.05+.14*gesture,.17];
    }
  }
  return pose;
}

export function plinthMesh(){
  const p=[],n=[],ix=[];
  for(const [axis,a,b,c] of [
    [[0,1,0],[-1,1,1],[1,1,1],[1,1,-1]],[[0,-1,0],[-1,-1,-1],[1,-1,-1],[1,-1,1]],
    [[0,0,1],[-1,-1,1],[1,-1,1],[1,1,1]],[[0,0,-1],[1,-1,-1],[-1,-1,-1],[-1,1,-1]],
    [[1,0,0],[1,-1,1],[1,-1,-1],[1,1,-1]],[[-1,0,0],[-1,-1,-1],[-1,-1,1],[-1,1,1]],
  ]){
    const start=p.length/3;
    p.push(...a,...b,...c,...a.map((v,i)=>v-b[i]+c[i]));
    for(let k=0;k<4;k++)n.push(...axis);
    ix.push(start,start+1,start+2,start,start+2,start+3);
  }
  return {p,n,ix};
}
