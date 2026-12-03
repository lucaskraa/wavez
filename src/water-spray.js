const capacity=160;
const vertex=`#version 300 es
layout(location=0) in vec4 point;
layout(location=1) in vec2 appearance;
uniform mat4 viewProjection;
uniform float screenSize;
out float life, bubbles;
void main(){
  vec4 projected=viewProjection*vec4(point.xyz,1.);
  gl_Position=projected;
  gl_PointSize=clamp(appearance.x*screenSize/max(.18,projected.w),1.25,19.);
  life=point.w;
  bubbles=appearance.y;
}`;
const fragment=`#version 300 es
precision mediump float;
in float life,bubbles;
out vec4 color;
void main(){
  vec2 xy=gl_PointCoord-.5;
  float radial=length(xy);
  float fill=1.-smoothstep(.15,.49,radial);
  float ring=smoothstep(.16,.31,radial)*(1.-smoothstep(.36,.50,radial));
  float sparkle=1.-smoothstep(.020,.075,length(xy-vec2(-.13,.14)));
  color=vec4(mix(vec3(.86,.97,.91),vec3(.67,.95,.90),bubbles),
    mix(fill*.64,(ring*.72+sparkle*.36),bubbles)*life);
}`;

export function createWaterSpray(gl){
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const matrix=gl.getUniformLocation(program,'viewProjection'),screenSize=gl.getUniformLocation(program,'screenSize');
  const buffer=gl.createBuffer(),vao=gl.createVertexArray();
  const data=new Float32Array(capacity*6);
  const particles=Array.from({length:capacity},()=>({age:0,duration:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:0,bubble:0}));
  let cursor=0,seed=4877;
  const random=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,24,0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16);

  return {
    emit(x,y,z,vx,vz,count,force=1,bubble=false){
      for(let i=0;i<count;i++){
        const p=particles[cursor++%capacity];
        const side=(random()-.5)*.38;
        p.x=x+side;p.y=y+(random()-.5)*.18;p.z=z+(random()-.5)*.42;
        p.vx=vx+(random()-.5)*2.4*force;
        p.vy=bubble?.48+random()*.57:(.53+random()*1.55)*force;
        p.vz=vz+(random()-.5)*2.7*force;
        p.age=0;
        p.duration=(bubble?.59:.27)+random()*.42;
        p.size=(bubble?.024:.039)+random()*.055;
        p.bubble=Number(bubble);
      }
    },
    step(dt,water){
      for(const p of particles){
        if(p.age>=p.duration)continue;
        p.age+=dt;
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
        p.vy+=(p.bubble?.12:-7.4)*dt;
        if(p.age>.12&&(p.bubble?p.y>water(p.x,p.z)+.04:p.y<water(p.x,p.z)-.07))p.age=p.duration;
      }
    },
    clear(){
      for(const p of particles)p.duration=0;
    },
    draw(VP,height){
      let count=0;
      for(const p of particles){
        if(p.age>=p.duration)continue;
        const life=1-p.age/p.duration,i=count++*6;
        data.set([p.x,p.y,p.z,Math.min(1,life*1.8),p.size*(1+.8*life),p.bubble],i);
      }
      if(!count)return;
      gl.useProgram(program);
      gl.uniformMatrix4fv(matrix,false,VP);
      gl.uniform1f(screenSize,height);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,count*6);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS,0,count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
  };
}
