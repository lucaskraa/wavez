// Small coastal landmarks, set back from the dry sand.
export const coastStops=[0,31,-37,18,55,-15];
export function beachSet(chapter, shore, ground, normal) {
 const p=[], n=[], ix=[], colors=[], tags=[], center=coastStops[chapter];
 function face(a,b,c,color,material=1){
   const k=p.length/3,nn=normal(a,b,c);
   for(const point of [a,b,c]){p.push(...point);n.push(...nn);colors.push(...color);tags.push(material,0,0);}
   ix.push(k,k+1,k+2);
 }
 function quad(a,b,c,d,color,material=1){face(a,b,c,color,material);face(a,c,d,color,material);}
 const wood=[.52,.375,.22],white=[.82,.78,.63],rust=[.62,.24,.17],leaf=[.27,.35,.21];
 function post(x,z,width=.075,height=1.3){
   const y=ground(x,z),r=width/2,a=[x-r,y,z-r],b=[x+r,y,z-r],c=[x+r,y,z+r],d=[x-r,y,z+r];
   const up=([xx,yy,zz])=>[xx,yy+height,zz];
   quad(a,b,up(b),up(a),wood,21);quad(b,c,up(c),up(b),wood,21);
   quad(c,d,up(d),up(c),wood,21);quad(d,a,up(a),up(d),wood,21);
 }
 function flags(){
   const x=center+2,z=shore(x)-5.5,y=ground(x,z);
   for(const end of [-1,1])post(x+end*3.2,z,.095,2.7);
   for(let k=0;k<9;k++){
     const a=x-3.05+k*.66, sag=.36*Math.sin(k/8*Math.PI);
     face([a,y+2.62-sag,z],[a+.58,y+2.61-sag,z],[a+.29,y+2.10-sag,z-.04],
       [rust,white,[.15,.46,.48]][k%3],22);
   }
 }
 function shelter(){
   const x=center+7,z=shore(x)-9.4,y=ground(x,z);
   for(const a of [-1,1])for(const b of [-1,1])post(x+a*1.78,z+b*.98,.14,2.22);
   for(const side of [-1,1]){
     for(let i=0;i<9;i++){
       const band=i/9*1.25,next=(i+1)/9*1.25;
       const yy=y+2.62-band*.40,ny=y+2.62-next*.40;
       quad([x-2,yy,z+side*band],[x+2,yy,z+side*band],[x+2,ny,z+side*next],
         [x-2,ny,z+side*next],i%2?rust:[.55,.22,.16],23);
     }
   }
   for(let i=0;i<11;i++){
     const a=x-1.68+i*.31;
     quad([a,y+.08,z-.95],[a+.28,y+.08,z-.95],[a+.28,y+1.12,z-.95],[a,y+1.12,z-.95],i%2?wood:white,21);
   }
 }
 function boat(){
   const x=center+6.5,z=shore(x)-5.7,y=ground(x,z);
   for(let i=0;i<20;i++){
     const a=i/20*Math.PI*2,b=(i+1)/20*Math.PI*2;
     const ring=(t,r,h)=>[x+Math.cos(t)*2.1*r,y+h+.25*Math.abs(Math.cos(t))**3,z+Math.sin(t)*.62*r];
     quad(ring(a,.65,.10),ring(b,.65,.10),ring(b,1,.53),ring(a,1,.53),i%3?[.17,.39,.46]:[.23,.44,.49],21);
     quad(ring(a,1,.53),ring(b,1,.53),ring(b,.93,.55),ring(a,.93,.55),white,21);
     face(ring(b,.93,.54),ring(a,.93,.54),[x,y+.29,z],wood,21);
   }
 }
 if(chapter===0||chapter===5)flags();
 if(chapter===1||chapter===2||chapter===5)shelter();
 if(chapter===3||chapter===4)boat();
 for(let i=0;i<150;i++){
   const x=center-24+i*.33,z=shore(x)-8.35-3*Math.cos(i*2.1)**2,y=ground(x,z);
   for(let j=0;j<5;j++){
     const a=i*2.39+j*2.1, dx=Math.sin(a)*.30,dz=Math.cos(a)*.30,h=.18+.33*Math.sin(i+j)**2;
     quad([x-.022,y,z],[x+.022,y,z],[x+dx*.55+.018,y+h*.67,z+dz*.55],[x+dx*.55-.018,y+h*.67,z+dz*.55],leaf,7);
     face([x+dx*.55-.018,y+h*.67,z+dz*.55],[x+dx*.55+.018,y+h*.67,z+dz*.55],[x+dx,y+h,z+dz],[.35,.40,.24],7);
   }
 }
 return {p,n,ix,colors,tags};
}
