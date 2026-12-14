// Distances are in game metres. One static batch per district.
export function waterfront({block,quad,rock,pole,tube,ground,shore,fishingBoat,random}) {
  const chalk=[.97,.9,.73], jade=[.16,.52,.5], mango=[.96,.57,.19],
    brick=[.72,.26,.18], dark=[.14,.24,.27], cedar=[.55,.35,.2];
  // Recessed windows, projecting balconies and water tanks on the seafront.
  for(let i=-7;i<=7;i++){
    const x=i*12.8,z=-59-random(i+30)*5, floors=2+Math.floor(random(41+i)*6);
    const paint=[chalk,[.94,.67,.48],[.64,.82,.78],[.97,.81,.55]][(i+8)%4];
    const roof=2.8+floors*2.72;
    block(x,.1,z,10.7,roof-.1,7,paint,1);
    block(x,roof,z,11,.25,7.3,chalk,1);
    block(x+2,roof+.25,z,3,1.9,3,paint,1);
    tube([x-2,roof+.25,z],[[0,.78],[1.15,.92],[1.32,.05]],dark);
    for(let f=0;f<floors;f++){
      const y=2.8+f*2.72;
      for(let k=-2;k<=2;k++){
        const u=x+2.05*k;
        block(u,y+.37,z+3.53,1.56,1.91,.08,random(i*14+f+k)>.73?[.43,.61,.66]:dark,1);
        block(u,y+.36,z+3.6,.07,1.94,.08,chalk,1);
      }
      block(x,y,z+4,10.9,.21,1.45,chalk,1);
      block(x,y+.23,z+4.67,10.8,.73,.09,f%2?jade:[.23,.44,.49],1);
      block(x,y+1,z+4.67,10.9,.08,.1,chalk,1);
    }
  }
  for(const side of [-1,1]){
    block(49*side,.36,-43,80,.55,3.2,chalk,1);
    block(49*side,.91,-42,80,.03,.93,brick,1);
    for(let i=0;i<39;i++)block(side*(10+i*2),.945,-42,.85,.015,.06,chalk,1);
    for(let j=0;j<7;j++){
      const x=side*(11+j*12);
      pole(x,-41.52,4.2,.063,.88);
      block(x,5,-41,.085,.1,1.1,dark);
      block(x,4.88,-40.55,.36,.14,.63,chalk);
    }
  }
  // Avenida, shopfronts, cars and coconut trees behind the cycle path.
  for(const side of [-1,1]){
    block(49*side,.76,-48,80,.13,6.8,[.28,.32,.34],1);
    block(49*side,.78,-52.4,80,.16,2.1,chalk,1);
    for(let j=0;j<18;j++){
      block((10+j*4.5)*side,.895,-48,2,.012,.08,chalk,1);
      const x=(13+j*4.1)*side;
      if(j%3===0){
        const z=-50;
        block(x,.93,z,3.8,.67,1.75,[brick,jade,chalk,mango][j%4],1);
        block(x-.19,1.6,z,2.31,.7,1.52,dark,1);
        block(x-.19,2.3,z,2.37,.09,1.58,chalk,1);
        for(const dx of [-1.21,1.21])block(x+dx,.83,z,.66,.62,1.85,[.09,.1,.1],1);
      }
      if(j%2===0){
        const h=5.7+random(j+3)*2.5,z=-44.1;
        tube([x,.82,z],[[0,.23],[h*.6,.15],[h,.13]],cedar);
        for(let k=0;k<11;k++){
          const a=k*2.4+j,reach=1.9+random(k+j)*1.2;
          const leaf=(r,w)=>[x+Math.cos(a)*reach*r+Math.sin(a)*w,
            .82+h+Math.sin(Math.PI*r)*.68-r*r*(.28+random(k)*.87),
            z+Math.sin(a)*reach*r-Math.cos(a)*w];
          for(let m=0;m<6;m++){
            const r=m/6,s=(m+1)/6,w=.31*Math.sin(r*Math.PI)+.005,v=.31*Math.sin(s*Math.PI)+.005;
            quad(leaf(r,-w),leaf(s,-v),leaf(s,v),leaf(r,w),k%2?[.24,.48,.17]:[.4,.58,.23],7);
          }
        }
      }
    }
  }
  // Fish stalls with striped canvas awnings and beached boats.
  for(let i=0;i<5;i++){
    const x=-24-i*3.55,z=-40.8,y=ground(x,z),accent=i%2?jade:brick;
    block(x,y-.3,z,3.5,2.94,2.52,chalk,1);
    block(x,y+.6,z+1.28,3,1.65,.07,dark,1);
    block(x,y+.78,z+1.54,3.4,.16,.72,accent);
    for(let j=0;j<8;j++){
      const l=x-1.78+j*.445;
      quad([l,y+2.8,z-1.6],[l,y+2.24,z+2.04],[l+.445,y+2.24,z+2.04],[l+.445,y+2.8,z-1.6],j%2?chalk:accent);
      block(l+.222,y+2.05,z+2.04,.445,.2,.045,j%2?chalk:accent);
    }
    for(let j=-1;j<=1;j++)block(x+j*.97,y+.86,z+1.56,.86,.22,.46,j?mango:jade);
  }
  for(let i=0;i<3;i++)fishingBoat(-26-i*4,shore(-26-i*4)-5+i*.48,1.83);
  // Ponta de Pedras, boardwalk and two viewing platforms.
  for(let i=0;i<67;i++){
    const x=50+10*(random(i+12)-.5),z=shore(x)-4+random(i+72)*10;
    rock(x,z,1+random(i+17)*2.1,i+44);
  }
  const z0=shore(50)-7;
  for(let i=0;i<47;i++){
    const z=z0+.28*i,w=i>33||i<12?4.3:2.35;
    block(50,2.03,z,w,.14,.268,i%2?cedar:[.66,.46,.29]);
    for(const s of [-1,1]){
      if(i%4===0)pole(50+s*w*.47,z,4.2,.08,-1);
      for(const h of [2.58,3.09])block(50+s*w*.47,h,z,.094,.085,.29,cedar);
    }
  }
}

export function beachCollision(x,z,chapter,shore){
  if(chapter!==0&&chapter!==5)return [x,z];
  for(const [cx,cz,w,d] of [[-31.1,-40.8,9.3,2.35],[50,shore(50)+.1,6.1,6.8],[17,shore(17)-12.5,2.5,1.95],[22,shore(22)-7,1.1,1.1]]){
    const dx=x-cx,dz=z-cz;
    if(Math.abs(dx)<w&&Math.abs(dz)<d){
      if(w-Math.abs(dx)<d-Math.abs(dz))x=cx+Math.sign(dx||1)*w;
      else z=cz+Math.sign(dz||1)*d;
    }
  }
  return [x,z];
}
