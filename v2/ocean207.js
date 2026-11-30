// WAVEZ visual review: continuous parametric water, one connected surface per swell.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const PERIOD=20,SPEED=1.65;
export function crest(id,x,t){return id*PERIOD-t*SPEED+1.05*Math.sin(x*.055+id*.85)}
export function nearestWave(x,z,t){let n=Math.round((z+t*SPEED)/PERIOD);return [n-1,n,n+1].reduce((a,b)=>Math.abs(z-crest(b,x,t))<Math.abs(z-crest(a,x,t))?b:a,n)}
export function waveInfo(x,z,t,id=nearestWave(x,z,t)){let center=crest(id,x,t),q=z-center,h=(2.10+.32*Math.sin(id*1.7))*smooth(8,17,center)*(1-.58*smooth(44,80,center))*(.35+.65*Math.pow(.5+.5*Math.cos(x*.060+id*.8),1.35)),open=smooth(.17,.84,.5+.5*Math.sin(x*.083-id*.82+t*.12));let lip=2.25*open*(h/2.1);return {id,center,q,h,open,lip,tube:open>.50&&h>1.45&&q> -Math.max(1.1,lip*.94)&&q<-.64}}
function face(q,h){return h*.89*Math.pow(clamp((q+7)/7,0,1),3.1)}
function back(q,h){return h*(1-smooth(0,9,q))**1.4}
function rip(x,z,t){return .025*Math.sin(x*.88+z*2.7-t*2.1)+.015*Math.sin(x*1.6-z*1.2+t*.8)}
export function height(x,z,t){let w=waveInfo(x,z,t),q=w.q;return -.025+smooth(5,9,z)*(q<0?face(q,w.h):back(q,w.h)) + smooth(1,6,z)*rip(x,z,t)+.055*(1-smooth(0,8,z))*Math.sin(t*1.75+x*.17)}
function cubic(a,b,c,d,t){let k=1-t;return k*k*k*a+3*k*k*t*b+3*k*t*t*c+t*t*t*d}
function curve(a,b,c,d,t){return [cubic(a[0],b[0],c[0],d[0],t),cubic(a[1],b[1],c[1],d[1],t)]}
// Surface traverses lower face -> inside roof -> rounded lip -> outside roof -> back.
// It folds horizontally, unlike a heightfield; all segments share endpoints.
export function section(w,u){let h=w.h,l=w.lip,o=w.open;
if(u<.42){let q=-10+10*u/.42;return [q,face(q,h),0]}
if(u<.57){let t=(u-.42)/.15,p=curve([0,.89*h],[.04,h*1.13],[-l*.65,h*1.22],[-l,h*.88],t);return [...p,smooth(.48,1,t)*o]}
if(u<.63){let t=(u-.57)/.06,p=curve([-l,h*.88],[-l-.11*o,h*.85],[-l-.17*o,h*1.00],[-l*.91,h*1.04],t);return [...p,.85*o]}
if(u<.75){let t=(u-.63)/.12,p=curve([-l*.91,h*1.04],[-l*.35,h*1.28],[.1,h*1.18],[.6,h*.95],t);return [...p,(1-t)*.7*o]}
let t=(u-.75)/.25,q=.6+9.4*t;return [q,h*.95*(1-smooth(0,1,t))**1.35,0]}
export function makeOcean(THREE,parent){
const nx=108,nz=76,cells=6,meshes=[], material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.31,metalness:.04});
const clock={value:0};material.onBeforeCompile=shader=>{shader.uniforms.wavezClock=clock;shader.vertexShader='varying vec3 wPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwPos=position;');shader.fragmentShader='varying vec3 wPos; uniform float wavezClock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float d1=sin(wPos.x*4.7+wPos.z*8.4+wavezClock*2.1+1.7*sin(wPos.x*2.5-wPos.z*3.2));
float d2=sin(wPos.x*11.1-wPos.z*4.1-wavezClock*1.7);
float d3=sin(wPos.z*27.0+wPos.x*7.0+wavezClock*3.2);
float ripple=d1*.006+d2*.003+d3*.0015;
float fleck=smoothstep(.83,.98,d1*.63+d2*.37);
float whitewater=smoothstep(.25,.65,diffuseColor.g-diffuseColor.r*.35)*smoothstep(.15,.4,diffuseColor.r);
diffuseColor.rgb+=ripple;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.84,.82),fleck*(.025+.34*whitewater));
float swash=1.-smoothstep(.08,.56,abs(wPos.z+.1+.25*sin(wPos.x*.25+wavezClock*1.7)));
float bubbles=smoothstep(.08,.68,sin(wPos.x*19.+sin(wPos.z*23.))*sin(wPos.z*25.+wavezClock*3.));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.87,.82),swash*(.22+.68*bubbles));
`);}; 
const light=new THREE.Color('#82bdba'),deep=new THREE.Color('#125779'),crestColor=new THREE.Color('#e7f0df'),glass=new THREE.Color('#258c83');
for(let n=0;n<cells;n++){let geometry=new THREE.BufferGeometry(),count=(nx+1)*(nz+1),pos=new Float32Array(count*3),col=new Float32Array(count*3),index=[];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){let a=i*(nz+1)+j;index.push(a,a+1,a+nz+1,a+1,a+nz+2,a+nz+1)}geometry.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geometry.setAttribute('color',new THREE.BufferAttribute(col,3).setUsage(THREE.DynamicDrawUsage));geometry.setIndex(index);let m=new THREE.Mesh(geometry,material);m.frustumCulled=false;m.receiveShadow=true;parent.add(m);meshes.push(m)}
let color=new THREE.Color(),last=-1;const shallowGeo=new THREE.PlaneGeometry(170,12,112,32);shallowGeo.rotateX(-Math.PI/2);let sh=shallowGeo.attributes.position;for(let i=0;i<sh.count;i++){sh.setZ(i,sh.getZ(i)+4);sh.setY(i,-.025)}let shoreMat=new THREE.MeshStandardMaterial({color:0x82b9b2,roughness:.36,transparent:true,opacity:.67,depthWrite:false,side:THREE.DoubleSide});shoreMat.onBeforeCompile=shad=>{shad.uniforms.wavezClock=clock;shad.vertexShader='varying vec3 shorePos;\n'+shad.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshorePos=position;');shad.fragmentShader='varying vec3 shorePos;uniform float wavezClock;\n'+shad.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float front=.05+.95*sin(wavezClock*1.15+shorePos.x*.15)+.17*sin(shorePos.x*.9);
float line=1.-smoothstep(.05,.38,abs(shorePos.z-front));
float net=sin(shorePos.x*17.+sin(shorePos.z*15.))*sin(shorePos.z*22.+wavezClock*2.+sin(shorePos.x*11.));
float lace=smoothstep(.18,.64,net);
float foam=line*(.38+.62*lace);
float sheet=smoothstep(-.85,.28,shorePos.z-front);
diffuseColor.rgb=mix(vec3(.40,.57,.49),vec3(.14,.44,.43),smoothstep(0.,8.,shorePos.z));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.94,.85),foam);
diffuseColor.a=clamp(sheet*(.30+.53*smoothstep(0.,8.,shorePos.z))+foam*.60,0.,.97);
`)};let shoreMesh=new THREE.Mesh(shallowGeo,shoreMat);shoreMesh.frustumCulled=false;shoreMesh.renderOrder=2;parent.add(shoreMesh);
return {update(t){if(t-last<1/24)return;last=t;clock.value=t;for(let i=0;i<sh.count;i++){let x=sh.getX(i),z=sh.getZ(i);sh.setY(i,-.022+.045*Math.sin(t*1.75+x*.17-z*.55)*(1-smooth(3,10,z)))}sh.needsUpdate=true;shallowGeo.computeVertexNormals();let first=Math.floor((t*SPEED)/PERIOD);for(let n=0;n<cells;n++){let id=first+n,m=meshes[n],p=m.geometry.attributes.position,c=m.geometry.attributes.color;for(let i=0;i<=nx;i++){let x=-85+170*i/nx,w=waveInfo(x,0,t,id);for(let j=0;j<=nz;j++){let u=j/nz,[q,y,foam]=section(w,u),edge=1-smooth(7.8,10,Math.abs(q)),z=id*PERIOD-t*SPEED+q+(w.center-(id*PERIOD-t*SPEED))*edge,k=i*(nz+1)+j;let shore=smooth(5,9,z);y=-.045+(y+rip(x,z,t)*smooth(1,6,z))*shore;let swash=.045*Math.sin(t*1.75+x*.17)*(1-smooth(0,3,z));y+=swash;if(z< 6)y=-.75;p.setXYZ(k,x,y,z);let shallow=1-smooth(1,20,z),filament=.5+.5*Math.sin(x*9.7+z*12.1+2*Math.sin(x*3.8-z*4.2+t));let white=(foam*(.4+.6*filament))*smooth(.35,1.4,w.h);white=Math.max(white,(1-smooth(.05,.55,Math.abs(z-.1-.24*Math.sin(t*1.8+x*.18))))*(.48+.35*filament));color.copy(deep).lerp(light,shallow*.70);color.lerp(glass,smooth(.16,1.5,y)*.65);color.multiplyScalar(.94+.10*filament);color.lerp(crestColor,clamp(white,0,.95));c.setXYZ(k,color.r,color.g,color.b)}}p.needsUpdate=c.needsUpdate=true;m.geometry.computeVertexNormals()}}}
}
