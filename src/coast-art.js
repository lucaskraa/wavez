import {waterfront} from './matinhos.js';
// Landmarks are fictional reconstructions inspired by the coast of Paraná.
export const coastStops = [0,31,-37,18,55,-15,-21];

const palettes = [
  { foliage:[.27,.39,.20], sand:[.68,.61,.45], tile:[.58,.25,.17], rock:[.37,.41,.34] },
  { foliage:[.23,.33,.22], sand:[.69,.66,.50], tile:[.44,.30,.25], rock:[.39,.39,.38] },
  { foliage:[.37,.43,.25], sand:[.74,.66,.47], tile:[.61,.31,.21], rock:[.48,.43,.35] },
  { foliage:[.28,.40,.30], sand:[.65,.61,.48], tile:[.43,.36,.24], rock:[.32,.36,.32] },
  { foliage:[.22,.37,.25], sand:[.72,.66,.49], tile:[.52,.25,.20], rock:[.35,.39,.34] },
  { foliage:[.27,.39,.20], sand:[.67,.59,.43], tile:[.58,.25,.17], rock:[.37,.41,.34] },
];

const wood=[.45,.34,.24],white=[.86,.82,.68],rust=[.66,.28,.19],teal=[.21,.49,.53];
const fract=value=>value-Math.floor(value);
const random=seed=>fract(Math.sin(seed*127.1+40.7)*43758.5453);
const mix=(a,b,u)=>a.map((value,i)=>value+(b[i]-value)*u);
const darken=(color,amount)=>color.map(value=>value*amount);

export function beachSet(chapter, shore, ground, normal) {
  const p=[],n=[],ix=[],colors=[],tags=[];
  const center=coastStops[chapter],palette=palettes[chapter]||palettes[1];

  function face(a,b,c,color,material=1){
    const k=p.length/3,nn=normal(a,b,c);
    for(const point of [a,b,c]){
      p.push(...point);n.push(...nn);colors.push(...color);tags.push(material,0,0);
    }
    ix.push(k,k+1,k+2);
  }
  function quad(a,b,c,d,color,material=1){
    face(a,b,c,color,material);face(a,c,d,color,material);
  }
  function block(x,y,z,w,h,d,color,material=21){
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2];
    const top=point=>[point[0],point[1]+h,point[2]];
    quad(b,a,top(a),top(b),color,material);
    quad(c,b,top(b),top(c),color,material);
    quad(e,c,top(c),top(e),color,material);
    quad(a,e,top(e),top(a),color,material);
    quad(top(a),top(e),top(c),top(b),darken(color,1.06),material);
    quad(a,b,c,e,darken(color,.62),material);
  }
  function pole(x,z,height,r=.052,base=ground(x,z)){
    block(x,base,z,r*2,height,r*2,wood);
  }
  function tube(origin,levels,color,material=20){
    for(let i=0;i<levels.length-1;i++)for(let j=0;j<14;j++){
      const point=(level,k)=>[
        origin[0]+Math.cos(k*Math.PI/7)*level[1],
        origin[1]+level[0],
        origin[2]+Math.sin(k*Math.PI/7)*level[1],
      ];
      const a=levels[i],b=levels[i+1];
      quad(point(a,j+1),point(a,j),point(b,j),point(b,j+1),color,material);
    }
  }
  function hills(x,z,width,depth,height,seed){
    const rings=13,sectors=56;
    const point=(row,index)=>{
      const r=row/rings,angle=index/sectors*Math.PI*2;
      const distortion=1+.115*Math.sin(angle*5+seed)+.066*Math.sin(angle*9+seed*1.7);
      const sx=x+Math.cos(angle)*width*r*distortion;
      const sz=z+Math.sin(angle)*depth*r*distortion;
      const crest=Math.max(0,1-r**1.35)**1.31;
      const ridge=(.22*Math.sin(angle*3+seed)+.09*Math.sin(angle*8+seed*.6))*Math.sin(Math.PI*r);
      return [sx,-.9+height*crest*(1+ridge),sz];
    };
    for(let j=0;j<rings;j++)for(let k=0;k<sectors;k++){
      const a=point(j,k),b=point(j,k+1),c=point(j+1,k+1),d=point(j+1,k);
      const rock=height>18?Math.max(0,(j/rings-.74)*4)*(k%11===1?.62:.30):Math.max(0,(j/rings-.62)*1.75);
      const tint=darken(mix(palette.foliage,palette.rock,rock),.82+.29*random(k*3.8+j*7.5+seed));
      if(j===0)face(a,c,d,tint,7);
      else quad(a,b,c,d,tint,7);
    }
  }
  function flags(x,z,wide=false){
    const span=wide?6.4:3.2,height=wide?3.3:2.48;
    const left=ground(x-span,z),right=ground(x+span,z);
    pole(x-span,z,height,.064);pole(x+span,z,height,.064);
    const count=wide?16:9;
    for(let i=0;i<count;i++){
      const u=i/count,a=x-span+.1+u*(span*2-.20),w=(span*2-.2)/count;
      const y=left+(right-left)*u+height-.37*Math.sin(u*Math.PI);
      face([a,y,z],[a+w*.91,y-.018,z],[a+w*.48,y-(wide?.55:.44),z-.074],
        [rust,white,teal,[.81,.62,.26]][i%4],22);
    }
  }
  function kiosk(x,z,trim){
    const y=ground(x,z)+.026;
    block(x,y,z,4.0,.19,2.8,wood);
    for(const a of [-1,1])for(const b of [-1,1])pole(x+a*1.83,z+b*1.18,2.5,.105,y);
    block(x,y,z-1.16,3.7,2.14,.13,[.71,.65,.50],20);
    for(const side of [-1,1]){
      block(x+side*1.83,y,z,.14,2.11,2.28,[.71,.65,.50],20);
      for(let i=0;i<11;i++){
        const u=i/11,v=(i+1)/11,q=u*1.42,r=v*1.42;
        quad([x-2.13,y+2.79-.48*u,z+side*q],[x+2.13,y+2.79-.48*u,z+side*q],
          [x+2.13,y+2.79-.48*v,z+side*r],[x-2.13,y+2.79-.48*v,z+side*r],
          darken(palette.tile,.86+(i%3)*.09),21);
      }
    }
    block(x,y+.18,z+1.12,3.68,.90,.16,trim,21);
    for(let i=0;i<15;i++)block(x-1.66+i*.235,y+.2,z+1.21,.085,.86,.018,darken(trim,.82+i%3*.08));
    block(x,y+1.04,z+1.18,3.77,.10,.39,wood);
    block(x,y+2.04,z+1.23,2.52,.23,.09,trim,20);
    for(let i=0;i<8;i++)block(x-.97+i*.28,y+2.10,z+1.285,.16,.10,.012,white,23);
    for(let i=0;i<2;i++){
      const sx=x+(i===0?-1:1)*1.04;
      for(const side of [-1,1])pole(sx+side*.15,z+1.87,.41,.031,y);
      block(sx,y+.41,z+1.87,.53,.075,.34,trim);
    }
  }
  function umbrellas(x,z,number){
    for(let i=0;i<number;i++){
      const xx=x+i*2.55,zz=z+Math.sin(i*2)*.9,y=ground(xx,zz),color=[teal,rust,[.80,.61,.28]][i%3];
      pole(xx,zz,1.68,.027);
      const points=14;
      const at=(n,r,h)=>[xx+Math.cos(n*Math.PI*2/points)*r*r,y+h,zz+Math.sin(n*Math.PI*2/points)*r];
      for(let j=0;j<points;j++){
        const a=j,c=j+1,edge=j%2?white:color;
        face([xx,y+1.77,zz],at(c,.54,1.65),at(a,.54,1.65),edge,22);
        quad(at(a,.54,1.65),at(c,.54,1.65),at(c,1.1,1.37),at(a,1.1,1.37),edge,22);
        quad(at(a,1.1,1.37),at(c,1.1,1.37),at(c,1.1,1.29),at(a,1.1,1.29),darken(edge,.75),22);
      }
      for(const side of [-1,1]){
        const seat=xx+side*.57,seatZ=zz+.26,g=ground(seat,seatZ);
        for(const n of [-1,1])pole(seat+n*.22,seatZ,.32,.024,g);
        quad([seat-.21,g+.28,seatZ-.23],[seat+.21,g+.28,seatZ-.23],
          [seat+.21,g+.39,seatZ+.31],[seat-.21,g+.39,seatZ+.31],color,22);
        quad([seat-.21,g+.39,seatZ+.31],[seat+.21,g+.39,seatZ+.31],
          [seat+.21,g+.72,seatZ+.49],[seat-.21,g+.72,seatZ+.49],darken(color,.84),22);
      }
    }
  }
  function fishingBoat(x,z,width=2.08){
    const y=Math.max(-.12,ground(x,z));
    const ring=(t,r,h)=>[x+Math.cos(t)*width*r,y+h+.27*Math.abs(Math.cos(t))**4,z+Math.sin(t)*.68*r];
    for(let i=0;i<28;i++){
      const a=i/28*2*Math.PI,b=(i+1)/28*2*Math.PI;
      quad(ring(a,.55,.055),ring(b,.55,.055),ring(b,1,.50),ring(a,1,.50),i%3?teal:darken(teal,1.1),21);
      quad(ring(a,1,.50),ring(b,1,.50),ring(b,.94,.53),ring(a,.94,.53),white,21);
      quad(ring(a,.94,.53),ring(b,.94,.53),ring(b,.58,.12),ring(a,.58,.12),wood,21);
      face(ring(b,.58,.12),ring(a,.58,.12),[x,y+.12,z],darken(wood,.78),21);
    }
    for(let i=-1;i<=1;i++)block(x+i*width*.39,y+.25,z,.24,.05,1.05,white);
    block(x+width*.65,y+.38,z-.68,.14,.055,.99,rust);
  }
  function pier(x,z,length=9.2){
    const y=.77;
    for(const side of [-1,1]){
      for(let i=0;i<8;i++){
        const zz=z+i*length/7,xx=x+side*.91;
        pole(xx,zz,y+1.02-ground(xx,zz),.086);
        if(i<7){
          block(xx,y+.80,zz+length/14,.042,.06,length/7+.038,wood);
          block(xx,y+.46,zz+length/14,.034,.04,length/7+.034,wood);
        }
      }
    }
    for(let i=0;i<43;i++)block(x,y,z+i*length/42,2.12,.088,length/42-.014,darken(wood,.91+.17*random(i)));
    for(let i=0;i<6;i++)block(x+(i-2.5)*.34,y+.09,z+length, .15,.35,.08,[.41,.42,.37]);
  }
  function lighthouse(x,z,height){
    const origin=[x,height,z];
    tube(origin,[[0,.8],[.25,.8],[.25,.66],[4.15,.45],[4.35,.54],[4.47,.54]],white);
    tube(origin,[[4.45,.42],[5.2,.42]],teal,23);
    tube(origin,[[5.2,.51],[5.48,.40],[5.61,.26],[5.72,.05]],darken(rust,.64),23);
    for(let i=0;i<10;i++){
      const a=i/10*Math.PI*2;
      block(x+.433*Math.cos(a),height+4.47,z+.433*Math.sin(a),.042,.72,.042,[.24,.27,.24],23);
    }
  }
  function rock(x,z,r,seed){
    const y=ground(x,z)-.022;
    const ring=(k,u)=>[
      x+Math.cos(k*Math.PI/4)*r*(1-.38*u)*(.83+random(k+seed)*.4),
      y+u*r*(.35+random(k+1+seed)*.35),
      z+Math.sin(k*Math.PI/4)*r*(1-.35*u)*.74,
    ];
    const tint=mix(palette.rock,palette.sand,.25*random(seed));
    for(let i=0;i<8;i++){
      quad(ring(i,0),ring(i+1,0),ring(i+1,.75),ring(i,.75),tint,1);
      face(ring(i,.75),ring(i+1,.75),[x+.11*r,y+r*.60,z-.13*r],darken(tint,1.08),1);
    }
  }

  // Two distinct, textured Serra do Mar profiles recede behind the nearer coast.
  hills(center-111,-120,95,38,25+chapter%3*3,2.6+chapter);
  hills(center+80,-116,106,52,33+chapter%2*4,8.3-chapter);
  if(chapter===0||chapter===5){
    waterfront({block,quad,rock,pole,tube,ground,shore,fishingBoat,random});
    flags(center+2,shore(center)-5.45,chapter===5);
    umbrellas(center-10,shore(center)-8.6,3);
    kiosk(center+17,shore(center+17)-12.5,teal);
    hills(center-78,3,27,20,12,5.1);
    if(chapter===5)kiosk(center-12,shore(center-12)-12.0,rust);
  }else if(chapter===1){
    hills(center+39,-7,28,28,21,3.7);
    umbrellas(center-11,shore(center)-6.7,4);
    kiosk(center+7,shore(center+7)-9.4,rust);
    for(let i=0;i<24;i++){
      const x=center+20+i*.78,z=shore(x)-1.25-Math.sin(i)*1.7;
      rock(x,z,.48+random(i)*1.36,i+2);
    }
  }else if(chapter===2){
    for(let i=0;i<40;i++){
      const x=center-21+i*.8,z=shore(x)-8.5;
      pole(x,z,.58,.028);
      if(i%9<7)block(x+.4,ground(x,z)+.31,z,.78,.039,.046,wood,21);
    }
    kiosk(center-9,shore(center-9)-11.6,[.54,.44,.29]);
    umbrellas(center+6,shore(center)-6.7,2);
  }else if(chapter===3){
    const x=center+19,z=shore(x)-3.2;
    pier(x,z);
    fishingBoat(center+6.3,shore(center+6.3)-4.4);
    fishingBoat(center+1.1,shore(center+1.1)-3.9,1.54);
    hills(center+55,51,27,18,13,11.7);
  }else if(chapter===6){
    const x=center+33,z=shore(x)+3;
    hills(x,z,15,13,13,3.21);
    block(x,11.8,z,2.3,1.7,2.3,[.59,.56,.49]);
    tube([x,13.5,z],[[0,.87],[1.3,.58],[2.7,.48],[3.26,.73],[3.35,.26],[3.49,.35],[3.98,.32],[4.15,.08]],white);
    for(const side of [-1,1])for(let j=0;j<9;j++)
      block(x+side*(.57+j*.21),16.24+.072*j,z,.25,.53-j*.035,.39,white);
    for(let j=0;j<35;j++){
      const u=j/35;
      block(x-16+u*16,.22+11.6*u,z,1.1,.48,1.7,white);
    }
    for(let j=0;j<38;j++)rock(x-16+random(j)*27,shore(x)-1+random(j+2)*4,1+random(j+31)*2,j);
    kiosk(x+6,shore(x)-10,rust);
    fishingBoat(center-10,shore(center-10)-5);
    umbrellas(center-8,shore(center)-7,4);
  }else{
    const x=center+40,z=44;
    hills(x,z,24,21,17.3,5.4);
    hills(x+18,z+5,22,16,10,2.6);
    lighthouse(x,z,16.1);
    fishingBoat(center+7,shore(center+7)-5.0,1.75);
    for(let i=0;i<16;i++){
      const xx=center-18+i*.82;
      rock(xx,shore(xx)-2.1,.35+random(i+11)*.63,i*3.8);
    }
  }

  for(let i=0;i<95;i++){
    const x=center-28+random(i+chapter)*56,z=shore(x)-3.4-random(i+74)*11.4;
    if(i%6===0)rock(x,z,.05+random(i+8)*.27,i);
    else{
      const y=ground(x,z)+.012,h=.018+random(i+17)*.038,w=.033+random(i+38)*.059;
      const hue=mix(palette.sand,white,.23+.36*random(i+7));
      face([x-w,y,z],[x,y+h,z-.021],[x+w,y,z],hue,1);
      face([x+w,y,z],[x,y+h,z-.021],[x,y,z-.065],darken(hue,.76),1);
    }
  }
  return {p,n,ix,colors,tags};
}
