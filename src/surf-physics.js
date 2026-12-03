const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export const radians=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
const drag=(value,target,dt,rate)=>target+(value-target)*Math.exp(-dt*rate);

export function createRide() {
  return {rail:0,pocket:-4.3,manual:0,energy:0,groundMove:null,airPeak:0,carryTime:0};
}

// Velocities use world axes; cross-face motion is relative to the moving crest.
export function rideForces(ride,dt,frame) {
  const {board,athlete,vx,vz,q,height,slope,crestSpeed,b,dir,boost,crouch,air,section,practice}=frame;
  const speed=Math.abs(vx);
  const pocketAvailable=section.curl>.32&&q>-7.5&&q<0&&height>1.8;
  let bias=b*(pocketAvailable&&crouch?2.5:4.5)*board.response;
  if(b) {
    ride.manual=1.05;
    ride.pocket=clamp(q,-8,-1.1);
  } else {
    ride.manual=Math.max(0,ride.manual-dt);
    if(!ride.manual)ride.pocket=drag(ride.pocket,-4.3,dt,2.1);
    bias=clamp((ride.pocket-q)*1.12,-2.6,2.6);
  }
  if(crouch&&pocketAvailable)bias=clamp((-section.reach*.70-q)*2.7+b*2.45,-4.4,4.4);

  const gravity=clamp(-slope*(vz+crestSpeed),-2.5,2.5);
  ride.energy=clamp(ride.energy+dt*(gravity*.9+(boost?.9:0)-.65),0,2.8);
  ride.rail=drag(ride.rail,clamp(bias/4.6,-1,1),dt,air>0?2:6.8);
  const grip=clamp(speed/6.2,.41,1)*board.response;
  const untrimmed=(boost?10.9:8)*board.speed*athlete.speed;
  const normalSpeed=untrimmed*clamp(.88+.061*height+.119*gravity,.66,1.43)+ride.energy;
  // The training wave preserves its set line and launch pace for a repeatable tutorial.
  const speedTarget=practice?(boost?12.2:8)*board.speed*athlete.speed*clamp(.90+height*.065+.095*clamp(gravity,-2,2),.72,1.36):normalSpeed;
  const ground=air<=0;
  const nextVx=drag(vx,dir*speedTarget*(crouch?.86:1),dt,ground?clamp(grip*4,2.1,5.8):.28);
  const nextVz=drag(vz,-crestSpeed+bias*(practice?1:clamp(grip,.65,1.1)),dt,ground?5.2:1.35);
  return {vx:nextVx,vz:nextVz,lean:ride.rail,gravity};
}

export function createCombo() {
  return {moves:0,bank:0,expires:0,types:new Map(),waveTypes:new Map()};
}

export function recordMove(combo, name, base, motion) {
  const used=combo.waveTypes.get(name)||0;
  const variety=combo.types.get(name)||0;
  const flow=clamp(.92+motion.speed*.011+motion.balance*.056+motion.height*.018,.88,1.25);
  const repeats=1/(1+Math.max(0,used-1)*.26);
  const points=Math.max(1,Math.round(base*flow*repeats));
  combo.waveTypes.set(name,used+1);
  combo.types.set(name,variety+1);
  combo.moves++;
  combo.expires=4.3;
  if(combo.types.size>1)combo.bank+=Math.round(points*(.15+Math.min(.50,(combo.types.size-2)*.12))*(variety?.30:1));
  return points;
}

export function settleCombo(combo) {
  const points=combo.bank;
  combo.bank=combo.expires=combo.moves=0;
  combo.types.clear();
  return points;
}

export function landingMove(spin,height,balance,kind) {
  const rotation=Math.abs(spin),miss=Math.abs(radians(spin));
  if(rotation>5&&miss<.81&&height>.60) return {name:'360',kind:'spin',points:650};
  if(rotation>2.55&&miss>Math.PI-.46&&balance>.38)
    return {name:kind==='grab'?'AIR REVERSE':'180',kind:'reverse',points:kind==='grab'?420:320};
  if(miss>1.05)return null;
  if(kind==='reentry')return {name:'RE-ENTRY',kind,points:260};
  if(kind==='floater')return {name:'FLOATER',kind,points:170};
  if(kind==='grab')return {name:'RAIL GRAB',kind,points:350};
  return {name:'AÉREO LIMPO',kind:'aerial',points:200};
}
