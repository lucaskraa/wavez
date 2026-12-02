import { beachSet, coastStops } from './coast-art.js';
import { mountRiderCards, mountEquipment, riders } from './equipment-ui.js';
import { acousticBody, coverlet } from './clubhouse.js';
import { mountPose, waterMountDuration, sandalRelease } from './choreography.js';
import { boardHandling } from './boards.js';
import { chapters, loadCampaign, saveCampaign, newCampaign, newHeat, eventRules, updateHeat, rankHeat, closeRide } from './campaign.js';
import { dreadlocks, wavyHair } from './rider-hair.js';
import { ocean, barrelSpace, barrelSection, nearestWave, shoreLine, waterHeight, waveCenter, waveHeight, wavePeel } from './ocean.js';
import { clearCamera } from './camera.js';
(()=>{'use strict';try{const $=id=>document.getElementById(id),c=$('c'),gl=c.getContext('webgl2',{antialias:true});if(!gl){$('error').style.display='block';$('error').textContent='WebGL 2 indisponível. Use um navegador com aceleração gráfica ativada.';return}const PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{let q=cl((x-a)/(b-a),0,1);return q*q*(3-2*q)},V=(x,y,z)=>[x,y,z],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)};let t=0;
const center=(id,x,tt=t)=>waveCenter(id,x,tt),nearest=(x,z,tt=t)=>nearestWave(x,z,tt);
const amp=(id,x,tt=t)=>waveHeight(id,x,tt),peel=(id,x,tt=t)=>wavePeel(id,x,tt);
const H=(x,z,tt=t)=>waterHeight(x,z,tt);
const header=`#version 300 es\nprecision highp float;\n`;function program(v,f){let p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){let sh=gl.createShader(type);gl.shaderSource(sh,header+src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}const vertex=`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=4)in vec3 texCoord;uniform mat4 VP,M;out vec3 P,N,localP,avatarUV;void main(){avatarUV=texCoord;localP=p;vec4 w=M*vec4(p,1.);P=w.xyz;N=normalize(transpose(inverse(mat3(M)))*n);gl_Position=VP*w;}`;
const common=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}vec3 haze(vec3 col,vec3 P,vec3 eye){float d=length(P-eye);return mix(col,vec3(.67,.82,.85),1.-exp(-d*.004));}`;
const solid=program(vertex,`in vec3 P,N,localP,avatarUV;uniform vec3 color,eye;uniform float style;uniform sampler2D playerAtlas,surfCollectionTex;uniform float atlasTile;out vec4 outC;${common}
vec3 surfPrint(vec2 uv,float id){vec2 tile=vec2(mod(id,8.),floor(id/8.));return texture(surfCollectionTex,(tile*256.+1.5+clamp(uv,0.,1.)*253.)/vec2(2048.,1024.)).rgb;}
float fb(vec2 p){return noise(p)*.55+noise(p*2.15)*.28+noise(p*4.3)*.12+noise(p*8.2)*.05;}
void main(){vec3 n=normalize(N);float l=max(dot(n,normalize(vec3(-.55,.8,-.35))),0.);float rim=pow(1.-max(dot(n,normalize(eye-P)),0.),2.);float gr=fb(P.xz*2.+P.y*.8);vec3 c=color*(.48+.65*l)*(.92+.10*gr+.07*noise(localP.xz*101.+localP.y*37.))+rim*.025;vec3 texel=floor(localP*96.)/96.;vec2 uv=texel.zy;float fleck=noise(floor(uv*96.));float clothFold=sin(texel.y*37.+sin(texel.z*22.)*1.6);
if(style>.5&&style<1.5){float blotch=fb(P.xz*.52+P.y*.1);c*=.72+.54*gr;c=mix(c,c*vec3(.78,.82,.72),smoothstep(.48,.72,blotch)*.6);}
if(style>1.5&&style<2.5)c*=.72+.29*sin(P.y*15.+gr*2.)+.18*gr;
if(style>2.5&&style<3.5){float tan=fb(texel.xz*15.+texel.y*3.);c*=.90+.17*tan;c+=vec3(.045,.017,.008)*rim;c*=.97+.07*fleck;}
if(style>3.5&&style<4.5){float band=sin(localP.y*23.+localP.z*5.);float print=sin(localP.x*26.+sin(localP.y*28.)*2.);c=mix(c,vec3(.72,.61,.35)*(.6+.4*l),smoothstep(.79,.98,band)*.8);c*=.94+.10*gr+.04*print;}
if(style>4.5&&style<5.5){float stripe=smoothstep(.08,.11,abs(localP.z))*(1.-smoothstep(.14,.17,abs(localP.z)));float tip=smoothstep(.68,1.05,localP.x);float arch=smoothstep(.03,.06,abs(localP.z-.10*sin(localP.x*9.)));c=mix(c,vec3(.10,.32,.36)*(.66+.34*l),stripe*.8+tip*.7);c*=.95+.05*arch;}
if(style>5.5&&style<6.5){float grain=sin(localP.x*29.+localP.z*19.+localP.y*14.+gr*2.);c*=.8+.2*gr+.10*grain;}
if(style>6.5&&style<7.5){float vegPatch=fb(P.xz*1.3+P.y*.55);c*=.69+.66*vegPatch;c=mix(c,vec3(.46,.49,.24),smoothstep(.70,.85,vegPatch)*.36);}
if(style>7.5&&style<8.5){float line=-28.+2.7*sin(P.x*.035)+1.1*sin(P.x*.092);float wet=1.-smoothstep(.4,4.0,line-P.z);float deposits=noise(P.xz*.32+.1*P.x)*.61+noise(P.xz*1.7)*.39;c*=.82+.22*deposits+.09*gr;c=mix(c,c*.58,wet*.66);float sandGrain=noise(P.xz*72.);float ripple=sin(P.z*10.+noise(P.xz*1.8)*5.);c*=.96+.07*sandGrain+.035*ripple*wet;c+=sandGrain*.017;
vec2 trail=vec2(P.x+.20*sin(P.z*.85),P.z*.97);
vec2 cell=floor(trail*vec2(1.5,2.9)),pt=fract(trail*vec2(1.5,2.9))-.5;
pt.x+=(mod(cell.y,2.)-.5)*.27;
float printMark=1.-smoothstep(.46,.75,length(pt*vec2(4.9,2.5)));
float trailMask=(1.-smoothstep(.30,.66,abs(trail.x)))*step(.30,noise(cell*.90))*(1.-wet*.84);
c*=1.-printMark*trailMask*.18;float shine=pow(max(dot(reflect(-normalize(vec3(-.55,.8,-.35)),n),normalize(eye-P)),0.),24.);c+=vec3(.17,.16,.11)*shine*wet;}
if(style>8.5&&style<9.5){float a=fb(texel.xz*9.+texel.y*5.);c*=.84+.20*a+.055*clothFold+.085*fleck;float hem=1.-smoothstep(.008,.020,abs(texel.y-.90));c*=1.-hem*.18;}if(style>10.5&&style<11.5){float line=1.-smoothstep(.018,.045,abs(localP.z-.12*sin(localP.x*8.)));c=mix(c,vec3(.82,.91,.90)*(.6+.4*l),line*.85);}if(style>11.5&&style<12.5){float band=smoothstep(.5,.55,localP.x+localP.z*1.6);c=mix(c,vec3(.93,.77,.37)*(.6+.4*l),band*.95);}if(style>12.5&&style<13.5){float tribal=1.-smoothstep(.026,.055,abs(abs(localP.z)-.12-.065*sin(localP.x*13.)));c=mix(c,vec3(.10,.16,.19),tribal*.93);}if(style>13.5&&style<14.5){float band=smoothstep(.7,.95,sin(localP.x*12.));c=mix(c,vec3(.82,.63,.26)*(.6+.4*l),band*.80);}
if(style>14.5&&style<15.5){float f=1.-smoothstep(.04,.10,abs(localP.z-.14*sin(localP.x*7.)));c=mix(c,vec3(.72,.18,.08),f*.9);}
if(style>15.5&&style<16.5){float f=smoothstep(.4,.55,localP.x);c=mix(c,vec3(.87,.91,.83),f*.9);}
if(style>16.5&&style<17.5){float f=1.-smoothstep(.025,.055,abs(localP.z));c=mix(c,vec3(.33,.20,.12),f*.9);}
if(style>17.5&&style<18.5){float tribal=1.-smoothstep(.16,.30,abs(sin(localP.z*16.+sin(localP.y*13.)*1.7)));c=mix(c,vec3(.79,.70,.48)*(.6+.4*l),tribal*.68);}
if(style>18.5&&style<19.5){float stripe=smoothstep(.64,.78,sin(localP.z*33.));c=mix(c,vec3(.84,.86,.78)*(.6+.4*l),stripe*.9);}
if(style>23.5&&style<24.5){vec2 uv=localP.zy*18.;vec2 q=fract(uv)-.5;float a=atan(q.y,q.x),r=length(q);float flower=1.-smoothstep(.22,.27,r-.08*cos(a*5.));c=mix(c,vec3(.90,.77,.48)*(.6+.4*l),flower*.8);}
if(style>24.5&&style<25.5){float ck=mod(floor(localP.y*12.)+floor(localP.z*12.),2.);c*=.65+.45*ck;}
if(style>25.5&&style<26.5){float denim=noise(floor(texel.yz*vec2(112.,96.)));float seam=1.-smoothstep(.007,.019,abs(abs(texel.z)-.19));float faded=exp(-abs(texel.x-.085)*14.);c*=.80+.21*denim+.12*faded+.065*clothFold;c=mix(c,vec3(.52,.45,.30)*(.6+.4*l),seam*.40);}
if(style>26.5&&style<27.5){float pocket=step(.51,texel.y)*(1.-step(.76,texel.y))*step(.15,abs(texel.z));float seam=1.-smoothstep(.006,.017,abs(abs(texel.z)-.18));float stitch=step(.5,fract(texel.y*85.));c*=.90+.13*fleck+.075*clothFold;c=mix(c,c*.77,pocket*.66);c+=vec3(.055,.041,.026)*seam*stitch;}
if(style>27.5&&style<28.5){float stripe=fract(localP.y*4.);if(stripe<.10)c=vec3(.67,.20,.12)*(.6+.4*l);else if(stripe<.19)c=vec3(.80,.65,.21)*(.6+.4*l);}
if(style>29.5&&style<30.5){float front=smoothstep(.035,.105,localP.x),a=abs(localP.z),y=localP.y;vec2 ch=vec2((a-.072)/.029,(y+.012)/.041),so=vec2((a-.047)/.023,(y-.038)/.022),be=vec2((a-.034)/.052,(y+.105)/.026);float cheek=exp(-dot(ch,ch)),socket=exp(-dot(so,so)),beard=exp(-dot(be,be));c+=front*cheek*vec3(.055,.011,-.004);c*=1.-front*(socket*.17+beard*.08);c*=.94+.12*noise(floor(localP.yz*104.));c+=front*vec3(.018,.009,.004)*fleck;}
if(style>30.5&&style<31.5){float strand=.5+.5*sin(atan(localP.z,localP.x+.02)*38.+localP.y*39.);c*=.84+.19*strand+.06*noise(localP.xz*68.);c+=vec3(.075,.045,.018)*pow(max(0.,dot(reflect(-normalize(vec3(-.55,.8,-.35)),n),normalize(eye-P))),10.);}
if(style>31.5&&style<32.5){float f=sin(localP.y*105.)*sin(localP.z*88.);c*=.97+.025*f;}
if(style>32.5&&style<33.5){vec2 u=floor(localP.zy*90.)/90.;float hem=1.-smoothstep(.006,.018,abs(u.y-.89));float logo=step(.11,u.x)*step(u.x,.18)*step(1.29,u.y)*step(u.y,1.34);c*=.88+.16*fleck+.065*clothFold;c*=1.-hem*.16;c=mix(c,vec3(.13,.24,.25)*(.6+.4*l),logo*.65);}if(style==48.){float grain=noise(vec2(localP.x*4.,localP.z*75.));c=vec3(.57,.35,.18)*(.72+.40*grain)*(.55+.65*l);}if(style>=40.&&style<48.){vec2 buv=vec2(.5+localP.z/.66,clamp((localP.x+1.23)/2.58,0.,1.));vec3 paint=surfPrint(buv,17.+style-40.);float sheen=pow(max(0.,dot(reflect(-normalize(vec3(-.55,.8,-.35)),n),normalize(eye-P))),18.);c=paint*(.54+.65*l)+sheen*.12;}if(style>=49.&&style<=55.){vec2 p=vec2(localP.x,localP.z);float wave=abs(p.y-.095*sin(p.x*8.)),rail=smoothstep(.20,.29,abs(p.y)),str=1.-smoothstep(.018,.038,abs(p.y));vec3 ink=style==53.?vec3(.86,.72,.47):vec3(.92,.87,.69);float panel=style==49.?smoothstep(.25,.33,p.x):style==50.?smoothstep(.02,.08,wave):style==51.?smoothstep(.72,.88,sin(p.x*9.)):style==52.?str:style==53.?1.-smoothstep(.015,.042,abs(abs(p.y)-.12-.04*sin(p.x*16.))):style==54.?smoothstep(.62,.84,sin(p.x*10.+p.y*15.)):smoothstep(.0,.055,p.x+p.y*2.);c=mix(c,ink*(.65+.4*l),panel*.85);c=mix(c,color*.48,rail*.65);c*=.95+.09*noise(p*95.);}
if((style>=40.&&style<=55.)||(style>=4.5&&style<5.5)||(style>=10.5&&style<17.5)){
float tail=step(localP.x,-.64)*step(.003,localP.y)*step(abs(localP.z),.20);
float slots=step(.16,fract(localP.x*27.))*step(.15,fract(localP.z*21.));
if(style!=48.&&style!=54.&&style!=55.)c=mix(c,vec3(.09,.11,.115)*(.76+.24*slots),tail*.93);
float stringer=(1.-smoothstep(.002,.009,abs(localP.z)))*step(.0,localP.y);c=mix(c,c*.55,stringer*.42);
float wax=step(-.58,localP.x)*step(localP.x,.46)*step(.01,localP.y)*noise(localP.xz*122.);c=mix(c,vec3(.87,.88,.81),wax*.10);
}
if(avatarUV.z>.5){vec2 tile=vec2(mod(atlasTile,4.),floor(atlasTile/4.));vec2 tc=(tile*128.+1.5+clamp(avatarUV.xy,0.,1.)*125.)/512.;vec3 paint=texture(playerAtlas,tc).rgb;vec3 base=color*(.51+.62*l)+rim*.022; c=mix(c,base, .80)*paint*1.16;}outC=vec4(haze(c,P,eye),1.);}`);
function makeAvatarAtlas(){
const size=512,S=128,data=new Uint8Array(size*size*4);
const ga=(x,m,w)=>Math.exp(-Math.pow((x-m)/w,2)),line=(x,m,w)=>Math.max(0,1-Math.abs(x-m)/w),sat=v=>Math.min(1,Math.max(0,v));
for(let tile=0;tile<16;tile++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){
let u=x/(S-1),v=y/(S-1),f=Math.abs(u-.5),noise=((Math.imul(x+17,374761393)^Math.imul(y+13,668265263)^Math.imul(tile+7,1274126177))>>>0)%101/100-.5;
let shade=.88+noise*.035,rr=1,gg=1,bb=1;
if(tile===0){ // face: painted cheeks, brow, temples, lip and jaw shadows
 shade=.89+.08*ga(u,.5,.23)-.19*ga(v,.08,.13)-.13*ga(f,.115,.052)*ga(v,.55,.075)-.08*ga(f,.21,.10)*ga(v,.72,.26);
 rr+=.06*ga(f,.16,.08)*ga(v,.43,.10);gg-=.06*ga(v,.26,.055)*ga(u,.5,.12);bb-=.07*ga(v,.26,.07)*ga(u,.5,.12);
 shade-=.12*ga(v,.24,.028)*ga(u,.5,.085);shade+=noise*.022;
}else if(tile===1){ // swept hair, larger groups of streaks and thin strands
 let t=u*36+Math.sin(v*4.4+u*8)*1.5;
 shade=.68+.21*(.5+.5*Math.sin(t*6.283))+.12*Math.sin(t*2.1)+.075*ga(v,.45,.28)+noise*.04;
}else if(tile===2){ // skin, soft muscle volume
 shade=.86+.12*ga(f,0,.23)-.10*ga(v,.04,.10)-.08*ga(v,.96,.10)+noise*.035;
}else if(tile===3||tile===4||tile===5||tile===6||tile===7||tile===8||tile===9||tile===10||tile===11||tile===12||tile===13){
 let weave=((x+y)%2?1:-1)*.024;
 shade=.88+noise*.065+weave+.055*Math.sin(u*16+v*7)-.10*ga(v,.035,.018)-.08*ga(v,.96,.022);
 shade-=.09*ga(u,.25,.018)+.09*ga(u,.75,.018);
 shade+=.075*ga(v,.38+.065*Math.sin(u*10),.034)-.10*ga(v,.34+.065*Math.sin(u*10),.032);
 if(tile===3){shade-=.13*ga(v,.93,.05);shade+=.045*ga(v,.16,.04);}
 if(tile===4){let band=Math.sin(v*27+Math.sin(u*13)*1.3);if(band>.76){rr=1.22;gg=1.12;bb=.72}}
 if(tile===5){let seam=line(u,.25,.012)+line(u,.75,.012);shade+=.12*seam*(y%5<3?1:0);shade+=.14*ga(u,.5,.18)-.13*ga(v,.50,.043);bb+=.05}
 if(tile===6){let pocket=(f>.16&&f<.33&&v>.53&&v<.77);if(pocket)shade-=.12;if(pocket&&(v>.73||f<.18||f>.31))shade+=.12;}
 if(tile===7){let k=Math.sin(u*34+Math.sin(v*19)*3);if(Math.abs(k)<.19){rr=1.25;gg=1.15;bb=.72}}
 if(tile===8){let k=(Math.floor(u*16)+Math.floor(v*12))%2;shade*=k?.78:1.12;}
 if(tile===9){if(Math.sin(v*32)>.73){rr=1.25;gg=1.15;bb=.72}}
 if(tile===10){let a=Math.floor(u*6),b=Math.floor(v*5),dx=u*6-a-.5,dy=v*5-b-.5,r=Math.hypot(dx,dy);if(r<.23+.06*Math.cos(Math.atan2(dy,dx)*5)){rr=1.28;gg=1.13;bb=.70}}
 if(tile===11){let b=v*5%1;if(b<.09){rr=1.30;gg=.65;bb=.54}else if(b<.18){rr=1.23;gg=1.15;bb=.60}}
 if(tile===12){shade-=.12*ga(v,.13,.035);shade+=.07*ga(v,.72,.12)}
 if(tile===13){shade*=.92+.12*Math.sin(v*40);}
}
let i=((Math.floor(tile/4)*S+y)*size+(tile%4)*S+x)*4;data[i]=Math.round(255*sat(shade*rr));data[i+1]=Math.round(255*sat(shade*gg));data[i+2]=Math.round(255*sat(shade*bb));data[i+3]=255;
}
let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;
}
const playerAtlas=makeAvatarAtlas();
// Surfwear 2004: original 256px artwork per design, based on period silhouettes and graphics.
// 8 tops, 9 bottoms, 8 decks. No screenshot pixels or real-brand logos are copied.
function makeSurfCollection(){
const S=256,W=2048,H=1024,rgba=new Uint8Array(W*H*4),pi=Math.PI;
const cream=[238,233,215],white=[240,243,237],black=[19,23,29],blue=[25,92,171],cyan=[47,146,184],red=[169,28,43],orange=[204,79,22],navy=[19,38,62],olive=[73,82,45],silver=[161,172,179],gold=[230,173,47];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),clip=v=>Math.max(0,Math.min(1,v)),abs=Math.abs;
const glyph={W:["10001","10001","10101","10101","10101","11011","10001"],A:["01110","10001","10001","11111","10001","10001","10001"],V:["10001","10001","10001","10001","10001","01010","00100"],E:["11111","10000","10000","11110","10000","10000","11111"],Z:["11111","00001","00010","00100","01000","10000","11111"],"0":["01110","10001","10011","10101","11001","10001","01110"],"4":["00010","00110","01010","10010","11111","00010","00010"]};
function letters(u,v,cx,cy,w,h,word="WAVEZ"){let x=(u-cx)/w+.5,y=(cy-v)/h+.5;if(x<0||x>=1||y<0||y>=1)return false;let i=Math.floor(x*word.length),col=Math.floor((x*word.length-i)*6),row=Math.floor(y*7);return col<5&&glyph[word[i]]?.[row]?.[col]==="1"}
function wave(u,v,cx,cy,w,h){let x=(u-cx)/w,y=(v-cy)/h;return abs(x)<.5&&abs(y-.20*Math.sin(x*9)-.05)<.105}
function emblem(u,v,cx,cy,r,c){let x=(u-cx)/r,y=(v-cy)/r,d=Math.hypot(x,y);if(d>1)return c;if(d>.84)return black;if(d>.68)return cream;if(wave(u,v,cx,cy,r*1.6,r*1.3))return cream;return navy}
function rays(u,v,cx,cy,n=18){let a=Math.atan2(v-cy,u-cx);return Math.floor((a+pi)/ (2*pi)*n)%2===0}
function panel(u,v,cx,cy,w,h){return abs(u-cx)<w/2&&abs(v-cy)<h/2}
function flame(u,v){let edge=.18+.09*Math.sin(v*16)+.07*Math.sin(v*31);return abs(u-.5)>.5-edge&&abs(u-.5)<.49}
for(let id=0;id<31;id++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){
let u=x/(S-1),v=y/(S-1),c=cream,kind=id<8?0:id<17?1:2,n=id<8?id:id<17?id-8:id-17;
if(id>=25){
 const i=id-25,phi=Math.atan2((v*4.6)%1-.5,(u*4.4)%1-.5);
 const flower=Math.hypot((u*4.4)%1-.5,(v*4.6)%1-.5)-.083*Math.cos(phi*5);
 c=[[42,91,110],[105,45,37],[49,53,39],[210,166,107],[52,70,85],[34,62,56]][i];
 if(i<=1&&flower<.18)c=i===0?[214,204,169]:[228,185,110];
 else if(i===2&&Math.abs(Math.sin(v*35+Math.sin(u*26)*2.5))<.21)c=[203,181,133];
 else if(i===3&&Math.abs(u-.5)>.34)c=u>.5?[51,93,118]:[197,87,37];
 else if(i===4)c=mix(c,[142,162,164],.19+.18*Math.sin(Math.PI*(x*5+y*2)/7));
 else if(i===5&&v>.53)c=mix(c,[169,131,59],clip((v-.53)*2));
 if((u<.035||u>.965||v>.94)&&y%8<4)c=mix(c,cream,.36);
}else if(kind===0){
c=[white,black,[61,63,70],black,navy,[155,164,178],[161,171,178],orange][n];
if(n===0||n===7){if(panel(u,v,.5,.62,.74,.36)){c=blue;let y0=.61+.10*Math.sin(u*10);if(v<y0)c=navy;else if(abs(v-y0)<.038)c=white;else c=mix(cyan,blue,clip(v*1.2));if(Math.hypot(u-.30,v-.75)<.035)c=cream;}if(letters(u,v,.5,.40,.55,.075))c=n===7?cream:navy;}
if(n===1){if(u<.10||u>.90)c=white;if(u<.026)c=olive;else if(u>.974)c=red;if(v>.94)c=gold;if(letters(u,v,.5,.66,.74,.12))c=white;if(letters(u,v,.5,.53,.28,.045,"04"))c=cream}
if(n===2){if(letters(u,v,.45,.65,.74,.12))c=silver;if(Math.hypot(u-.87,v-.65)<.084)c=emblem(u,v,.87,.65,.084,c)}
if(n===3){if(panel(u,v,.48,.57,.82,.65)&&rays(u,v,.65,.30,20))c=(Math.floor(Math.atan2(v-.30,u-.65)*8)%3===0)?cream:red;c=emblem(u,v,.65,.30,.11,c)}
if(n===4){if(v>.69||abs(u-.5)>.40)c=cream;if(letters(u,v,.53,.77,.63,.08))c=navy;if(panel(u,v,.50,.22,.45,.17)&&abs(u-.5)>.17)c=[33,48,72]}
if(n===5){if(panel(u,v,.5,.61,.74,.41)){if(abs(u-.5)<.09+.12*Math.sin(v*24)**2&&v>.53)c=blue;if(v<.60&&wave(u,v,.5,.55,.70,.22))c=navy;}if(letters(u,v,.5,.52,.59,.075))c=navy;}
if(n===6){if(letters(u,v,.5,.64,.76,.14))c=navy;else if(letters(u,v-.013,.5,.64,.78,.14))c=red;if(panel(u,v,.5,.23,.50,.16)&&abs(u-.5)>.21)c=[129,141,151]}
if(v<.026||v>.976)c=mix(c,black,.13);
}else if(kind===1){
c=[blue,white,black,black,orange,white,olive,navy,[134,164,184]][n];
if(n===0||n===2||n===6||n===7){let on=u>.52;let diag=(u-.78)*.85+(v-.27)*.49; if(n===7&&Math.floor(v*19)%2===0)c=blue;if(on){if(n===6||n===7){if(rays(u,v,.83,.16,28))c=cream;}else{c=cream;if(abs(diag)<.064||abs(diag-.16)<.048)c=n===2?silver:black;else if(diag>.14)c=n===2?silver:blue;}}c=emblem(u,v,.82,.16,.115,c)}
if(n===1||n===3||n===4){let side=n!==1||u>.48;if(side){let a=Math.atan2(v-.09,u-.82),k=Math.floor((a+pi)*8/pi);c=k%3===0?cream:k%3===1?(n===4?orange:red):(n===1?white:n===4?[91,50,29]:black);}c=emblem(u,v,.82,.17,.12,c)}
if(n===5){let a=Math.floor(u*4),b=Math.floor(v*4+(u*3)%1*.55);c=[white,black,red,cyan,[220,164,184],navy][(a+2*b+6)%6];if(abs((u*4)%1)<.014)c=cream;c=emblem(u,v,.83,.17,.10,c)}
if(n===8){let twill=((x+y*2)%5)/5;c=mix([119,150,174],[170,194,207],.25+.55*twill);if(v>.81&&abs(u-.24)<.17)c=mix(c,navy,.15);if(abs(u-.25)<.007||abs(u-.75)<.007)c=mix(c,cream,.50)}
if(v>.93)c=mix(c,black,.18);if(v>.94&&abs(u-.50)<.012)c=cream;if(v>.87&&v<.99&&abs(u-.5-.027*Math.sin(v*38))<.006)c=cream;
if(v<.035||abs(u-.5)<.005||abs(u-.05)<.005||abs(u-.95)<.005)c=mix(c,cream,.48);if(panel(u,v,.14,.60,.18,.23)){if(abs(u-.14)>.08||abs(v-.60)>.10)c=mix(c,cream,.38);if(v>.68&&v<.71)c=mix(c,black,.44);}
}else{
c=[cream,cream,[29,34,41],cream,blue,orange,cream,[160,109,61]][n];
if(n===0||n===2){if(flame(u,v))c=n===0?navy:silver;else if(abs(u-.5)>.45)c=n===0?blue:black;if(abs(u-.5)>.34&&abs(Math.sin(v*23+u*7))>.88)c=n===0?black:cream}
if(n===1&&rays(u,v,.5,.22,24))c=red;
if(n===3){if(v>.64)c=olive;else if(v>.46)c=gold;else if(v>.28)c=red;else c=black;if(abs(u-.5)>.43)c=black}
if(n===4){let a=.50+.18*Math.sin(v*16);c=v<.5?navy:blue;if(abs(u-a)<.045)c=cream;if(abs(u-a-.12)<.028)c=cyan}
if(n===5){c=v>.66?cream:v>.39?orange:[94,41,23];if(abs(u-.50)>.37)c=cream;}
if(n===6){let a=Math.floor(u*3),b=Math.floor(v*5+u);c=[cream,blue,red,navy,cyan][(a+2*b)%5]}
if(n===7){let k=Math.sin(u*68+Math.sin(v*10)*.25);c=mix([115,69,35],[198,143,85],.5+.35*k);if(abs(u-.5)>.40)c=cream}
if(abs(u-.5)<.004)c=[151,114,68];if(v<.17){c=mix(c,black,.78);if(Math.floor(u*18)%2===0&&Math.floor(v*45)%2===0)c=mix(c,cream,.22)}
c=emblem(u,v,.5,.74,.08,c);if(letters(u,v,.5,.64,.38,.045))c=n===2?cream:black;
if(v>.23&&v<.62){let wax=((x*37+y*17)%31)/31;c=mix(c,cream,.045+.065*wax)}
if(abs(u-.5)>.47)c=mix(c,black,.19);
}
let fleck=((Math.imul(x+31,374761393)^Math.imul(y+17,668265263)^Math.imul(id+3,1274126177))>>>0)%103/103;
let wear=kind===2?.975+.045*fleck:.955+.085*fleck+.025*Math.sin(u*24+v*11);let off=((Math.floor(id/8)*S+y)*W+(id%8)*S+x)*4;
for(let k=0;k<3;k++)rgba[off+k]=Math.max(0,Math.min(255,Math.round(c[k]*wear)));rgba[off+3]=255;
}
let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,rgba);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const atlas=document.createElement('canvas');
atlas.width=W;atlas.height=H;
atlas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer),W,H),0,0);
return {tex,atlas};}
const graphicCollection=makeSurfCollection();
const surfCollection=graphicCollection.tex;

function avatarTile(sty){return ({3:2,4:4,9:3,18:7,19:9,24:10,25:8,26:5,27:6,28:11,30:0,31:1,32:12,33:3})[sty]??2}
const coastal=program(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 tint;layout(location=3)in vec3 tag;uniform mat4 VP;out vec3 P,N,C,style;void main(){P=p;N=n;C=tint;style=tag;gl_Position=VP*vec4(p,1.);}`,`in vec3 P,N,C,style;uniform vec3 eye;out vec4 outC;${common}float fb(vec2 p){return noise(p)*.56+noise(p*2.14)*.27+noise(p*4.2)*.12+noise(p*8.4)*.05;}void main(){vec3 n=normalize(N);float l=max(dot(n,normalize(vec3(-.55,.8,-.35))),0.),g=fb(P.xz*1.5+P.y*.35);vec3 col=C*(.57+.65*l)*(.70+.60*g);if(style.x>1.5&&style.x<2.5)col*=.83+.2*sin(P.y*14.+g*3.);if(style.x>6.5&&style.x<7.5){float p=fb(P.xz*.63+P.y*.7);col=mix(col,col*vec3(1.22,1.16,.87),p);col*=.90+.25*g;}if(style.x>9.5&&style.x<19.5)col*=.85+.2*sin(P.x*5.+P.z*5.)*sin(P.y*8.);
if(style.x>19.5){vec3 q=P;float grain=noise(q.xz*28.+q.y*29.);float doorLight=exp(-abs(P.z+44.)*.31)*(.50+.50*exp(-abs(P.x)*.45));float light=.64+.25*l+.24*doorLight;col=C*light;vec2 uv=abs(n.y)>.65?q.xz:abs(n.x)>.65?q.zy:q.xy;float wallDirt=fb(uv*.8)*.65+fb(uv*4.)*.35;
if(style.x<20.5){float stucco=noise(uv*28.);float base=1.-smoothstep(1.86,2.42,P.y);float patches=fb(uv*1.7);col*=.82+.11*stucco+.13*patches+.08*wallDirt;col*=1.-base*.08;col*=1.-base*.18;}else if(style.x<21.5){float woodgrain=fb(vec2(uv.x*13.+sin(uv.y*1.7)*.8,uv.y*1.3));float fiber=noise(uv*vec2(75.,5.));col*=.78+.24*woodgrain+.09*fiber+.035*sin(uv.x*38.+woodgrain*4.);if(abs(n.y)>.7&&P.y<2.){float beam=smoothstep(.0,.15,1.-abs(P.x+(P.z+44.)*.48));col*=.83+.28*beam*exp(-abs(P.z+44.)*.12);}}else if(style.x<22.5){float weave=mod(floor(uv.x*68.)+floor(uv.y*68.),2.);col*=.88+.10*weave+.12*grain;}else if(style.x<23.5){col*=.89+.12*grain+.07*wallDirt;}else if(style.x>34.5&&style.x<35.5){float stripe=step(.07,fract(uv.x*5.2));col*=.80+.20*stripe+.13*grain;}else if(style.x>=36.&&style.x<=38.){float xx=style.x==36.?-2.55:style.x==37.?2.62:-1.43;vec2 k=vec2((P.x-xx)/.70+.5,(P.y-3.92)/.98+.5);k=clamp(k,0.,1.);float horizon=.49+.11*sin(k.x*4.);vec3 sand=vec3(.75,.54,.26),sea=vec3(.055,.31,.37),sunset=vec3(.90,.46,.17);vec3 art=mix(sea,style.x==37.?sunset:vec3(.35,.66,.74),smoothstep(horizon-.015,horizon+.015,k.y));float curl=length((k-vec2(.54,.39))*vec2(1.,1.5));if(style.x!=37.){art=mix(art,vec3(.015,.11,.16),(1.-smoothstep(.15,.19,curl))*step(.16,k.y));art=mix(art,vec3(.88,.91,.79),(1.-smoothstep(.015,.035,abs(curl-.22)))*step(.15,k.y));}else{art=mix(art,vec3(.97,.81,.39),1.-smoothstep(.13,.14,length(k-vec2(.67,.68))));art=mix(art,vec3(.13,.16,.14),1.-smoothstep(.018,.028,abs(k.x-.20-.06*sin(k.y*3.)))*step(.2,k.y));}art=mix(art,sand,1.-smoothstep(.075,.10,k.y));float band=step(.85,k.y)*step(.06,k.x)*step(k.x,.94);art=mix(art,vec3(.91,.84,.65),band*.83);col=art*(.90+.13*grain)*light;}
outC=vec4(col,1.);return;}outC=vec4(haze(col,P,eye),1.);}`);
const water=program(`layout(location=0)in vec3 p;uniform mat4 VP;uniform float T;out vec3 P;out vec2 surfaceUV;${ocean}
void main(){
  surfaceUV=p.xz;
  P=vec3(p.x,H(p.xz),p.z);
  gl_Position=VP*vec4(P,1.);
}`,`in vec3 P;in vec2 surfaceUV;uniform float T;uniform vec3 eye;uniform vec3 trail[16];uniform vec3 trailOrigin;out vec4 outC;${common}${ocean}void main(){vec2 p=P.xz;float coastLine=-28.+2.7*sin(p.x*.035)+1.1*sin(p.x*.092);float depth=p.y-coastLine,swash=-.65+.56*sin(T*1.45+p.x*.14)+.20*sin(p.x*.71+T*.7);if(depth<swash-.12)discard;float a=noise(p*vec2(.72,1.75)+vec2(T*.23,T*.76)),b=noise(p*vec2(3.7,6.3)-T*.6);float streak=sin(p.y*14.+p.x*1.8+a*12.+b*2.4+T*5.);vec3 surfaceNormal=normalize(cross(dFdx(P),dFdy(P)));if(surfaceNormal.y<0.)surfaceNormal=-surfaceNormal;vec3 n=normalize(surfaceNormal+vec3((a-.5)*.11+(b-.5)*.052,0.,streak*.023+(b-.5)*.085));if(!gl_FrontFacing)n=-n;vec3 v=normalize(eye-P),L=normalize(vec3(-.55,.8,-.35));float f=pow(1.-max(dot(v,n),0.),3.5),spec=pow(max(dot(reflect(-L,n),v),0.),26.);float id=nearId(surfaceUV),q=surfaceUV.y-cen(id,p.x),h=amp(id,p.x);vec3 deep=mix(vec3(.045,.29,.37),vec3(.016,.12,.24),smoothstep(18.,65.,depth)),face=vec3(.055,.53,.50);vec3 col=mix(deep,face,sat(P.y/3.5));col=mix(col,vec3(.50,.75,.83),f*.68);col*=.75+.26*max(dot(n,L),0.)+.16*a;col+=spec*vec3(.72,.76,.66);float lace=1.-smoothstep(.035,.15,abs(sin(p.y*5.1+p.x*.75+a*13.+b*2.)));float br=smoothstep(-34.,-19.,cen(id,p.x))*(1.-smoothstep(4.,28.,cen(id,p.x)))*smoothstep(8.,15.,depth);float foam=(1.-smoothstep(.13,1.45,abs(q+.18+a*.5)))*smoothstep(.32,.73,a+lace*.32)*br;float lipFoam=peel(id,p.x)*smoothstep(8.,15.,depth)*(1.-smoothstep(.12,.85,abs(q)))*smoothstep(.12,.55,b+lace*.40);foam=max(foam,lipFoam*.95);float wash=(1.-smoothstep(.2,3.5,-q))*peel(id,p.x)*smoothstep(.40,.78,a+lace*.27)*.65;foam+=wash*smoothstep(8.,15.,depth);float shallow=1.-smoothstep(.3,14.,depth);float surf=(1.-smoothstep(.025,.36,abs(depth-swash)))*(.72+.28*lace);float shoreBand=smoothstep(.15,1.1,depth)*(1.-smoothstep(5.,10.,depth));float shoreWave=pow(.5+.5*sin(depth*1.8+T*2.65+.35*sin(p.x*.17)),9.);float thinFoam=shoreBand*shoreWave*(.35+.65*lace);surf=max(surf,thinFoam);float ripple=pow(.5+.5*sin(p.x*3.3+p.y*7.5+a*6.+T*.75),7.);vec2 bed=p+n.xz*min(2.,max(0.,depth)*.3);float sandRib=noise(bed*vec2(4.,12.));vec3 sandy=vec3(.67,.61,.43)*(.86+.22*sandRib);vec3 lagoon=mix(sandy,vec3(.075,.52,.48),smoothstep(-.1,8.,depth));float caustic=pow(1.-abs(sin(p.x*3.7+p.y*4.1+a*5.+T*.72)*sin(p.y*5.4-p.x*2.8+b*4.-T*.46)),9.);lagoon*=.90+.13*sandRib+.13*ripple;lagoon+=vec3(.15,.19,.10)*caustic*(1.-smoothstep(1.,9.,depth));col=mix(col,lagoon,shallow*.96);float swashLace=(1.-smoothstep(.08,.5,abs(depth-swash-.65-a*.4)))*lace*.55;surf=max(surf,swashLace);float transmission=peel(id,p.x)*(1.-smoothstep(.1,4.9,abs(q)))*.72*smoothstep(8.,15.,depth);col*=1.-.24*peel(id,p.x)*(1.-smoothstep(.15,3.4,abs(q+2.5)))*(1.-f);col=mix(col,vec3(.10,.55,.48),transmission*(1.-foam));col=mix(col,vec3(.90,.97,.92),sat(foam+surf));col+=.023*pow(max(streak,0.),10.)*(.4+a*.6);col+=.016*(b-.5);
float wakeF=0.;if(distance(p,trailOrigin.xz)<27.){for(int i=0;i<15;i++){vec3 v0=trail[i],v1=trail[i+1];if(v0.z>=0.&&v1.z>=0.){vec2 d=v1.xy-v0.xy;float f=clamp(dot(p-v0.xy,d)/max(dot(d,d),.001),0.,1.);float age=mix(v0.z,v1.z,f);float width=.10+age*.36;float distanceTo=length(p-mix(v0.xy,v1.xy,f));float noiseEdge=(a-.5)*width*.60+(b-.5)*width*.35;float alpha=(1.-smoothstep(width*.10,width+noiseEdge,distanceTo))*(1.-smoothstep(.15,1.5,age));wakeF=max(wakeF,alpha*smoothstep(.15,.61,b+lace*.38));}}}col=mix(col,vec3(.90,.97,.94),wakeF*.94);
outC=vec4(haze(col,P,eye),mix(.48,1.,max(smoothstep(.4,9.,depth),sat(foam+surf))));}`);
// A separate curved, double-sided roof. Board and rider remain on the base wave beneath it.
const barrel=program(`layout(location=0)in vec3 p;uniform mat4 VP;uniform float T;out vec3 P,N;out vec2 B;out float curlAmount;uniform vec3 eye;${ocean}
vec3 roof(float x,float id,float u){float c=cen(id,x),h=H(vec2(x,c));float a=barrelCurl(id,x);float reach=5.4*a*u;float zz=c-reach;float yy=h*(1.+.23*sin(u*3.14159)-.38*u*u*u*a);return vec3(x,yy,zz);}
void main(){float id=floor((3.3*T-40.)/23.)+p.y,u=p.z,c=cen(id,p.x);curlAmount=barrelCurl(id,p.x);P=roof(p.x,id,u);vec3 dx=roof(p.x+.08,id,u)-roof(p.x-.08,id,u),du=roof(p.x,id,min(1.,u+.015))-roof(p.x,id,max(0.,u-.015));N=normalize(cross(dx,du)+vec3(0.,.00001,0.));B=vec2(u,p.x);gl_Position=VP*vec4(P,1.);}`,`in vec3 P,N;in vec2 B;in float curlAmount;uniform vec3 eye;uniform float T;out vec4 outC;${common}
void main(){if(curlAmount<.32)discard;vec3 n=normalize(N),v=normalize(eye-P);if(dot(n,v)<0.)n=-n;float f=pow(1.-max(0.,dot(n,v)),3.);float t=noise(P.xz*vec2(2.,5.)+vec2(0.,T));float light=max(dot(n,normalize(vec3(-.55,.8,-.35))),0.);vec3 c=mix(vec3(.025,.30,.34),vec3(.13,.67,.59),light*.78+t*.22);c=mix(c,vec3(.58,.83,.84),f*.56);float edge=smoothstep(.78,1.,B.x)*(.65+.35*noise(P.xz*12.));float streak=pow(.5+.5*sin(P.x*10.+P.z*8.+t*8.),12.)*.22;c=mix(c,vec3(.92,.98,.95),clamp(edge+streak*B.x,0.,1.));outC=vec4(haze(c,P,eye),mix(.54,.98,clamp(edge+f*.48,0.,1.)));}`);
const spray=program(`layout(location=0)in vec3 p;uniform mat4 VP;uniform float T;uniform vec3 eye;out vec2 uv;out vec3 P;out float opacity;${ocean}
float hash1(float q){return fract(sin(q*97.13+8.1)*43758.5453);}
void main(){float seed=floor(p.y);float id=floor((3.3*T-40.)/23.)+floor(seed/440.);float sx=-160.+hash1(seed+2.)*320.;float a=peel(id,sx),h=amp(id,sx);float life=fract(hash1(seed+3.)+T*(.5+hash1(seed+5.)*.7));float zz=cen(id,sx)-h*.64*a-life*(1.2+h*.46*a);float yy=h*.75+sin(life*3.14159)*(.24+h*.30)*a-life*h*.60;
float theta=hash1(seed+7.)*6.283;float radius=(.016+hash1(seed+11.)*.044)*(1.+life*.65)*a;vec3 c=vec3(sx+sin(theta)*life*.5,max(yy,H(vec2(sx,zz))+.08),zz);vec3 right=normalize(cross(vec3(0.,1.,0.),normalize(eye-c)));P=c+(right*p.x+vec3(0.,1.,0.)*p.z)*radius;uv=p.xz;opacity=smoothstep(.38,.8,a)*sin(life*3.14159);gl_Position=VP*vec4(P,1.);}`,`in vec2 uv;in vec3 P;in float opacity;uniform vec3 eye;out vec4 outC;${common}void main(){float r=length(uv);if(opacity<.20||r>.74+.20*opacity)discard;float v=noise(P.xz*28.);if(r>.45&&v<.27)discard;outC=vec4(haze(vec3(.70,.83,.86)+v*.14,P,eye),1.);}`);
const sky=program(`layout(location=0)in vec3 p;out vec2 uv;void main(){uv=p.xy;gl_Position=vec4(p.xy,.999,1.);}`,`in vec2 uv;uniform float pitch,warmth,overcast;out vec4 outC;${common}void main(){float y=uv.y+pitch;vec3 col=mix(vec3(.73,.87,.88),vec3(.22,.52,.77),smoothstep(-.2,1.2,y));
col=mix(col,col*vec3(1.08,.96,.83)+vec3(.12,.031,0.),warmth*(1.-smoothstep(-.1,1.2,y)));
col=mix(col,vec3(.53,.65,.69),overcast*.4);vec2 p=vec2(uv.x*5.,y*8.);float cld=noise(p*.63)+.40*noise(p*1.58)+.15*noise(p*3.72)+.055*noise(p*8.8);col=mix(col,vec3(.97,.95,.86),smoothstep(.80,1.12,cld)*smoothstep(.05,.3,y)*.8);outC=vec4(col,1.);}`);
function mesh(pos,n,ix,extra=[]){let vao=gl.createVertexArray();gl.bindVertexArray(vao);for(let [i,a] of [[0,pos],[1,n||pos],...extra]){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);return{vao,count:ix.length}}function grid(nx,nz,w,d,z0){let p=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){p.push((i/nx-.5)*w,0,z0+j/nz*d);let k=j*(nx+1)+i;if(j<nz&&i<nx)ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}return mesh(p,null,ix)}function sphere(){let p=[],n=[],ix=[],a=12,b=9;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){let th=j/b*PI,ph=i/a*PI*2,q=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];p.push(...q);n.push(...q);let k=j*(a+1)+i;if(j<b&&i<a)ix.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}return mesh(p,n,ix)}function sprayMesh(){let p=[],ix=[];for(let i=0;i<7*440;i++){let k=i*4;p.push(-1,i,-1,1,i,-1,1,i,1,-1,i,1);ix.push(k,k+1,k+2,k,k+2,k+3)}return mesh(p,null,ix)}function lipMesh(){let p=[],ix=[],nx=175,nu=20;for(let band=0;band<7;band++){let base=p.length/3;for(let j=0;j<=nu;j++)for(let i=0;i<=nx;i++){p.push(-165+i/nx*330,band,j/nu);let k=base+j*(nx+1)+i;if(j<nu&&i<nx)ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}}return mesh(p,null,ix)}
function groundHeight(x,z){let dist=shoreLine(x)-z;if(dist<0)return -Math.min(7.0,-dist*.09+0.009*dist*dist);let dune=sm(13,33,dist)*(.55+1.1*Math.sin(x*.14)**2);let hill=1.6+5*Math.sin(x*.045+.7)**2+3.2*Math.sin(x*.082-1.8)**2;return Math.min(1.22,dist*.048)+dune+hill*sm(25,55,dist);}
function dryHeight(x,z){return Math.max(.05,groundHeight(x,z))}
function terrain(){let pos=[],ns=[],ix=[],nx=230,nz=145;const height=groundHeight;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let x=-185+370*i/nx,z=-98+204*j/nz,y=height(x,z),e=.3;pos.push(x,y,z);ns.push(...norm([height(x-e,z)-height(x+e,z),e*2,height(x,z-e)-height(x,z+e)]));let k=j*(nx+1)+i;if(j<nz&&i<nx)ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}return mesh(pos,ns,ix)}
function rings(rs,n=16){let p=[],norms=[],ix=[];for(let j=0;j<rs.length;j++){let [y,rx,rz,dx=0]=rs[j];for(let i=0;i<=n;i++){let a=i/n*PI*2,k=j*(n+1)+i;p.push(dx+rx*Math.cos(a),y,rz*Math.sin(a));let lo=rs[Math.max(0,j-1)],hi=rs[Math.min(rs.length-1,j+1)];let yy=(hi[1]-lo[1])*Math.cos(a)**2+(hi[2]-lo[2])*Math.sin(a)**2;norms.push(...norm([Math.cos(a),-yy/Math.max(.001,hi[0]-lo[0]),Math.sin(a)]));if(j<rs.length-1&&i<n)ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}return mesh(p,norms,ix)}
function boardShape(skim=false,kind='standard'){let p=[],n=[],ix=[],nx=36,nu=18;for(let i=0;i<=nx;i++){let x=-1.23+2.58*i/nx, width=(skim?.37:kind==='gun'?.267:.30)*Math.pow(Math.max(0,Math.sin(PI*i/nx)),skim?(kind==='foam'?.54:.42):kind==='long'?.36:kind==='cruiser'?.48:kind==='gun'?.77:.58)*(1-.14*i/nx);for(let j=0;j<=nu;j++){let a=2*PI*j/nu,k=i*(nu+1)+j;p.push(x,(skim?(kind==='foam'?.057:.024):.039)*Math.sin(a)+(skim?.055:kind==='gun'?.15:.105)*Math.pow(Math.max(0,x-.45),2),Math.cos(a)*width*(kind==='fish'?1.08:1));if(kind==='fish'&&i<6){p[p.length-3]+=.15*(1-i/6)*(1-Math.abs(Math.cos(a)));}n.push(0,Math.sin(a),Math.cos(a));if(i<nx&&j<nu)ix.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}}return mesh(p,n,ix)}
const limbMesh=rings([[-1,.04,.04],[-.92,.66,.70],[-.55,.86,.92],[.2,1,1],[.72,.94,.92],[.94,.60,.58],[1,.035,.035]],10);const ball=sphere(),coast=terrain(),mist=sprayMesh(),deck=boardShape(),skimDeck=boardShape(true),foamSkimDeck=boardShape(true,'foam'),gunDeck=boardShape(false,'gun'),fishDeck=boardShape(false,'fish'),longDeck=boardShape(false,'long'),cruiserDeck=boardShape(false,'cruiser'),torsoMesh=rings([[-.34,.14,.09],[-.24,.17,.115],[-.08,.18,.13],[.09,.245,.14],[.22,.27,.12],[.29,.18,.105],[.34,.08,.07]]),headMesh=rings([[-.16,.065,.055,.03],[-.11,.09,.08,.025],[-.04,.12,.115],[.055,.13,.13],[.13,.118,.115,-.015],[.18,.07,.075,-.02],[.19,.01,.01]]),shortMesh=rings([[-.16,.18,.14],[-.06,.225,.15],[.10,.22,.14],[.17,.16,.12]]),seaLow=grid(88,160,330,186,-44),seaMedium=grid(138,235,330,186,-44),seaHigh=grid(220,328,330,186,-44),barrelMesh=lipMesh(),quad=mesh([-1,-1,0,1,-1,0,1,1,0,-1,1,0],null,[0,1,2,0,2,3]);
function mul(a,b){let o=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)o[j*4+i]=a[i]*b[j*4]+a[i+4]*b[j*4+1]+a[i+8]*b[j*4+2]+a[i+12]*b[j*4+3];return o}function look(e,a){let z=norm(sub(e,a)),x=norm(cross([0,1,0],z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]}function projection(aspect){let f=1/Math.tan(PI/6),n=.1,far=410;return[f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]}function model(p,s,yaw=0){let a=Math.cos(yaw),b=Math.sin(yaw);return[a*s[0],0,-b*s[0],0,0,s[1],0,0,b*s[2],0,a*s[2],0,...p,1]}let eye=[0,4,-10],VP;const loc=new Map();function U(p,n){let key=n;let m=loc.get(p);if(!m){m=new Map();loc.set(p,m)}if(!m.has(key))m.set(key,gl.getUniformLocation(p,n));return m.get(key)}function use(p){gl.useProgram(p);if(p===solid){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,playerAtlas);gl.uniform1i(U(p,'playerAtlas'),0);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,surfCollection);gl.uniform1i(U(p,'surfCollectionTex'),3);gl.activeTexture(gl.TEXTURE0);}gl.uniformMatrix4fv(U(p,'VP'),false,VP);gl.uniform3fv(U(p,'eye'),eye);gl.uniform1f(U(p,'T'),t);gl.uniform1f(U(p,'tubePractice'),mode==='tube'?1:0)}function draw(m){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0)}function object(p,s,col,sty=0,yaw=0,mat=null,shape=ball){gl.uniformMatrix4fv(U(solid,'M'),false,mat||model(p,s,yaw));gl.uniform3fv(U(solid,'color'),col);gl.uniform1f(U(solid,'style'),sty);gl.uniform1f(U(solid,'atlasTile'),avatarTile(sty));draw(shape)}function segment(a,b,r,col,style=3){let y=norm(sub(b,a)),x=norm(cross(Math.abs(y[1])>.95?[1,0,0]:[0,1,0],y)),z=cross(x,y),l=Math.hypot(...sub(b,a))*.58,m=a.map((v,i)=>(v+b[i])*.5);object(m,[r,l,r],col,style,0,[...x.map(v=>v*r),0,...y.map(v=>v*l),0,...z.map(v=>v*r),0,...m,1],limbMesh)}
let seed=77;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}let land=[],palms=[],huts=[];function prop(p,s,col,sty=1,yaw=0){land.push([p,s,col,sty,yaw])}
for(let i=0;i<48;i++){let x=-165+i*7;prop([x,-2,-51-rand()*9],[10+rand()*10,3+rand()*5,9+rand()*12],[.73,.63,.43]);prop([x,-1,-67-rand()*10],[12+rand()*16,5+rand()*12,12+rand()*9],[.22+rand()*.12,.35+rand()*.12,.21],7);if(i%2===0)palms.push([x,-48-rand()*9,4+rand()*3]);if(i%7===0)huts.push([x+4,-55-rand()*6])}
for(let i=0;i<21;i++)prop([-160+i*15,.35,-44-rand()*3],[.8+rand()*1.5,.6+rand(),1+rand()*1.7],[.39,.43,.41]);
for(let side of [-1,1])for(let i=0;i<16;i++){let f=i/15,px=side*(112+f*55),pz=-25+f*65;prop([px,-2,pz],[11+rand()*10,4+rand()*6,9+rand()*7],[.42,.46,.39],1);prop([px+side*5,2+rand()*2,pz+1],[10+rand()*9,5+rand()*9,8+rand()*8],[.19+rand()*.10,.32+rand()*.11,.20],7)}
for(let i=0;i<12;i++)prop([-165+i*7,-2,75+i*1.3],[12,5+rand()*8,10],[.24,.40,.34],7);
function buildLand(){let p=[],n=[],ix=[],cols=[],tags=[];function vert(v,nn,col,style){let i=p.length/3;p.push(...v);n.push(...nn);cols.push(...col);tags.push(style,0,0);return i}function tri(a,b,c,col,style){let nn=norm(cross(sub(b,a),sub(c,a)));let k=vert(a,nn,col,style);vert(b,nn,col,style);vert(c,nn,col,style);ix.push(k,k+1,k+2)}function quad(a,b,c,d,col,style){tri(a,b,c,col,style);tri(a,c,d,col,style)}
for(let [o,sc,col,style,yaw] of land){if(Math.abs(o[0])<15&&o[2]>-64&&o[2]<-39)continue;let base=p.length/3,aa=10,bb=7,cs=Math.cos(yaw),sn=Math.sin(yaw);for(let j=0;j<=bb;j++)for(let i=0;i<=aa;i++){let th=j/bb*PI,ph=i/aa*2*PI;let v=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)],f=1+.06*Math.sin(i*2.2+j*3.6+o[0]);let x=v[0]*sc[0]*f,y=v[1]*sc[1]*f,z=v[2]*sc[2]*f,nn=norm([v[0]/sc[0]*cs+v[2]/sc[2]*sn,v[1]/sc[1],-v[0]/sc[0]*sn+v[2]/sc[2]*cs]);vert([o[0]+x*cs+z*sn,o[1]+y,o[2]-x*sn+z*cs],nn,col,style);let k=base+j*(aa+1)+i;if(j<bb&&i<aa)ix.push(k,k+1,k+aa+1,k+1,k+aa+2,k+aa+1)}}
for(let [x,z,h] of palms){if(Math.abs(x)<10&&z>-59)continue;if(Math.abs(Math.round(x))%3!==0)continue;let bend=(rand()-.5)*2.0;for(let j=0;j<7;j++)for(let i=0;i<7;i++){let a=i/7*2*PI,b=(i+1)/7*2*PI;function point(j,a){let u=j/7,r=.19-.08*u;return [x+bend*u*u+Math.cos(a)*r,h*u,z+Math.sin(a)*r]}quad(point(j,a),point(j,b),point(j+1,b),point(j+1,a),[.43,.32,.21],2)}let top=x+bend;for(let j=0;j<9;j++){let ang=j/9*2*PI+rand()*.2,ca=Math.cos(ang),sa=Math.sin(ang),len=2.7+rand()*.7;function point(u,side){let w=Math.sin(PI*u)*.48,yy=h+.7*Math.sin(PI*u)-1.4*u*u;return [top+ca*u*len-sa*w*side,yy,z+sa*u*len+ca*w*side]}for(let i=0;i<9;i++){let a=i/9,b=(i+1)/9;let shade=i%2?[.21,.42,.18]:[.25,.47,.20];quad(point(a,-1),point(a,0),point(b,0),point(b,-1),shade,7);quad(point(a,0),point(a,1),point(b,1),point(b,0),shade,7)}}}
for(let [x,z] of huts){if(Math.abs(x)<12&&z>-64)continue;let a=[x-2,.15,z-1.6],b=[x+2,.15,z-1.6],c=[x+2,.15,z+1.6],d=[x-2,.15,z+1.6],A=[a[0],2.5,a[2]],B=[b[0],2.5,b[2]],C=[c[0],2.5,c[2]],D=[d[0],2.5,d[2]];quad(a,b,B,A,[.66,.49,.34],10);quad(b,c,C,B,[.60,.46,.32],10);quad(c,d,D,C,[.72,.58,.39],10);quad(d,a,A,D,[.65,.53,.37],10);let r1=[x-2.2,3.7,z],r2=[x+2.2,3.7,z];quad([x-2.25,2.45,z-1.85],[x+2.25,2.45,z-1.85],r2,r1,[.47,.24,.16],10);quad(r1,r2,[x+2.25,2.45,z+1.85],[x-2.25,2.45,z+1.85],[.50,.26,.17],10);tri(A,D,r1,[.62,.48,.32],10);tri(B,C,r2,[.62,.48,.32],10);quad([x-.4,.16,z+1.62],[x+.4,.16,z+1.62],[x+.4,1.9,z+1.62],[x-.4,1.9,z+1.62],[.24,.21,.18],0);for(let k of [-1,1])quad([x+k*1.25-.3,1.25,z+1.63],[x+k*1.25+.3,1.25,z+1.63],[x+k*1.25+.3,1.92,z+1.63],[x+k*1.25-.3,1.92,z+1.63],[.18,.34,.38],0)}function beachBox(x,y,z,w,h,d,col){let a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];quad(a,b,B,A,col,10);quad(b,c,C,B,col,10);quad(c,e,E,C,col,10);quad(e,a,A,E,col,10);quad(A,B,C,E,col,10)}
for(let i=0;i<14;i++){let xx=-120+i*19,zz=shoreLine(xx)-9;if(Math.abs(xx)<5)continue;let yy=groundHeight(xx,zz),col=[[.76,.28,.20],[.25,.48,.57],[.86,.69,.30]][i%3];beachBox(xx,yy,zz,.075,1.8,.075,[.67,.57,.39]);for(let j=0;j<10;j++){let a=j*PI/5,b=(j+1)*PI/5;tri([xx,yy+2.06,zz],[xx+Math.cos(a)*1.25,yy+1.65,zz+Math.sin(a)*1.25],[xx+Math.cos(b)*1.25,yy+1.65,zz+Math.sin(b)*1.25],j%2?col:[.89,.85,.71],0)}beachBox(xx+.66,yy+.03,zz+.65,.43,.22,.66,[.62,.48,.30]);beachBox(xx+.66,yy+.25,zz+.88,.43,.40,.055,[.28,.41,.43])}
for(let side of [-1,1])for(let i=0;i<9;i++){let xx=side*(8+i*3),zz=-42.1,yy=groundHeight(xx,zz);beachBox(xx,yy,zz,.10,.82,.10,[.49,.37,.24]);if(i<8)beachBox(xx+side*1.5,yy+.57,zz,3.0,.07,.07,[.49,.37,.24])}

// Beach towels, benches and lifeguard post.
for(let i=0;i<16;i++){let xx=-57+i*7.5,zz=shoreLine(xx)-3.3-(i%3)*1.2,yy=groundHeight(xx,zz);if(Math.abs(xx)<4)continue;let cc=[[.70,.28,.20],[.16,.40,.47],[.82,.68,.34],[.38,.48,.29]][i%4];quad([xx-.55,yy+.03,zz-.8],[xx+.55,yy+.03,zz-.8],[xx+.55,yy+.03,zz+.8],[xx-.55,yy+.03,zz+.8],cc,0);for(let j=0;j<4;j++){let z1=zz-.65+j*.4;quad([xx-.54,yy+.035,z1],[xx+.54,yy+.035,z1],[xx+.54,yy+.035,z1+.07],[xx-.54,yy+.035,z1+.07],[.86,.81,.65],0)}}
for(let xx of [-14,16,33]){let zz=shoreLine(xx)-11,yy=groundHeight(xx,zz);for(let k of [-1,1])beachBox(xx+k*.65,yy,zz,.12,.47,.36,[.36,.28,.20]);beachBox(xx,yy+.42,zz,1.65,.09,.48,[.65,.48,.29]);beachBox(xx,yy+.73,zz-.22,1.65,.19,.09,[.60,.45,.27]);}
{let xx=22,zz=shoreLine(xx)-7,yy=groundHeight(xx,zz);for(let a of [-1,1])for(let b of [-1,1])beachBox(xx+a*.72,yy,zz+b*.65,.12,2.9,.12,[.68,.54,.35]);beachBox(xx,yy+1.65,zz,1.75,.13,1.6,[.54,.38,.23]);beachBox(xx,yy+2.9,zz,2.1,.16,1.94,[.68,.25,.17]);for(let j=0;j<5;j++)beachBox(xx-.85,yy+j*.30,zz+.72,.50,.06,.09,[.59,.46,.29]);beachBox(xx,yy+2.03,zz-.69,1.65,.32,.05,[.82,.72,.47]);}
for(let i=0;i<95;i++){let xx=-142+i*3.05,zz=shoreLine(xx)-12-2.2*Math.sin(i*2.39),yy=groundHeight(xx,zz);for(let j=0;j<4;j++){let a=j*1.57+i*.43,r=.12+.04*(j%2);tri([xx-r,yy,zz],[xx+r,yy,zz],[xx+Math.cos(a)*.25,yy+.30+(i%4)*.065,zz+Math.sin(a)*.25],[.38,.47,.25],7);}}
for(let i=0;i<10;i++){let xx=-132+i*3.2,zz=shoreLine(xx)-1.8+Math.sin(i*1.5)*2,yy=groundHeight(xx,zz);let a=[xx-1.0,yy,zz-.8],b=[xx+.9,yy,zz-.7],cc=[xx+.7,yy,zz+.9],d=[xx-.8,yy,zz+.7],tip=[xx+.15,yy+.55+(i%3)*.30,zz];for(let pair of [[a,b],[b,cc],[cc,d],[d,a]])tri(pair[0],pair[1],tip,[.41,.40,.34],10);}
return mesh(p,n,ix,[[2,cols],[3,tags]])}for(let i=0;i<130;i++){let xx=-150+i*2.3,zz=-43.5-rand()*5;if(Math.abs(xx)<7)continue;let yy=Math.max(.1,groundHeight(xx,zz));prop([xx,yy+.25,zz],[.55+rand()*.8,.25+rand()*.40,.40+rand()*.6],[.29+rand()*.10,.40+rand()*.12,.22],7)}
const coastProps=buildLand();
const beachSets=new Map();
function regionLand(chapter){
 if(!beachSets.has(chapter)){
   const land=beachSet(chapter,shoreLine,groundHeight,(a,b,c)=>norm(cross(sub(b,a),sub(c,a))));
   beachSets.set(chapter,mesh(land.p,land.n,land.ix,[[2,land.colors],[3,land.tags]]));
 }
 return beachSets.get(chapter);
}
const HOUSE_FLOOR=1.85,HOUSE_Z=-47.5,HOME_X=-.35,HOME_Z=-46.25,DOOR_Z=-43.9;
function buildHouse(){let p=[],n=[],ix=[],cols=[],tags=[];
function tri(a,b,c,col,sty=0){let nn=norm(cross(sub(b,a),sub(c,a))),k=p.length/3;let material=sty>=20?sty:sty===10?(col[0]>.77&&col[1]>.67&&col[2]>.40?20:21):23;for(let v of [a,b,c]){p.push(...v);n.push(...nn);cols.push(...col);tags.push(material,0,0)}ix.push(k,k+1,k+2)}
function q(a,b,c,d,col,sty=0){tri(a,b,c,col,sty);tri(a,c,d,col,sty)}
function box(x,y,z,w,h,d,col,sty=0){let a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
q([a,c,g],[b,c,g],[b,e,g],[a,e,g],col,sty);q([b,c,f],[a,c,f],[a,e,f],[b,e,f],col,sty);
q([a,c,f],[a,c,g],[a,e,g],[a,e,f],col,sty);q([b,c,g],[b,c,f],[b,e,f],[b,e,g],col,sty);
q([a,e,g],[b,e,g],[b,e,f],[a,e,f],col,sty);q([a,c,f],[b,c,f],[b,c,g],[a,c,g],col,sty)}
const F=HOUSE_FLOOR,B=HOUSE_Z,front=DOOR_Z,back=B-3.6,yellow=[.86,.79,.65],cream=[.89,.85,.73],wood=[.40,.25,.15],plank=[.62,.42,.25],blue=[.20,.43,.50],roof=[.50,.26,.17];
box(0,F-.15,B,7.6,.3,7.4,wood,10);for(let i=0;i<19;i++)for(let j=0;j<4;j++){let cc=plank.map(v=>v*(.92+.16*((i*7+j*3)%9)/8));box(-3.52+i*.39,F+.012,B-2.66+j*1.77,.378,.024,1.752,cc,21);for(let side of [-1,1])box(-3.52+i*.39+side*.11,F+.026,B-2.66+j*1.77-.77,.014,.003,.014,[.28,.24,.17],23);}for(let xx of [-3.58,3.58])box(xx,F+.105,B,.08,.18,7.05,[.43,.36,.25],21);box(0,F+.105,back+.12,7.2,.18,.08,[.43,.36,.25],21);
for(let xx of [-3.25,3.25])for(let zz of [B-2.8,B+2.8])box(xx,F-.75,zz,.25,1.5,.25,wood,10);
box(0,F+1.5,back,7.5,3,.19,yellow,20);box(-3.70,F+1.5,B,.19,3,7.2,yellow,20);
box(3.70,F+.52,B,.19,1.04,7.2,yellow,20);box(3.70,F+2.68,B,.19,.64,7.2,yellow,20);for(let zz of [B-2.78,B+2.78])box(3.70,F+1.64,zz,.19,1.20,1.65,yellow,20);box(3.70,F+1.64,B,.19,1.20,.20,cream,0);
for(let xx of [-2.75,2.75]){box(xx,F+1.5,front,1.85,3,.19,yellow,20);box(xx,F+1.03,front+.12,1.3,.10,.11,cream,0)}
for(let xx of [-1.33,1.33])box(xx,F+1.5,front,.95,3,.19,yellow,20);box(0,F+2.71,front,1.72,.58,.19,yellow,20);
for(let xx of [-.88,.88])box(xx,F+1.15,front+.02,.13,2.3,.24,cream,0);box(0,F+2.34,front+.02,1.87,.15,.24,cream,0);
for(let zz of [B-1.9,B+1.9]){box(3.58,F+1.03,zz,.30,.11,2.1,cream,0);box(3.58,F+2.27,zz,.30,.11,2.1,cream,0);box(3.58,F+1.65,zz,.26,1.25,.10,cream,0)}
for(let xx of [-3.65,3.65])for(let zz of [front,back])box(xx,F+1.5,zz,.16,3,.16,cream,0);
box(0,F+2.97,B,7.6,.13,7.35,[.86,.82,.69],20);for(let j=0;j<6;j++)box(-3.1+j*1.24,F+2.81,B,.13,.18,7.25,wood,21);
const y0=F+3.03,y1=F+4.07,z0=back-.42,z1=front+.42;
q([-4.1,y0,z0],[4.1,y0,z0],[4.1,y1,B],[-4.1,y1,B],roof,10);q([-4.1,y1,B],[4.1,y1,B],[4.1,y0,z1],[-4.1,y0,z1],roof,10);
tri([-3.72,y0,z0],[-3.72,y0,z1],[-3.72,y1,B],yellow,20);tri([3.72,y0,z1],[3.72,y0,z0],[3.72,y1,B],yellow,20);
for(let j=1;j<9;j++){let u=j/9;for(let side of [-1,1])box(0,y0+(y1-y0)*u+.024,B+side*(z1-B)*(1-u),8.12,.035,.075,[.38,.19,.13],10)}
box(0,F-.08,front+1.05,5.2,.16,2.2,plank,10);for(let xx of [-2.45,2.45]){for(let zz of [front+.25,front+1.75])box(xx,F+.43,zz,.13,1.05,.13,cream,0);box(xx,F+.93,front+1,.14,.14,2,cream,0)}
for(let i=0;i<5;i++){let top=F-(i+1)*.25;box(0,top-.12,front+2.25+i*.40,2,.24,.45,wood,10)}
// Furniture and original decorative details.
box(-2.48,F+.30,B-1.76,1.45,.45,2.75,wood,10);box(-2.48,F+.58,B-1.76,1.40,.22,2.68,[.82,.83,.74]);for(let j=0;j<3;j++){box(-2.98,F+.96,B-2.57+j*.77,.26,.52,.66,[[.39,.47,.31],[.75,.66,.48],[.28,.36,.25]][j],22)}box(-2.30,F+.78,B-1.13,.81,.07,1.02,[.72,.65,.48],22);box(-2.48,F+.78,B-2.68,1.07,.18,.48,cream);box(-2.48,F+.83,B-3.15,1.49,1.02,.13,wood,10);
box(2.55,F+.90,B-2.6,1.48,1.78,.72,wood,10);for(let i=0;i<3;i++){box(2.55,F+.37+i*.49,B-2.20,1.30,.42,.06,plank,10);box(2.55,F+.37+i*.49,B-2.14,.35,.06,.06,cream)}
box(2.4,F+.89,B+.83,1.40,.13,.68,wood,10);for(let xx of [1.82,2.98])for(let zz of [B+.56,B+1.11])box(xx,F+.43,zz,.12,.86,.12,wood,10);
box(2.4,F+1.05,B+.75,.38,.22,.28,[.24,.27,.25]);box(2.4,F+1.25,B+.75,.44,.30,.10,[.16,.20,.23]);box(2.4,F+1.25,B+.81,.36,.23,.04,[.36,.54,.52]);
box(0,F+.045,B+.35,2.1,.055,2.6,[.30,.38,.26],22);for(let i=0;i<9;i++)box(0,F+.078,B-.71+i*.26,2.04,.008,.032,[.72,.67,.49],22);for(let j=0;j<17;j++)for(let zz of [B-.97,B+1.67])box(-.98+j*.12,F+.038,zz,.035,.014,.12,[.67,.61,.45],22);
for(let xx of [-1.05,.95]){box(xx,F+2.05,back+.13,.94,1.23,.09,wood,21);box(xx,F+2.05,back+.19,.85,1.14,.03,[.18,.45,.48]);box(xx,F+1.82,back+.215,.81,.28,.014,[.68,.61,.39]);box(xx+.15,F+2.33,back+.216,.26,.25,.015,[.91,.75,.43])}
box(-3.54,F+1.1,B+.95,.25,1.80,1.1,wood,10);for(let i=0;i<3;i++){box(-3.38,F+.45+i*.6,B+.95,.58,.07,1.1,plank,10);for(let j=0;j<3;j++)box(-3.19,F+.56+i*.6,B+.63+j*.30,.28,.13,.23,[[.19,.33,.40],[.72,.54,.28],[.53,.65,.47]][(i+j)%3])}
// Open seaward shutters, curtains, a chair, books with bindings, and wall art.
for(let k of [-1,1]){let xx=k*2.65;box(xx,F+1.78,front-.12,1.42,1.25,.09,[.24,.43,.48],23);box(xx,F+1.14,front-.19,1.56,.09,.19,cream,23);for(let j=0;j<6;j++)box(xx-.68+j*.27,F+1.77,front-.24,.16,1.29,.055,[.82,.80,.65],22)}
for(let j=0;j<4;j++){box(-3.47,F+.56+j*.35,B+.99,.07,.34,.98,wood,21)}
for(let j=0;j<8;j++){let cc=[[.28,.44,.48],[.58,.30,.20],[.75,.62,.35],[.44,.53,.35],[.79,.75,.60]][j%5];box(-3.07,F+1.54,B+.52+j*.105,.25,.29+(j%3)*.05,.082,cc,23)}
box(1.95,F+.49,B-.15,.58,.12,.58,wood,21);for(let a of [-1,1])for(let b of [-1,1])box(1.95+a*.22,F+.22,B-.15+b*.22,.085,.44,.085,wood,21);box(1.95,F+.81,B-.43,.55,.57,.075,wood,21);box(1.95,F+.82,B-.38,.46,.44,.07,[.49,.59,.50],22);
box(2.41,F+.98,B+.40,.29,.05,.40,[.73,.71,.57],23);box(2.39,F+1.01,B+.40,.28,.023,.39,[.24,.42,.47],23);
// Original surf-magazine poster on the wall facing the preview camera.
box(-2.85,F+1.93,front-.125,1.12,1.35,.045,wood,21);box(-2.85,F+1.93,front-.157,1.04,1.27,.022,[.87,.80,.60],23);box(-2.85,F+1.86,front-.173,.94,.70,.01,[.15,.42,.49],23);box(-2.85,F+2.40,front-.174,.81,.14,.01,[.27,.31,.29],23);
for(let j=0;j<8;j++){let u=j/7;box(-3.28+u*.85,F+1.72+Math.sin(u*PI)*.24,front-.185,.14,.08,.015,[.83,.89,.79],23)}
// Jamaican flag woven panel on seaward wall. Green top/bottom, black sides, gold saltire.
let fx=2.70,fy=F+2.16,fz=front-.25,fw=1.72,fh=1.05;
const flagP=(u,v)=>[fx+(u-.5)*fw,fy+(v-.5)*fh,fz-.012*Math.sin(u*PI*4)];
function flagTri(a,b,c,color){tri(flagP(...a),flagP(...b),flagP(...c),color,22)}
flagTri([0,0],[1,0],[.5,.5],[.09,.37,.17]);flagTri([0,1],[1,1],[.5,.5],[.09,.37,.17]);flagTri([0,0],[0,1],[.5,.5],[.035,.04,.035]);flagTri([1,0],[1,1],[.5,.5],[.035,.04,.035]);
q(flagP(0,.00),flagP(.075,0),flagP(1,.91),flagP(1,1),[.86,.66,.16],22);q(flagP(0,1),flagP(.075,1),flagP(1,.09),flagP(1,0),[.86,.66,.16],22);
box(fx,fy+fh/2+.04,fz,fw+.13,.045,.055,wood,21);
// CD/VHS and vinyl collection, turntable, speaker and lamp.
box(2.4,F+.98,B+.83,1.28,.10,.62,[.26,.22,.17],21);box(2.19,F+1.07,B+.86,.50,.06,.47,[.16,.18,.16],23);
for(let j=0;j<15;j++){let cc=[[.19,.29,.23],[.70,.48,.24],[.30,.41,.48],[.72,.68,.51],[.45,.22,.19]][j%5];box(2.14+j*.046,F+.65,B-2.11,.040,.34,.28,cc,23);box(2.14+j*.046,F+.71,B-1.963,.025,.025,.008,[.82,.76,.60],23)}
for(let j=0;j<5;j++)box(2.17+j*.14,F+1.10,B-2.10,.125,.23,.19,[[.20,.24,.22],[.46,.27,.18],[.28,.34,.45]][j%3],23);
box(3.25,F+.56,B+2.10,.46,1.12,.39,[.19,.22,.19],21);box(3.25,F+1.06,B+2.10,.43,.09,.38,[.58,.43,.27],21);box(3.25,F+1.29,B+2.10,.075,.44,.075,[.42,.32,.20],23);box(3.25,F+1.55,B+2.10,.35,.33,.35,[.91,.73,.38],22);
// Surf collage on visible wall: varied framed prints with wave silhouettes and cream margins.
for(let i=0;i<4;i++){let xx=-2.93+(i%2)*.70, yy=F+1.63+Math.floor(i/2)*.66, zz=front-.21;box(xx,yy,zz,.57,.55,.035,wood,21);box(xx,yy,zz-.026,.51,.49,.014,[.84,.80,.65],23);box(xx,yy+.015,zz-.037,.44,.36,.008,[[.21,.47,.49],[.67,.47,.25],[.26,.39,.31],[.35,.53,.62]][i],23);for(let j=0;j<6;j++)box(xx-.18+j*.067,yy-.085+Math.sin(j/5*PI)*.12,zz-.045,.09,.035,.008,[.83,.88,.74],23)}
// Sandals, folded blanket, small magazine stack.
for(let j=0;j<2;j++){box(-1.5+j*.16,F+.028,B+1.24,.125,.045,.31,[.20,.23,.17],23);box(-1.5+j*.16,F+.075,B+1.27,.125,.035,.07,[.55,.43,.22],23)}
box(-2.37,F+.80,B-1.50,.75,.12,.61,[.59,.53,.35],22);
for(let j=0;j<4;j++)box(1.91,F+.98+j*.018,B+.71,.32,.016,.25,[[.77,.66,.44],[.28,.45,.46],[.48,.35,.23],[.33,.40,.27]][j],23);
// Room rearrangement: low dresser, vintage stereo, woven wall hanging, magazines.
box(3.31,F+.53,B+.02,.55,1.05,1.36,[.49,.39,.27],21);for(let j=0;j<3;j++){box(3.005,F+.22+j*.28,B+.02,.045,.24,1.24,[.61,.48,.32],21);box(2.97,F+.22+j*.28,B+.02,.05,.04,.20,[.23,.22,.18],23);}box(3.31,F+1.09,B+.02,.63,.10,1.43,[.36,.28,.20],21);box(3.26,F+1.28,B+.10,.36,.28,.75,[.15,.18,.17],23);box(3.055,F+1.31,B+.10,.035,.09,.32,[.30,.50,.35],23);for(let j=0;j<7;j++)box(3.045,F+1.20,B-.18+j*.085,.025,.035,.035,[.65,.61,.46],23);for(let side of [-1,1]){box(3.25,F+1.35,B+.10+side*.59,.34,.43,.30,[.22,.25,.22],21);box(3.06,F+1.35,B+.10+side*.59,.035,.35,.23,[.10,.12,.11],22);}box(3.57,F+2.02,B+.25,.055,1.04,1.45,[.36,.43,.26],35);for(let j=0;j<3;j++)box(3.53,F+1.68+j*.32,B+.25,.025,.09,1.36,[[.58,.45,.22],[.55,.22,.16],[.70,.64,.37]][j],22);
box(-2.65,F+.93,front+1.9,.11,1.85,.11,wood,10);box(-2.65,F+1.65,front+1.9,.94,.27,.10,blue);

// Extra beach-house character: record sleeves, framed prints, curtains and wicker.
for(let i=0;i<10;i++){let xx=-3.04+i*.108;box(xx,F+1.16,B+.99,.082,.28,.29,[[.23,.34,.34],[.67,.37,.21],[.70,.62,.40],[.36,.43,.25]][i%4],22);box(xx,F+1.22,B+1.145,.065,.075,.012,[.79,.71,.53],23);}
for(let i=0;i<3;i++){let xx=-1.05+i*1.03,zz=back+.14,yy=F+1.03;box(xx,yy,zz,.68,.41,.06,wood,21);box(xx,yy,zz+.038,.60,.33,.02,[.22,.48,.49],23);box(xx,yy-.105,zz+.052,.58,.10,.014,[.78,.64,.38],23);box(xx+.12,yy+.072,zz+.055,.09,.09,.014,[.92,.73,.34],23);}
for(let zz of [B-2.58,B-1.21,B+1.2,B+2.58])for(let i=0;i<7;i++)box(3.48-.028*Math.sin(i*1.8),F+1.69,zz+(i-3)*.055,.075,1.08,.072,[.78,.70,.49],22);
box(-2.55,F+.22,B+.02,.64,.43,.50,[.58,.42,.24],22);box(-2.55,F+.45,B+.02,.68,.065,.54,[.70,.53,.31],22);
box(2.39,F+.99,B+.60,.32,.055,.30,[.19,.23,.22],23);box(2.39,F+1.16,B+.60,.035,.31,.035,wood,21);box(2.39,F+1.33,B+.60,.31,.18,.31,[.84,.73,.48],22);

// Framed surf photography-inspired artwork, a slatted storage chest, trophies and record player.
for(let [xx,sty] of [[-2.55,36],[2.62,37],[-1.43,38]]){let zz=front-.29;box(xx,F+2.07,zz,.80,1.08,.055,wood,21);box(xx,F+2.07,zz-.036,.70,.98,.017,cream,sty);for(let side of [-1,1])box(xx+side*.377,F+2.07,zz-.035,.045,1.08,.03,cream,21);}
box(-2.60,F+.43,B+.78,1.12,.70,.52,wood,21);box(-2.60,F+.80,B+.78,1.20,.075,.60,plank,21);for(let i=0;i<12;i++)box(-3.10+i*.09,F+.45,B+1.052,.06,.47,.032,plank,21);box(-2.60,F+.48,B+1.08,.20,.05,.035,[.19,.16,.12],23);
box(-2.55,F+.87,B+.79,.66,.10,.39,[.13,.15,.14],23);box(-2.55,F+.931,B+.79,.47,.018,.32,[.22,.23,.20],23);box(-2.27,F+.94,B+.79,.07,.035,.08,[.69,.65,.48],23);
box(2.45,F+2.42,B-2.98,1.52,.09,.47,plank,21);for(let k of [-1,1])box(2.45+k*.62,F+2.31,B-2.98,.07,.22,.36,wood,21);for(let k of [-1,1]){box(2.45+k*.38,F+2.50,B-2.95,.18,.07,.18,[.21,.18,.13],21);box(2.45+k*.38,F+2.63,B-2.95,.065,.20,.065,[.67,.55,.22],23);}
for(let i=0;i<4;i++){box(3.18,F+.69+i*.048,B+1.48,.36,.045,.47,[[.21,.36,.47],[.73,.73,.58]][i%2],22);box(3.18,F+.71+i*.048,B+1.72,.34,.015,.014,[.90,.84,.68],22);}
return mesh(p,n,ix,[[2,cols],[3,tags]])}
const houseMesh=buildHouse();
const decorProgram=program(`layout(location=0)in vec3 p;layout(location=4)in vec3 uv;uniform mat4 VP;out vec2 UV;void main(){UV=uv.xy;gl_Position=VP*vec4(p,1.);}`,`in vec2 UV;uniform sampler2D tex;out vec4 outC;void main(){vec3 c=texture(tex,vec2(gl_FrontFacing?UV.x:1.-UV.x,UV.y)).rgb;outC=vec4(c*.93,1.);}`);
function posterTexture(kind){
 let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 let w=256,h=384,data=new Uint8Array(w*h*4);
 // Offline procedural illustration: layered water/foam, sun and film grain. No remote dependencies.
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let u=i/w,v=j/h,n=.5+.5*Math.sin(i*12.9898+j*78.233),sky=v<.40,rr,gg,bb;
 if(kind===1){let sunset=cl(v/.46,0,1),sun=Math.hypot(u-.69,(v-.29)*1.5)<.125;rr=sky?lerp(42,235,sunset):26;gg=sky?lerp(67,128,sunset):60;bb=sky?lerp(88,57,sunset):68;if(sun){rr=249;gg=211;bb=116;}if(!sky){let f=Math.pow(.5+.5*Math.sin(v*126+u*8),10);rr+=f*110;gg+=f*62;bb+=f*26;}let trunk=Math.abs(u-.19-.13*(1-v)*(1-v))<.018&&v>.19;let leaf=v>.10&&v<.31&&Math.abs(v-.19-.03*Math.sin((u-.22)*18))<.014&&u<.48;if(trunk||leaf){rr=19;gg=31;bb=30;}}
 else{let waveV=.48-.16*Math.exp(-Math.pow((u-.66)*3,2))+.025*Math.sin(u*9),crest=Math.abs(v-waveV),foam=Math.pow(.5+.5*Math.sin(u*58+v*72),6);let grad=cl((v-waveV)*2.8,0,1);rr=sky?89:lerp(22,38,grad);gg=sky?153:lerp(123,78,grad);bb=sky?178:lerp(145,103,grad);if(v>waveV&&v<waveV+.22){let hole=Math.hypot((u-.66)*1.5,(v-waveV-.10)*3.2);if(hole<.25){rr=12;gg=42;bb=57;}if(Math.abs(hole-.29)<.035){rr=187;gg=218;bb=209;}}if(crest<.02+foam*.016||(!sky&&v>.70&&Math.sin(v*103+u*15)>.92)){rr=210;gg=224;bb=212;}}
 let edge=i<4||i>w-5||j<4||j>h-5;if(edge){rr=216;gg=197;bb=157;}let k=(j*w+i)*4;data[k]=cl(rr+(n-.5)*12,0,255);data[k+1]=cl(gg+(n-.5)*12,0,255);data[k+2]=cl(bb+(n-.5)*12,0,255);data[k+3]=255;}
 if(typeof document.createElement==='function'){let cv=document.createElement('canvas');cv.width=w;cv.height=h;let ctx=cv.getContext('2d');if(ctx){let im=ctx.createImageData(w,h);im.data.set(data);ctx.putImageData(im,0,0);ctx.fillStyle='#e9dfb9';ctx.font='900 italic 31px Arial';ctx.fillText(kind===1?'SUNSET':'PIPELINE',15,36);ctx.font='bold 10px Arial';ctx.fillText(kind===1?'ROOTS / COAST 2004':'WAVE RIDERS / SUMMER 04',16,54);ctx.fillStyle='#e9dfb9';ctx.fillRect(12,349,232,2);ctx.font='bold 12px Arial';ctx.fillText('MATINHOS SURF CLUB',17,368);data=ctx.getImageData(0,0,w,h).data;}}
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);return tex;
}
function posterPlane(x,y,z,w,h){return mesh([x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z],null,[0,1,2,0,2,3],[[4,[0,1,0,1,1,0,1,0,0,0,0,0]]]);}
const roomArt=[{m:posterPlane(-2.55,HOUSE_FLOOR+2.07,DOOR_Z-.35,.69,.97),tex:posterTexture(0)},{m:posterPlane(2.62,HOUSE_FLOOR+2.07,DOOR_Z-.35,.69,.97),tex:posterTexture(1)},{m:posterPlane(-1.43,HOUSE_FLOOR+2.07,DOOR_Z-.35,.69,.97),tex:posterTexture(1)},{m:posterPlane(-1.05,HOUSE_FLOOR+2.05,HOUSE_Z-3.36,.85,1.14),tex:posterTexture(0)},{m:posterPlane(.95,HOUSE_FLOOR+2.05,HOUSE_Z-3.36,.85,1.14),tex:posterTexture(1)}];
function drawRoomArt(){gl.useProgram(decorProgram);gl.uniformMatrix4fv(U(decorProgram,'VP'),false,VP);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U(decorProgram,'tex'),0);for(let a of roomArt){gl.bindTexture(gl.TEXTURE_2D,a.tex);draw(a.m);}}

// Espada-de-são-jorge: tapered, folded spear leaves with alternating variegation.
function makePlant(){let p=[],n=[],ix=[],cols=[],tags=[];function tri(a,b,c,col){let k=p.length/3,nn=norm(cross(sub(b,a),sub(c,a)));for(let v of [a,b,c]){p.push(...v);n.push(...nn);cols.push(...col);tags.push(22,0,0)}ix.push(k,k+1,k+2)}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
let X=-1.65,Y=HOUSE_FLOOR,Z=DOOR_Z-.55;
for(let j=0;j<18;j++){let a=j*2*PI/18,b=(j+1)*2*PI/18,at=(ang,y,r)=>[X+Math.cos(ang)*r,Y+y,Z+Math.sin(ang)*r];quad(at(a,.02,.17),at(b,.02,.17),at(b,.33,.25),at(a,.33,.25),[.62,.37,.23]);quad(at(a,.30,.26),at(b,.30,.26),at(b,.35,.26),at(a,.35,.26),[.76,.48,.31]);tri(at(a,.34,.23),at(b,.34,.23),[X,Y+.34,Z],[.20,.16,.10])}
for(let i=0;i<13;i++){let a=i*2.39996,h=.46+(i%5)*.115,r=.08+(i%3)*.035;let base=[X+Math.cos(a)*r,Y+.34,Z+Math.sin(a)*r],f=u=>[base[0]+Math.cos(a)*u*u*.18,base[1]+h*u,base[2]+Math.sin(a)*u*u*.18];for(let j=0;j<9;j++){let u=j/9,v=(j+1)/9,w=.056*Math.pow(Math.sin(PI*u),.55),w2=.056*Math.pow(Math.sin(PI*v),.55),edge=(q,w,sg)=>[q[0]+Math.sin(a)*w*sg,q[1],q[2]-Math.cos(a)*w*sg],mid=(q,w)=>[q[0]+Math.cos(a)*w*.24,q[1],q[2]+Math.sin(a)*w*.24],aa=f(u),bb=f(v);for(let sign of [-1,1]){quad(edge(aa,w,sign),mid(aa,w),mid(bb,w2),edge(bb,w2,sign),j%3===1?[.31,.46,.23]:[.18,.35,.17]);quad(edge(aa,w,sign),edge(aa,w*.86,sign),edge(bb,w2*.86,sign),edge(bb,w2,sign),[.66,.69,.32])}}}return mesh(p,n,ix,[[2,cols],[3,tags]])}
const plantMesh=makePlant();
const outfits={top:[[.77,.51,.34],[.12,.29,.43],[.92,.89,.78],[.24,.41,.30],[.12,.13,.13],[.92,.90,.82],[.44,.49,.42],[.48,.49,.47],[.21,.34,.24],[.94,.94,.90],[.075,.08,.10],[.25,.26,.29],[.065,.07,.08],[.14,.21,.30],[.57,.59,.64],[.63,.65,.68],[.85,.24,.10]],short:[[.12,.25,.36],[.57,.19,.15],[.28,.36,.23],[.095,.11,.13],[.69,.59,.40],[.15,.29,.48],[.11,.12,.12],[.61,.23,.19],[.32,.43,.42],[.19,.27,.38],[.36,.42,.28],[.63,.57,.44],[.16,.17,.18],[.07,.32,.66],[.92,.90,.83],[.07,.08,.10],[.08,.08,.09],[.73,.29,.09],[.92,.89,.83],[.31,.35,.19],[.08,.20,.42],[.45,.62,.72]],board:[[.96,.86,.60],[.18,.50,.67],[.92,.46,.16],[.94,.93,.85],[.29,.52,.35],[.95,.82,.53],[.33,.52,.68],[.85,.77,.52],[.95,.91,.80],[.94,.90,.82],[.12,.13,.15],[.83,.77,.54],[.11,.38,.60],[.87,.49,.18],[.92,.90,.80],[.66,.43,.23],[.64,.43,.25],[.95,.91,.80],[.83,.77,.54]]};
outfits.top.push([.31,.40,.27],[.90,.81,.62],[.43,.16,.20],[.10,.20,.30],[.81,.73,.57],[.14,.15,.16]);outfits.short.push([.16,.37,.49],[.28,.39,.27],[.70,.34,.19],[.12,.14,.16],[.38,.53,.65]);outfits.board.push([.84,.83,.69],[.21,.57,.57],[.83,.56,.30],[.90,.84,.62],[.12,.15,.18],[.18,.60,.57],[.74,.25,.17]);
let gear={top:2,short:0,board:0,head:0,extra:0,hair:0,shoe:1,ankle:0};const maxGear={top:22,short:26,board:25,head:4,extra:7,hair:3,shoe:7,ankle:3};try{let saved=JSON.parse(localStorage.getItem('wavez-gear')||'{}');for(let k of Object.keys(gear)){if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=maxGear[k])gear[k]=saved[k]}}catch(e){}
for(let k of Object.keys(gear)){let el=$(k+'Choice');el.value=String(gear[k]);el.onchange=()=>{let v=Number(el.value);if(Number.isInteger(v)&&v>=0&&v<=maxGear[k]){gear[k]=v;try{localStorage.setItem('wavez-gear',JSON.stringify(gear))}catch(e){}}}}
const collectionLooks=[[9,13,8,6],[10,14,11,5],[11,15,10,6],[12,16,9,6],[13,17,13,5],[14,18,12,7],[9,21,15,5],[17,23,20,4],[18,25,23,6],[22,26,22,5],[21,22,24,2]];$('lookChoice').onchange=()=>{let v=$('lookChoice').value;if(v==='')return;let look=collectionLooks[Number(v)];if(!look)return;for(let [i,k] of ['top','short','board','shoe'].entries()){let el=$(k+'Choice');el.value=String(look[i]);el.onchange()}};
function isSkim(choice=gear.board){return (choice>=16&&choice<=18)||choice>=24}function boardStyle(choice=gear.board){return choice>=19?49+choice-19:choice===16?48:choice===17?40:choice===18?43:choice>=8?40+choice-8:[5,11,12,13,14,15,16,17][choice]}
function shortsStyle(){return gear.short>=13?([21,26].includes(gear.short)?26:9):[4,18,4,18,4,19,18,24,25,26,27,27,26][gear.short]}
function topStyle(){return gear.top===6?18:gear.top===8?28:[2,4,5].includes(gear.top)?33:gear.top?9:3}function longPants(){return gear.short>=9&&gear.short<=12}function longSleeves(){return [7,13,14,15,22].includes(gear.top)}
function hairColor(){return gear.hair===2?[.62,.45,.25]:gear.hair===1?[.30,.20,.11]:[.37,.26,.15]}
function hasNeck(){return [1,3,4,7].includes(gear.extra)}
function hasWrist(){return [2,3,7].includes(gear.extra)}
function hasAnkle(k=-1){return gear.ankle===2?k===1:gear.ankle===1||gear.ankle===3||[5,7].includes(gear.extra)?k===-1:false}function ankleColor(i){return gear.ankle===3?[.30,.20,.12]:[[.69,.19,.13],[.87,.71,.20],[.21,.49,.23]][i]}
function hasWatch(){return gear.extra===6}
function boardMesh(choice=gear.board){return isSkim(choice)?(choice===16?skimDeck:foamSkimDeck):choice===19?gunDeck:[6,14,20].includes(choice)?fishDeck:[7,15,22].includes(choice)?longDeck:choice===21?cruiserDeck:deck}function boardSize(){return boardScale(gear.board)[0]}function boardScale(choice){if(isSkim(choice))return [.48,.92];return [7,15,22].includes(choice)?[1.22,1.10]:[6,14,20].includes(choice)?[.88,1.15]:choice===19?[1.07,.91]:choice===21?[1.10,1.13]:[1,1]}function boardMatrix(m,choice=gear.board){let [f,w]=boardScale(choice);return m.map((v,i)=>i<4?v*f:i>=4&&i<8&&isSkim(choice)?v*.29:i>=8&&i<12?v*w:v)}function sleeved(){return [1,2,4,6,7,8,9,11,12,13,14,15,16,17,18,19,20,22].includes(gear.top)}
let lastTipPhase='', tipUntil=0;function updateRideHud(){let tag=phase+':'+isSkim();if(lastTipPhase!==tag){lastTipPhase=tag;tipUntil=t+6;let map={beach:isSkim()?['AREIA · SKIM','WASD / setas: mover · Shift: correr · Espaço perto da água: deslizar']:['AREIA','WASD / setas: mover · Shift: correr · Espaço na beira: entrar no mar'],paddle:['REMADA','WASD / setas: remar · Shift: acelerar · Espaço: pegar onda · C: mergulho · B: sentar'],ride:['SURFE','A/D ou ←/→: direção · W/S ou ↑/↓: subir/descer · C: tubo · Espaço: aéreo','X: cutback · E: snap · Q: floater · F: re-entry / grab · Z: sair · Shift: pump'],skimMount:['SKIMBOARD','A/D: virar · Espaço: pular'],skimRide:['SKIMBOARD','WASD / setas: direção · Espaço: hop · X: shuvit · Z: sair'],mount:['ENTRADA NO MAR','Apoiando a prancha na água…'],wipe:['WIPEOUT','Voltando à superfície…'],swim:['NATAÇÃO','WASD: nadar · C: mergulhar · E ou Espaço perto da prancha: recuperar']};let v=map[phase]||map.paddle;$('tip').innerHTML='<strong>'+v[0]+'</strong><br>'+v[1];$('actionTouch').textContent=phase==='ride'?'AÉREO':phase==='paddle'?'PEGAR':phase==='swim'?'RECUPERAR':phase==='beach'?(isSkim()?'SKIM':'MAR'):'PULAR';$('crouchTouch').textContent=phase==='paddle'?'MERGULHO':'TUBO';}$('tip').hidden=t>tipUntil&&!keys.has('KeyH');let show=phase==='ride'&&tubeInside;$('tubeHUD').hidden=!show;if(show){$('tubeValue').textContent=tubeTimer.toFixed(1)+' s';$('tubeBar').style.width=Math.min(100,tubeTimer/4*100)+'%';}}
function syncScreen(){audioLevels();syncStory();let m=state==='menu'||state==='pause'||state==='finished';document.body.dataset.screen=state;document.body.dataset.phase=phase;$('menu').style.display=m?'flex':'none';$('houseUI').style.display=state==='home'?'flex':'none';$('walkUI').style.display=state==='walk'?'block':'none';$('hud').style.display=state==='play'?'block':'none';$('resume').hidden=state!=='pause';$('backHome').hidden=state!=='pause';if(state==='play')$('touch').classList.add('active');else $('touch').classList.remove('active')}
let campaign=loadCampaign(),campaignActive=false,activeEvent=null,lastResult=null,heat=null;
let mountTime=0, entryCarry=null;
let looseBoard=null,swimCycle=0,swimDive=0;
let sitBlend=0,sitWanted=false;let diveHeading=0;let tubeInside=false,tubeBest=0,trickName='',trickClock=0,lean=0,rideQ=0;let tubeTimer=0,rideBalance=1,oldQ=0,wipeTimer=0,camMode=0,wake=[],x=0,z=-5,vx=0,vz=0,heading=0,dir=1,wid=0,phase='paddle',state='menu',mode='free',score=0,elapsed=0,air=0,vy=0,spin=0,dive=0,stand=0,call='',ttl=0,turn=0;const keys=new Set(),pressed=new Set(),physical=new Set();function say(s){call=s;ttl=1.8}let skimClock=0,skimYaw=0,skimHop=0,skimSpin=0,skimSpeed=0,skimBank=0;
let skimTakeoff=null;let quality=1;$('quality').onclick=()=>{quality=(quality+1)%3;$('quality').textContent='GRÁFICOS: '+['480p','720p','1080p'][quality]};let audio=null,gain=null,muted=false,musicGain=null,musicOn=true,radioTrack=null,radioPlaying=false,radioPending=false,radioFailed=false,seaFilter=null;
try{musicOn=localStorage.getItem('wavez-music')!=='off'}catch(e){}
$('music').textContent='REGGAE RADIO: '+(musicOn?'LIGADA':'DESLIGADA');
function createRootsTrack(ctx){const sr=ctx.sampleRate,bpm=72,beat=60/bpm,bars=16,duration=bars*4*beat,n=Math.round(duration*sr),buf=ctx.createBuffer(2,n,sr),L=buf.getChannelData(0),R=buf.getChannelData(1);let seed=82;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1},freq=m=>440*Math.pow(2,(m-69)/12),TAU=2*Math.PI;
function note(time,len,amp,pan,fn){let a=Math.floor(time*sr),end=Math.floor(len*sr),lg=Math.sqrt((1-pan)*.5),rg=Math.sqrt((1+pan)*.5);for(let j=0;j<end;j++){let u=j/sr,i=(a+j)%n;if(i<0)i+=n;let v=fn(u,len)*amp;L[i]+=v*lg;R[i]+=v*rg}}
const roots=[43,43,41,41,46,46,48,48,43,43,41,41,46,46,48,48],chords=[[55,58,62],[55,58,62],[53,57,60],[53,57,60],[58,62,65],[58,62,65],[60,63,67],[60,63,67]];
for(let b=0;b<bars;b++){let T=b*4*beat,root=roots[b],ch=chords[b%8];for(let [at,m,len] of [[0,root,.72],[.90,root,.48],[1.72,root+7,.38],[2.47,root,.66],[3.42,root+12,.37]]){let f=freq(m);note(T+at*beat,len*beat,.40,-.04,(u,d)=>(Math.sin(TAU*f*u)+.18*Math.sin(TAU*f*2*u))*Math.min(1,u/.015)*Math.min(1,(d-u)/.07)*Math.exp(-u*.85))}
for(let j=0;j<4;j++){let time=T+(j+.52)*beat;for(let k=0;k<ch.length;k++){let f=freq(ch[k]);note(time+k*.011,.16,.054,.36,(u,d)=>(Math.sin(TAU*f*u)+.22*Math.sin(TAU*f*2*u)+.12*Math.sin(TAU*f*3*u))*Math.min(1,u/.005)*Math.exp(-u*29));note(time+k*.012+.32,.15,.013,-.46,u=>Math.sin(TAU*f*u)*Math.exp(-u*24))}note(time,.10,.038,-.35,u=>rnd()*Math.exp(-u*65))}
let kick=T+2*beat;note(kick,.28,.34,0,u=>Math.sin(TAU*(51*u+2.5*(1-Math.exp(-u*21))))*Math.exp(-u*17));note(kick,.16,.105,.12,u=>(rnd()*.64+Math.sin(TAU*186*u)*.36)*Math.exp(-u*35));if(b%4===3)note(T+3.75*beat,.18,.12,0,u=>Math.sin(TAU*52*u)*Math.exp(-u*22));
for(let j=0;j<8;j++){let at=T+j*.5*beat+.016*(j%2);note(at,.065,j%2?.036:.019,-.22,u=>rnd()*Math.exp(-u*80))}
if(b%2===1){let f=freq(ch[1]+12);note(T+3.12*beat,.45,.045,-.32,u=>(Math.sin(TAU*f*u)+.16*Math.sin(TAU*f*2*u))*Math.min(1,u/.03)*Math.exp(-u*6));note(T+3.62*beat,.40,.018,.43,u=>Math.sin(TAU*f*u)*Math.exp(-u*7))}}
for(let i=0;i<n;i++){L[i]=Math.tanh(L[i]*.9);R[i]=Math.tanh(R[i]*.9)}return buf}
function soundStart(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audio){audio=new AC();let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0),n=0;for(let i=0;i<a.length;i++){n=(n+(Math.random()-.5)*.2)/1.045;a[i]=n*2}let src=audio.createBufferSource(),filter=audio.createBiquadFilter();src.buffer=b;src.loop=true;filter.type='lowpass';filter.frequency.value=800;seaFilter=filter;gain=audio.createGain();gain.gain.value=muted?0:.23;src.connect(filter).connect(gain).connect(audio.destination);src.start();let song=audio.createBufferSource();song.buffer=createRootsTrack(audio);song.loop=true;musicGain=audio.createGain();musicGain.gain.value=musicOn&&!muted?.55:0;song.connect(musicGain).connect(audio.destination);song.start()}audio.resume().then(()=>{syncRadio();if(!musicOn)$('houseRadio').textContent='FAROL FM 04 · LIGAR REGGAE'}).catch(()=>{$('houseRadio').textContent='TOQUE PARA ATIVAR O ÁUDIO'})}catch(e){$('houseRadio').textContent='ÁUDIO INDISPONÍVEL · TENTE NOVAMENTE';console.error(e)}}
const radioList=[
 ['Tea Roots','tea-roots'],['Easy Jam','easy-jam'],['Dub Eastern','dub-eastern'],
 ['Dub Feral','dub-feral'],['Chill Wave','chill-wave'],
].map(([name,file])=>({name,artist:'Kevin MacLeod',url:new URL('../assets/audio/'+file+'.ogg',import.meta.url).href}));
let radioIndex=0,radioErrors=0,radioGeneration=0,shuffleRadio=false;
function nextRadio(delta=1){
 const step=typeof delta==='number'?delta:1;
 const jump=shuffleRadio&&step>0?1+Math.floor(Math.random()*(radioList.length-1)):step;
 playTrack((radioIndex+jump+radioList.length)%radioList.length);
}
function playTrack(index){
 radioIndex=index;
 radioGeneration++;
 if(radioTrack){radioTrack.pause();radioTrack=null;}
 radioFailed=radioPending=radioPlaying=false;
 radioErrors=0;
 updateTrackTitle();
 syncRadio();
}
function updateTrackTitle(){
 const {name,artist}=radioList[radioIndex];
 $('radioTitle').textContent=name+' · '+artist;
 $('houseRadio').textContent='FAROL FM · '+name.toUpperCase();
 $('nextTrack').textContent='RÁDIO · '+name.toUpperCase()+' ›';
}
function syncRadio(){
 if(typeof Audio==='undefined')return;
 if(muted||!musicOn){
   radioTrack?.pause();
   radioPlaying=false;
   return;
 }
 if(!radioTrack){
  radioTrack=new Audio(radioList[radioIndex].url);
  radioTrack.preload='none';
  const generation=++radioGeneration;
  radioTrack.addEventListener('ended',()=>{if(generation===radioGeneration)nextRadio();});
  radioTrack.addEventListener('error',()=>{
   if(generation!==radioGeneration)return;
   radioPlaying=radioPending=false;
   radioFailed=true;
   if(++radioErrors<radioList.length){
    radioTrack=null;
    radioIndex=(radioIndex+1)%radioList.length;
    radioFailed=false;
    syncRadio();
   }else $('radioTitle').textContent='Farol FM · Instrumental offline';
  });
 }
 if(radioFailed||radioPending||radioPlaying)return;
 const generation=radioGeneration;
 radioPending=true;
 radioTrack.volume=radioVolume;
 radioTrack.play().then(()=>{
   if(generation!==radioGeneration)return;
   radioPending=false;
   radioPlaying=musicOn&&!muted;
   radioErrors=0;
   updateTrackTitle();
   if(!radioPlaying)radioTrack.pause();
 }).catch(()=>{
   if(generation!==radioGeneration)return;
   radioPending=false;
   radioFailed=true;
 });
}
$('nextTrack').onclick=()=>nextRadio();
function waterFX(type){
 if(!audio||muted)return;try{let dur=type==='dive'?.32:type==='skim'?.14:.22,buf=audio.createBuffer(1,Math.floor(audio.sampleRate*dur),audio.sampleRate),d=buf.getChannelData(0),v=0;for(let i=0;i<d.length;i++){let u=i/d.length;v=(v+(Math.random()-.5)*.40)*.74;d[i]=v*Math.sin(PI*Math.min(1,u*1.5))*(1-u)*.8;}let src=audio.createBufferSource(),g=audio.createGain(),filter=audio.createBiquadFilter();src.buffer=buf;filter.type='bandpass';filter.frequency.value=type==='dive'?420:1450;g.gain.value=type==='skim'?.28:.42;src.connect(filter).connect(g).connect(audio.destination);src.start();}catch(e){}
}
function audioLevels(){let sp=Math.hypot(vx,vz),near=1-sm(0,26,Math.abs(z-shoreLine(x))),swell=.5+.5*Math.sin(t*1.35);if(gain)gain.gain.value=muted?0:state==='home'||state==='homeExplore'?.055:.09+.09*near+.035*swell+(['ride','skimRide','skimMount'].includes(phase)?Math.min(.14,sp*.011):0);if(seaFilter)seaFilter.frequency.value=(dive>0||swimDive>0?280:450+near*650+swell*240+sp*45);if(radioTrack){radioTrack.volume=muted||!musicOn?0:radioVolume*(state==='intro'?.47:state==='play'?.88:1);if((muted||!musicOn)&&radioPlaying){radioTrack.pause();radioPlaying=false}}if(musicGain)musicGain.gain.value=muted||!musicOn||radioPlaying?0:radioVolume*(state==='play'?.80:1)}

$('sound').onclick=()=>{muted=!muted;$('sound').textContent='SOM: '+(muted?'DESLIGADO':'LIGADO');soundStart();audioLevels()};
$('music').onclick=()=>{musicOn=!musicOn;$('music').textContent='REGGAE RADIO: '+(musicOn?'LIGADA':'DESLIGADA');$('trackPause').textContent=musicOn?'PAUSAR':'TOCAR';try{localStorage.setItem('wavez-music',musicOn?'on':'off')}catch(e){}soundStart();audioLevels()};
$('houseRadio').onclick=()=>{muted=false;musicOn=true;soundStart();audioLevels();$('music').textContent='REGGAE RADIO: LIGADA';try{localStorage.setItem('wavez-music','on')}catch(e){}};
function reset(m){soundStart();keys.clear();pressed.clear();physical.clear();turn=0;mode=m;state='play';$('result').textContent='Matinhos · Litoral do Paraná';x=campaignActive&&m==='story'?coastStops[campaign.chapter]:0;
wid=nearest(x,shoreLine(x)+18);
while(center(wid,x)-shoreLine(x)<14)wid++;
z=center(wid,x)-4.2;vx=vz=air=vy=spin=score=elapsed=dive=stand=0;looseBoard=null;swimDive=0;sitBlend=0;sitWanted=false;heading=0;dir=1;wake=[];boardY=null;boardPitch=boardRoll=0;tubeTimer=0;tubeInside=false;tubeBest=0;trickClock=0;lean=0;rideQ=0;rideBalance=1;wipeTimer=0;oldQ=0;phase='paddle';$('resume').hidden=true;$('backHome').hidden=true;$('houseUI').style.display='none';$('walkUI').style.display='none';$('menu').style.display='none';$('hud').style.display='block';$('touch').classList.add('active');say('REME E PEGUE A ONDA')}function pause(){if(state!=='play')return;state='pause';keys.clear();pressed.clear();physical.clear();$('touch').classList.remove('active');$('menu').style.display='flex';$('resume').hidden=false;$('backHome').hidden=false}function resume(){state='play';$('menu').style.display='none';$('touch').classList.add('active')}let walkTime=0,walkDuration=13.4,previewYaw=.88,beachShoes=null,walkCycle=0,paddleCycle=0,viewSnap=false;
function openHome(m=mode){mode=m;state='home';orbitYaw=orbitPitch=0;soundStart();keys.clear();pressed.clear();physical.clear();x=HOME_X;z=HOME_Z;heading=1.12;previewYaw=1.12;phase='ride';stand=1;air=0;vx=vz=spin=dive=0;wake=[];$('menu').style.display='none';$('hud').style.display='none';$('touch').classList.remove('active');$('walkUI').style.display='none';$('houseUI').style.display='flex';$('resume').hidden=true;$('backHome').hidden=true}
function homeToMenu(){state='menu';$('houseUI').style.display='none';$('walkUI').style.display='none';$('hud').style.display='none';$('resume').hidden=true;$('backHome').hidden=true;$('menu').style.display='flex';$('result').textContent='Matinhos · Litoral do Paraná'}
function startWalk(){if(!['home','homeExplore'].includes(state)||!riderAsset.ready)return;state='walk';walkTime=0;beachShoes=null;keys.clear();pressed.clear();physical.clear();$('houseUI').style.display='none';$('walkUI').style.display='block';$('walkProgress').style.width='0%';$('walkText').textContent='Pegando a prancha...';soundStart()}
function walkPosition(time){
 const start=1.48,end=10.66,u=cl((time-start)/(end-start),0,1);
 const p=u*u*(3-2*u),pace=6*u*(1-u)*12.6/(end-start);
 const zz=-47.1+12.6*p,xx=-.32*(1-p)*Math.cos(p*PI*2);
 const ground=zz<DOOR_Z+2.05?HOUSE_FLOOR:zz<DOOR_Z+4.7
   ?lerp(HOUSE_FLOOR,dryHeight(xx,DOOR_Z+4.7),sm(DOOR_Z+2.05,DOOR_Z+4.7,zz))
   :dryHeight(xx,zz);
 return {x:xx,z:zz,ground,pace,distance:p*12.6,u:cl(time/walkDuration,0,1)};
}
function putShoesOnSand(){
 if(!gear.shoe||beachShoes)return;
 const p=walkPosition(walkDuration);
 beachShoes={x:p.x,z:p.z,id:gear.shoe};
}
function finishWalk(){if(state!=='walk')return;let p=walkPosition(walkDuration);putShoesOnSand();reset(mode);
x=campaignActive&&isSkim()?coastStops[campaign.chapter]:p.x;
z=x===p.x?p.z:shoreLine(x)-6.45;
wid=nearest(x,z);heading=-PI/2;vx=vz=0;phase='beach';viewSnap=true;say('CAMINHE PELA AREIA • VÁ ATÉ A ÁGUA')}
function tubeClearance(id,xx,zz){return barrelSpace(id,xx,zz,t,mode==='tube');}
function startTubePractice(arcade=true){
 if(arcade)leaveStory();
 if(isSkim()){$('boardChoice').value='0';$('boardChoice').onchange();}
 t=0;
 reset('tube');
 x=-23;wid=0;z=center(wid,x)-4.15;
 heading=0;
 say('ESPAÇO PARA PEGAR A ONDA · C ABAIXA O CORPO');
}
function enterWater(){
  phase='mount';
  mountTime=0;
  const carrying=standingPose(true);
  entryCarry=holdBoard(carrying,avatarRoot([x,groundHeight(x,z),z],heading));
  sitBlend=0;sitWanted=false;vx*=.30;vz=Math.max(.75,vz*.45);stand=0;elapsed=0;heading=-PI/2;viewSnap=true;boardY=null;boardPitch=boardRoll=0;say('REME ATÉ A PRÓXIMA ONDA')}
function stepWaterMount(dt){
  mountTime+=dt;
  if(mountTime<waterMountDuration)return;
  phase='paddle';
  paddleCycle=0;
  entryCarry=null;
}
function drawWaterMount(){
  const sy=H(x,z)+.065;
  const root=boardPose([x,sy,z],heading,.014*Math.sin(mountTime*4),0);
  const pose=mountPose(mountTime,groundHeight(x,z)-sy+.095);
  drawSurfBoard(blendBoard(entryCarry||root,root,sm(0,.58,mountTime)));
  drawAvatar(pose,root,false);
}
let orbitYaw=0,orbitPitch=0,orbitZoom=1,dragCam=null;c.addEventListener('wheel',event=>{if(state!=='play')return;event.preventDefault();orbitZoom=cl(orbitZoom*Math.exp(event.deltaY*.0014),.68,1.55);},{passive:false});
function motionVector(a,b){return [a*Math.cos(orbitYaw)+b*Math.sin(orbitYaw),b*Math.cos(orbitYaw)-a*Math.sin(orbitYaw)];}
function beachStep(dt,a,b,boost){let n=Math.hypot(a,b)||1,d=z-shoreLine(x),speed=(boost?4.25:2.15)/(1+Math.max(0,d)*.20);let mv=motionVector(a,b),targetX=mv[0]/n*speed,targetZ=mv[1]/n*speed,rate=(a||b)?(boost?4.4:6.8):9.2;vx=lerp(vx,targetX,1-Math.exp(-dt*rate));vz=lerp(vz,targetZ,1-Math.exp(-dt*rate));if(!a&&!b&&Math.hypot(vx,vz)<.035)vx=vz=0;let sp=Math.hypot(vx,vz);walkCycle+=dt*sp*PI/(.50+.25*sm(2.4,4.2,sp));x=cl(x+vx*dt,-140,140);z=cl(z+vz*dt,-40.3,shoreLine(x)+(isSkim()?2.7:5.7));if(sp>.08){let desired=-Math.atan2(vz,vx);heading+=Math.atan2(Math.sin(desired-heading),Math.cos(desired-heading))*(1-Math.exp(-dt*(boost?6.2:10.5)))}if(isSkim()){if(pressed.has('Space')&&sp>1.25&&d>-3.8&&d<2.8){phase='skimMount';skimClock=0;skimHop=0;skimSpin=0;skimBank=0;skimSpeed=sp*(gear.board===16?1.72:1.92);skimYaw=heading;
skimTakeoff={x,z,y:groundHeight(x,z),yaw:heading};
waterFX('skim');say('SKIM • SOLTANDO A PRANCHA')}}else if(z>shoreLine(x)+3.45||(pressed.has('Space')&&d>.7))enterWater();else if(d>.3&&ttl<=0)say('ÁGUA RASA • CONTINUE CAMINHANDO')}
$('pauseBtn').onclick=pause;$('free').onclick=()=>{leaveStory();if(isSkim()){$('boardChoice').value='0';$('boardChoice').onchange()}openHome('free')};$('skimFree').onclick=()=>{leaveStory();openHome('free');$('boardChoice').value='16';$('boardChoice').onchange();say('SKIMBOARD')};$('heat').onclick=()=>{leaveStory();if(isSkim()){$('boardChoice').value='0';$('boardChoice').onchange()}openHome('heat')};$('resume').onclick=resume;$('backHome').onclick=()=>{if(campaignActive)returnStory();else openHome(mode==='tube'?'free':mode);};$('homeMenu').onclick=()=>{if(campaignActive)persistStory();leaveStory();homeToMenu();};$('rotateRider').onclick=()=>{
 if(equipmentUI?.isBoard())boardView+=PI/2;
 else previewYaw+=PI/2;
};
let previewZoom = false, boardView=0;
$('riderZoom').onclick = () => {
  previewZoom = !previewZoom;
  $('riderZoom').ariaPressed = String(previewZoom);
  $('riderZoom').textContent = previewZoom ? 'AFASTAR' : 'APROXIMAR';
};$('goSea').onclick=startWalk;$('skipWalk').onclick=finishWalk;addEventListener('keydown',e=>{if(state==='home'&&e.target&&['SELECT','INPUT','BUTTON'].includes(e.target.tagName)&&!['Escape','KeyN'].includes(e.code))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)&&state==='play')e.preventDefault();physical.add(e.code);let movement={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'}[e.code];if(movement&&!keys.has(movement))pressed.add(movement);if(movement)keys.add(movement);if(!keys.has(e.code))pressed.add(e.code);keys.add(e.code);if(e.code==='Escape'&&!e.repeat){if(state==='play')pause();else if(state==='pause')resume();else if(state==='walk')openHome(mode);else if(state==='homeExplore')openHome(mode);else if(state==='home'){if(campaignActive)persistStory();leaveStory();homeToMenu();}}if(e.code==='KeyR'&&!e.repeat&&state==='play'&&activeEvent!=='heat'){if(mode==='tube')startTubePractice(!campaignActive);else if(isSkim()){openHome('free')}else reset(mode)}if(e.code==='KeyV'&&!e.repeat&&state==='play'){camMode=(camMode+1)%3;orbitYaw=0;orbitPitch=0;}if(e.code==='KeyE'&&!e.repeat&&state==='homeExplore')useHomeAction();if(e.code==='KeyN'&&!e.repeat)nextRadio(e.shiftKey?-1:1)});addEventListener('keyup',e=>{physical.delete(e.code);keys.delete(e.code);let m={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'},movement=m[e.code]||e.code;if(Object.values(m).includes(movement)){let alias=Object.keys(m).find(k=>m[k]===movement);if(physical.has(movement)||physical.has(alias))keys.add(movement);else keys.delete(movement)}});addEventListener('blur',()=>{keys.clear();pressed.clear();physical.clear();if(state==='play')pause()});document.querySelectorAll('[data-k]').forEach(btn=>{let k=btn.dataset.k;btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);if(!keys.has(k))pressed.add(k);keys.add(k)});for(let ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>keys.delete(k))});if(typeof c.addEventListener==='function'){c.addEventListener('pointerdown',e=>{if(state!=='play'&&state!=='home'&&state!=='homeExplore')return;dragCam={id:e.pointerId,x:e.clientX,y:e.clientY};if(c.setPointerCapture)c.setPointerCapture(e.pointerId);});c.addEventListener('pointermove',e=>{if(!dragCam||dragCam.id!==e.pointerId)return;if(state==='home'){previewYaw+=(e.clientX-dragCam.x)*.012;}else{orbitYaw-=(e.clientX-dragCam.x)*.007;orbitPitch=cl(orbitPitch+(e.clientY-dragCam.y)*.004,-.55,.65);}dragCam.x=e.clientX;dragCam.y=e.clientY;});for(let ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,()=>dragCam=null);}
function skimStep(dt){
 ttl-=dt;skimClock+=dt;let ax=+keys.has('ArrowLeft')-+keys.has('ArrowRight'),az=+keys.has('ArrowUp')-+keys.has('ArrowDown'),d=z-shoreLine(x);
 let steer=0;if(ax||az){let mv=motionVector(ax,az),wanted=-Math.atan2(mv[1],mv[0]);steer=cl(Math.atan2(Math.sin(wanted-skimYaw),Math.cos(wanted-skimYaw)),-1.5,1.5);skimYaw+=steer*dt*2.1*boardHandling(gear.board).response;}
 if(!az&&d>1.15){
   const tangent=Math.cos(skimYaw)>=0?.16:PI-.16;
   const yawError=Math.atan2(Math.sin(tangent-skimYaw),Math.cos(tangent-skimYaw));
   skimYaw+=yawError*sm(1.15,2.06,d)*dt*7.5;
 }
 skimBank=lerp(skimBank,steer,1-Math.exp(-dt*7));
 const film=Math.max(0,H(x,z)-groundHeight(x,z));
 const slope=(groundHeight(x,z+.28)-groundHeight(x,z-.28))/.56;
 const wetDrag=1.52-(.99*sm(.015,.09,film))+.96*sm(.37,.77,film);
 const grade=-slope*Math.sin(skimYaw);
 skimSpeed=Math.max(0,skimSpeed-dt*(boardHandling(gear.board).drag*wetDrag+grade*3.3+.10*Math.abs(steer)));walkCycle+=dt*skimSpeed*2.4;
 const trickReady=phase==='skimRide'&&skimHop===0&&skimSpeed>2.1&&d> -2.2&&d<2.75;
 if(trickReady&&(pressed.has('Space')||pressed.has('KeyX'))){
   skimHop=.55;
   skimSpin=pressed.has('KeyX')?(steer<0?-1:1)*PI*(keys.has('ShiftLeft')?3:pressed.has('KeyC')?1:2):0;
   say(Math.abs(skimSpin)>7?'BIG SPIN':Math.abs(skimSpin)>4?'SHUVIT':skimSpin?'FLAT SPIN':'OLLIE');
 }
 const landed=skimHop>0&&skimHop<=dt;
 skimHop=Math.max(0,skimHop-dt);
 if(landed&&d> -2.2&&d<2.85&&skimSpeed>1.2){
   const points=Math.abs(skimSpin)>7?225:Math.abs(skimSpin)>4?155:skimSpin?125:95;
   const move=points===225?'BIG SPIN':points===155?'SHUVIT':points===125?'FLAT SPIN':'OLLIE';
   score+=points;waterFX('skim');say(move+' +'+points);
   skimSpin=0;
 }
 vx=Math.cos(skimYaw)*skimSpeed;vz=-Math.sin(skimYaw)*skimSpeed;x=cl(x+vx*dt,-140,140);z+=vz*dt;
 let sh=shoreLine(x);if(z>sh+2.7||z<sh-3.4){z=cl(z,sh-3.4,sh+2.7);skimYaw=vx<0?PI-.15:.15;skimSpeed*=.92;}
 heading=skimYaw;score+=dt*skimSpeed*8;for(let p of wake)p.age+=dt;wake=wake.filter(p=>p.age<1.3);if(phase==='skimRide'&&d>-.7&&skimHop<=0){let p=wake[0];if(!p||Math.hypot(p.x-x,p.z-z)>.26)wake.unshift({x,z,age:0});}if(wake.length>45)wake.length=45;
 if(phase==='skimMount'&&skimClock>.78){phase='skimRide';say('SKIM • DESLIZE E FAÇA MANOBRAS');}
 if(skimSpeed<.65||Math.abs(x)>139||pressed.has('KeyZ')){phase='beach';vx=vz=0;skimHop=0;skimBank=0;say('CORRA E APERTE ESPAÇO PARA DESLIZAR');}
}
function wipeout(){
  const direction=Math.abs(vx)>.25?Math.sign(vx):dir;
  looseBoard={x:x+direction*1.1,z:z-.45,yaw:heading,direction};
  phase='wipe';
  tubeInside=false;
  tubeTimer=0;
  wipeTimer=1.4;
  stand=0;
  waterFX('splash');
  say('WIPEOUT');
}
function swimStep(dt,a,b,boost){
  const input=motionVector(a,b), magnitude=Math.hypot(a,b)||1;
  const speed=boost?2.5:1.65,blend=1-Math.exp(-dt*4);
  vx=lerp(vx,input[0]*speed/magnitude,blend);
  vz=lerp(vz,input[1]*speed/magnitude,blend);
  swimCycle+=dt*(.55+Math.hypot(vx,vz)*.55);
  swimDive=Math.max(0,swimDive-dt);
  if(pressed.has('KeyC')&&swimDive===0)swimDive=1.15;
  const dx=looseBoard.x-x,dz=looseBoard.z-z,distance=Math.hypot(dx,dz);
  if(distance<1.25&&(pressed.has('KeyE')||pressed.has('Space'))){
    x=looseBoard.x;
    z=looseBoard.z;
    heading=looseBoard.yaw;
    looseBoard=null;
    boardY=null;
    swimDive=0;
    phase='paddle';
    say('PRANCHA RECUPERADA');
  }else if(distance>5.5){
    looseBoard.x-=dx*dt*.55;
    looseBoard.z-=dz*dt*.55;
  }
}
function drawSwimming(){
  const dip=swimDive>0?Math.sin(Math.PI*swimDive/1.15)*.58:0;
  const swimming=phase==='swim';
  const float=H(x,z)-.20-dip;
  const q=waterPose();
  const intensity=swimming?sm(.05,2.,Math.hypot(vx,vz)):0;
  for(const limb of q.limbs){
    const arm=paddleArm(swimCycle,limb.k,.30+intensity*.70);
    limb.hand=arm.hand;
    limb.elbow=arm.elbow;
    const kick=Math.sin(swimCycle*4*PI+limb.k*PI*.5)*.10*intensity;
    limb.ankle[1]+=kick;
    limb.toe[1]+=kick;
  }
  const roll=swimming?Math.sin(swimCycle*PI*2)*.15*intensity:(1.4-wipeTimer)*2;
  const depth=swimming?float:float-Math.sin(PI*cl(wipeTimer/1.4,0,1))*.56;
  drawSurfBoard(boardPose([looseBoard.x,H(looseBoard.x,looseBoard.z)+.07,looseBoard.z],
    looseBoard.yaw,.07*Math.sin(t*2.7),.12*Math.sin(t*2)));
  drawAvatar(q,boardPose([x,depth,z],heading,-dip*.2,roll),false);
}
function step(dt){if(phase==='mount'){stepWaterMount(dt);return;}if(phase==='skimMount'||phase==='skimRide'){skimStep(dt);return}if(phase==='beach'){ttl-=dt;beachStep(dt,+keys.has('ArrowLeft')-+keys.has('ArrowRight'),+keys.has('ArrowUp')-+keys.has('ArrowDown'),keys.has('ShiftLeft')||keys.has('ShiftRight'));return}for(let p of wake)p.age+=dt;wake=wake.filter(p=>p.age<1.4);elapsed+=dt;ttl-=dt;turn=Math.max(0,turn-dt);dive=Math.max(0,dive-dt);let a=+keys.has('ArrowLeft')-+keys.has('ArrowRight'),b=+keys.has('ArrowUp')-+keys.has('ArrowDown'),boost=keys.has('ShiftLeft')||keys.has('ShiftRight');if(mode==='heat'&&elapsed>=90){state='finished';$('touch').classList.remove('active');$('menu').style.display='flex';$('resume').hidden=true;$('hud').style.display='none';$('result').textContent='SESSÃO ENCERRADA • '+Math.floor(score)+' PTS';return}trickClock=Math.max(0,trickClock-dt);if(phase==='wipe'){tubeTimer=0;tubeInside=false;wipeTimer-=dt;vx*=Math.exp(-dt*2.2);vz*=Math.exp(-dt*2);looseBoard.x=cl(looseBoard.x+looseBoard.direction*dt*.6,-145,145);
looseBoard.z=Math.max(shoreLine(looseBoard.x)+.7,looseBoard.z-dt*.2);
if(wipeTimer<=0){phase='swim';rideBalance=1;stand=0;air=spin=0;say('NADE ATÉ A PRANCHA • E PARA RECUPERAR')}}else if(phase==='swim'){swimStep(dt,a,b,boost);}else if(phase==='paddle'){if(pressed.has('KeyB'))sitWanted=!sitWanted;if(a||b||boost||pressed.has('Space')||pressed.has('KeyC'))sitWanted=false;sitBlend=lerp(sitBlend,sitWanted?1:0,1-Math.exp(-dt*5));let n=Math.hypot(a,b)||1;paddleCycle+=dt*(Math.hypot(vx,vz)>.12?0.75+Math.hypot(vx,vz)*.17:.05);let pdir=motionVector(a,b),push=Math.max(0,H(x,z+.35)-H(x,z-.35));vx=lerp(vx,pdir[0]/n*(boost?5.3:3.1)/boardHandling(gear.board).drag*(1-sitBlend*.9),1-Math.exp(-dt*3.6));vz=lerp(vz,pdir[1]/n*(boost?5.3:3.1)/boardHandling(gear.board).drag*(1-sitBlend*.9)-cl(push*1.8,0,2.4),1-Math.exp(-dt*3.6));if(dive>0){vx=lerp(vx,Math.cos(diveHeading)*2.8,dt*4);vz=lerp(vz,-Math.sin(diveHeading)*2.8,dt*4);}if(pressed.has('KeyC')){if(dive<=0){dive=1.2;diveHeading=heading;say('DUCK DIVE');waterFX('dive')}}if(z<shoreLine(x)+.6&&b<0&&dive<=0){phase='beach';vx=vz=0;say('DE VOLTA À AREIA');return;}if(pressed.has('Space')&&dive<=0){wid=nearest(x,z);let q=z-center(wid,x);if(q> -10.5&&q<1.8&&amp(wid,x)>.85&&z-shoreLine(x)>8){phase='ride';sitBlend=0;sitWanted=false;dir=a<0?-1:1;stand=0;oldQ=q;rideBalance=1;tubeTimer=0;vx=dir*6;vz=-3.3;say('TAKE OFF')}else say('POSICIONE-SE NA ONDA')}}else if(phase==='ride'){stand=Math.min(1,stand+dt*1.65);if(a&&air<=0&&trickClock<.25)dir=a>0?1:-1;if(pressed.has('KeyX')&&turn===0&&air===0&&Math.abs(vx)>4){dir*=-1;turn=1;trickClock=.85;trickName='cutback';score+=150;say('CUTBACK +150')}let q=z-center(wid,x),height=amp(wid,x),curl=peel(wid,x),crouch=keys.has('KeyC');rideQ=q;
const board=boardHandling(gear.board);
let faceSlope=(H(x,z+.3)-H(x,z-.3))/.6;
let descent=cl(-faceSlope*(vz+3.3),-2,2);
let speed=(boost?12.2:8.0)*board.speed*riders[selectedRider].speed*cl(.90+height*.065+.095*descent,.72,1.36)*(crouch?.86:1)*(crouch&&b<0&&curl<=.35?.78:1);
vx=lerp(vx,dir*speed,1-Math.exp(-dt*(air>0?.25:trickClock>0?2.2:4)));
const section=barrelSection(wid,x,t,mode==='tube');
const tubeAssist=crouch&&section.curl>.32&&height>1.8&&q>-7.5&&q<.2;
const tubeTarget=-section.reach*.70;
let vertical=tubeAssist?cl((tubeTarget-q)*2.7+b*2.45,-4.4,4.4):b*4.8*board.response;
if(!b&&!tubeAssist)vertical=cl((-4.3-q)*.70,-2.2,2.2);
if(air<=0&&turn===0&&Math.abs(vx)>3){if(pressed.has('KeyF')&&q>-4.6&&q<1.5){trickName='reentry';trickClock=.95;turn=1.1;air=.02;vy=3.9;vertical=-3.2;waterFX('splash');say('RE-ENTRY');}else if(pressed.has('KeyE')&&q>-4.8&&q<1.2){trickName='snap';trickClock=.72;turn=.9;vertical=-4.2;score+=180;say('SNAP +180')}else if(pressed.has('KeyQ')&&q>-3.5&&q<1.6){trickName='floater';trickClock=.85;turn=1.15;air=.03;vy=3.3;say('FLOATER')}}
if(boost&&b&&turn===0&&air<=0){trickName='pump';trickClock=.70;turn=.80;score+=35;say('PUMP +35');}if(trickName==='snap'&&trickClock>0)vertical=lerp(vertical,-3.6,cl(trickClock/.72,0,1));
lean=lerp(lean,cl(vertical/5+dir*(trickClock>0?.30:0),-1,1),1-Math.exp(-dt*8));vz=lerp(vz,-3.3+vertical,1-Math.exp(-dt*5));if(pressed.has('Space')&&!air&&q>-6.7&&q<1.5){air=.02;vy=5.8*riders[selectedRider].air;spin=0;trickName='aerial';trickClock=.90;say('AERIAL')}if(air>0){if(keys.has('KeyF')&&trickName==='aerial'){trickName='grab';trickClock=.95;}vy-=9.8*dt;air+=vy*dt;spin+=a*dt*5.6;if(air<=0){
 air=0;
 const landing=Math.abs(Math.atan2(Math.sin(spin),Math.cos(spin)));
 const reverse=landing>PI-.36&&Math.abs(spin)>2.6&&rideBalance>.40;
 if(landing>1.15&&!reverse){
   wipeout();
 }else{
   const rotation=Math.abs(spin)>5.0&&!reverse;
   if(reverse)dir*=-1;
   const move=reverse?'AIR REVERSE':rotation?'360':trickName==='reentry'?'RE-ENTRY':trickName==='grab'?'RAIL GRAB':trickName==='floater'?'FLOATER':'AÉREO LIMPO';
   const bonus=reverse?420:rotation?650:trickName==='reentry'?260:trickName==='grab'?350:trickName==='floater'?170:200;
   score+=bonus;
   waterFX('splash');
   say(move+' +'+bonus);
 }
 spin=0}}if(phase==='ride'&&(q<-11||q>3||amp(wid,x)<.5||pressed.has('KeyZ'))){phase='paddle';sitBlend=0;sitWanted=false;tubeInside=false;tubeTimer=0;stand=0;air=vy=spin=0;say('REME PARA OUTRA ONDA')}else if(phase==='ride'){score+=dt*12;const clearance=tubeClearance(wid,x,z);
let inside=clearance>(crouch?1.08:1.58)&&Math.abs(vx)>3.4&&air===0;if(inside){if(!tubeInside){tubeInside=true;tubeTimer=0;say('DENTRO DO TUBO • CONTROLE A LINHA')}tubeTimer+=dt;tubeBest=Math.max(tubeBest,tubeTimer);score+=dt*95;}else if(tubeInside){if(clearance>0&&clearance<.75&&q> -section.reach*.9){wipeout();}
else if(tubeTimer>.65&&q>-8&&q<1.5){let bonus=Math.round(tubeTimer*180);score+=bonus;say('SAÍDA DO TUBO +'+bonus)}tubeTimer=0;tubeInside=false;}if(oldQ<-6.3&&q>=-6.3&&b>0){score+=90;trickName='cutback';trickClock=.40;waterFX('splash');say('BOTTOM TURN +90')}if(oldQ<-1.5&&q>=-1.5&&b>0&&turn===0){score+=125;turn=.8;trickName='snap';trickClock=.60;waterFX('splash');say('TOP TURN +125')}oldQ=q;rideBalance=cl(rideBalance+dt*((q>1||q<-9.2)?-.6:.28)-Math.abs(vz+3.3)*dt*.022/(board.stability*riders[selectedRider].support),0,1);if(rideBalance===0){wipeout()}}}x=cl(x+vx*dt,-145,145);z=cl(z+vz*dt,shoreLine(x)-.3,80);if(phase==='ride'&&!air){let prev=wake[0];if(!prev||Math.hypot(prev.x-x,prev.z-z)>.27)wake.unshift({x:x-Math.cos(heading)*.9,z:z+Math.sin(heading)*.9,age:0});}if(wake.length>45)wake.length=45;if(Math.hypot(vx,vz)>.2){let a=-Math.atan2(vz+(phase==='ride'?3.3:0),vx);heading+=Math.atan2(Math.sin(a-heading),Math.cos(a-heading))*(1-Math.exp(-dt*6))}}
const sandalColors=[[.10,.10,.09],[.11,.12,.11],[.80,.79,.69],[.30,.39,.23],[.11,.13,.09],[.32,.20,.11],[.09,.10,.10],[.13,.19,.29]];
function drawSandal(matrix,id){
 if(!id)return;
 const point=(x,y,z)=>avTransform(matrix,[x,y,z]);
 object([0,0,0],[1,1,1],sandalColors[id],6,0,mul(matrix,model([0,.008,0],[.129,.012,.053])),ball);
 const strap=id===2?[.12,.32,.58]:id===4?[.78,.60,.16]:id===3?[.20,.25,.15]:[.29,.25,.17];
 for(const side of [-1,1]){
   segment(point(.073,.032,0),point(.039,.051,side*.022),.007,strap,6);
   segment(point(.039,.051,side*.022),point(-.028,.018,side*.049),.007,strap,6);
 }
}
function flipFlop(p,yaw,id=gear.shoe){drawSandal(avatarRoot(p,yaw),id);}
const avAdd=(a,b)=>a.map((v,i)=>v+b[i]),avMul=(a,k)=>a.map(v=>v*k),avMix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function avUnit(a){let d=Math.hypot(...a);return d>1e-7?a.map(v=>v/d):[0,1,0]}
const A=(a,b,c)=>[a,b,c];
function kneeIK(hip,ankle,pole,lenA=.425,lenB=.418){
 let d=sub(ankle,hip),dist=cl(Math.hypot(...d),.08,lenA+lenB-.004),axis=avUnit(d),bend=sub(pole,avMul(axis,dot(pole,axis)));
 if(Math.hypot(...bend)<.001)bend=[1,0,0];bend=avUnit(bend);
 let along=(lenA*lenA-lenB*lenB+dist*dist)/(2*dist),height=Math.sqrt(Math.max(.0001,lenA*lenA-along*along));
 return avAdd(hip,avAdd(avMul(axis,along),avMul(bend,height)));
}
function standingPose(walking,manualSpeed=null,manualCycle=null){
 let sp=manualSpeed===null?(walking?Math.hypot(vx,vz):0):manualSpeed,move=cl(sp/1.8,0,1),run=sm(2.4,4.2,sp),cycle=manualCycle===null?walkCycle:manualCycle,breathe=Math.sin(t*2.1)*.007;
 let bob=(1-Math.cos(cycle*2))*.010*move+Math.abs(Math.sin(cycle))*.024*run,shift=Math.sin(cycle)*.020*move+Math.sin(t*.8)*.012*(1-move);
 let hip=A(-.018,.925+bob-run*.04,shift),chest=A(.012+run*.12,1.265+bob+breathe-run*.065,-shift*.30),neck=A(.016+run*.14,1.477+bob+breathe-run*.065,-shift*.38),head=A(.023+run*.15,1.632+bob+breathe-run*.055,-shift*.40),limbs=[];
 for(let k of [-1,1]){
  let u=((cycle/(2*PI)+(k===1?.5:0))%1+1)%1,stance=lerp(.61,.45,run),stride=(.27+.16*run)*move,footX,raise;
  if(u<stance){footX=lerp(stride,-stride,u/stance);raise=0;}else{let v=(u-stance)/(1-stance);footX=lerp(-stride,stride,sm(0,1,v));raise=Math.sin(v*PI)*(.075+.145*run)*move;}
  let h=A(hip[0],hip[1]-.025,k*.102+shift),ank=A(footX,.102+raise,k*.108),kn=kneeIK(h,ank,A(1,.04,k*.06),.429,.456);
  let swing=Math.sin(cycle+(k===1?PI:0))*move,sh=A(chest[0],1.411+bob+breathe-run*.055,k*.202-shift*.3),el=A(.015-swing*(.14+.10*run),1.16+bob+run*.045,k*.238),hand=A(.025-swing*(.23+.10*run),.94+bob+run*.18,k*.228);
  limbs.push({k,hip:h,knee:kn,ankle:ank,toe:A(footX+.108,.047+raise,k*.105),shoulder:sh,elbow:el,hand});
 }
 return{hip,chest,neck,head,limbs,front:A(1,0,0),up:A(0,1,0),side:A(0,0,1)};
}
const paddleKeys=[[0,.83,.18,.25,.60,.28,.22],[.18,.70,.015,.34,.54,.15,.29],[.42,.19,-.015,.39,.33,.10,.30],[.61,-.13,.075,.34,.08,.17,.26],[.80,.22,.39,.38,.24,.43,.29],[1,.83,.18,.25,.60,.28,.22]];
function paddleArm(cycle,k,move){let u=((cycle+(k===1?.5:0))%1+1)%1,j=0;while(j<paddleKeys.length-2&&u>paddleKeys[j+1][0])j++;let a=paddleKeys[j],b=paddleKeys[j+1],f=sm(a[0],b[0],u),p=a.map((v,i)=>lerp(v,b[i],f));return{hand:A(lerp(.47,p[1],move),lerp(.15,p[2],move),k*lerp(.26,p[3],move)),elbow:A(lerp(.40,p[4],move),lerp(.23,p[5],move),k*lerp(.22,p[6],move))}}
function blendRiderPose(a,b,u){let q={};for(let k of ['hip','chest','neck','head'])q[k]=avMix(a[k],b[k],u);q.front=avUnit(avMix(a.front,b.front,u));q.up=avUnit(avMix(a.up,b.up,u));q.side=avUnit(cross(q.front,q.up));q.limbs=a.limbs.map((l,i)=>{let v={k:l.k};for(let k of ['hip','knee','ankle','toe','shoulder','elbow','hand'])v[k]=avMix(l[k],b.limbs[i][k],u);return v});return q;}
function sittingRiderPose(){let q={hip:A(-.07,.28,0),chest:A(-.035,.60,0),neck:A(.005,.78,0),head:A(.04,.92,0),front:A(1,0,0),up:A(0,1,0),side:A(0,0,1),limbs:[]};for(let k of [-1,1]){q.limbs.push({k,hip:A(-.07,.25,k*.10),knee:A(.23,.08,k*.36),ankle:A(.05,-.28,k*.44),toe:A(.15,-.32,k*.44),shoulder:A(-.025,.73,k*.19),elbow:A(.10,.48,k*.31),hand:A(.24,.25,k*.30)})}return q;}
function waterPose(skim=false){let standB=skim?1:phase==='ride'?sm(.04,.98,stand):0,carve=skim?cl(vz/5,-1,1):lean,squat=.06+.12*Math.abs(carve)+(keys.has('KeyC')?.19:0)+(air>0?.16:0),paddleSpeed=cl(Math.hypot(vx,vz)/2.4,0,1),sideSign=1;
let upright={hip:A(0,.83-squat,.025),chest:A(.08,1.15-squat,.04+carve*.075),neck:A(.105,1.34-squat,.04+carve*.10),head:A(.14,1.50-squat,.04+carve*.10),limbs:[]};
for(let k of [-1,1]){upright.limbs.push({k,hip:A(0,.805-squat,k*.10),knee:A(.16,.43-squat*.35,k*.25),ankle:A(-.045,.10,k*.38),toe:A(.09,.064,k*.38),shoulder:A(.08,1.29-squat,k*.175),elbow:A(.09,1.06-squat,k*(.38+Math.abs(carve)*.04)),hand:A(.18,.98-squat+carve*k*.14,k*.55)})}
let rock=Math.sin(paddleCycle*PI*2)*.024*paddleSpeed;let prone={hip:A(-.24,.16,0),chest:A(.20,.24+Math.abs(rock),rock),neck:A(.39,.32+Math.abs(rock),rock),head:A(.53,.40+Math.abs(rock),rock),limbs:[]};
for(let k of [-1,1]){let arm=paddleArm(paddleCycle,k,paddleSpeed);prone.limbs.push({k,hip:A(-.28,.20,k*.09),knee:A(-.67,.17,k*.095),ankle:A(-1.02,.14,k*.10),toe:A(-1.13,.12,k*.10),shoulder:A(.30,.26,k*.195+rock),elbow:arm.elbow,hand:arm.hand})}
const rot=a=>A(-a[2]*sideSign,a[1],a[0]*sideSign),blend=(a,b)=>avMix(a,rot(b),standB);let q={};for(let k of ['hip','chest','neck','head'])q[k]=blend(prone[k],upright[k]);q.limbs=prone.limbs.map((l,i)=>{let out={k:l.k};for(let k of ['hip','knee','ankle','toe','shoulder','elbow','hand'])out[k]=blend(l[k],upright.limbs[i][k]);if(phase==='ride'&&stand<.90){
 const press=sm(.03,.18,stand)*(1-sm(.48,.65,stand));
 const tuck=sm(.21,.39,stand)*(1-sm(.66,.83,stand));
 const plant=sm(l.k<0?.46:.55,l.k<0?.68:.81,stand);
 const support=A(.34,.066,l.k*.22);
 out.hand=avMix(out.hand,support,press);
 out.elbow=avMix(out.elbow,A(.21,.32,l.k*.265),press);
 out.knee=avMix(out.knee,A(-.14,.32,l.k*.15),tuck);
 out.ankle=avMix(avMix(out.ankle,A(-.38,.121,l.k*.16),tuck),rot(upright.limbs[i].ankle),plant);
 out.toe=avMix(avMix(out.toe,A(-.25,.068,l.k*.15),tuck),rot(upright.limbs[i].toe),plant);
}
return out});if(phase==='ride'){let push=sm(.06,.23,stand)*(1-sm(.42,.69,stand));q.chest[1]+=.13*push;q.neck[1]+=.14*push;q.head[1]+=.14*push;}q.front=avUnit(avMix(A(0,-1,.04),A(0,0,1),standB));q.up=avUnit(avMix(A(1,.21,0),A(0,1,0),standB));q.side=avUnit(cross(q.front,q.up));if(standB>.85){let pulse=Math.sin(t*3.6)*.018,twist=trickClock>0?Math.sin(PI*cl(trickClock/.85,0,1))*.22:0;q.hip[0]+=carve*.06;q.chest[0]+=carve*.15;q.neck[0]+=carve*.18;q.head[0]+=carve*.20;q.chest[1]+=pulse;
q.look=[dir*.65,-.03,.76];
const weight=cl(carve+dir*twist*.9,-1,1);
q.hip[0]+=weight*.07;
q.hip[1]-=Math.abs(weight)*.035;
q.chest[2]-=weight*.035;let lead=q.limbs[dir>0?0:1],trail=q.limbs[dir>0?1:0];lead.hand[0]+=.10*dir;lead.hand[1]+=.10+carve*.08;lead.elbow[1]+=.06;trail.hand[1]-=.055;trail.hand[0]-=.07*dir;if(trickName==='cutback'||trickName==='snap')for(let l of q.limbs){l.elbow[0]+=l.k*twist;l.hand[0]+=l.k*twist*1.8;l.hand[1]+=l.k*twist*.6;}if(tubeInside||keys.has('KeyC'))for(let l of q.limbs){l.hand[1]-=.16;l.hand[0]+=l.k*.06;l.elbow[1]-=.10;}}if(standB>.9){for(let l of q.limbs)l.knee=kneeIK(l.hip,l.ankle,A(0,.03,1));}if(dive>0&&phase==='paddle'){let u=1-dive/1.2,press=sm(0,.25,u)*(1-sm(.72,1.,u)),kick=sm(.22,.52,u)*(1-sm(.68,1.,u));q.chest[1]+=.17*press;q.neck[1]+=.15*press;q.head[1]+=.12*press;for(let l of q.limbs){l.hand=avMix(l.hand,A(.50,.065,l.k*.20),press);l.elbow=avMix(l.elbow,A(.33,.27,l.k*.27),press);l.ankle[1]+=kick*(l.k===1?.31:.10);l.knee[1]+=kick*.14;l.toe[1]+=kick*(l.k===1?.32:.11);}}if(trickClock>0&&standB>.7){let u=Math.sin(PI*cl(trickClock/.95,0,1));if(trickName==='grab'||trickName==='reentry'){let l=q.limbs[1];l.hand=avMix(l.hand,A(.22,.16,.05),u*.78);l.elbow=avMix(l.elbow,A(.18,.45,.24),u*.72);}if(trickName==='pump'){q.hip[1]-=.10*u;q.chest[1]-=.12*u;}}if(phase==='ride'&&standB>.91&&air>.06){
  const tuck=sm(.09,.49,air);
  q.hip[1]-=.105*tuck;
  q.chest[1]-=.04*tuck;
  for(const limb of q.limbs){
    limb.knee[1]+=.12*tuck;
    if(trickName==='grab'&&limb.k===1)limb.hand=avMix(limb.hand,A(-.25,.066,.22),tuck*.90);
  }
}
if(phase==='wipe'){let tilt=Math.sin(wipeTimer*5)*.20;for(let l of q.limbs){l.hand[1]+=.10+tilt;l.hand[2]*=1.3;l.knee[1]+=.12*Math.sin(wipeTimer*4+l.k)}}if(!skim&&phase==='paddle'&&sitBlend>.005)q=blendRiderPose(q,sittingRiderPose(),sitBlend);return q}
function avatarRoot(origin,yaw,roll=0){let cs=Math.cos(yaw),sn=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);return [cs,0,-sn,0,-sn*sr,cr,-cs*sr,0,sn*cr,sr,cs*cr,0,...origin,1]}
function avTransform(m,p){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]}
const riderAsset={ready:false,parts:[],rig:null,status:'loading',failure:''};
const importedProgram=program(
  `layout(location=0)in vec3 p;
  layout(location=1)in vec3 n;
  layout(location=4)in vec3 uv;
  layout(location=5)in vec4 joints;
  layout(location=6)in vec4 weights;
  uniform mat4 VP,M;
  uniform float hairMotion,hairBase,windTime,boardshorts,waist,garment,expression;
  uniform vec3 jawPosition;
  uniform vec4 boneRows[204];
  out vec3 P,N,R;
  out vec2 UV;
  void main(){
    vec3 position=vec3(0.),normal=vec3(0.);
    for(int i=0;i<4;i++){
      float weight=weights[i];
      if(weight<=0.) continue;
      int j=int(joints[i])*3;
      vec4 x=boneRows[j],y=boneRows[j+1],z=boneRows[j+2];
      vec3 displaced=p+n*garment*.007;
      vec3 face=p-jawPosition;
      float lip=exp(-pow((face.y+.018)*61.,2.))*smoothstep(.053,.082,face.x);
      float corner=smoothstep(.011,.030,abs(face.z))*(1.-smoothstep(.033,.068,abs(face.z)));
      displaced.y+=lip*corner*expression*.009;
      float hem=boardshorts*(1.-smoothstep(waist-.34,waist-.05,p.y));
      displaced.y-=hem*.085;
      displaced.z+=sign(p.z)*hem*.019;
      float tip=smoothstep(0.,.27,hairBase+.14-p.y);
      displaced.z+=hairMotion*tip*sin(windTime*3.+p.x*27.+p.z*42.);
      displaced.x+=hairMotion*tip*sin(windTime*2.+p.z*26.)*.6;
      vec4 point=vec4(displaced,1.);
      position+=weight*vec3(dot(x,point),dot(y,point),dot(z,point));
      normal+=weight*vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n));
    }
    vec4 w=M*vec4(position,1.);
    P=w.xyz;N=normalize(mat3(M)*normal);R=p;UV=uv.xy;
    gl_Position=VP*w;
  }`,
  `in vec3 P,N,R;
  in vec2 UV;
  uniform vec3 eye,base,tint,shirt;
  uniform sampler2D albedo,surfCollectionTex;
  uniform float hasMap,kind,top,pattern,alphaCut,blink;
  out vec4 outC;
  ${common}
  vec3 printColor(vec2 uv,float id){
    vec2 tile=vec2(mod(id,8.),floor(id/8.));
    return texture(surfCollectionTex,(tile*256.+1.5+clamp(uv,0.,1.)*253.)/vec2(2048.,1024.)).rgb;
  }
  void main(){
    vec3 c=base;
    if(hasMap>.5){
      vec4 tex=texture(albedo,UV);
      if(tex.a<alphaCut) discard;
      c*=tex.rgb;
    }
    vec3 normal=normalize(N);
    if(!gl_FrontFacing) normal=-normal;
    if(kind==6.){
      c*=vec3(.83,.79,.72)*tint;
      c=mix(c,base*vec3(.47,.32,.23),blink*.82);
    }
    if(kind==1.) c*=tint*(.78+.28*noise(UV*vec2(23.,90.))+.046*sin(UV.y*178.+UV.x*143.));
    if(kind==5.){
      c*=tint*(.86+.18*noise(UV*140.));
      vec2 logo=vec2(R.z,(R.y-1.35)*.92);
      float arc=1.-smoothstep(.001,.006,abs(length(logo)-.087));
      float crest=(1.-smoothstep(.002,.013,abs(logo.y-sin(logo.x*36.)*.025)))*(1.-smoothstep(.055,.078,abs(logo.x)));
      float ink=(arc+crest)*smoothstep(.035,.11,abs(R.x));
      c=mix(c,vec3(.17,.30,.31)+.11*noise(UV*80.),clamp(ink,0.,.78));
    }
    if(kind==2.){
      c*=tint;
      if(pattern>=0.) c=mix(c,printColor(fract(UV*1.12),pattern),.81);
      float seam=1.-smoothstep(.005,.012,abs(abs(R.z)-.195));
      float stitch=step(.36,fract(R.y*96.));
      c*=.94+.09*noise(UV*190.);
      c=mix(c,vec3(.83,.74,.57),seam*.27*stitch);
    }
    if(kind==4.){
      c=shirt*(.88+.13*noise(R.yz*125.)+.045*sin(R.z*43.+sin(R.y*18.)*2.1));
      if(top>=9.) c=mix(c,printColor(vec2(.5+R.z*2.,(1.48-R.y)*2.),mod(top-9.,8.)),.74);
      float hem=1.-smoothstep(.009,.025,abs(R.y-1.005));
      c*=1.-hem*.20;
    }
    float light=.52+.46*max(dot(normal,normalize(vec3(.55,.8,-.35))),0.);
    light+=.10*max(dot(normal,normalize(vec3(-.8,.25,.45))),0.);
    outC=vec4(haze(c*light,P,eye),1.);
  }`);

function canonicalBone(name){return String(name||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^mixamorig[0-9]*/,'');}
function riderBoneId(name){
 const v=canonicalBone(name);
 if(v==='lefteye')return 65;
 if(v==='righteye')return 66;
 if(v==='jaw')return 67;
 const side=v.startsWith('left')?-1:v.startsWith('right')?1:0,k=side===-1?8:32,leg=side===-1?55:60,n=side?v.replace(/^(left|right)/,''):v;
 if(!side){return ({hips:1,spine:2,spine1:3,spine2:4,neck:5,head:6,headtopend:-1})[n]??-1;}
 if(n==='shoulder')return k-1;if(n==='arm'||n==='upperarm')return k;if(n==='forearm'||n==='lowerarm')return k+1;if(n==='hand')return k+2;
 if(n==='upleg'||n==='upperleg')return leg;if(n==='leg'||n==='lowerleg')return leg+1;if(n==='foot')return leg+2;if(n==='toebase')return leg+3;if(n==='toeend')return leg+4;
 let f=n.match(/hand(index|middle|pinky|ring|thumb)([1-4])/);
 if(f){let base={index:3,middle:7,pinky:11,ring:15,thumb:19}[f[1]];return k+base+Number(f[2])-1;}return -1;
}
function riderPartKind(o){let parts=[],v=o;while(v){parts.push(v.name||'');v=v.parent;}let mat=o.material?.name||'',s=(parts.join(' ')+' '+mat).toLowerCase();if(/surfboard|surf_board|surf board|prop[_ -]|traction|fin[_ -]/.test(s)&&!/shorts|bottoms/.test(s))return -1;if(/hair/.test(mat.toLowerCase()))return 1;if(/shorts fabric/i.test(mat))return 2;if(/oversized tee|tee rib|tank top|singlet/i.test(mat))return 5;if(/^eyes$/i.test(mat))return 6;if(/^skin$/i.test(mat))return 0;if(/^skin details$/i.test(mat))return 7;return 3;}
function riderTexture(mat){
 let m=mat?.map,im=m?.image;if(!im)return null;
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 try{let src=im;if(typeof document.createElement==='function'){const cv=document.createElement('canvas'),w=Math.max(1,im.width||im.naturalWidth||512),h=Math.max(1,im.height||im.naturalHeight||512),scale=Math.min(1,512/Math.max(w,h));cv.width=Math.max(1,Math.round(w*scale));cv.height=Math.max(1,Math.round(h*scale));let ctx=cv.getContext('2d');if(ctx){ctx.drawImage(im,0,0,cv.width,cv.height);src=cv;}}
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);return tex;
 }catch(e){gl.deleteTexture(tex);return null;}
}

function clothField(p,rest,style){
 let hip=rest.get(1)[1],neck=rest.get(5)?.[1]||hip+.54,shoulder=rest.get(32)||[0,neck-.06,.20],elbow=rest.get(33)||[0,neck-.06,.46];
 let z=Math.abs(p[2]),y=p[1],half=Math.abs(shoulder[2]),armLen=Math.abs(elbow[2]-shoulder[2]);
 let hem=hip+.015,collar=neck-.055+.065*sm(.065,half*.9,z);
 let body=Math.min(y-hem,collar-y,half+.045-z);
 if(style===0)return body;
 let sleeveEnd=half+armLen*(style===2?1.72:.43);
 let upper=shoulder[1]+.10,lower=shoulder[1]-.14;
 let sleeve=Math.min(z-half*.70,sleeveEnd-z,y-lower,upper-y);
 return Math.max(body,sleeve);
}
function buildClothData(part,rest,style){
 let p=[],n=[],uv=[],joints=[],weights=[],ix=[];
 const at=i=>{let v={p:Array.from(part.p.slice(i*3,i*3+3)),n:Array.from(part.n.slice(i*3,i*3+3)),w:new Map()};for(let k=0;k<4;k++){let id=part.joints[i*4+k],w=part.weights[i*4+k];if(w>0)v.w.set(id,(v.w.get(id)||0)+w);}v.f=clothField(v.p,rest,style);return v;};
 function mix(a,b){let u=cl(a.f/(a.f-b.f),0,1),w=new Map();for(let [id,v] of a.w)w.set(id,v*(1-u));for(let [id,v] of b.w)w.set(id,(w.get(id)||0)+v*u);return {p:avMix(a.p,b.p,u),n:avUnit(avMix(a.n,b.n,u)),w,f:0};}
 function emit(v){let id=p.length/3,y=v.p[1],z=Math.abs(v.p[2]),hip=rest.get(1)[1],flare=1-sm(hip+.015,hip+.19,y),amount=.019+.018*flare+.005*Math.sin(y*37+z*27);
  p.push(...avAdd(v.p,avMul(v.n,amount)));n.push(...v.n);uv.push(v.p[2]*1.5,y,0);
  let top=[...v.w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((a,b)=>a+b[1],0)||1;
  for(let k=0;k<4;k++){joints.push(top[k]?.[0]||1);weights.push(top[k]?top[k][1]/sum:0);}return id;}
 for(let i=0;i<part.ix.length;i+=3){let tri=[at(part.ix[i]),at(part.ix[i+1]),at(part.ix[i+2])];if(tri.every(v=>v.f<0))continue;
  let poly=[];for(let k=0;k<3;k++){let a=tri[k],b=tri[(k+1)%3];if(a.f>=0)poly.push(a);if((a.f>=0)!==(b.f>=0))poly.push(mix(a,b));}
  if(poly.length<3)continue;let start=poly.map(emit);for(let j=1;j<start.length-1;j++)ix.push(start[0],start[j],start[j+1]);}
 return {p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),joints:new Uint16Array(joints),weights:new Float32Array(weights),ix:new Uint32Array(ix)};
}
function uploadRiderMesh(data, handles) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const attributes = [[0,3,data.p],[1,3,data.n],[4,3,data.uv],[5,4,data.joints],[6,4,data.weights]];
  const buffers = handles || attributes.map(() => gl.createBuffer());
  for (const [i, [location, size, array]] of attributes.entries()) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    if (!handles) gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,size,array instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.FLOAT,false,0,0);
  }
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.ix,gl.STATIC_DRAW);
  return {vao, buffers, count:data.ix.length};
}

function prepareImportedRider(THREE,asset,style){
 const roots=style===1;
 const scene=asset.scene;scene.updateMatrixWorld(true);
 const sourceMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position&&riderPartKind(o)>=0&&riderPartKind(o)!==1)sourceMeshes.push(o)});
 if(!sourceMeshes.length)throw Error('No rider geometry');
 const bbox=new THREE.Box3();for(let o of sourceMeshes.filter(mesh => riderPartKind(mesh) === 0)){o.geometry.computeBoundingBox();bbox.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
 let h=bbox.max.y-bbox.min.y;if(!Number.isFinite(h)||h<.1)throw Error('Invalid rider height');
 const scale=1.80/h,midX=(bbox.max.x+bbox.min.x)*.5,midZ=(bbox.max.z+bbox.min.z)*.5;
 const cv=v=>[(v.z-midZ)*scale,(v.y-bbox.min.y)*scale,-(v.x-midX)*scale],cn=v=>[v.z,v.y,-v.x];
 let rest=new Map(),bind=new Map(),nativeBones=new Map(),parts=[],count=0;
 const shared = new Map();
 for(let o of sourceMeshes){let geo=o.geometry,attrs=geo.attributes,pos=attrs.position,normal=attrs.normal,uv=attrs.uv,skinI=attrs.skinIndex,skinW=attrs.skinWeight,kind=riderPartKind(o),mat=o.material;if(Array.isArray(mat))mat=mat[0];
  let data = shared.get(pos);
  if (!data) {
  let p=new Float32Array(pos.count*3),n=new Float32Array(p.length),texUV=new Float32Array(p.length),joints=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4),bones=o.skeleton?.bones||[],v=new THREE.Vector3(),N=new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
  if(bones.length){for(let b of bones){let id=riderBoneId(b.name);if(id>=0&&!rest.has(id)){rest.set(id,cv(b.getWorldPosition(new THREE.Vector3())));bind.set(id,b.matrixWorld.clone().invert());nativeBones.set(id,b);}}}
  let fallback=kind===1?6:kind===3?4:kind===2?1:3,anc=o.parent;while(anc){let id=riderBoneId(anc.name);if(id>=0){fallback=id;break;}anc=anc.parent;}
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);p.set(cv(v),i*3);if(normal)v.fromBufferAttribute(normal,i).applyMatrix3(N).normalize();else v.set(0,1,0);n.set(cn(v),i*3);texUV.set([uv?uv.getX(i):0,uv?uv.getY(i):0,0],i*3);
   let sum=0;for(let k=0;k<4;k++){let bone=skinI&&skinW?bones[(k===0?skinI.getX(i):k===1?skinI.getY(i):k===2?skinI.getZ(i):skinI.getW(i))]:null,id=bone?riderBoneId(bone.name):fallback,w=skinI&&skinW?(k===0?skinW.getX(i):k===1?skinW.getY(i):k===2?skinW.getZ(i):skinW.getW(i)):(k===0?1:0);while(id<0&&bone?.parent){bone=bone.parent;id=riderBoneId(bone.name)}joints[i*4+k]=id<0?fallback:id;weights[i*4+k]=w;sum+=w;}if(sum<.001){weights[i*4]=1;sum=1;}for(let k=0;k<4;k++)weights[i*4+k]/=sum;}
  data = {p,n,uv:texUV,joints,weights};
  shared.set(pos,data);
  count+=pos.count;
  }
  const ix=geo.index?Uint32Array.from(geo.index.array):Uint32Array.from({length:pos.count},(_,i)=>i);
  const geometry=uploadRiderMesh({...data,ix},data.buffers);
  data.buffers=geometry.buffers;
  let color=mat?.color?mat.color.clone().convertLinearToSRGB().toArray():kind===1?[.57,.40,.20]:kind===2?[.13,.55,.56]:[.77,.53,.37];
  parts.push({...data,...geometry,ix,kind,color,alphaCut:mat?.alphaTest>0?mat.alphaTest:mat?.transparent?.30:.005,tex:riderTexture(mat)});
 }
 if(!rest.has(1)||!rest.has(6)||!rest.has(8)||!rest.has(32)||!rest.has(55)||!rest.has(60))throw Error('Incompatible skeleton');
 // Rest head joint is below the head centre in many rigs. Preserve its offset.
 // Preserve source GLB head pivot exactly; never substitute another character's head centre.
 let garments=[];for(let part of parts){if(part.kind!==0)continue;for(let variant=0;variant<3;variant++){let data=buildClothData(part,rest,variant);if(data.ix.length)garments.push({...uploadRiderMesh(data),kind:4,variant,color:[1,1,1],tex:null});}}const C=new THREE.Matrix4().set(0,0,scale,-midZ*scale,0,scale,0,-bbox.min.y*scale,-scale,0,0,midX*scale,0,0,0,1);const head=rest.get(6);
 const hair=roots?dreadlocks(head):wavyHair(head,style===2);
 const color=roots?[.18,.125,.087]:style===2?[.59,.438,.238]:[.37,.262,.154];
 parts.push({...uploadRiderMesh(hair),kind:1,color,tex:null});
 return {roots,parts:parts.concat(garments),rest,vertices:count,garments:garments.length,bind,nativeBones,C,CI:C.clone().invert(),THREE,scene};
}
// Retarget the desired game pose to the imported rig using rigid, hierarchical
// transforms. Each joint retains its own bind position and every segment retains
// its measured length. The end effector is solved before choosing the rotation.
function riderRotate(m,v){return [m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]}
function riderPoint(m,v){return avAdd(riderRotate(m,v),m.slice(9,12))}
function riderTransform(cols,from,to){let m=cols.flat();return [...m,...sub(to,riderRotate(m,from))]}
function riderSwing(v,from,to){
 let a=avUnit(from),b=avUnit(to);if(Math.hypot(...a)<.1||Math.hypot(...b)<.1)return v;
 let c=cl(dot(a,b),-1,1),axis=cross(a,b),sn=Math.hypot(...axis);
 if(sn<1e-6){if(c>0)return v;axis=avUnit(cross(a,Math.abs(a[1])<.85?[0,1,0]:[0,0,1]));return sub(avMul(axis,2*dot(axis,v)),v);}
 axis=avMul(axis,1/sn);return avAdd(avAdd(avMul(v,c),avMul(cross(axis,v),sn)),avMul(axis,dot(axis,v)*(1-c)));
}
function riderIK(a,target,pole,L1,L2){
 let d=sub(target,a),u=avUnit(d);if(Math.hypot(...u)<.1)u=[0,-1,0];
 let len=cl(Math.hypot(...d),Math.abs(L1-L2)+.0005,L1+L2-.0005);
 let bend=sub(sub(pole,a),avMul(u,dot(sub(pole,a),u)));if(Math.hypot(...bend)<.001)bend=cross(u,Math.abs(u[2])<.85?[0,0,1]:[0,1,0]);
 bend=avUnit(bend);
 let along=(L1*L1-L2*L2+len*len)/(2*len),height=Math.sqrt(Math.max(0,L1*L1-along*along));
 return {joint:avAdd(a,avAdd(avMul(u,along),avMul(bend,height))),end:avAdd(a,avMul(u,len))};
}
function importedMatrices(q,rest,native=null){
 let mats=[],pos=id=>rest.get(id);
 let F=avUnit(q.front),U0=avUnit(q.up),S=avUnit(cross(F,U0));if(Math.hypot(...S)<.1){F=[1,0,0];S=[0,0,1];}let U=avUnit(cross(S,F));
 const rootCols=[F,U,S];
 mats[1]=riderTransform(rootCols,pos(1),q.hip);mats[0]=mats[1];
 const joint=(id,parent,next,target)=>{
   if(!pos(id)){mats[id]=mats[parent];return null;}
   let pm=mats[parent],at=riderPoint(pm,pos(id)),cols=[pm.slice(0,3),pm.slice(3,6),pm.slice(6,9)];
   if(pos(next)&&target){let a=riderRotate(pm,sub(pos(next),pos(id))),b=sub(target,at);cols=cols.map(v=>riderSwing(v,a,b));}
   mats[id]=riderTransform(cols,pos(id),at);return at;
 };
 // Whole torso follows the surf stance, with a small natural spine lean,
 // not independent positions for unrelated shoulder and head pivots.
 for(let i=2;i<=5;i++){let target=i===2?avMix(q.hip,q.chest,.64):i===3?q.chest:i===4?q.neck:q.head;joint(i,i-1,i+1,target);}
 if(pos(6)){let at=riderPoint(mats[5],pos(6)),headF=F,headU=U;
  if(state==='play'&&['paddle','mount','swim'].includes(phase)){headF=[1,0,0];headU=[0,1,0];}
  else if(q.look){headF=avUnit(q.look);headU=[0,1,0];}
  let headS=avUnit(cross(headF,headU));headU=avUnit(cross(headS,headF));mats[6]=riderTransform([headF,headU,headS],pos(6),at);
 }else mats[6]=mats[5];
 if(native){for(let id=0;id<=6;id++)if(native[id])mats[id]=native[id];}
 const ends={};
 for(let l of q.limbs){
  let k=l.k===-1?8:32,leg=l.k===-1?55:60;
  if(native&&(l.k===-1||state==='homeExplore'||q.freeHands)){for(let j=k-1;j<=k+22;j++)mats[j]=native[j]||native[k+2]||mats[4];for(let j=leg;j<=leg+4;j++)mats[j]=native[j]||native[leg+2]||mats[1];ends[l.k]={hand:pos(k+2)?riderPoint(mats[k+2],pos(k+2)):null,foot:pos(leg+2)?riderPoint(mats[leg+2],pos(leg+2)):null};continue;}
  let upperParent=pos(k-1)?k-1:4;if(pos(k-1))joint(k-1,4,k,l.shoulder);else mats[k-1]=mats[4];
  const chain=(i,parent,want,pole,terminal)=>{
   if(!pos(i)||!pos(i+1)||!pos(i+2)){for(let j=i;j<i+4;j++)mats[j]=mats[parent];return null;}
   let a=riderPoint(mats[parent],pos(i)),L1=Math.hypot(...sub(pos(i+1),pos(i))),L2=Math.hypot(...sub(pos(i+2),pos(i+1)));
   if(L1<.001||L2<.001){for(let j=i;j<i+4;j++)mats[j]=mats[parent];return null;}
   let ik=riderIK(a,want,pole,L1,L2);joint(i,parent,i+1,ik.joint);joint(i+1,i,i+2,ik.end);
   let actual=riderPoint(mats[i+1],pos(i+2));
   if(pos(i+3)&&terminal){let d=sub(terminal,want),target=avAdd(actual,d);joint(i+2,i+1,i+3,target);}
   else joint(i+2,i+1,-1,null);
   return actual;
  };
  let carry=state==='home'||state==='walk'||phase==='beach'||phase==='skimMount';
  let handEnd=avAdd(l.hand,avMul(avUnit(sub(l.hand,l.elbow)),.13));
  if(carry&&l.k===1)handEnd=avAdd(l.hand,l.gripAxis||[.03,-.09,-.035]);
  let hand=chain(k,upperParent,l.hand,l.elbow,handEnd);
  // Finger bones inherit the hand rotation instead of pivots from the old rig.
  for(let j=k+3;j<=k+22;j++)mats[j]=mats[k+2]||mats[k+1]||mats[4];
  if(l.gripAxis){
    for(let digit=0;digit<5;digit++){
      const base=k+3+digit*4;
      let parent=k+2;
      for(let offset=0;offset<3;offset++){
        const index=base+offset;
        if(!pos(index)||!pos(index+1))continue;
        const cursor=riderPoint(mats[parent],pos(index));
        const tangent=riderRotate(mats[parent],sub(pos(index+1),pos(index)));
        const inward=avUnit([.12,-.12,-.98]);
        const flex=avAdd(avMul(avUnit(tangent),digit===4?1.28:1),avMul(inward,offset===0?.37:.65));
        const cols=[mats[parent].slice(0,3),mats[parent].slice(3,6),mats[parent].slice(6,9)];
        mats[index]=riderTransform(cols.map(v=>riderSwing(v,tangent,flex)),pos(index),cursor);
        parent=index;
      }
      mats[base+3]=mats[parent];
    }
  }
  let foot=chain(leg,1,l.ankle,l.knee,l.toe);
  mats[leg+3]=mats[leg+2]||mats[1];mats[leg+4]=mats[leg+2]||mats[1];if(native){for(let j=leg;j<=leg+4;j++)mats[j]=native[j]||native[leg+2]||mats[j];foot=pos(leg+2)?riderPoint(mats[leg+2],pos(leg+2)):foot;}
  ends[l.k]={hand,foot};
 }
 // Facial joints inherit the head, then look independently of the board.
 for(const id of [65,66,67]){
   if(!pos(id))continue;
   const head=mats[6],at=riderPoint(head,pos(id));
   const cols=[head.slice(0,3),head.slice(3,6),head.slice(6,9)];
   const gaze=phase==='ride'?lean*.17:Math.sin(t*.94)*.09;
   const jaw=phase==='wipe'?.12:state==='intro'?Math.max(0,Math.sin(t*9.7))*.075:
     phase==='ride'?Math.max(0,Math.sin(t*4))*.036:.014;
   const angle=id===67?-jaw:gaze;
   const c=Math.cos(angle),sn=Math.sin(angle);
   const [x,y,z]=cols;
   const motion=id===67?[avAdd(avMul(x,c),avMul(y,sn)),avAdd(avMul(x,-sn),avMul(y,c)),z]:
     [avAdd(avMul(x,c),avMul(z,sn)),y,avAdd(avMul(x,-sn),avMul(z,c))];
   mats[id]=riderTransform(motion,pos(id),at);
 }
 return {mats,ends};
}


const riderPresets = [
  { name:'Maré', file:'mare', top:2, short:22, hair:0 },
  { name:'Reef', file:'reef', top:3, short:17, hair:1, extra:3, ankle:1 },
  { name:'Sol', file:'sol', top:0, short:7, hair:2 },
];
let selectedRider = 0;
let riderRequest = 0;
const riderCache = new Map();
let riderLoader;

function nativeAnimation(THREE,hero,rig){
 let mixer=new THREE.AnimationMixer(hero.scene),actions={};
 for(let key of ['idle','walk','run']){
  let clip=hero.clip?.(key)||hero.animations.find(c=>c.name.toLowerCase()===key);if(!clip)throw Error('Missing native '+key+' clip');
  let a=mixer.clipAction(clip);a.enabled=true;a.play();a.setEffectiveWeight(key==='idle'?1:0);actions[key]=a;
 }
 return {mixer,actions,rig,hero,lastTime:null,cacheKey:'',cache:null};
}
function nativeMatrices(){
 let n=riderAsset.rig?.nativeMotion;if(!n)return null;
 let land=state==='home'||state==='homeExplore'||state==='walk'||(state==='play'&&phase==='beach');
 if(!land||(state==='walk'&&walkTime>=10.7)){n.lastTime=null;n.cacheKey='';return null;}
 let speed=state==='home'?0:state==='walk'?walkPosition(walkTime).pace:Math.hypot(vx,vz);
 let k=state+':'+t+':'+speed;if(n.cacheKey===k)return n.cache;
 let dt=n.lastTime===null?0:cl(t-n.lastTime,0,.06);n.lastTime=t;
 let run=sm(2.1,3.9,speed),walk=sm(.08,1.45,speed)*(1-run);
 let w={idle:1-walk-run,walk,run};
 for(let key of ['idle','walk','run']){n.actions[key].setEffectiveWeight(w[key]);n.actions[key].setEffectiveTimeScale(key==='walk'?cl(speed/1.55,.45,1.65):key==='run'?cl(speed/3.8,.65,1.5):1);}
 n.mixer.update(dt);n.hero.scene.updateMatrixWorld(true);
 let r=n.rig,mats=[];for(let [id,b] of r.nativeBones){let m=r.C.clone().multiply(b.matrixWorld).multiply(r.bind.get(id)).multiply(r.CI).elements;mats[id]=[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10],m[12],m[13],m[14]];}
 // Preserve the measured native gait while compensating vertical root drift only.
 let lowest=Infinity;for(let id of [57,58,59,62,63,64])if(mats[id]&&r.rest.has(id)){let bindY=r.rest.get(id)[1],y=riderPoint(mats[id],r.rest.get(id))[1];lowest=Math.min(lowest,y-bindY);}
 if(Number.isFinite(lowest)){let shift=cl(-lowest,-.09,.09);for(let m of mats)if(m)m[10]+=shift;}
 n.cacheKey=k;n.cache=mats;return mats;
}
function riderStatus(message, retry = false) {
  $('riderModelStatus').textContent = message;
  $('riderRetry').hidden = !retry;
  $('goSea').disabled = !riderAsset.ready;
  $('riderPreset').value = String(selectedRider);
}

function requestRider(index){
  const preset=riderPresets[index];
    if (!riderCache.has(index)) {
      riderLoader ??= Promise.all([import('three'), import('../assets/vendor/loaders/GLTFLoader.js')])
        .then(([three, { GLTFLoader }]) => ({ three, loader: new GLTFLoader() }))
        .catch(error => { riderLoader = undefined; throw error; });
      const pending = riderLoader.then(async ({ three, loader }) => {
        const asset = await loader.loadAsync(new URL('../assets/riders/' + preset.file + '.glb', import.meta.url).href);
        const rig = prepareImportedRider(three, asset,index);
        rig.nativeMotion = nativeAnimation(three, asset, rig);
        rig.style=index;
        return rig;
      });
      riderCache.set(index, pending);
      pending.catch(() => riderCache.delete(index));
    }
    return riderCache.get(index);
}
async function loadRider(index, changeLook = false) {
  const preset = riderPresets[index];
  const request = ++riderRequest;
  selectedRider = index;
  riderAsset.ready = false;
  riderAsset.status = 'loading';
  riderStatus('Carregando ' + preset.name + '…');
  try {
    const rig = await requestRider(index);
    if (request !== riderRequest) return;
    riderAsset.rig = rig;
    riderAsset.parts = rig.parts;
    riderAsset.ready = true;
    riderAsset.status = 'ready';
    riderAsset.failure = '';
    if (changeLook) {
      for (const key of ['top', 'short', 'hair', 'extra', 'ankle']) {
        gear[key] = preset[key]??0;
        $(key + 'Choice').value = String(gear[key]);
      }
      $('lookChoice').value = '';
      try { localStorage.setItem('wavez-gear', JSON.stringify(gear)); } catch {}
    }
    try { localStorage.setItem('wavez-rider', String(index)); } catch {}
    riderStatus(preset.name + ' · personagem pronto');
    equipmentUI?.refresh();
  } catch (error) {
    if (request !== riderRequest) return;
    riderAsset.status = 'error';
    riderAsset.failure = String(error);
    riderStatus('Falha ao carregar ' + preset.name + '. Tente novamente ou escolha outro surfista.', true);
    console.error('WAVEZ: falha no modelo ' + preset.file, error);
  }
}
$('riderPreset').onchange = event => loadRider(Number(event.target.value), true);
$('riderRetry').onclick = () => loadRider(selectedRider, true);

const riderPalette = new Float32Array(204 * 4);
function drawImportedRider(q,root,shoes,rig=riderAsset.rig,rival=false,preview=false) {
  const {mats}=importedMatrices(q,rig.rest,rival||preview?null:nativeMatrices());
  const shown=preview?riderPresets[rig.style]:gear;
  for(let i=0;i<68;i++){
    const m=mats[i]||mats[1],offset=i*12;
    riderPalette.set([m[0],m[3],m[6],m[9],m[1],m[4],m[7],m[10],m[2],m[5],m[8],m[11]],offset);
  }
  use(importedProgram);
  gl.uniformMatrix4fv(U(importedProgram,'M'),false,root);
  gl.uniform4fv(U(importedProgram,'boneRows[0]'),riderPalette);
  gl.uniform1i(U(importedProgram,'albedo'),0);
  gl.uniform1i(U(importedProgram,'surfCollectionTex'),1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,surfCollection);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1f(U(importedProgram,'top'),shown.top);
  gl.uniform1f(U(importedProgram,'pattern'),boardshortPattern(shown.short));
  gl.uniform3fv(U(importedProgram,'shirt'),outfits.top[shown.top]||[.86,.83,.74]);
  const variant=longSleeves()?2:sleeved()?1:0;
  const nativeTop=rival||(preview&&rig.style!==2)||(!preview&&selectedRider!==2&&shown.top===riderPresets[selectedRider].top);
  gl.uniform1f(U(importedProgram,'hairBase'),rig.rest.get(6)[1]);
  gl.uniform1f(U(importedProgram,'windTime'),t);
  const blinkPulse=(t+rig.style*.77)%4.43;
  gl.uniform3fv(U(importedProgram,'jawPosition'),rig.rest.get(67)||[0,0,0]);
  const faceMood=state==='intro'||(state==='finished'&&lastResult)?1:phase==='ride'?-cl(Math.abs(lean),0,.62):.22;
  gl.uniform1f(U(importedProgram,'blink'),sm(.0,.058,blinkPulse)*(1-sm(.071,.156,blinkPulse)));
  gl.uniform1f(U(importedProgram,'waist'),rig.rest.get(1)[1]);
  for(const part of rig.parts){
    if(part.kind===5&&!nativeTop)continue;
    if(part.kind===4&&(rival||!shown.top||nativeTop||part.variant!==variant))continue;
    let tint=[1,1,1];
    gl.uniform1f(U(importedProgram,'boardshorts'),part.kind===2?1:0);

    gl.uniform1f(U(importedProgram,'garment'),part.kind===5?1:0);
    gl.uniform1f(U(importedProgram,'expression'),part.kind===0||part.kind===7?faceMood:0);
    if(part.kind===6&&rig.roots)tint=[.82,.75,.69];
    if(part.kind===5&&rig.roots)tint=[.33,.46,.32];
    gl.uniform1f(U(importedProgram,'hairMotion'),part.kind===1?(.008+.013*sm(0,8,Math.hypot(vx,vz)))*(phase==='ride'?.66:1):0);
    if(!rival&&!preview&&part.kind===1&&shown.hair!==riderPresets[selectedRider].hair){
      tint=hairColor().map((v,i)=>cl(v/[.37,.26,.15][i],.55,1.65));
    }
    if(!rival&&!preview&&part.kind===2&&shown.short!==riderPresets[selectedRider].short){
      tint=outfits.short[shown.short].map((v,i)=>cl(v/[.32,.55,.54][i],.36,1.5));
    }
    gl.uniform3fv(U(importedProgram,'base'),part.color);
    gl.uniform3fv(U(importedProgram,'tint'),tint);
    gl.uniform1f(U(importedProgram,'kind'),part.kind);
    gl.uniform1f(U(importedProgram,'hasMap'),part.tex?1:0);
    gl.uniform1f(U(importedProgram,'alphaCut'),part.alphaCut??.005);
    gl.bindTexture(gl.TEXTURE_2D,part.tex);
    draw(part);
  }
  use(solid);
  if(!rival&&!preview) drawRiderAccessories(rig.rest,mats,root,shoes);
}

function drawRiderAccessories(rest,mats,root,shoes){
  const point=(id,fallback)=>riderPoint(mats[id]||mats[fallback],rest.get(id)||rest.get(fallback));
  for(const k of [-1,1]){
    const ankle=k===-1?57:62, calf=ankle-1;
    const foot=point(ankle,1);
    const toe=point(ankle+1,ankle);
    if(shoes===true||(typeof shoes==='number'&&(shoes&(k===-1?1:2)))){
      const forward=avUnit(sub(toe,foot));
      const up=avUnit(riderRotate(mats[ankle], [0,1,0]));
      const lateral=avUnit(cross(forward,up));
      const normal=avUnit(cross(lateral,forward));
      const sole=avAdd(avMix(foot,toe,.64),avMul(normal,-.045));
      const matrix=mul(root,[...forward,0,...normal,0,...lateral,0,...sole,1]);
      drawSandal(matrix,gear.shoe);

    }
    if(hasAnkle(k)){
      for(let i=0;i<3;i++){
        const shin=point(calf,ankle);
        const a=avTransform(root,avMix(foot,shin,.11+i*.029));
        const b=avTransform(root,avMix(foot,shin,.127+i*.029));
        segment(a,b,.039,ankleColor(i),0);
      }
    }
  }
  if(hasWrist()||hasWatch()){
    const wrist=point(34,32),elbow=point(33,32);
    for(let i=0;i<(hasWatch()?1:3);i++){
      segment(avTransform(root,avMix(wrist,elbow,.10+i*.04)),avTransform(root,avMix(wrist,elbow,.125+i*.04)),.036,hasWatch()?[.11,.12,.12]:ankleColor(i),0);
    }
  }
  if(gear.head){
    const matrix=mul(root,[...mats[6].slice(0,3),0,...mats[6].slice(3,6),0,...mats[6].slice(6,9),0,...point(6,1),1]);
    const prop=(offset,scale,color)=>object([0,0,0],[1,1,1],color,0,0,mul(matrix,model(offset,scale)),ball);
    if(gear.head===1){
      for(const k of [-1,1]){
        prop([.093,.079,k*.040],[.010,.020,.037],[.08,.12,.13]);
        segment(avTransform(matrix,[.092,.08,k*.070]),avTransform(matrix,[-.026,.08,k*.083]),.005,[.12,.11,.09],0);
      }
      prop([.095,.083,0],[.008,.005,.018],[.17,.14,.10]);
    }else{
      const color=[[.14,.27,.39],[.65,.53,.34],[.12,.13,.14]][gear.head-2];
      prop([-.010,.170,0],[.099,.048,.090],color);
      prop([.112,.142,0],[.089,.012,.075],color);
    }
  }
  if(hasNeck()){
    const neck=point(5,4),chest=point(4,1);
    for(let i=0;i<=10;i++){
      const angle=i/10*PI,ring=avMix(neck,chest,.43*Math.sin(angle));
      const p=avTransform(root,avAdd(ring,riderRotate(mats[4],[.065+.029*Math.sin(angle),0,.070*Math.cos(angle)])));
      object(p,[.010,.009,.009],gear.extra===4||gear.extra===7?[.86,.82,.66]:[.32,.21,.12],0);
    }
  }
}

function drawAvatar(q,root,shoes=false) {
  if (riderAsset.ready) drawImportedRider(q,root,shoes);
}

// Board hardware and leash use the board's transform, independent from the body animation.
const finMesh=mesh([-.16,0,-.013,.17,0,-.013,-.09,-.15,-.009,-.16,0,.013,.17,0,.013,-.09,-.15,.009],[0,0,-1,0,0,-1,0,0,-1,0,0,1,0,0,1,0,0,1],[0,1,2,3,5,4,0,3,4,0,4,1,0,2,5,0,5,3,1,4,5,1,5,2]);
function drawSurfBoard(m,choice=gear.board,carried=false){
 let bm=boardMatrix(m,choice);
 if(carried){
   const scale=boardHandling(choice).carry;
   bm=bm.map((value,index)=>index<4?value*scale:value);
 }object([0,0,0],[1,1,1],outfits.board[choice],boardStyle(choice),0,bm,boardMesh(choice));
 if(!isSkim(choice)){let fish=[6,14,20].includes(choice),long=[7,15,22].includes(choice),fins=fish?[[-.82,-.16],[-.82,.16]]:long?[[-.88,0]]:[[-.84,0],[-.65,-.15],[-.65,.15]];for(let [xx,zz] of fins)object([0,0,0],[1,1,1],[.12,.16,.17],0,0,mul(bm,model([xx,-.031,zz],[.85,long?1.25:.83,.92])),finMesh);}
 return bm;
}
function blendBoard(a,b,u){let X=avUnit(avMix(a.slice(0,3),b.slice(0,3),u)),y=avMix(a.slice(4,7),b.slice(4,7),u),Y=avUnit(sub(y,avMul(X,dot(y,X))));if(Math.abs(dot(X,Y))>.1||Math.hypot(...Y)<.9)Y=avUnit(cross([0,0,1],X));let Z=avUnit(cross(X,Y)),p=avMix(a.slice(12,15),b.slice(12,15),u);return [...X,0,...Y,0,...Z,0,...p,1];}
function holdBoard(q,root){
 const arm=q.limbs.find(l=>l.k===1),speed=Math.hypot(vx,vz);
 const [length,width]=boardScale(gear.board);
 const rail=(isSkim()?.37:.285)*width;
 const tilt=.024+.07*(length-1)+Math.sin(walkCycle)*sm(.1,4,speed)*.021;
 const c=Math.cos(tilt),sn=Math.sin(tilt);
 const X=[c,sn,0],Y=[0,0,1],Z=[sn,-c,0];
 const center=[.055,q.hip[1]+.16,.275+rail*.24];
 const railPoint=[-.09, .012, rail];
 const offset=avAdd(avMul(X,railPoint[0]),avAdd(avMul(Y,railPoint[1]),avMul(Z,railPoint[2])));
 const palm=avAdd(center,offset);
 const wrist=avAdd(palm,[.014,.062,.039]);
 arm.elbow=[-.17,q.hip[1]+.31,center[2]+.055];
 arm.hand=wrist;
 arm.gripAxis=[-.014,-.062,-.039];
 if(riderAsset.ready){
   const result=importedMatrices(q,riderAsset.rig.rest,nativeMatrices());
   const actual=result.ends[1]?.hand;
   if(actual){
     const adjustment=sub(actual,wrist);
     for(let i=0;i<3;i++)center[i]+=adjustment[i];
   }
 }
 return mul(root,[...X,0,...Y,0,...Z,0,...center,1]);
}
function homeCharacter(){
 if(equipmentUI?.isBoard()){
   drawSurfBoard(boardPose([-.55,HOUSE_FLOOR+1.10,HOME_Z+.075],t*.55+boardView,.12,t*.66+boardView));
   return;
 }
 const q=standingPose(false);
 q.freeHands=true;
 drawAvatar(q,avatarRoot([x,HOUSE_FLOOR+.020,z],heading),true);
}
function skimRider(){
 const mounting=phase==='skimMount';
 const u=mounting?cl(skimClock/.78,0,1):1;
 const hop=skimHop>0?Math.sin(PI*skimHop/.55)*.22:0;
 const h=Math.max(groundHeight(x,z),H(x,z))+.034;
 const launch=sm(.04,.45,u),mount=sm(.38,.94,u);
 const roll=cl(skimBank*.24,-.25,.25);
 const delay=mounting?.79*(1-mount):0;
 const q=waterPose(true),land=standingPose(true);
 const root=boardPose([x-Math.cos(heading)*delay,h+hop,z+Math.sin(heading)*delay],heading,0,roll*mount);
 let handBoard=holdBoard(land,root);
 if(mounting&&skimTakeoff&&u<.55){
   const carry=holdBoard(standingPose(true),avatarRoot([skimTakeoff.x,skimTakeoff.y,skimTakeoff.z],skimTakeoff.yaw));
   handBoard=blendBoard(carry,handBoard,sm(0,.45,u));
 }
 for(const key of ['hip','chest','neck','head','front','up','side'])q[key]=avMix(land[key],q[key],mount);
 for(const [i,limb] of q.limbs.entries()){
   const plant=sm(i===0?.38:.54,i===0?.68:.89,u);
   for(const key of ['hip','shoulder','elbow','hand'])limb[key]=avMix(land.limbs[i][key],limb[key],mount);
   for(const key of ['knee','ankle','toe'])limb[key]=avMix(land.limbs[i][key],limb[key],plant);
 }
 const spin=skimHop>0?skimSpin*sm(0,1,1-skimHop/.55):0;
 const dest=boardPose([x,h+hop,z],heading+spin,0,roll);
 const board=mounting?blendBoard(handBoard,dest,launch):dest;
 if(mounting)board[13]+=.20*Math.sin(launch*PI);
 drawSurfBoard(board);
 drawAvatar(q,root,false);
}
let boardPitch=0,boardRoll=0,boardY=null;
function boardPose(origin,yaw,pitch,roll){
 let base=avatarRoot(origin,yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 return mul(base,mul([cp,sp,0,0,-sp,cp,0,0,0,0,1,0,0,0,0,1],[1,0,0,0,0,cr,sr,0,0,-sr,cr,0,0,0,0,1]));
}
function surfer(){
 if(phase==='mount'){drawWaterMount();return;}
 if(looseBoard&&(phase==='swim'||phase==='wipe')){drawSwimming();return;}
 let ang=heading+spin,fx=Math.cos(ang),fz=-Math.sin(ang),rx=Math.sin(ang),rz=Math.cos(ang),L=boardSize()*.67;
 let diveU=dive>0?1-dive/1.2:0,dip=dive>0?Math.sin(PI*diveU):0,desiredY=H(x,z)+.09+air-dip*.92/Math.sqrt(boardHandling(gear.board).stability);
 let slope=(H(x+fx*L,z+fz*L)-H(x-fx*L,z-fz*L))/(2*L),side=(H(x+rx*.32,z+rz*.32)-H(x-rx*.32,z-rz*.32))/.64;
 let targetPitch=cl(Math.atan(slope)*.66,-.38,.38)-.46*Math.sin(diveU*2*PI)*dip,targetRoll=phase==='ride'?cl(Math.atan(side)*.55+lean*.21,-.57,.57):phase==='wipe'?Math.sin(wipeTimer*6)*.42:0;
 if(phase==='paddle'){targetPitch+=.10*sitBlend+.024*Math.sin(paddleCycle*PI*2)*(1-sitBlend);targetRoll+=.035*Math.sin(paddleCycle*PI*2)*(1-sitBlend);}boardPitch=lerp(boardPitch,targetPitch,.20);boardRoll=lerp(boardRoll,targetRoll,.20);boardY=boardY===null?desiredY:lerp(boardY,desiredY,air>0?.64:.43);
 if(Math.abs(boardY-desiredY)>1.2)boardY=desiredY;
 let root=boardPose([x,boardY,z],ang,boardPitch,boardRoll),q=waterPose(),bm=drawSurfBoard(root);
 if(phase==='wipe'){let k=sm(0,.7,wipeTimer);let offset=[Math.sin(wipeTimer*4)*.32*k,-.15*k,.44*k];let rr=root.slice();rr[12]+=offset[0];rr[13]+=offset[1];rr[14]+=offset[2];drawAvatar(q,rr,false);}
 else drawAvatar(q,root,false);
 if(!isSkim()&&phase==='ride'&&stand>.85){let foot=q.limbs[0].ankle,from=avTransform(bm,[-1.12,.035,0]),to=avTransform(root,foot),prev=from;for(let j=1;j<=7;j++){let u=j/7,p=avMix(from,to,u);p[1]-=.075*Math.sin(u*PI);p[2]+=.07*Math.sin(u*PI);segment(prev,p,.009,[.095,.10,.09],0);prev=p;}}
}
const guitarData=acousticBody();
const guitarMesh=mesh(guitarData.p,guitarData.n,guitarData.ix);
const blanketData=coverlet(1.48,1.73);
const blanketMesh=mesh(blanketData.p,blanketData.n,blanketData.ix);
function roomDecor(){
 const F=HOUSE_FLOOR,Z=DOOR_Z-.36,X=-1.98,C=F+1.78;
 object([X,C,Z],[.87,.87,1],[.69,.41,.18],6,0,null,guitarMesh);
 object([X,C+.105,Z+.038],[.055,.056,.014],[.09,.065,.041],0);
 object([X,C+.47,Z-.030],[.050,.239,.032],[.41,.24,.13],6);
 object([X,C+.458,Z-.067],[.035,.232,.009],[.20,.13,.085],6);
 object([X,C+.743,Z-.018],[.069,.091,.032],[.43,.25,.13],6);
 object([X,C-.154,Z-.062],[.090,.019,.015],[.26,.15,.10],6);
 object([X,C-.147,Z-.078],[.058,.004,.004],[.87,.80,.62],0);
 for(let i=0;i<6;i++){
   const xx=X+(i-2.5)*.008,side=i<3?-1:1;
   segment([xx,C-.145,Z-.082],[xx,C+.756,Z-.056],.0014,[.79,.76,.64],0);
   object([X+side*.063,C+.687+(i%3)*.050,Z-.015],[.017,.012,.013],[.65,.66,.61],0);
 }
 for(let i=0;i<13;i++){
   const y=C+.222+.434*(1-.90**i)/(1-.90**12);
   segment([X-.033,y,Z-.078],[X+.033,y,Z-.078],.002,[.73,.68,.52],0);
 }
 object([-2.48,F+.749,HOUSE_Z-2.16],[1,1,1],[.27,.36,.34],9,0,null,blanketMesh);
 // The hi-fi sits on the table, with an inset CD drawer, display, and grilles.
 const radioZ=HOUSE_Z+.83;
 object([2.42,F+1.10,radioZ],[.48,.135,.129],[.13,.16,.15],6);
 object([2.42,F+1.135,radioZ-.127],[.122,.035,.010],[.20,.47,.41],0);
 object([2.42,F+1.072,radioZ-.131],[.152,.011,.007],[.065,.08,.07],0);
 for(const side of [-1,1]){
   const speakerX=2.42+side*.309;
   object([speakerX,F+1.105,radioZ-.127],[.100,.104,.013],[.19,.21,.18],6);
   for(let y=-3;y<=3;y++)segment([speakerX-.07,F+1.105+y*.021,radioZ-.139],[speakerX+.07,F+1.105+y*.021,radioZ-.139],.003,[.07,.09,.08],0);
 }
 for(let i=0;i<4;i++)object([2.35+i*.045,F+1.031,radioZ-.141],[.011,.008,.007],[.55,.55,.49],0);
}
function rackBoard(){return boardPose([.32,HOUSE_FLOOR+.73,-46.15],-.84,.44,1.34);}
function roomBoards(){
 if(state==='home'&&equipmentUI?.isBoard())return;
 if(state!=='walk')drawSurfBoard(rackBoard(),gear.board,true);
 for(let i=0;i<2;i++){
   const p=[2.10+i*.66,HOUSE_FLOOR+1.25,DOOR_Z-.32],a=PI*.47,cs=Math.cos(a),sn=Math.sin(a);
   drawSurfBoard([cs,sn,0,0,-sn,cs,0,0,0,0,1,0,...p,1],i===0?20:22);
 }
}
function drawLeftShoes(){
 if(!beachShoes)return;
 const p=beachShoes;
 for(const k of [-1,1]){
   const xx=p.x+k*.38,zz=p.z+.34;
   flipFlop([xx,dryHeight(xx,zz)+.017,zz],-PI/2+k*.16,p.id);
 }
}
function beachCharacter(){let root=avatarRoot([x,groundHeight(x,z),z],heading),q=standingPose(true),m=holdBoard(q,root);drawAvatar(q,root,false);drawSurfBoard(m,gear.board,true)}
function carriedBoard(){
 const p=walkPosition(walkTime),q=standingPose(true,p.pace,p.distance*6.1);
 const root=avatarRoot([p.x,p.ground+.015,p.z],-PI/2);
 const releases=[sandalRelease(walkTime,10.94),sandalRelease(walkTime,11.80)];
 let shoes=gear.shoe?3:0;
 for(const [i,l] of q.limbs.entries()){
   const release=releases[i];
   if(release.released)shoes&=~(1<<i);
   if(!gear.shoe)continue;
   q.hip[2]-=l.k*.042*release.weight;
   q.chest[2]-=l.k*.025*release.weight;
   l.ankle[0]+=.13*release.lift;
   l.toe[0]+=.17*release.lift;
   l.ankle[1]+=.072*release.lift;
   l.toe[1]+=.037*release.lift;
 }
 const held=holdBoard(q,root);
 if(walkTime<1.50){
   const lift=sm(.36,1.48,walkTime);
   const rack=rackBoard();
   const board=blendBoard(rack,held,lift);
   q.look=[.96,-.19,-.18];
   const hand=q.limbs[1];
   const local=sub(board.slice(12,15),root.slice(12,15));
   hand.hand=avMix([-local[2]+.11,local[1]-.17,local[0]-.01],hand.hand,lift);
   drawSurfBoard(board,gear.board,true);
 }else drawSurfBoard(held,gear.board,true);
 drawAvatar(q,root,shoes);
 if(gear.shoe)for(const [i,release] of releases.entries()){
   if(!release.released)continue;
   const age=cl((walkTime-([10.94,11.80][i]+.23))/.38,0,1);
   const k=i===0?1:-1,xx=p.x+k*(.12+.26*age),zz=p.z+.10+.24*age;
   flipFlop([xx,dryHeight(xx,zz)+.017+Math.sin(age*PI)*.07,zz],-PI/2+k*.16);
 }
}
let radioVolume=.65, equipmentUI, introRig=null, introIndex=0, introTurn=0, introRequest=0;
let refreshRiderCards=()=>{};
function previewCandidate(index){
 introIndex=index;
 introTurn=0;
 introRig=null;
 const request=++introRequest;
 const rider=riders[index];
 $('riderDescription').textContent=rider.copy+' Carregando prévia…';
 $('beginStory').disabled=true;
 requestRider(index).then(rig=>{
   if(request!==introRequest)return;
   introRig=rig;
   $('beginStory').disabled=false;
   $('riderDescription').textContent=rider.copy;
 }).catch(()=>{
   if(request===introRequest)$('riderDescription').textContent='Prévia indisponível. Selecione novamente para tentar carregar.';
 });
}
function boardshortPattern(index){
 if(index>=22)return [25,27,28,26,29][index-22]??-1;
 if(index===7)return 26;
 if(index===6||index===1)return 27;
 if(index===8)return 29;
 return index>=13?8+index-13:-1;
}
function equipmentArtwork(id,index){
 if(id==='topChoice'&&index>=9)return (index-9)%8;
 if(id==='shortChoice')return boardshortPattern(index);
 if(id==='boardChoice'){
   const style=boardStyle(index);
   if(style>=40&&style<=47)return 17+style-40;
   if(style===48)return 24;
   if(style>=49)return [21,23,18,24,19,20,22][style-49]??-1;
   return [21,17,22,20,23,19,21,24][index]??-1;
 }
 return -1;
}
function paintEquipmentArt(ctx,category,variant){
 const tile=equipmentArtwork(category,variant);
 if(tile<0)return false;
 const x=(tile%8)*256,y=Math.floor(tile/8)*256;
 ctx.save();
 if(category==='boardChoice'){
   ctx.translate(34,22);ctx.rotate(-Math.PI/2);
   ctx.drawImage(graphicCollection.atlas,x,y,256,256,-13,-30,26,60);
 }else ctx.drawImage(graphicCollection.atlas,x,y,256,256,11,5,46,35);
 ctx.restore();
 return true;
}
function boardInfo(index){
 const handling=boardHandling(index);
 const type=isSkim(index)?'Skimboard':[6,14,20].includes(index)?'Fish':[7,15,22].includes(index)?'Longboard':index===21?'Funboard':index===19?'Gun':'Shortboard';
 return {...handling,type,length:2.58*boardScale(index)[0],paddle:1/handling.drag};
}
function colorForEquipment(id,index){
 const key=id.replace('Choice','');
 const color=outfits[key]?.[index]||(key==='shoe'?sandalColors[index]:null);
 return color?'rgb('+color.map(x=>Math.round(x*255)).join(',')+')':['#617262','#ad8355','#9b6d51','#4d6f78'][index%4];
}
function bindStory(){
  refreshRiderCards=mountRiderCards($('riderCards'),$('storyRider'),previewCandidate);
  $('rotateSelection').onclick=()=>{introTurn+=PI/2;};
  equipmentUI=mountEquipment($,colorForEquipment,boardInfo,paintEquipmentArt,id=>{
    $('rotateRider').textContent=id==='boardChoice'?'GIRAR PRANCHA ↻':'GIRAR PERSONAGEM ↻';
  });

  try{
    const saved=localStorage.getItem('wavez-radio-volume');
    if(saved!==null&&Number.isFinite(Number(saved)))radioVolume=cl(Number(saved),0,1);
  }catch{}
  $('radioVolume').value=String(radioVolume);
  $('radioVolume').oninput=event=>{
    radioVolume=Number(event.target.value);
    try{localStorage.setItem('wavez-radio-volume',String(radioVolume));}catch{}
    audioLevels();
  };
  $('trackBack').onclick=()=>nextRadio(-1);
  $('trackForward').onclick=()=>nextRadio();
  $('trackPause').onclick=()=>{
    $('music').click();
    $('trackPause').textContent=musicOn?'PAUSAR':'TOCAR';
    $('trackPause').setAttribute('aria-pressed',String(!musicOn));
  };
  $('radioShuffle').onclick=()=>{
    shuffleRadio=!shuffleRadio;
    $('radioShuffle').setAttribute('aria-pressed',String(shuffleRadio));
  };
  $('localTrack').onchange=event=>{
    const files=[...event.target.files].filter(file=>file.type.startsWith('audio/'));
    if(!files.length)return;
    const start=radioList.length;
    for(const file of files)radioList.push({name:file.name.replace(/\.[^.]+$/,''),artist:'Biblioteca local',url:URL.createObjectURL(file)});
    musicOn=true;
    playTrack(start);
    event.target.value='';
  };
  addEventListener('pagehide',event=>{
    if(!event.persisted)for(const track of radioList)if(track.url.startsWith('blob:'))URL.revokeObjectURL(track.url);
  });
  updateTrackTitle();
  $('tubePractice').onclick=()=>startTubePractice();
  $('options').onclick=()=>{
    $('arcadeOptions').hidden=!$('arcadeOptions').hidden;
    $('options').setAttribute('aria-expanded',String(!$('arcadeOptions').hidden));
  };
  $('newStory').onclick=()=>{
    $('overwriteStory').hidden=!campaign;
    $('beginStory').textContent=campaign?'SUBSTITUIR CAMPANHA':'COMEÇAR CAMPANHA';
    state='intro';
    x=0;z=shoreLine(0)+5;
    $('storyRider').value=String(selectedRider);
    refreshRiderCards();
    $('storyIntro').showModal();
    previewCandidate(selectedRider);
    soundStart();
  };
  $('cancelStory').onclick=()=>$('storyIntro').close();
  $('storyIntro').addEventListener('close',()=>{if(state==='intro')homeToMenu();introRequest++;introRig=null;});
  $('beginStory').onclick=async()=>{
    $('storyIntro').close();
    campaignActive=true;
    campaign=newCampaign(Number($('storyRider').value),gear);
    returnStory();
    await loadRider(campaign.rider,true);
    persistStory();
  };
  $('continueStory').onclick=async()=>{
    if(!campaign)return;
    campaignActive=true;
    for(const k of Object.keys(gear)){
      const value=campaign.gear[k];
      if(Number.isInteger(value)&&value>=0&&value<=maxGear[k]){
        gear[k]=value;
        $(k+'Choice').value=String(value);
      }
    }
    returnStory();
    await loadRider(campaign.rider);
  };
  $('storyEvent').onclick=startStoryEvent;
  $('nextDialogue').onclick=()=>{dialogueAt++;showDialogue();};
  $('exploreHome').onclick=()=>{
    state='homeExplore';
    orbitYaw=orbitPitch=0;
    eye=[x,HOUSE_FLOOR+1.73,z-2.1];
    keys.clear();
    physical.clear();
    pressed.clear();
  };
  $('closeExplore').onclick=()=>openHome(mode);
  $('useHomeAction').onclick=useHomeAction;
  $('heatContinue').onclick=returnStory;
  addEventListener('pagehide',()=>{if(campaignActive&&riderAsset.ready)persistStory();});
}
const houseFurniture=[
  [-3.25,-1.62,-50.8,-47.74],
  [1.49,3.2,-47.95,-46.20],
  [1.62,3.45,-50.83,-49.50],
];
function houseInteraction(){
  if(Math.hypot(x,z-DOOR_Z)<1.35)return ['E · SAIR PARA A PRAIA',()=>{
    if(campaignActive)startStoryEvent();
    else startWalk();
  }];
  if(Math.hypot(x-1.35,z-(HOUSE_Z+.78))<1.10)return ['E · PRÓXIMA FAIXA',nextRadio];
  if(Math.hypot(x-1.31,z-(HOUSE_Z-2.3))<1.25)return ['E · GUARDAR EQUIPAMENTO',()=>openHome(mode)];
  return null;
}
function useHomeAction(){
  houseInteraction()?.[1]();
}
function walkHouse(dt){
  const a=+keys.has('ArrowLeft')-+keys.has('ArrowRight');
  const b=+keys.has('ArrowUp')-+keys.has('ArrowDown');
  const move=motionVector(a,b), speed=(keys.has('ShiftLeft')?2.8:1.8)/(Math.hypot(a,b)||1);
  const blend=1-Math.exp(-dt*9);
  vx=lerp(vx,move[0]*speed,blend);
  vz=lerp(vz,move[1]*speed,blend);
  const blocked=(xx,zz)=>houseFurniture.some(([left,right,back,front])=>xx>left&&xx<right&&zz>back&&zz<front);
  const nextX=cl(x+vx*dt,-3.32,3.32),nextZ=cl(z+vz*dt,HOUSE_Z-3.24,DOOR_Z-.31);
  if(!blocked(nextX,z))x=nextX;else vx=0;
  if(!blocked(x,nextZ))z=nextZ;else vz=0;
  const pace=Math.hypot(vx,vz);
  if(pace>.06){
    const target=-Math.atan2(vz,vx);
    heading+=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))*blend;
  }
  walkCycle+=dt*pace*6;
  const action=houseInteraction();
  $('homeAction').textContent=action?.[0]||'WASD · CAMINHAR   /   MOUSE · CÂMERA';
  $('useHomeAction').hidden=!action;
}
function persistStory(){
  campaign.rider=selectedRider;
  campaign.gear={...gear};
  saveCampaign(campaign);
}
function leaveStory(){
  for(const option of $('boardChoice').options)option.disabled=false;
  activeEvent=lastResult=heat=null;
  campaignActive=false;
}
function returnStory(){
  activeEvent=lastResult=heat=null;
  openHome('story');
  showChapter();
}
let dialogueLines=[], dialogueAt=0;
function showDialogue(){
 $('chapterDialogue').textContent=dialogueLines[dialogueAt]||'';
 $('nextDialogue').hidden=dialogueAt>=dialogueLines.length-1;
}
function showChapter(){
  const chapter=eventRules(chapters[campaign.chapter],campaign.stage);
  for(const option of $('boardChoice').options){
    const board=Number(option.value);
    option.disabled=board>=19&&board<=23&&campaign.chapter<board-18&&campaign.stage!=='champion';
  }
  $('chapterPlace').textContent=(campaign.chapter+1)+' / 6 · '+chapter.place.toUpperCase();
  $('chapterTitle').textContent=campaign.stage==='champion'?'Campeão do circuito':chapter.title;
  const speech=campaign.stage==='champion'?'Essa taça fica na casa. Amanhã, cedo, tem onda de novo.':chapter.dialogue;
  const speaker=campaign.stage==='champion'?'Mestre Beto':chapter.speaker;
  dialogueLines=(speech.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[speech]).map(line=>speaker+' · '+line.trim());
  dialogueAt=0;
  showDialogue();
  $('chapterObjective').textContent=campaign.stage==='training'?chapter.objective:
    ['semi','heat'].includes(campaign.stage)?(campaign.stage==='semi'?'Semifinal contra ':'Bateria contra ')+chapter.rivals.join(', ')+'. Valem as duas melhores ondas.':'Circuito paranaense concluído.';
  $('careerStats').textContent='Reputação '+campaign.reputation+' · R$ '+campaign.cash;
  equipmentUI?.refresh();
  $('storyEvent').textContent=campaign.stage==='training'?'INICIAR TREINO':campaign.stage==='semi'?'ENTRAR NA SEMIFINAL':campaign.stage==='heat'?'ENTRAR NA BATERIA':'SURFAR LIVRE';
}
function syncStory(){
  const menu=state==='menu';
  $('homeExploreUI').hidden=state!=='homeExplore';
  $('radioDeck').hidden=state==='menu'||state==='finished'||state==='intro';
  for(const id of ['newStory','options']) $(id).hidden=!menu;
  $('continueStory').hidden=!menu||!campaign;
  if(!menu&&state!=='pause')$('arcadeOptions').hidden=true;
  $('storyHub').hidden=!campaignActive;
  $('goSea').hidden=campaignActive;
  $('storyEvent').disabled=!riderAsset.ready;
  $('heatResult').hidden=state!=='finished'||!lastResult;
  const hud=$('storyHud');
  const show=campaignActive&&state==='play'&&!!activeEvent;
  hud.hidden=!show;
  if(show){
    const chapter=chapters[campaign.chapter];
    if(heat){
      const table=rankHeat(heat),index=table.findIndex(row=>row.name==='Você'),row=table[index];
      hud.textContent=chapter.place+' · '+(index+1)+'º / '+table.length+' · Você '+row.total.toFixed(1)+' · Líder '+table[0].name+' '+table[0].total.toFixed(1);
    }else hud.textContent=chapter.place+' · '+chapter.objective;
  }
}
function startStoryEvent(){
  if(!campaignActive||!riderAsset.ready)return;
  const chapter=eventRules(chapters[campaign.chapter],campaign.stage);
  t=[0,4,12,19,28,41][campaign.chapter];
  persistStory();
  if(campaign.stage==='champion'){startWalk();return;}
  activeEvent=campaign.stage==='semi'?'heat':campaign.stage;
  const skim=activeEvent==='training'&&chapter.task==='skim';
  if((skim!==isSkim())||$('boardChoice').selectedOptions[0]?.disabled){
    $('boardChoice').value=skim?'16':'0';
    $('boardChoice').onchange();
  }
  if(activeEvent==='training'&&chapter.task==='barrel'){
    startTubePractice(false);
    return;
  }
  if(activeEvent==='training'&&(chapter.task==='ride'||skim)){startWalk();return;}
  reset('story');
  if(activeEvent==='heat'){
    heat=newHeat(chapter,t,x);
    const currentHeat=heat;
    currentHeat.rivals.forEach((rival,index)=>{
      const rivalIndex=(selectedRider+1+index)%riderPresets.length;
      requestRider(rivalIndex).then(rig=>{rival.rig=rig;}).catch(console.warn);
    });
    say(chapter.place.toUpperCase()+' · BATERIA ABERTA');
  }else say(chapter.objective.toUpperCase());
}
function tickStory(dt,previousScore,previousPhase,previousAir){
  if(!activeEvent||!campaignActive)return;
  if(heat){
    updateHeat(heat,dt,t,{phase,score,previousScore,trick:trickName});
    if(heat.clock>=heat.chapter.seconds)finishHeat();
    return;
  }
  const task=chapters[campaign.chapter].task;
  const gained=score-previousScore;
  const done={
    ride:phase==='ride'&&stand>.9,
    cutback:phase==='ride'&&gained>=140&&trickName==='cutback',
    skim:phase==='skimRide'&&gained>=90,
    barrel:tubeBest>=1&&!tubeInside&&phase==='ride',
    score:score>=320,
    air:previousPhase==='ride'&&previousAir>0&&air===0&&phase==='ride'&&gained>=180,
  }[task];
  if(!done)return;
  campaign.stage=campaign.chapter===5?'semi':'heat';
  campaign.reputation+=5;
  campaign.cash+=20;
  persistStory();
  activeEvent=null;
  lastResult='training';
  $('heatTitle').textContent='Treino concluído';
  $('heatTable').replaceChildren();
  $('result').textContent='Bateria desbloqueada · +5 reputação · R$ 20';
  state='finished';
}
function finishHeat(){
  closeRide(heat,score,phase==='wipe');
  const table=rankHeat(heat),position=table.findIndex(row=>row.name==='Você');
  const semifinal=campaign.stage==='semi';
  const final=campaign.chapter===5&&!semifinal;
  const passed=table[position].total>=heat.chapter.target&&position<(final?1:2);
  if(passed){
    campaign.results.push({chapter:campaign.chapter,place:position+1,score:table[position].total});
    campaign.reputation+=final?50:15;
    campaign.cash+=final?300:75;
    if(final)campaign.stage='champion';
    else if(semifinal)campaign.stage='heat';
    else{campaign.chapter++;campaign.stage='training';}
    persistStory();
  }
  $('heatTitle').textContent=passed?(final?'Campeão do circuito':'Classificado'):'Tente outra bateria';
  const rows=table.map(row=>{
    const item=document.createElement('li');
    item.textContent=row.name+' · '+row.total.toFixed(1)+' ('+(row.notes.map(note=>note.toFixed(1)).join(' + ')||'sem onda')+')';
    return item;
  });
  $('heatTable').replaceChildren(...rows);
  $('result').textContent=passed
    ? (final?'Troféu do Circuito Paranaense · R$ 300':semifinal?'Final desbloqueada · R$ 75':'Nova praia e prancha desbloqueadas · R$ 75')
    : heat.chapter.place+' · mínimo '+heat.chapter.target.toFixed(1)+' pontos';
  lastResult='heat';
  state='finished';
}
function drawHeatRivals(){
  if(!heat||state==='home'||state==='walk')return;
  for(const rival of heat.rivals){
    if(Math.hypot(rival.x-x,rival.z-z)>65)continue;
    const height=H(rival.x,rival.z)+.08+rival.air;
    const pose=boardPose([rival.x,height,rival.z],rival.heading,0,rival.phase==='ride'?.10:0);
    drawSurfBoard(pose,6);
    if(!rival.rig)continue;
    const rider=waterPose(rival.phase==='ride');
    if(rival.phase!=='ride'){
      const prone=sittingRiderPose();
      drawImportedRider(prone,pose,false,rival.rig,true);
    }else drawImportedRider(rider,pose,false,rival.rig,true);
  }
}
let best=0;try{best=+(localStorage.getItem('wavez-best')||0)}catch(e){}let last=null,acc=0;function frame(now){requestAnimationFrame(frame);syncScreen();let dt=last===null?0:cl((now-last)/1000,0,.22);last=now;if(state==='play'){acc+=dt;while(acc>=1/60&&state==='play'){t+=1/60;const previousScore=score,previousPhase=phase,previousAir=air;
step(1/60);
tickStory(1/60,previousScore,previousPhase,previousAir);
pressed.clear();acc-=1/60}}else if(state==='intro'){t+=dt;}else if(state==='homeExplore'){t+=dt;walkHouse(dt);}else if(state==='home'){t+=dt;heading+=Math.atan2(Math.sin(previewYaw-heading),Math.cos(previewYaw-heading))*(1-Math.exp(-dt*8))}else if(state==='walk'){t+=dt;walkTime+=dt;let p=walkPosition(walkTime);$('walkProgress').style.width=(p.u*100)+'%';$('walkText').textContent=walkTime<1.8?'Pegando a prancha...':p.z<DOOR_Z?'Saindo de casa...':p.z<-40?'Descendo os degraus...':walkTime<10.92?'Caminhando pela areia...':gear.shoe&&walkTime<12.72?'Tirando os chinelos...':'Pronto para surfar';if(walkTime>=12.72)putShoesOnSand();if(walkTime>=walkDuration)finishWalk()}else if(state==='menu'){t+=dt;syncScreen();return}syncScreen();let scale=Math.min(1,[480,720,1080][quality]/innerHeight,[854,1280,1920][quality]/innerWidth),w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale));if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);let menu=state==='menu',target=[x+(phase==='paddle'?.35:dir*-3.3),H(x,z)+(phase==='paddle'?2.55:1.85)+air*.4,z-(phase==='paddle'?4.6:4.1)];if(!menu&&camMode===1)target=[x-dir*1.6,H(x,z)+2.1+air*.3,z-6.6];if(!menu&&camMode===2)target=[x-dir*6.7,H(x,z)+4.3+air*.4,z-9.3];if(phase==='paddle'||phase==='swim'||phase==='mount'){let d=(camMode===1?2.55:camMode===2?6.5:3.7)*orbitZoom;target=[x-Math.sin(orbitYaw)*d,H(x,z)+1.63+orbitPitch*2,z-Math.cos(orbitYaw)*d];}else if(phase==='ride'&&Math.abs(orbitYaw)>.05){target=[x-Math.sin(orbitYaw)*5,H(x,z)+2.3+orbitPitch*2,z-Math.cos(orbitYaw)*5];}if(tubeInside&&camMode===0&&Math.abs(orbitYaw)<.05){target=[x-dir*3.8,H(x,z)+.92,z-.30]}target[1]=Math.max(target[1],H(target[0],target[2])+(tubeInside?.25:.8));eye=eye.map((v,i)=>lerp(v,target[i],1-Math.exp(-dt*6)));let aim=[x+(menu?-2.1:dir*.9),H(x,z)+(tubeInside?.65:.85)+air*.35,z+(tubeInside?.10:.75)];if(state==='intro'){
  eye=[1.76,2.10,-33.66];
  aim=[.28,1.33,-31.22];
}else if(state==='home'){eye=[1.52,HOUSE_FLOOR+1.60,HOUSE_Z-2.64];aim=[.08,HOUSE_FLOOR+1.10,HOME_Z];if(innerWidth<650){eye=[1.10,HOUSE_FLOOR+1.91,HOUSE_Z-2.05];aim=[HOME_X,HOUSE_FLOOR+.73,HOME_Z]}
if(equipmentUI?.isBoard()){
  eye=previewZoom?[.31,HOUSE_FLOOR+1.31,HOUSE_Z-1.88]:[.94,HOUSE_FLOOR+1.38,HOUSE_Z-2.32];
  aim=[.47,HOUSE_FLOOR+1.02,HOME_Z];
}else if(previewZoom){
  eye=[HOME_X+.46,HOUSE_FLOOR+1.71,HOME_Z-.76];
  aim=[HOME_X,HOUSE_FLOOR+1.58,HOME_Z];
}}else if(state==='homeExplore'){
  const distance=2.45;
  const wanted=[cl(x-Math.sin(orbitYaw)*distance,-3.25,3.25),
    HOUSE_FLOOR+1.73+orbitPitch,cl(z-Math.cos(orbitYaw)*distance,HOUSE_Z-3.25,DOOR_Z-.16)];
  eye=eye.map((v,i)=>lerp(v,wanted[i],1-Math.exp(-dt*9)));
  aim=[x,HOUSE_FLOOR+1.03,z];
}else if(state==='walk'){let p=walkPosition(walkTime);let angle=sm(10.7,12.4,walkTime)*.65;eye=[p.x+Math.sin(angle)*2.7+.36,p.ground+1.68,p.z-Math.cos(angle)*2.7];aim=[p.x,p.ground+.96,p.z+.23]}else if(phase==='beach'||phase==='skimMount'||phase==='skimRide'){let g=phase==='beach'?groundHeight(x,z):Math.max(groundHeight(x,z),H(x,z));let dist=(camMode===1?3.1:camMode===2?6.3:4.1)*orbitZoom,wanted=[x-Math.sin(orbitYaw)*dist+vx*.12,g+1.95+orbitPitch*dist*.5,z-Math.cos(orbitYaw)*dist+vz*.12];eye=viewSnap?wanted:eye.map((v,i)=>lerp(v,wanted[i],1-Math.exp(-dt*7)));aim=[x+Math.sin(orbitYaw)*.45+vx*.12,g+1.04,z+Math.cos(orbitYaw)*.45+vz*.12]}const diving=state==='play'&&(dive>.24&&dive<.95);
document.body.dataset.submerged=String(diving);
if(diving){
 eye[1]=lerp(eye[1],H(eye[0],eye[2])-.30,.70);
}
if(state==='play'){
  const waterPhase=phase!=='beach';
  eye=clearCamera(eye,aim,(xx,zz)=>Math.max(groundHeight(xx,zz)+.28,
    waterPhase&&!diving?H(xx,zz)+.23:-Infinity),
    ([xx,yy,zz])=>Math.abs(xx)<4.5&&zz>HOUSE_Z-3.8&&zz<DOOR_Z&&yy<HOUSE_FLOOR+3.4);
}viewSnap=false;VP=mul(projection(w/h),look(eye,aim));gl.clearColor(.6,.8,.9,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.useProgram(sky);gl.uniform1f(U(sky,'pitch'),(eye[1]-aim[1])*.05);
const lighting=campaignActive?campaign.chapter:0;
gl.uniform1f(U(sky,'warmth'),[.33,.08,.21,.38,.19,.90][lighting]);
gl.uniform1f(U(sky,'overcast'),[.12,.05,.17,.38,.48,.07][lighting]);draw(quad);gl.enable(gl.DEPTH_TEST);use(solid);object([0,0,0],[1,1,1],[.72,.61,.42],8,0,null,coast);use(water);let tr=[];for(let i=0;i<16;i++){let p=wake[i*3];tr.push(p?p.x:0,p?p.z:0,p?p.age:-1)}gl.uniform3fv(U(water,'trail[0]'),tr);gl.uniform3fv(U(water,'trailOrigin'),[x,0,z]);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);draw(state==='home'||state==='homeExplore'||quality===0?seaLow:quality===2?seaHigh:seaMedium);gl.disable(gl.BLEND);use(spray);draw(mist);use(coastal);draw(coastProps);draw(regionLand(campaignActive?campaign.chapter:0));draw(houseMesh);draw(plantMesh);drawRoomArt();use(solid);if(state==='walk'){roomDecor();roomBoards();carriedBoard();}else if(state==='home'){homeCharacter();roomBoards();roomDecor()}
else if(state==='homeExplore'){drawAvatar(standingPose(true),avatarRoot([x,HOUSE_FLOOR+.025,z],heading),true);roomBoards();roomDecor()}else if(phase==='beach'){beachCharacter();drawLeftShoes()}else if(phase==='skimMount'||phase==='skimRide'){skimRider();drawLeftShoes()}else if(state==='intro'&&introRig){
 const q=standingPose(false);
 q.hip[1]+=.036;
 const yaw=1.30+introTurn+t*.24;
 drawImportedRider(q,avatarRoot([-.41,groundHeight(-.41,-31.43)+.02,-31.43],yaw),false,introRig,false,true);
}else if(state!=='intro'){surfer();drawLeftShoes()}drawHeatRivals();gl.enable(gl.BLEND);gl.depthMask(false);use(barrel);draw(barrelMesh);gl.depthMask(true);gl.disable(gl.BLEND);
updateRideHud();$('score').textContent=String(Math.floor(score)).padStart(6,'0');$('status').textContent=(phase==='skimMount'||phase==='skimRide'?'SKIMBOARD':phase==='beach'?(z>shoreLine(x)+.2?'ÁGUA RASA':'NA AREIA'):phase==='ride'?'SURFANDO':phase==='mount'?'ENTRANDO NO MAR':phase==='wipe'?'WIPEOUT':phase==='swim'?'NATAÇÃO':'REMADA LIVRE')+' · '+Math.hypot(vx,vz).toFixed(1)+' m/s';if(Math.floor(score)>best){best=Math.floor(score);if(best%25===0)try{localStorage.setItem('wavez-best',String(best))}catch(e){}}$('record').textContent='BEST '+best;$('time').textContent=heat&&activeEvent==='heat'?Math.ceil(Math.max(0,heat.chapter.seconds-heat.clock))+' s':mode==='heat'?Math.ceil(Math.max(0,90-elapsed))+' SEC':isSkim()?'FREE SKIM':'FREE SURF';$('call').textContent=ttl>0?call:'';$('balanceBar').style.width=(rideBalance*100)+'%';$('swell').textContent='SWELL '+amp(nearest(x,z),x).toFixed(1)+' m'}if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('home')==='1')openHome('free');syncScreen();requestAnimationFrame(frame);let savedRider = null;
try { savedRider = localStorage.getItem('wavez-rider'); } catch {}
const riderIndex = Number(savedRider);
bindStory();
loadRider(riderPresets[riderIndex] ? riderIndex : 0, savedRider === null);window.__wavez={get state(){return {phase,x,z,t,score,air,state,mode,chapter:campaignActive?campaign.chapter:null,activeEvent,heatClock:heat?.clock,stand,looseBoard:looseBoard?{...looseBoard}:null,elapsed,dir,rideBalance,sitBlend,waterEntry:phase==='mount'?waterMountDuration-mountTime:0,orbitYaw,boardPitch,boardRoll,boardY,importedRider:{ready:riderAsset.ready,status:riderAsset.status,error:riderAsset.failure,vertices:riderAsset.rig?.vertices||0,garmentMeshes:riderAsset.rig?.garments||0,motionClips:Object.keys(riderAsset.rig?.nativeMotion.actions || {}).length,preset:selectedRider},tubeInside,tubeTimer,tubeBest,rideQ,trickName,camMode,dive,heading,vx,vz,gear:{...gear},walkTime,beachShoes}}};}catch(error){document.getElementById('error').style.display='block';document.getElementById('error').textContent='Erro ao iniciar WAVEZ: '+error.message;console.error(error);}})();
