import { coastStops } from './coast-art.js';
import { faunaMesh } from './fauna-mesh.js';

const tau=Math.PI*2;
const frac=x=>x-Math.floor(x);
const random=x=>frac(Math.sin((x+.3)*127.1+311.7)*43758.5453);
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));

const vertex=`
layout(location=0)in vec3 offset;
layout(location=1)in vec3 normal;
layout(location=2)in vec3 color;
layout(location=3)in vec3 pose;
layout(location=4)in vec4 anchor;
layout(location=5)in vec4 motion;
uniform mat4 VP;
uniform float time;
uniform highp int kind;
out vec3 P,N,C;
void main(){
 vec3 p=offset, n=normal;
 float wave=time*motion.z+motion.y;
 if(kind==0){
  float gust=sin(time*2.2+anchor.x*.36+anchor.z*.23)+.35*sin(time*4.3+anchor.z*.37);
  p.x+=gust*p.y*p.y*.58;
  p.z+=gust*p.y*p.y*.23;
 }else if(kind==1){
  float swing=sin(wave+pose.y)*motion.w;
  if(abs(pose.x)>.1){
   p.y+=max(0.,swing)*max(0.,abs(p.x)-abs(pose.z))*.34;
   p.z+=swing*max(0.,abs(p.x)-abs(pose.z))*.58;
  }
  p.y+=abs(sin(wave))*.008*motion.w;
 }else if(kind==2){
  float spread=motion.w;
  if(pose.y>.5&&spread>.5)p.y+=.082;
  if(abs(pose.x)>.1){
   float fold=spread<.5?1.05:sin(wave)*.76;
   float x=p.x-pose.z;
   p.x=pose.z+x*cos(fold);
   p.y+=abs(x)*sin(fold);
   p.z-=abs(x)*(1.-spread)*.91;
   n=vec3(n.x*cos(fold)-n.y*sin(fold),n.x*sin(fold)+n.y*cos(fold),n.z);
  }
 }else{
  p.x+=sin(wave+p.z*13.)*.04*clamp(-p.z*5.,0.,1.);
 }
 float c=cos(anchor.w),s=sin(anchor.w);
 vec3 spun=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);
 P=anchor.xyz+motion.x*spun;
 N=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
 C=color;
 gl_Position=VP*vec4(P,1.);
}
`;

const pixel=`
in vec3 P,N,C;
uniform vec3 eye;
uniform highp int kind;
out vec4 outC;
void main(){
 vec3 n=normalize(N);
 float l=abs(dot(n,normalize(vec3(-.48,.85,.28))));
 float detail=fract(sin(dot(floor(P.xz*320.),vec2(12.1,137.2)))*42137.413);
 vec3 lit=C*(.66+l*.37+detail*.07);
 if(kind==3)lit=mix(lit,vec3(.36,.64,.58),.21);
 float fog=1.-exp(-distance(eye,P)*.0054);
 outC=vec4(mix(lit,vec3(.62,.77,.78),fog),1.);
}
`;

export function createCoastalLife({gl,program,shore,ground,water}) {
  const shader=program(vertex,pixel);
  const loc=Object.fromEntries(['VP','eye','kind','time'].map(key=>[key,gl.getUniformLocation(shader,key)]));
  const capacities=[180,14,21,38];
  const batches=capacities.map((capacity,kind)=>{
    const vertices=faunaMesh(kind);
    const vao=gl.createVertexArray(),staticBuffer=gl.createBuffer(),buffer=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);
    }
    const instances=new Float32Array(capacity*8);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,instances.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(4+i);
      gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,32,i*16);
      gl.vertexAttribDivisor(4+i,1);
    }
    return {vao,buffer,instances,vertices:vertices.length/12,kind,count:0};
  });
  gl.bindVertexArray(null);

  let region=-1,crabs=[],lastTime=0;
  const wrap=(x,a,b)=>a+frac((x-a)/(b-a))*(b-a);
  function init(chapter){
    region=chapter;
    const center=coastStops[chapter],batch=batches[0];
    batch.count=0;
    for(let i=0;i<capacities[0];i++){
      const seed=i+chapter*97,x=center+(random(seed)*2-1)*48;
      const z=shore(x)-4.2-random(seed+2)*12.6;
      if(chapter===0&&Math.abs(x)<1.18)continue;
      set(batch,x,ground(x,z),z,random(seed+212)*tau,.62+random(seed+26)*.89,0,0,0);
    }
    upload(batch);
    crabs=Array.from({length:capacities[1]},(_,i)=>{
      const seed=i+chapter*43;
      const x=i===0?center+.95:i===1?center-1.9:center+(random(seed)*2-1)*34;
      const depth=i<2?4.55+i*1.24:2.3+random(seed+8)*7.2;
      return {x,home:x,depth,direction:i%2?1:-1,next:random(seed+4),gait:random(seed)*tau,scale:.63+random(seed+54)*.58};
    });
  }
  function set(batch,x,y,z,yaw,scale,phase,speed,blend){
    const index=batch.count++*8,d=batch.instances;
    d[index]=x;d[index+1]=y;d[index+2]=z;d[index+3]=yaw;
    d[index+4]=scale;d[index+5]=phase;d[index+6]=speed;d[index+7]=blend;
  }
  function upload(batch){
    gl.bindBuffer(gl.ARRAY_BUFFER,batch.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,batch.instances,0,batch.count*8);
  }
  function draw(batch,t){
    if(!batch.count)return;
    gl.uniform1i(loc.kind,batch.kind);gl.uniform1f(loc.time,t);
    gl.bindVertexArray(batch.vao);
    gl.drawArraysInstanced(gl.TRIANGLES,0,batch.vertices,batch.count);
  }
  function start(vp,eye){
    gl.useProgram(shader);
    gl.uniformMatrix4fv(loc.VP,false,vp);
    gl.uniform3fv(loc.eye,eye);
  }
  return {
    drawShallows(vp,eye,t,chapter,playerX,playerZ){
      if(playerZ-shore(playerX)>17)return;
      const fish=batches[3],center=coastStops[chapter];
      fish.count=0;
      for(let i=0;i<capacities[3];i++){
        const school=Math.floor(i/7),seed=school*13+chapter*23;
        const angle=t*(.70+school*.064)+i*.14;
        const x=center+13*(school-2)+Math.sin(angle)*2.8+(i%7)*.17;
        const z=shore(x)+3.05+Math.cos(angle)*.72+random(i)*.77;
        if(Math.hypot(x-playerX,z-playerZ)>17)continue;
        const y=Math.max(ground(x,z)+.07,water(x,z,t)-.31-.059*Math.cos(angle));
        set(fish,x,y,z,-angle*.77,.65+random(seed+i)*.48,seed,7,1);
      }
      if(!fish.count)return;
      start(vp,eye);upload(fish);draw(fish,t);
    },
    draw(vp,eye,t,chapter,playerX,playerZ){
      if(region!==chapter)init(chapter);
      const step=clamp(t-lastTime,0,.055);
      lastTime=t;
      const crab=batches[1],gull=batches[2],center=coastStops[chapter];
      crab.count=0;gull.count=0;
      for(let i=0;i<crabs.length;i++){
        const animal=crabs[i],oldZ=shore(animal.x)-animal.depth,d=Math.hypot(playerX-animal.x,playerZ-oldZ);
        if(d>28)continue;
        const alarm=d<2.35;
        if(alarm)animal.direction=animal.x<playerX?-1:1;
        else if(Math.abs(animal.x-animal.home)>2.55)animal.direction=animal.x<animal.home?1:-1;
        else if(t>animal.next){
          animal.direction*=-1;animal.next=t+2+random(i+Math.floor(t))*3;
        }
        animal.x+=animal.direction*step*(alarm?1.25:.20+.10*random(i));
        animal.gait+=step*(alarm?24:13);
        const z=shore(animal.x)-animal.depth;
        set(crab,animal.x,ground(animal.x,z)+.02,z,Math.sin(animal.gait*.19)*.12,animal.scale,
          animal.gait,0,alarm?1.3:.65);
      }
      for(let i=0;i<capacities[2];i++){
        const seed=i+chapter*59,perching=i>=15;
        const homeX=center+(i-17)*4.3,homeZ=shore(homeX)-1.7-random(seed+1)*1.85;
        const approach=Math.hypot(playerX-homeX,playerZ-homeZ);
        if(perching&&approach<34){
          const startled=approach<1.45, lift=startled?.11+.60*(1.-approach/1.45):0;
          set(gull,homeX,Math.max(.04,ground(homeX,homeZ))+.115+lift,homeZ,
            random(seed)*tau,.73+random(seed+4)*.25,seed,5.4,startled?1:0);
        }else if(!perching){
          const offset=(i%5)*2.6,track=wrap(t*(2.2+random(seed)*1.05)+i*8.3,-78,78);
          const x=center+track,z=shore(center)+5.7+offset+7.5*Math.sin(track*.023+i*.7);
          if(Math.hypot(x-playerX,z-playerZ)>92)continue;
          const y=3.8+random(seed+7)*5.2+.83*Math.sin(t*.7+i);
          const bank=Math.atan2(1.0,.37*Math.cos(track*.023+i*.7));
          set(gull,x,y,z,bank,.86+random(seed+2)*.50,seed*2.9,2.9+random(seed)*2.8,1);
        }
      }
      start(vp,eye);
      if(playerZ-shore(playerX)<16)draw(batches[0],t);
      upload(crab);draw(crab,t);
      upload(gull);draw(gull,t);
    },
  };
}
