// Original room geometry: painted coastal joinery and a late-1990s hi-fi corner.
const pine=[.57,.39,.24],cedar=[.42,.275,.173],trim=[.83,.76,.60],plaster=[.83,.76,.61],
  blue=[.25,.45,.49],washed=[.42,.58,.55],cream=[.89,.84,.71],tile=[.55,.275,.17],
  ochre=[.75,.55,.28],ink=[.14,.16,.15];
const shade=(c,u)=>c.map(v=>v*u);

function mesh(normal){
  const p=[],n=[],ix=[],colors=[],tags=[];
  function face(a,b,c,color,tag=21){
    const ii=p.length/3,nn=normal(a,b,c);
    for(const point of [a,b,c]){
      p.push(...point);n.push(...nn);colors.push(...color);tags.push(tag,0,0);
    }
    ix.push(ii,ii+1,ii+2);
  }
  function quad(a,b,c,d,scheme,tag){
    face(a,b,c,scheme,tag);face(a,c,d,scheme,tag);
  }
  function block(x,y,z,w,h,d,color,tag=21){
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2];
    const at=q=>[q[0],q[1]+h,q[2]];
    quad(b,a,at(a),at(b),color,tag);quad(c,b,at(b),at(c),color,tag);
    quad(e,c,at(c),at(e),color,tag);quad(a,e,at(e),at(a),color,tag);
    quad(at(a),at(e),at(c),at(b),color,tag);quad(a,b,c,e,shade(color,.69),tag);
  }
  function shaped(x,y,z,width,length,radius,rows,ink,tag=22){
    const at=(i,[height,scale])=>{
      const corner=Math.floor(i/6)%4,angle=i/24*Math.PI*2;
      const xx=x+scale*(Math.sign(Math.cos((corner+.5)*Math.PI/2))*(width/2-radius)+Math.cos(angle)*radius);
      const zz=z+scale*(Math.sign(Math.sin((corner+.5)*Math.PI/2))*(length/2-radius)+Math.sin(angle)*radius);
      return [xx,y+height,zz];
    };
    for(let i=0;i<24;i++){
      for(let r=0;r<rows.length-1;r++)quad(at(i+1,rows[r]),at(i,rows[r]),at(i,rows[r+1]),at(i+1,rows[r+1]),
        shade(ink,.85+.15*r/(rows.length-1)),tag);
      face(at(i+1,rows.at(-1)),at(i,rows.at(-1)),[x,y+rows.at(-1)[0]+.01,z],ink,tag);
    }
  }
  function lathe(x,y,z,rows,ink,tag=23){
    const points=18;
    function at(j,[height,r]){const a=j/points*Math.PI*2;return [x+Math.cos(a)*r,y+height,z+Math.sin(a)*r];}
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<points;j++){
      quad(at(j+1,rows[i]),at(j,rows[i]),at(j,rows[i+1]),at(j+1,rows[i+1]),shade(ink,.88+.12*Math.sin(j*.8)**2),tag);
    }
  }
  return {geometry:{p,n,ix,colors,tags},face,quad,block,shaped,lathe};
}

export function beachHouse(floor,center,front,normal) {
  const {geometry,face,quad,block,shaped,lathe}=mesh(normal);
  const glass=mesh(normal);
  const back=center-3.6;
  const roofPeak=floor+3.97,roofEave=floor+2.95;
  const roomWidth=7.4,wall=.18,ceil=floor+2.91;

  block(0,floor-.22,center,7.63,.215,7.4,cedar);
  for(let i=0;i<18;i++)for(let j=0;j<4;j++){
    const x=-3.48+i*.405,z=center-2.70+j*1.79;
    block(x,floor-.01,z,.396,.022,1.779,shade(pine,.86+.14*(i*17+j*29)%11/10));
  }
  for(const x of [-3.24,3.24])for(const z of [center-2.9,center+2.9]){
    block(x,floor-1.29,z,.28,1.29,.31,plaster,20);
    block(x,floor-.27,z,.36,.29,.37,cedar);
  }

  function wallFace(axis,position,span,apertures){
    const at=(u,v,d=0)=>axis==='z'?[u,floor+v,position+d]:[position+d,floor+v,center+u];
    const borders=[-span/2,...apertures.flatMap(([l,r])=>[l,r]),span/2];
    function solid(left,right,sill,lintel){
      if(right-left<.001||lintel-sill<.001)return;
      const a=at(left,sill,-wall/2),b=at(right,sill,-wall/2),c=at(right,lintel,-wall/2),d=at(left,lintel,-wall/2);
      const e=at(left,sill,wall/2),f=at(right,sill,wall/2),g=at(right,lintel,wall/2),h=at(left,lintel,wall/2);
      quad(b,a,d,c,plaster,20);quad(e,f,g,h,plaster,20);
      quad(a,e,h,d,plaster,20);quad(b,c,g,f,plaster,20);
      quad(a,b,f,e,cream,20);quad(c,d,h,g,trim,20);
    }
    function frame(x,v,w,h,d,color=washed,tag=21){
      if(axis==='z')block(x,floor+v,position,w,h,d,color,tag);
      else block(position,floor+v,center+x,d,h,w,color,tag);
    }
    for(let i=0;i<borders.length-1;i++){
      const left=borders[i],right=borders[i+1],aperture=i%2===1?apertures[(i-1)/2]:null;
      if(!aperture){
        solid(left,right,0,2.92);
        frame((left+right)/2,0,right-left,.115,.242,cedar);
        continue;
      }
      const [l,r,b,t,isDoor]=aperture;
      solid(l,r,0,b);solid(l,r,t,2.92);
      const w=.084,d=.26,c=(l+r)/2;
      for(const u of [l,r])frame(u,b,w,t-b,d);
      frame(c,t-.055,r-l+.067,.073,d,blue);
      if(isDoor)continue;
      frame(c,b-.044,r-l+.19,.084,d+.10,pine);
      frame(c,(b+t)/2-.022,r-l,.044,.085,washed);
      frame(c,b,.044,t-b,.09,washed);
      const pad=.039;
      glass.quad(at(l+pad,b+pad),at(r-pad,b+pad),at(r-pad,t-pad),at(l+pad,t-pad),
        [.66,.83,.80],0);
      // Pleated linen gathered at the sides, with an open view through the center.
      for(const side of [-1,1]){
        const e=side===-1?l+.052:r-.052,d1=axis==='z'&&position===front?-.141:axis==='x'&&position<0?.143:-.141;
        const lo=t-(t-b)*.88;
        for(let j=0;j<11;j++){
          const pleat=i=>.013*Math.sin(i*2.2);
          const atPleat=(i,top)=>{
            const q=i/11,curl=top?.25:.16+.034*Math.sin(i*2.1);
            return at(e-side*q*curl,top?t+.04:lo-.039*Math.sin(i*.55),d1+pleat(i));
          };
          quad(atPleat(j,false),atPleat(j+1,false),atPleat(j+1,true),atPleat(j,true),shade(cream,.86+.11*Math.sin(j*1.3)**2),22);
        }
      }
    }
  }
  wallFace('z',back,roomWidth,[[-1.52,-.52,1.13,2.28],[.54,1.52,1.13,2.28]]);
  wallFace('z',front,roomWidth,[[-3.12,-2.08,1.02,2.25],[-.79,.79,0,2.35,true],[2.08,3.12,1.02,2.25]]);
  wallFace('x',-3.7,7.2,[[-1.24,.20,1.12,2.25]]);
  wallFace('x',3.7,7.2,[[-2.43,-1.1,1.12,2.27],[.94,2.36,1.12,2.27]]);
  block(0,ceil,center,7.46,.095,7.23,shade(cream,1.02),20);
  for(let i=0;i<6;i++)block(-3.1+i*1.24,ceil-.186,center,.125,.166,7.25,cedar);
  for(const sign of [-1,1]){
    const axis=center+sign*4.14;
    face([-3.75,roofEave,axis],[-3.75,roofPeak,center],[-3.75,roofEave,center],plaster,20);
    face([3.75,roofEave,axis],[3.75,roofPeak,center],[3.75,roofEave,center],plaster,20);
    for(let row=0;row<13;row++){
      const u=row/13,v=(row+1.13)/13;
      const z=center+sign*4.16*u,w=center+sign*4.16*v,y=roofPeak-(roofPeak-roofEave)*u,h=roofPeak-(roofPeak-roofEave)*v;
      for(let i=0;i<31;i++){
        const a=-4.16+i*.269,b=a+.275;
        const c=shade(tile,.79+.30*((row*23+i*31)%19)/18);
        quad([a,y,z],[b,y+.016,z],[b,h+.016,w],[a,h,w],c,21);
      }
    }
  }
  block(0,roofPeak-.009,center,8.37,.094,.17,shade(tile,.86),21);
  for(let i=0;i<10;i++)block(-2.56+i*.54,floor-.095,front+1.05,.522,.109,2.2,shade(pine,.73+i%3*.07));
  for(const side of [-1,1]){
    const x=side*2.34;
    for(let i=0;i<6;i++){
      block(x,floor+.02,front+.13+i*.36,.054,.83,.052,washed);
    }
    block(x,floor+.85,front+1.03,.098,.077,2.04,blue);
    for(let i=0;i<4;i++){
      const xx=side*(1.48+i*.26);
      block(xx,floor+.02,front+2.04,.047,.82,.058,washed);
    }
    block(side*1.93,floor+.86,front+2.04,1.12,.084,.101,blue);
  }
  for(let i=0;i<6;i++){
    const z=front+2.26+i*.385,y=floor-.23*(i+1);
    block(0,y-.19,z,2.03,.20,.427,cedar);
    block(0,y+.01,z,2.10,.045,.41,pine);
  }

  // Bedstead, eased mattress and piped cotton pillows.
  for(const x of [-3.08,-1.89])for(const z of [center-2.81,center-.67]){
    lathe(x,floor,z,[[0,.062],[.10,.071],[.26,.048],[.525,.061]],cedar,21);
  }
  shaped(-2.48,floor+.2,center-1.76,1.47,2.72,.098,[[0,.95],[.055,1],[.235,1],[.27,.98]],pine,21);
  shaped(-2.48,floor+.475,center-1.76,1.41,2.64,.14,[[0,.97],[.18,1],[.247,.95]],cream,22);
  shaped(-2.49,floor+.74,center-2.64,1.15,.493,.185,[[0,.92],[.104,1],[.17,.82],[.186,.64]],cream,22);
  shaped(-2.47,floor+.79,center-2.48,.63,.31,.135,[[0,.88],[.1,.99],[.13,.69]],[.54,.62,.56],22);
  for(let i=0;i<9;i++){
    block(-3.12+i*.16,floor+.43,center-3.03,.068,.62,.10,shade(cedar,.90+i%3*.06));
  }
  block(-2.48,floor+1.04,center-3.03,1.48,.075,.15,pine);

  // Framed storage and louvred wardrobe beside the hall.
  block(2.56,floor,center-2.6,1.42,1.97,.69,cedar);
  block(2.56,floor+1.97,center-2.6,1.53,.085,.77,pine);
  for(const side of [-1,1]){
    const x=2.56+side*.335;
    block(x,floor+.075,center-2.235,.636,1.79,.078,shade(pine,.91));
    for(let i=0;i<19;i++)block(x,floor+.22+i*.081,center-2.182,.537,.045,.048,shade(pine,.81+i%3*.09));
    block(x-side*.26,floor+.914,center-2.135,.035,.102,.046,[.25,.24,.16],23);
  }
  block(1.02,floor+.78,center-3.485,.61,1.41,.086,pine);
  block(1.02,floor+.84,center-3.419,.513,1.293,.037,[.55,.66,.66],39);
  for(const sign of [-1,1])block(1.02+sign*.276,floor+.78,center-3.401,.043,1.41,.035,cedar);

  // Woven rug with terracotta border and an offset diamond repeat.
  block(0,floor+.017,center+.20,2.62,.017,2.65,[.192,.343,.355],22);
  function rug(x,z,w,d,ink){
    const y=floor+.037;
    quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],ink,22);
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)rug(side*(1.24-i*.066),center+.20,.02+i*.013,2.62,i===1?ochre:trim);
    for(let i=0;i<21;i++)rug(-1.25+i*.124,center+.20+side*1.352,.021,.12,shade(trim,.90+i%3*.05));
    for(let i=0;i<2;i++)rug(0,center+.20+side*(1.22-i*.075),2.52,.034,i?ochre:trim);
  }
  for(let i=0;i<11;i++){
    const x=(i%3-1)*.68,z=center-.70+Math.floor(i/3)*.57+(i%2)*.08,y=floor+.038;
    quad([x-.14,y,z],[x,y,z+.20],[x+.14,y,z],[x,y,z-.20],i%2?ochre:trim,22);
    quad([x-.08,y+.001,z],[x,y+.001,z+.11],[x+.08,y+.001,z],[x,y+.001,z-.11],tile,22);
  }

  // Radio desk and a moulded CRT, with grooves, a real screen shape and controls.
  block(2.40,floor+.87,center+.83,1.48,.14,.74,pine);
  for(const x of [1.78,3.02])for(const z of [center+.55,center+1.11]){
    block(x,floor,z,.13,.88,.13,cedar);
  }
  block(2.39,floor+.57,center-.79,1.23,.087,.62,pine);
  for(const x of [1.83,2.96])block(x,floor,center-.79,.12,.58,.54,cedar);
  shaped(2.41,floor+.659,center-.73,.78,.59,.13,[[0,.80],[.079,1],[.49,.98],[.55,.85]],ink,23);
  const screenZ=center-1.05;
  function screen(u,v){
    const x=2.39+u*.309*(1.-.078*v*v),y=floor+.909+v*.194*(1.-.12*u*u);
    return [x,y,screenZ-.034*(1.-.72*(u*u+v*v))];
  }
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const u=i/6-1,v=j/4-1,du=(i+1)/6-1,dv=(j+1)/4-1;
    quad(screen(u,v),screen(du,v),screen(du,dv),screen(u,dv),[.31,.37,.35],39);
  }
  for(let i=0;i<4;i++)block(2.18+i*.062,floor+.707,center-1.052,.032,.026,.018,[.41,.42,.36],23);
  block(2.68,floor+.709,center-1.054,.037,.023,.014,[.62,.31,.15],23);
  for(let i=0;i<5;i++)block(2.14+i*.119,floor+1.178,center-.728,.048,.006,.20,shade(ink,.62),23);
  // Tapes, sleeves and a paperback with page blocks and distinct spines.
  for(let i=0;i<8;i++){
    const z=center-1.31+i*.115,x=3.02,k=i%4;
    const h=.17+(i%3)*.044,c=[tealHouse,tile,ochre,[.35,.34,.28]][k];
    block(x,floor+.658,z,.27,h,.082,c,23);
    block(x-.008,floor+.676,z,.249,h-.044,.583/8,shade(c,.81),21);
    block(x-.153,floor+.681,z,.013,h-.049,.066,shade(c,.78),23);
    block(x-.16,floor+.715+i%3*.019,z,.012,.011,.046,cream,23);
    block(x-.16,floor+.768,z,.012,.028,.044,shade(c,1.17),23);
  }
  for(let i=0;i<5;i++){
    const x=-2.67+i*.042,z=center+.86+i*.018,y=floor+.827+i*.026;
    block(x,y,z,.57,.018,.32,[tealHouse,ochre,tile,[.30,.44,.31],cream][i],22);
    block(x,y+.003,z+.01,.543,.011,.33,cream,23);
  }
  block(-2.58,floor+.091,center+.84,1.17,.736,.61,cedar);
  block(-2.58,floor+.786,center+.84,1.22,.044,.69,pine);
  for(let i=0;i<11;i++)block(-3.08+i*.10,floor+.165,center+1.148,.076,.58,.029,shade(pine,.83+i%2*.14));
  // Magazine stand and a floor fan, easy to identify from either side of the room.
  const fanX=-3.03,fanZ=center+.15,fanY=floor+1.16;
  lathe(fanX,floor+.01,fanZ,[[0,.17],[.032,.19],[.069,.16],[.08,.075]],washed,23);
  lathe(fanX,floor+.07,fanZ,[[0,.023],[.79,.022],[.93,.037]],ink,23);
  function ring(r,z,a){return [fanX+r*Math.cos(a),fanY+r*Math.sin(a),fanZ+z];}
  for(let i=0;i<28;i++){
    const a=i*Math.PI*2/28,b=(i+1)*Math.PI*2/28;
    for(const z of [-.075,.075])quad(ring(.211,z,a),ring(.211,z,b),ring(.204,z,b),ring(.204,z,a),washed,23);
    quad(ring(.208,-.079,a),ring(.208,-.079,b),ring(.208,.079,b),ring(.208,.079,a),shade(washed,.83),23);
    const d=.009,root=.035;
    quad(ring(root,-.086,a-d),ring(root,-.086,a+d),ring(.207,-.085,a+d),ring(.207,-.085,a-d),shade(ink,1.37),23);
  }
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    quad(ring(.024,-.010,a),ring(.169,-.01,a+.26),ring(.147,-.01,a+.79),ring(.055,-.01,a+.65),tealHouse,23);
  }

  // Shelves are empty until competition results supply displayed awards.
  block(-1.30,floor+1.20,back+.31,1.75,.079,.51,pine);
  for(const x of [-1.96,-.65]){
    block(x,floor+.952,back+.32,.055,.249,.38,cedar);
  }
  return {room:geometry,glass:glass.geometry};
}

const tealHouse=[.235,.450,.454];
export function clubhouseAwards(floor,center,count,champion,normal) {
  const {geometry,face,block,lathe}=mesh(normal),back=center-3.6;
  const number=Math.min(5,count)+(champion?1:0),base=floor+1.28;
  for(let i=0;i<number;i++){
    const trophy=champion&&i===number-1,x=-2.00+.281*i,z=back+.34;
    const gold=trophy?[.85,.66,.25]:[.66,.54,.26],scale=trophy?1.32:1+.06*i;
    block(x,base,z,.18,.055,.19,cedar);
    block(x,base+.016,z+.103,.12,.021,.015,gold,23);
    const rows=[[.055,.068],[.082,.071],[.098,.038],[.143,.027],[.208,.056],[.258,.078],[.299,.083],[.305,.074]];
    lathe(x,base,z,rows.map(([y,r])=>[y*scale,r*scale]),gold);
    for(const side of [-1,1]){
      face([x+side*.057,base+.269*scale,z],[x+side*.104*scale,base+.285*scale,z],
        [x+side*.076*scale,base+.213*scale,z],shade(gold,.83),23);
    }
  }
  return geometry;
}
