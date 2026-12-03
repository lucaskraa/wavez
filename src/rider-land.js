import { ease } from './choreography.js';
import { boardHandling } from './boards.js';

const TAU=Math.PI*2;
const mix=(a,b,u)=>a+(b-a)*u;
const wrap=u=>((u%1)+1)%1;

export function strideLength(speed) {
  return mix(1.02,1.51,ease(2.25,4.15,speed));
}

export function footfall(cycle,side,speed) {
  const run=ease(2.25,4.15,speed),move=ease(.025,.83,speed);
  const phase=wrap(cycle/TAU+(side>0?.5:0));
  const stance=mix(.61,.405,run);
  const travel=strideLength(speed)*stance*.5;
  if(phase<stance){
    const support=phase/stance;
    const heel=ease(.62,1,support)*(.028+.060*run);
    const toe=ease(0,.24,support)*.026;
    return {x:mix(travel,-travel,support)*move,lift:0,
      heel:heel*move,toe:toe*move,flex:ease(.66,1,support)*move};
  }
  const flight=(phase-stance)/(1-stance);
  const arch=Math.sin(flight*Math.PI);
  return {
    x:mix(-travel,travel,ease(0,1,flight))*move,
    lift:arch*(.078+.17*run)*move,
    heel:(1-ease(0,.29,flight))*(.028+.060*run)*move,
    toe:ease(.57,1,flight)*.026*move,
    flex:arch*move*(.68+.23*run),
  };
}

export function boardRail(id,length,width) {
  const fish=[6,14,20].includes(id),long=[7,15,22].includes(id);
  const skim=[16,17,18,24,25].includes(id);
  const x=skim?-.10:long?-.27:fish?-.14:-.17;
  const station=(x+1.23)/2.58;
  const exponent=skim?(id===16?.42:.54):long?.36:id===21?.48:id===19?.77:.58;
  const halfWidth=(skim?.37:id===19?.267:.30)*Math.sin(Math.PI*station)**exponent
    *(1-.14*station)*(fish?1.08:1)*width;
  const thickness=(skim?(id===16?.024:.057)*.29:.039);
  return {x:x*length*boardHandling(id).carry,width:halfWidth,thickness,long,skim};
}

export function sandalGeometry(front) {
  const points=[],normals=[],indices=[],steps=11,sides=12;
  const start=front?.006:-.123,end=front?.137:.017;
  for(let i=0;i<=steps;i++){
    const x=mix(start,end,i/steps),t=(x+.123)/.260;
    const tip=Math.sin(Math.PI*t)**.30;
    const width=(.051+.008*ease(.46,.9,t))*tip;
    const height=(.008+.0015*(1-t))*(.72+.28*tip);
    const bend=.008*ease(.84,1,t);
    for(let j=0;j<=sides;j++){
      const angle=j/sides*TAU;
      points.push(x,.010+bend+Math.sin(angle)*height,Math.cos(angle)*width);
      const normal=[(x>0?1:-1)*(1-tip)*.8,Math.sin(angle),Math.cos(angle)];
      const n=Math.hypot(...normal);
      normals.push(...normal.map(v=>v/n));
      if(i<steps&&j<sides){
        const a=i*(sides+1)+j,b=a+sides+1;
        indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  return {points,normals,indices};
}
