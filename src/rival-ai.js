import { boardHandling } from './boards.js';
import { barrelSection, barrelSpace, nearestWave, shoreLine, waterHeight, waveCenter, waveHeight } from './ocean.js';

export const competitors = {
  Duda:  { role:'Anfitrião do pico', kit:0, board:7, paddle:2.9, pace:6.45, line:-5.5, interval:5.9, risk:.16, move:'carve', color:[.25,.53,.57] },
  Fábio: { role:'Campeão de Caiobá', kit:2, board:23, paddle:3.7, pace:8.55, line:-2.8, interval:4.4, risk:.62, move:'snap', color:[.71,.24,.22] },
  Caio:  { role:'Especialista em aéreos', kit:2, board:6, paddle:3.45, pace:8, line:-3.5, interval:4.9, risk:.59, move:'air', color:[.70,.50,.21] },
  Nando: { role:'Leitor de tubos', kit:1, board:14, paddle:3.25, pace:7.65, line:-4.2, interval:5.2, risk:.35, move:'barrel', color:[.21,.46,.35] },
  Tainá: { role:'Técnica de bateria', kit:0, board:21, paddle:3.5, pace:7.9, line:-4.6, interval:5.3, risk:.26, move:'cutback', color:[.52,.27,.55] },
};

const moveNames={carve:'carve',snap:'snap',air:'aéreo',barrel:'tubo',cutback:'cutback'};
const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
const damp=(from,to,response,dt)=>to+(from-to)*Math.exp(-response*dt);

export function createRival(name,index,homeX,time) {
  const profile=competitors[name];
  const lane=(index%2===0?1:-1)*(6.3+index*5.3);
  const x=homeX+lane,z=shoreLine(x)+12.5+index*2.8;
  return {
    name,profile,lane,homeX,x,z,heading:-Math.PI/2,direction:lane>0?1:-1,
    phase:'paddle',wave:nearestWave(x,z,time),vx:0,vz:0,age:0,paddle:0,
    rest:1.2+index*.75,notes:[],interference:0,points:0,air:0,vy:0,stand:0,
    edge:0,pitch:0,roll:0,spin:0,stability:1,crouch:0,tubeTime:0,
    nextMove:profile.interval*.38+index*.23,
    trick:null,moveTime:0,acted:false,looseBoard:null,moves:new Set(),
  };
}

// The sign convention matches the player board pose: local +X is the nose.
function pointBoard(rival,to,dt,rate=5.8) {
  rival.heading+=Math.atan2(Math.sin(to-rival.heading),Math.cos(to-rival.heading))*(1-Math.exp(-rate*dt));
}

function updateMotion(rival,dt) {
  rival.x=clamp(rival.x+rival.vx*dt,-145,145);
  rival.z=clamp(rival.z+rival.vz*dt,shoreLine(rival.x)+.7,75);
}

function pursue(rival,x,z,speed,dt) {
  const dx=x-rival.x,dz=z-rival.z,dist=Math.hypot(dx,dz);
  const scale=Math.min(speed/Math.max(.1,dist),1.5);
  rival.vx=damp(rival.vx,dx*scale,4,dt);
  rival.vz=damp(rival.vz,dz*scale,4,dt);
  if(dist>.28)pointBoard(rival,-Math.atan2(dz,dx),dt,5);
  updateMotion(rival,dt);
  rival.paddle+=dt*(.43+.27*Math.hypot(rival.vx,rival.vz));
}

// Return a named maneuver only after the rail is unloaded or the landing is supported.
function completeMove(rival,points,name=rival.trick) {
  rival.acted=true;
  rival.points+=points;
  rival.moves.add(name);
  return { kind:'move', name:moveNames[name], rival:rival.name };
}

function finishWave(rival,wipe) {
  const result=rival.age>1.1
    ? {kind:'wave',rival:rival.name,points:rival.points*(wipe?.68:1),variety:rival.moves.size,wipe}
    : null;
  rival.phase=wipe?'wipe':'paddle';
  rival.age=0;
  rival.rest=1.35+rival.profile.risk;
  rival.stand=0;
  rival.air=0;
  rival.vy=0;
  rival.spin=0;
  rival.trick=null;
  rival.crouch=0;
  rival.tubeTime=0;
  rival.looseBoard=wipe?{
    x:clamp(rival.x+rival.direction*2.2,-145,145),
    z:Math.max(shoreLine(rival.x)+1,rival.z-.72),heading:rival.heading,
  }:null;
  return result;
}

function rideWave(rival,dt,time) {
  const {profile}=rival,board=boardHandling(profile.board);
  const crest=waveCenter(rival.wave,rival.x,time);
  const height=waveHeight(rival.wave,rival.x,time);
  const q=rival.z-crest,depth=rival.z-shoreLine(rival.x);
  const section=barrelSection(rival.wave,rival.x,time);
  const steepness=(waterHeight(rival.x,rival.z+.24,time)-waterHeight(rival.x,rival.z-.24,time))/.48;
  rival.stand=Math.min(1,rival.stand+dt*1.54);
  let target=profile.line;

  if(!rival.trick&&rival.age>=rival.nextMove&&rival.stand>.82&&depth>9){
    const kind=profile.move;
    if(kind!=='barrel'||(section.curl>.35&&height>1.44)){
      rival.trick=kind;
      rival.moveTime=0;
      rival.acted=false;
      rival.nextMove=rival.age+profile.interval;
    }
  }

  let action=null;
  if(rival.trick){
    rival.moveTime+=dt;
    const clock=rival.moveTime;
    const pulse=Math.sin(Math.PI*clamp(clock/1.5,0,1));
    switch(rival.trick){
      case 'carve':
        target-=2.65*pulse;
        if(clock>1.25&&!rival.acted&&q<-.7&&q>-8)action=completeMove(rival,37);
        break;
      case 'snap':
        target+=clock<.68?2.2:-1.6*pulse;
        if(clock>=.72&&!rival.acted&&q> -2.4){
          rival.vz-=1.3;
          action=completeMove(rival,70);
        }
        break;
      case 'cutback':
        target-=1.1*pulse;
        if(clock>=.55&&!rival.acted&&Math.abs(rival.vx)>3.4&&q>-8){
          rival.direction*=-1;
          action=completeMove(rival,57);
        }
        break;
      case 'air':
        target+=2.28*pulse;
        if(clock>.44&&clock<1&&rival.air<=0&&!rival.acted&&q>-4.1&&q<-.4&&Math.abs(rival.vx)>5.2){
          rival.air=.046;
          rival.vy=3.6+height*.33;
        }
        if(rival.air>0){
          rival.vy-=9.81*dt;
          rival.air+=rival.vy*dt;
          // Larger swells give Caio more rotation, but also a tighter landing window.
          rival.spin+=dt*rival.direction*(.53+profile.risk*height*.29);
          if(rival.air<=0){
            rival.air=0;
            const unsafe=Math.abs(rival.spin)>1.18||q>1.3||q< -7.7;
            if(unsafe)return finishWave(rival,true);
            rival.spin=0;
            action=completeMove(rival,88+height*14);
          }
        }
        break;
      case 'barrel': {
        target=-section.reach*.71;
        const inside=barrelSpace(rival.wave,rival.x,rival.z,time)>1.10;
        rival.crouch=damp(rival.crouch,inside||section.curl>.44?1:0,7,dt);
        if(inside)rival.tubeTime+=dt;
        else if(!rival.acted&&rival.tubeTime>.6){
          action=completeMove(rival,83*rival.tubeTime);
          rival.moveTime=2.1;
          rival.tubeTime=0;
        }
        if(section.curl<.28)rival.moveTime=2.1;
        break;
      }
    }
    const duration=rival.trick==='barrel'?2.1:1.52;
    if(rival.moveTime>=duration&&rival.air<=0){
      if(rival.trick==='barrel'&&!rival.acted&&rival.tubeTime>.7)action=completeMove(rival,55*rival.tubeTime);
      rival.trick=null;
      rival.tubeTime=0;
    }
  }else rival.crouch=damp(rival.crouch,0,6,dt);

  const rail=clamp((target-q)*2.4,-4.5,4.5);
  const gravity=clamp(-steepness*(rival.vz+3.3),-1.8,2)*.12;
  const speed=profile.pace*board.speed*clamp(.86+height*.067+gravity,.62,1.35)*(1-.13*rival.crouch);
  if(Math.abs(rival.x-rival.homeX)>29&&Math.sign(rival.x-rival.homeX)===rival.direction&&rival.air<=0)rival.direction*=-1;
  rival.vx=damp(rival.vx,rival.direction*speed,rival.air>0?.72:2.8,dt);
  rival.vz=damp(rival.vz,-3.3+rail,4.1,dt);
  rival.edge=damp(rival.edge,rail/5,6,dt);
  rival.pitch=damp(rival.pitch,clamp(steepness*(rival.vz+3.3)*.017,-.26,.26),7,dt);
  rival.roll=damp(rival.roll,clamp(-rival.edge*.31+(rival.trick==='cutback'?.10*rival.direction:0),-.46,.46),7,dt);
  pointBoard(rival,-Math.atan2(rival.vz+3.3,rival.vx),dt,rival.air>0?2:6);
  updateMotion(rival,dt);

  const inPocket=q>=-8&&q<=.8;
  const loss=(!inPocket?.67:0)+Math.abs(rail)*(.031+profile.risk*.025)/board.stability;
  rival.stability=clamp(rival.stability+dt*(.24-loss),0,1);
  rival.points+=dt*(.8+Math.min(14,Math.abs(rival.vx))*.8+(inPocket?5:0)+height*1.5);
  if(rival.stability===0)return finishWave(rival,true);
  if(depth<3.1||height<.92||q>3.1||q< -10.7||rival.age>13.5)return finishWave(rival,false);
  return action;
}

export function stepRival(rival,dt,time,permit) {
  rival.age+=dt;
  if(rival.phase==='ride')return rideWave(rival,dt,time);
  if(rival.phase==='wipe'){
    rival.vx*=Math.exp(-dt*3.4);
    rival.vz*=Math.exp(-dt*2.5);
    rival.roll=Math.sin(rival.age*8)*.49;
    updateMotion(rival,dt);
    if(rival.age>.64){rival.phase='swim';rival.age=0}
    return;
  }
  if(rival.phase==='swim'){
    const board=rival.looseBoard;
    board.z=Math.max(shoreLine(board.x)+.9,board.z-dt*.21);
    pursue(rival,board.x,board.z,1.78,dt);
    if(Math.hypot(board.x-rival.x,board.z-rival.z)<.82){
      rival.phase='recover';
      rival.age=0;
    }
    return;
  }
  if(rival.phase==='recover'){
    rival.vx*=Math.exp(-dt*4);
    rival.vz*=Math.exp(-dt*4);
    updateMotion(rival,dt);
    if(rival.age>.63){
      rival.phase='paddle';
      rival.age=0;
      rival.looseBoard=null;
    }
    return;
  }

  const {profile}=rival;
  const lineupX=clamp(rival.homeX+rival.lane,-142,142);
  const lineupZ=shoreLine(lineupX)+16.6+Math.abs(rival.lane)*.10;
  const wave=nearestWave(rival.x,rival.z+1.15,time);
  const q=rival.z-waveCenter(wave,rival.x,time);
  const height=waveHeight(wave,rival.x,time);
  rival.rest=Math.max(0,rival.rest-dt);
  rival.pitch=damp(rival.pitch,0,7,dt);
  rival.roll=damp(rival.roll,0,7,dt);
  const onFace=q> -7.2&&q< -.65&&height>1.36&&rival.z-shoreLine(rival.x)>9;
  if(rival.rest===0&&onFace&&permit(rival,wave)){
    rival.phase='ride';
    rival.wave=wave;
    rival.age=0;
    rival.stand=0;
    rival.points=0;
    rival.moves.clear();
    rival.stability=1;
    rival.nextMove=.89+profile.interval*.19;
    const right=waveHeight(wave,rival.x+5,time);
    const left=waveHeight(wave,rival.x-5,time);
    rival.direction=right>left?1:-1;
    rival.vx=rival.direction*3.7;
    rival.vz=-3.3;
    return {kind:'claim', rival:rival.name};
  }
  // Paddle out to the next takeoff area instead of snapping back to a spawn.
  pursue(rival,lineupX,lineupZ,profile.paddle/boardHandling(profile.board).drag,dt);
}
