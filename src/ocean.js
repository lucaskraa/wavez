const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const mix=(a,b,weight)=>a+(b-a)*weight;
function smooth(min,max,value){
  const u=clamp((value-min)/(max-min),0,1);
  return u*u*(3-2*u);
}

const period=23, drift=3.3, modulation=.71, cadence=.18;
const zeroWave=id=>id===0?0:1;

export function shoreLine(x){
  return -28+2.7*Math.sin(x*.035)+1.1*Math.sin(x*.092);
}

export function seabedDepth(x,z){
  const distance=Math.max(0,z-shoreLine(x));
  const bank=smooth(3,8,distance)*(1-smooth(12,21,distance));
  const channel=.50+.50*Math.cos(x*.088+distance*.081);
  return Math.max(0,Math.min(11,distance*.096+.0089*distance*distance)-bank*channel*.45);
}

export function waveCenter(id,x,time){
  const pulse=Math.sin(time*cadence+id*1.11)-Math.sin(id*1.11);
  return id*period-time*drift+1.2*Math.sin(x*.055+id*.7)+.55*Math.sin(x*.13-id*.9)+zeroWave(id)*modulation*pulse;
}

export function waveTravel(id,x,time){
  return drift-zeroWave(id)*modulation*cadence*Math.cos(time*cadence+id*1.11);
}

export function nearestWave(x,z,time){
  const guess=Math.round((z+drift*time)/period);
  let closest=guess,range=Math.abs(z-waveCenter(guess,x,time));
  for(const id of [guess-1,guess+1]){
    const gap=Math.abs(z-waveCenter(id,x,time));
    if(gap<range){closest=id;range=gap;}
  }
  return closest;
}

export function waveHeight(id,x,time){
  const crest=waveCenter(id,x,time);
  const swell=(3.5+1.35*Math.sin(id*2.2)+.55*Math.cos(id*1.3))*
    smooth(-38,-19,crest)*(1-.48*smooth(25,75,crest))*
    (.83+.22*Math.sin(x*.063+id)+.09*Math.sin(x*.17-id*.8));
  const shoaling=smooth(0,3,seabedDepth(x,crest));
  return swell*mix(1,.75+.25*shoaling,zeroWave(id));
}

export function wavePeel(id,x,time){
  const crest=waveCenter(id,x,time),movement=id%2===0?-.30:.23;
  return smooth(-35,-22,crest)*(1-smooth(7,27,crest))*
    smooth(.18,.72,.5+.5*Math.sin(x*.065+id*1.9+time*movement));
}

export function waterHeight(x,z,time){
  const id=nearestWave(x,z,time);
  const q=z-waveCenter(id,x,time),distance=z-shoreLine(x);
  const shoulder=zeroWave(id)*Math.sin(id*1.36);
  const swell=waveHeight(id,x,time)*(q<0
    ?clamp((q+10+shoulder*.6)/(10+shoulder*.6),0,1)**(3+shoulder*.42)
    :clamp(1-q/11.5,0,1)**1.6);
  const ripple=.065*Math.sin(x*.65+z*.43-time*2)+.045*Math.sin(z*1.3+x*.25+time*2.5);
  const wash=.5+.5*Math.sin(distance*1.8+time*2.65+.35*Math.sin(x*.17));
  const shore=smooth(-1.35,1.2,distance)*(.035+
    .12*smooth(.1,4,distance)*(1-smooth(6,15,distance))*wash**5+
    .033*Math.sin(time*2.6+distance*2.1+x*.13));
  return mix(shore,swell+ripple,smooth(6,16,distance));
}

const roofReach=5.4, roofArch=.21, roofLip=.76;
export function barrelSection(id,x,time,practice=false){
  const crest=waveCenter(id,x,time);
  const shape=practice&&id===0
    ?smooth(-18,-7,x)*(1-smooth(12,25,x))
    :wavePeel(id,x,time);
  const curl=shape*smooth(10,17,crest-shoreLine(x));
  return {crest,curl,reach:roofReach*curl};
}
export function barrelSpace(id,x,z,time,practice=false){
  const {crest,curl,reach}=barrelSection(id,x,time,practice);
  const u=(crest-z)/Math.max(.001,reach);
  if(curl<.32||u<.16||u>.94)return 0;
  const top=waterHeight(x,crest,time)*(1+roofArch*Math.sin(Math.PI*u)-roofLip*u*u*u*u*curl);
  return Math.max(0,top-waterHeight(x,z,time));
}

// Mirrors the CPU fields above. Terrain, physics and both displaced water meshes share the shoreline.
export const ocean=`
uniform float tubePractice;
float sat(float x){return clamp(x,0.,1.);}
float coastAt(float x){return -28.+2.7*sin(x*.035)+1.1*sin(x*.092);}
float bottomDepth(vec2 pos){
  float d=max(0.,pos.y-coastAt(pos.x));
  float bank=smoothstep(3.,8.,d)*(1.-smoothstep(12.,21.,d));
  return max(0.,min(11.,d*.096+.0089*d*d)-bank*(.5+.5*cos(pos.x*.088+d*.081))*.45);
}
float cen(float id,float x){
  return id*${period}. - T*${drift}+1.2*sin(x*.055+id*.7)+.55*sin(x*.13-id*.9)+
    step(.5,abs(id))*${modulation}*(sin(T*${cadence}+id*1.11)-sin(id*1.11));
}
float nearId(vec2 p){
  float k=floor((p.y+${drift}*T)/${period}.+.5);
  float d0=abs(p.y-cen(k,p.x)),d1=abs(p.y-cen(k-1.,p.x)),d2=abs(p.y-cen(k+1.,p.x));
  return d1<d0&&d1<d2?k-1.:d2<d0?k+1.:k;
}
float amp(float id,float x){
  float c=cen(id,x);
  float swell=(3.5+1.35*sin(id*2.2)+.55*cos(id*1.3))*smoothstep(-38.,-19.,c)*
    (1.-.48*smoothstep(25.,75.,c))*(.83+.22*sin(x*.063+id)+.09*sin(x*.17-id*.8));
  return swell*mix(1.,.75+.25*smoothstep(0.,3.,bottomDepth(vec2(x,c))),step(.5,abs(id)));
}
float peel(float id,float x){
  float c=cen(id,x),speed=mod(id,2.)<.5?-.30:.23;
  return smoothstep(-35.,-22.,c)*(1.-smoothstep(7.,27.,c))*smoothstep(.18,.72,.5+.5*sin(x*.065+id*1.9+T*speed));
}
float barrelCurl(float id,float x){
  float shape=tubePractice>.5&&abs(id)<.1?smoothstep(-18.,-7.,x)*(1.-smoothstep(12.,25.,x)):peel(id,x);
  return shape*smoothstep(10.,17.,cen(id,x)-coastAt(x));
}
float H(vec2 p){
  float id=nearId(p),q=p.y-cen(id,p.x),d=p.y-coastAt(p.x);
  float shoulder=step(.5,abs(id))*sin(id*1.36);
  float swell=amp(id,p.x)*(q<0.?pow(sat((q+10.+shoulder*.6)/(10.+shoulder*.6)),3.+shoulder*.42):pow(sat(1.-q/11.5),1.6));
  float shore=smoothstep(-1.35,1.2,d)*(.035+.12*smoothstep(.1,4.,d)*(1.-smoothstep(6.,15.,d))*
    pow(.5+.5*sin(d*1.8+T*2.65+.35*sin(p.x*.17)),5.)+.033*sin(T*2.6+d*2.1+p.x*.13));
  return mix(shore,swell+.065*sin(p.x*.65+p.y*.43-T*2.)+.045*sin(p.y*1.3+p.x*.25+T*2.5),smoothstep(6.,16.,d));
}
vec3 barrelRoof(float id,float x,float u){
  float c=cen(id,x),a=barrelCurl(id,x);
  return vec3(x,H(vec2(x,c))*(1.+${roofArch}*sin(3.14159265*u)-${roofLip}*u*u*u*u*a),c-${roofReach}*a*u);
}`;
