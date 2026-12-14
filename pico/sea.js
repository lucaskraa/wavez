const {sin,cos,PI,exp,min,max,abs,pow}=Math, clamp=(a,l=0,h=1)=>max(l,min(a,h))
const scene=new T.Scene(), cam=new T.PerspectiveCamera(51,1,.04,520), renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.prepend(renderer.domElement)
function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,quality));renderer.setSize(innerWidth,innerHeight)}
let quality=1.35;onresize=size;size()
const add=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}, group=(p,...a)=>add(p,new T.Group(),...a)
function mesh(p,g,c,...a){return add(p,new T.Mesh(g,typeof c==='object'?c:new T.MeshStandardMaterial({color:c,roughness:.77})),...a)}
function ball(p,c,x,y,z,a,b,d){let q=mesh(p,new T.SphereGeometry(1,14,10),c,x,y,z);q.scale.set(a,b,d);return q}
function box(p,c,x,y,z,a,b,d){return mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z)}
scene.fog=new T.FogExp2(0xffdab0,.009)
add(scene,new T.HemisphereLight(0xfff6e2,0x85baba,2.05))
add(scene,new T.DirectionalLight(0xffd59b,2.5),-7,9,4)
const sky=mesh(scene,new T.SphereGeometry(370,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;void main(){
vec3 d=normalize(v);float y=max(0.,d.y);float s=distance(d,normalize(vec3(-1.,.145,-.29)));
vec3 c=mix(vec3(1.,.65,.41),vec3(.13,.49,.7),smoothstep(0.,.52,y));
c+=vec3(.36,.36,.23)*exp(-y*10.)+vec3(.5,.38,.19)*exp(-s*6.)+vec3(1.)*(1.-smoothstep(.066,.069,s));
gl_FragColor=vec4(c,1.);}`}))
const uniforms={time:{value:0},origin:{value:0}}
function curl(x,t){return clamp((sin(.138*x+t*1.88)+.12)*1.7)}
function surface(x,z,t){return .09*sin(.65*x+t*1.7+z)+.065*cos(1.65*z+t*2.3)+3.85*exp(-.34*(z+.08)**2)*(.93+.07*sin(.44*x+t))}
let plane=new T.PlaneGeometry(190,112,320,210);plane.rotateX(-PI/2)
const sea=mesh(scene,plane,new T.ShaderMaterial({uniforms,side:T.DoubleSide,
vertexShader:`uniform float time,origin;varying vec3 pos;varying float foam;
void main(){
float t=time,x=position.x+origin,u=position.z;
float z=u*.32+sign(u)*u*u*.013;
float b=clamp((sin(.138*x+t*1.88)+.12)*1.7,0.,1.);
float y=.09*sin(.65*x+t*1.7+z)+.065*cos(1.65*z+t*2.3)+3.85*exp(-.34*(z+.08)*(z+.08))*(.93+.07*sin(.44*x+t));
float lip=exp(-.57*(z+.68)*(z+.68));
z+=lip*(.35+3.95*b);
y+=b*lip*.78;
foam=smoothstep(2.97,3.74,y)+lip*b*.5;
pos=vec3(x,y,z);gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
fragmentShader:`varying vec3 pos;varying float foam;uniform float time;
float hash(vec2 p){return fract(sin(dot(p,vec2(43.1,91.7)))*4243.32);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec3 V=normalize(cameraPosition-pos);vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
vec2 p=vec2(pos.x,pos.z-pos.y*.7);float t=time;
float a=noise(p*vec2(1.9,6.)+t*.87),b=noise(p*vec2(4.,13.)-t),c=noise(p*vec2(.58,1.8)+vec2(0.,-t));
N=normalize(N+vec3(a-.5,b-.5,c-.5)*.31);
float f=pow(1.-abs(dot(V,N)),3.);
vec3 col=mix(vec3(.014,.245,.354),vec3(.06,.83,.73),clamp(.19+pos.y*.19+c*.21,0.,1.));
col+=vec3(.22,.23,.19)*a*.31+f*vec3(.5,.52,.51);
float glint=dot(reflect(-V,N),normalize(vec3(-1.,.23,-.29)));
col+=vec3(1.,.77,.4)*pow(max(0.,glint),64.)*2.;
float shore=smoothstep(14.,17.,pos.z+sin(pos.x*.8+t)+a);
float froth=foam+shore+.16*smoothstep(.66,.95,c)*step(3.,pos.z);
col=mix(col,vec3(.93,1.,.96),smoothstep(.89,1.24,froth+.47*a+.33*b+.29*c));
gl_FragColor=vec4(mix(col,vec3(1.,.83,.68),smoothstep(23.,93.,distance(cameraPosition,pos))),1.);}`}))
sea.frustumCulled=false
let seed=31;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const coast=group(scene)
box(coast,0xe6b877,0,-.46,38,240,1,40)
box(coast,0xeebf8a,0,.08,34,240,.24,26)
box(coast,0x8e8275,0,.2,35,240,.14,5)
for(let i=0;i<65;i++){
 let x=rand()*210-105,h=3+rand()*17
 let rock=mesh(coast,new T.DodecahedronGeometry(1,1),i%2?0x315f53:0x31555a,x,0,67+rand()*20)
 rock.scale.set(12,h+8*cos(x*.065),14)
 if(i<32){let x=i*6-92,h=3+Math.floor(rand()*5)*2
 box(coast,[0xffddbb,0xf5ebcb,0xefa46d,0xaad6cd][i%4],x,h/2,42,5,h,6)
 for(let j=2;j<h;j+=2)box(coast,0x39636a,x,j,38.93,4,.94,.22)}
 if(i<32){let x=i*5-65,z=33+rand()*2
 let palm=group(coast,x,0,z);palm.rotation.z=rand()*.4-.2
 mesh(palm,new T.CylinderGeometry(.082,.177,5,7),0x845437,0,2.5,0)
 for(let j=0;j<7;j++){let branch=group(palm,0,5,0);branch.rotation.y=j*2.4;ball(branch,j%2?0x47863e:0x216649,1,rand()*.41,0,1.32,.12,.41).rotation.z=rand()-.54}}
 if(i<24){let q=mesh(coast,new T.DodecahedronGeometry(1),0x594d46,12+rand()*7,0,5+rand()*16);q.scale.setScalar(.55+rand()*1.9);q.rotation.x=i}
}
const sprayG=new T.BufferGeometry(), drops=new Float32Array(3*260)
sprayG.setAttribute('position',new T.BufferAttribute(drops,3))
let dot=document.createElement('canvas');dot.width=dot.height=32
let ctx=dot.getContext('2d'),grad=ctx.createRadialGradient(16,16,2,16,16,16)
grad.addColorStop(0,'white');grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(0,0,32,32)
let spray=add(scene,new T.Points(sprayG,new T.PointsMaterial({color:0xecffff,map:new T.CanvasTexture(dot),size:.048,opacity:.74,transparent:true})));spray.frustumCulled=false
function ocean(x,t,y,z,power){
 uniforms.time.value=t;uniforms.origin.value=Math.round(x/4)*4
 coast.position.x= Math.round(x/100)*100;sky.position.copy(cam.position)
 for(let i=0;i<260;i++){let u=(i*.617+t*1.69)%1,j=i*3
 drops[j]=x+u*(1.6+sin(i))+i%6*.1;drops[j+1]=y+power*u*(1-u)*(2+sin(i)*2)-u*u*.68;drops[j+2]=z+u*(cos(i*33)+.2)}
 sprayG.attributes.position.needsUpdate=true
}
