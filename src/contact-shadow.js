const vertex=`layout(location=0) in vec2 xy;
uniform mat4 viewProjection;
uniform vec3 origin,east,north;
out vec2 uv;
void main(){
  uv=xy;
  gl_Position=viewProjection*vec4(origin+east*xy.x+north*xy.y,1.);
}`;
const fragment=`in vec2 uv;
uniform float opacity;
out vec4 pixel;
void main(){
  float ink=1.-smoothstep(.24,1.,length(uv));
  pixel=vec4(.11,.12,.085,ink*ink*opacity);
}`;

export function createContactShadow(gl,program){
  const shader=program(vertex,fragment);
  const vao=gl.createVertexArray(),buffer=gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
  const [viewProjection,origin,east,north,opacity]=
    ['viewProjection','origin','east','north','opacity'].map(name=>gl.getUniformLocation(shader,name));
  return (matrix,ground,x,z,radiusX,radiusZ,strength)=>{
    const y=ground(x,z),dx=(ground(x+radiusX,z)-ground(x-radiusX,z))*.5,
      dz=(ground(x,z+radiusZ)-ground(x,z-radiusZ))*.5;
    gl.useProgram(shader);
    gl.uniformMatrix4fv(viewProjection,false,matrix);
    gl.uniform3f(origin,x,y+.025,z);
    gl.uniform3f(east,radiusX,dx,0);
    gl.uniform3f(north,0,dz,radiusZ);
    gl.uniform1f(opacity,strength);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
}
