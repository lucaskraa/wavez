const tau=Math.PI*2;
const random=x=>((Math.sin((x+.3)*127.1+311.7)*43758.5453)%1+1)%1;
const copy=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];

function mesh() {
  const out=[];
  function triangle(a,b,c,ink,motion=[0,0,0]){
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((q,i)=>q-a[i]);
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],l=Math.hypot(...n)||1;
    for(const p of [a,b,c])out.push(...p,...n.map(q=>q/l),...ink,...motion);
  }
  function quad(a,b,c,d,color,motion){
    triangle(a,b,c,color,motion);triangle(a,c,d,color,motion);
  }
  function bulb(center,axes,rows,columns,color){
    const at=(j,k)=>{
      const a=j*Math.PI/rows,b=k*tau/columns;
      return copy(center,axes[0]*Math.sin(a)*Math.cos(b),axes[1]*Math.cos(a),axes[2]*Math.sin(a)*Math.sin(b));
    };
    for(let j=0;j<rows;j++)for(let k=0;k<columns;k++){
      const ink=color.map(v=>v*(.86+.19*random(j*4.9+k)));
      if(j===0)triangle(at(j,k),at(j+1,k+1),at(j+1,k),ink);
      else if(j===rows-1)triangle(at(j,k),at(j,k+1),at(j+1,k),ink);
      else quad(at(j,k),at(j,k+1),at(j+1,k+1),at(j+1,k),ink);
    }
  }
  return {out,triangle,quad,bulb};
}

function crabModel(){
  const {out,triangle,quad,bulb}=mesh();
  const shell=[.72,.288,.112],edge=[.86,.49,.275],leg=[.53,.236,.108],cream=[.91,.68,.44];
  bulb([0,.070,0],[.128,.065,.077],5,12,shell);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const z=-.052+i*.034,base=[side*.083,.065,z];
      const joint=[side*(.142+(1-i/5)*.036),.072,z-.022];
      const toe=[side*(.223+(1-i/5)*.029),.009,z-.036-(i===3?.028:0)];
      const motion=[side,(i+(side===1?.5:0))*Math.PI,base[0]];
      quad(copy(base,0,.012,.007),copy(joint,0,.012,.008),copy(joint,0,-.008,-.009),
        copy(base,0,-.008,-.007),leg,motion);
      quad(copy(joint,0,.012,.008),copy(toe,0,.009,.006),copy(toe,0,-.003,-.008),
        copy(joint,0,-.008,-.009),edge,motion);
    }
    const base=[side*.11,.066,.043],wrist=[side*.175,.065,.102];
    quad(copy(base,0,.01,.018),copy(wrist,0,.017,.024),copy(wrist,0,-.012,-.014),copy(base,0,-.014,-.014),leg);
    bulb([side*.183,.065,.109],[.043,.027,.041],3,7,edge);
    triangle([side*.21,.079,.115],[side*.207,.080,.165],[side*.178,.083,.125],cream);
    triangle([side*.165,.052,.123],[side*.197,.055,.153],[side*.193,.059,.118],shell);
    bulb([side*.044,.128,.033],[.012,.019,.011],3,6,edge);
    bulb([side*.044,.146,.048],[.015,.014,.014],3,6,[.112,.090,.055]);
  }
  return out;
}

function gullModel(){
  const {out,triangle,quad,bulb}=mesh();
  bulb([0,0,.044],[.086,.061,.203],4,9,[.85,.86,.81]);
  bulb([0,.041,.207],[.058,.064,.067],4,8,[.91,.91,.86]);
  triangle([-.025,.033,.258],[.022,.04,.259],[0,.020,.345],[.94,.57,.18]);
  quad([-.060,-.019,-.118],[.061,-.019,-.118],[.042,-.030,-.284],[-.062,-.030,-.281],[.83,.84,.80]);
  for(const side of [-1,1]){
    const shoulder=[side*.049,.004,.090],tip=[side*.586,0,-.152],elbow=[side*.258,.029,.034];
    const motion=[side,0,side*.05];
    quad(shoulder,elbow,[side*.296,.028,-.143],[side*.061,-.016,-.090],[.80,.81,.80],motion);
    quad(elbow,[side*.449,.018,-.048],[side*.448,.012,-.197],[side*.296,.028,-.143],[.70,.73,.77],motion);
    triangle([side*.449,.018,-.048],tip,[side*.448,.012,-.197],[.20,.23,.25],motion);
    triangle([side*.448,.012,-.197],tip,[side*.541,-.003,-.221],[.15,.17,.19],motion);
    triangle([side*.46,.018,-.096],[side*.525,.008,-.136],[side*.486,.008,-.161],[.87,.88,.83],motion);
    triangle([side*.053,.071,.235],[side*.061,.052,.239],[side*.047,.054,.251],[.13,.13,.14]);
    quad([side*.036,-.030,.064],[side*.040,-.030,.064],[side*.038,-.106,.054],
      [side*.031,-.106,.054],[.74,.55,.27],[0,1,0]);
    triangle([side*.033,-.104,.04],[side*.055,-.108,.098],[side*.021,-.107,.1],[.74,.55,.27],[0,1,0]);
  }
  return out;
}

function fishModel(){
  const {out,triangle,bulb}=mesh();
  bulb([0,0,0],[.039,.036,.139],4,9,[.52,.67,.65]);
  triangle([0,0,-.103],[0,.058,-.191],[0,-.046,-.199],[.39,.57,.55]);
  triangle([0,.025,.051],[0,.082,-.028],[0,.030,-.052],[.64,.74,.66]);
  for(const side of [-1,1]){
    triangle([side*.036,-.012,-.075],[side*.070,-.032,.006],[side*.027,-.016,.032],[.59,.68,.64]);
    triangle([side*.038,.006,.100],[side*.039,.004,.112],[side*.039,-.005,.099],[.13,.23,.24]);
  }
  return out;
}

function grasses(){
  const {out,triangle,quad}=mesh();
  for(let i=0;i<17;i++){
    const a=i*2.39996,s=Math.sin(a),c=Math.cos(a);
    const height=.22+random(1+i)*.35,length=.22+random(i+7)*.28,width=.036+random(i+4)*.019;
    const color=[.27+random(i)*.14,.365+random(i+58)*.11,.175+random(i)*.065];
    const at=(u,k)=>[s*(.024+length*u*u)+c*k,height*u,c*(.024+length*u*u)-s*k];
    const base=width*.41;
    quad(at(0,-base),at(0,base),at(.53,width*.43),at(.53,-width*.43),color);
    triangle(at(.53,-width*.43),at(.53,width*.43),at(1,0),color.map(v=>v*1.12));
  }
  return out;
}

export const faunaMesh=kind=>new Float32Array([grasses,crabModel,gullModel,fishModel][kind]());
