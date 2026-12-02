const cl=(value,min,max)=>Math.max(min,Math.min(max,value));
const lerp=(a,b,weight)=>a+(b-a)*weight;
function sm(min,max,value){
  const u=cl((value-min)/(max-min),0,1);
  return u*u*(3-2*u);
}
export function shoreLine(x){return -28+2.7*Math.sin(x*.035)+1.1*Math.sin(x*.092)}
export function waveCenter(id,x,tt){return id*23-3.3*tt+1.2*Math.sin(x*.055+id*.7)+.55*Math.sin(x*.13-id*.9)}export function nearestWave(x,z,tt){let k=Math.round((z+3.3*tt)/23),best=k;for(let i=k-1;i<=k+1;i++)if(Math.abs(z-waveCenter(i,x,tt))<Math.abs(z-waveCenter(best,x,tt)))best=i;return best}export function waveHeight(id,x,tt){let q=waveCenter(id,x,tt);return (3.5+1.35*Math.sin(id*2.2)+.55*Math.cos(id*1.3))*sm(-38,-19,q)*(1-.48*sm(25,75,q))*(.83+.22*Math.sin(x*.063+id)+.09*Math.sin(x*.17-id*.8))}export function wavePeel(id,x,tt){let c=waveCenter(id,x,tt);return sm(-35,-22,c)*(1-sm(7,27,c))*sm(.18,.72,.5+.5*Math.sin(x*.065+id*1.9-tt*.30))}export function waterHeight(x,z,tt){
 const id=nearestWave(x,z,tt),q=z-waveCenter(id,x,tt),d=z-shoreLine(x),f=sm(6,16,d),wet=sm(-1.35,1.2,d);
 const swell=waveHeight(id,x,tt)*(q<0?Math.pow(cl((q+10)/10,0,1),3.0):Math.pow(cl(1-q/11.5,0,1),1.6));
 const shore=wet*(.035+.12*sm(.1,4,d)*(1-sm(6,15,d))*(.5+.5*Math.sin(d*1.8+tt*2.65+.35*Math.sin(x*.17)))**5+.033*Math.sin(tt*2.6+d*2.1+x*.13));
 return lerp(shore,swell+.065*Math.sin(x*.65+z*.43-tt*2)+.045*Math.sin(z*1.3+x*.25+tt*2.5),f);
}

export const ocean=`uniform float tubePractice;float sat(float x){return clamp(x,0.,1.);}float cen(float id,float x){return id*23.-3.3*T+1.2*sin(x*.055+id*.7)+.55*sin(x*.13-id*.9);}float nearId(vec2 p){float k=floor((p.y+3.3*T)/23.+.5),b=k;for(int i=-1;i<=1;i++){float j=k+float(i);if(abs(p.y-cen(j,p.x))<abs(p.y-cen(b,p.x)))b=j;}return b;}float amp(float id,float x){float q=cen(id,x);return (3.5+1.35*sin(id*2.2)+.55*cos(id*1.3))*smoothstep(-38.,-19.,q)*(1.-.48*smoothstep(25.,75.,q))*(.83+.22*sin(x*.063+id)+.09*sin(x*.17-id*.8));}float peel(float id,float x){float c=cen(id,x);return smoothstep(-35.,-22.,c)*(1.-smoothstep(7.,27.,c))*smoothstep(.18,.72,.5+.5*sin(x*.065+id*1.9-T*.30));}float coastAt(float x){return -28.+2.7*sin(x*.035)+1.1*sin(x*.092);}
float barrelCurl(float id,float x){
 float shape=tubePractice>.5&&abs(id)<.1?smoothstep(-18.,-7.,x)*(1.-smoothstep(12.,25.,x)):peel(id,x);
 return shape*smoothstep(10.,17.,cen(id,x)-coastAt(x));
}float H(vec2 p){float id=nearId(p),q=p.y-cen(id,p.x),d=p.y-coastAt(p.x),f=smoothstep(6.,16.,d),wet=smoothstep(-1.35,1.2,d);float swell=amp(id,p.x)*(q<0.?pow(sat((q+10.)/10.),3.0):pow(sat(1.-q/11.5),1.6));float shore=wet*(.035+.12*smoothstep(.1,4.,d)*(1.-smoothstep(6.,15.,d))*pow(.5+.5*sin(d*1.8+T*2.65+.35*sin(p.x*.17)),5.)+.033*sin(T*2.6+d*2.1+p.x*.13));return mix(shore,swell+.065*sin(p.x*.65+p.y*.43-T*2.)+.045*sin(p.y*1.3+p.x*.25+T*2.5),f);}`;

export function barrelSection(id,x,time,practice=false) {
  const crest=waveCenter(id,x,time);
  const taper=sm(10,17,crest-shoreLine(x));
  const shape=practice&&id===0
    ? sm(-18,-7,x)*(1-sm(12,25,x))
    : wavePeel(id,x,time);
  const curl=shape*taper;
  return {crest,curl,reach:5.4*curl};
}
export function barrelSpace(id,x,z,time,practice=false) {
  const {crest,curl,reach}=barrelSection(id,x,time,practice);
  const u=(crest-z)/Math.max(.001,reach);
  if(curl<.32||u<.16||u>.94)return 0;
  const top=waterHeight(x,crest,time)*(1+.23*Math.sin(Math.PI*u)-.38*u*u*u*curl);
  return Math.max(0,top-waterHeight(x,z,time));
}
