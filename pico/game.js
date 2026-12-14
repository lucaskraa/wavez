const $=id=>document.getElementById(id),keys=new Set(),held=k=>+keys.has(k)
let t=0,x=0,z=2.35,v=6,dz=0,score=0,combo=0,chain=0,last='',name='',mode='',state='menu',left=90,balance=0,jump=0,spin=0,down=0,prone=0,long=false,view=false,paused=false,record=0,cool=0,tube=0,drop=0
try{record=+localStorage.wavezPico||0}catch{}
const tracks=['Tea Roots','Easy Jam','Dub Eastern'],radio=new Audio()
let index=-1,personal=[],audio,noise
function tune(){
 let list=personal.length?personal:tracks
 index=(index+1)%(list.length+1);radio.pause()
 $('station').textContent=index===list.length?'FM • desligada':personal.length?list[index].name:'Roots FM  /  '+tracks[index]+' · Kevin MacLeod'
 if(index<list.length){
 radio.volume=.33;radio.src=personal.length?URL.createObjectURL(list[index]):'../assets/audio/'+tracks[index].toLowerCase().replace(' ','-')+'.ogg'
 radio.play().catch(()=>$('station').textContent='M • rádio indisponível')}
}
radio.onended=()=>{if(index===(personal.length||3)-1)index=-1;tune()}
$('music').onclick=()=>$('files').click()
$('files').onchange=e=>{personal=[...e.target.files];index=-1;tune()}
function sound(){
 if(!audio){
 audio=new AudioContext();let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
 let data=b.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()-.5
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter();src.buffer=b;src.loop=true;filter.frequency.value=900;noise=audio.createGain();noise.gain.value=.07
 src.connect(filter).connect(noise).connect(audio.destination);src.start()
 }audio.resume();if(index<0&&location.protocol!=='file:')tune()
}
function home(result=''){
 if(score>record&&mode==='clock'){record=score;try{localStorage.wavezPico=score}catch{}}
 state='menu';paused=false;$('menu').hidden=false;$('hud').hidden=$('hint').hidden=true
 $('info').textContent=result||'Pico de Matinhos  /  Kauê  •  Recorde '+record
}
function start(m){
 sound();mode=m;left=90;score=combo=chain=tube=drop=jump=spin=balance=cool=dz=0;last=name='';paused=false
 $('menu').hidden=true;$('hud').hidden=$('hint').hidden=false
 state=m==='tube'?'ride':'paddle';x=t=0;z=m==='tube'?2.28:4;v=m==='tube'?6:0;prone=+(state==='paddle')
}
$('play').onclick=()=>start('clock');$('free').onclick=()=>start('free');$('training').onclick=()=>start('tube')
$('board').onclick=()=>{long=!long;$('board').textContent='Prancha • '+(long?'Longboard':'Shortboard')}
function points(move,n){
 combo=min(8,combo+1);chain=3.2
 let pts=Math.round(n*(1+.28*(combo-1))*(move===last?.46:1))
 name=move+' +'+pts;last=move;score+=pts
}
function fall(){state='fall';drop=1.45;chain=combo=jump=0;tube=0;v=1}
function key(k){
 if(k==='m')tune()
 if(k==='g'){quality=quality>1?.72:1.5;size();$('station').textContent=quality>1?'Gráficos • alto':'Gráficos • leve'}
 if(k==='v')view=!view
 if(state==='menu'){if(k==='enter')start('clock');return}
 if(k==='escape'){paused=!paused;keys.clear();return}
 if(k==='q'&&paused){home();return}
 if(k==='r'){start(mode);return}
 if(paused)return
 if(k===' '&&state==='paddle'&&v>=3){state='ride';z=2.58;v=6;points('Take-off',100);return}
 if(state!=='ride'||cool>0||jump>0)return
 if(k===' '&&z<2.35&&v>4){jump=.88;spin=held('a')-held('d');tube=0}
 if(k==='x'){points(z>2.65?'Bottom turn':z<1.82?'Snap':'Carve',z>2.65?160:z<1.82?225:90);dz=z>2.3?-2:2;cool=.72;v*=.87}
 if(k==='l'&&long&&abs(balance)<.4&&v>5){points('Hang five',240);cool=1.4}
}
onkeydown=e=>{let k=e.key.toLowerCase();if(k===' ')e.preventDefault();if(!e.repeat){keys.add(k);key(k)}}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>{keys.clear();if(state!=='menu')paused=true}
function step(dt){
 if(paused){$('hint').textContent='Pausa   /   Esc continuar   •   Q menu   •   R reiniciar';return}
 t+=dt;let menu=state==='menu',duck=held('c'),steer=held('s')-held('w'),rail=held('d')-held('a')
 if(!menu&&mode==='clock'&&(left-=dt)<=0){home('Fim da sessão  •  '+score+' pts  /  Melhor '+max(score,record));return}
 cool=max(0,cool-dt);chain=max(0,chain-dt);if(!chain)combo=0
 if(menu){x=-3*sin(t*.55);z=2.57+.29*sin(2*t);v=6;balance=sin(t*1.8)*.24;duck=.24;jump=0;prone=0}
 if(state==='fall'&&(drop-=dt)<=0){state='paddle';z=4;balance=dz=v=0}
 if(state==='paddle'){v=clamp(v+(held('w')?3:-1.7)*dt,0,4);z=max(2.75,z-dt*v*.25)}
 if(state==='ride'){
 v=clamp(v+dt*(6+duck-z*.38-dz*(-1.45)-v),3.3,9)
 dz+=dt*(steer*(long?5:7)-dz*3.6+(2.28-z)*.88)
 z=clamp(z+dz*dt,1.19,4.2)
 balance+=dt*(rail*1.58+sin(3*t)*.24+dz*.35-balance*(long?1.24:.69))
 if(abs(balance)>1)fall()
 if(jump>0){
 jump=max(0,jump-dt)
 if(!jump){if(abs(balance)>.64)fall();else points(spin?'Aéreo 360':'Aéreo',spin?450:270)}
 }
 }
 if(!menu)x-=v*dt
 let barrel=curl(x,t)>.83&&z>1.86&&z<3.04&&!jump&&state==='ride'
 if(barrel){tube+=dt;if(!duck&&tube>.68)fall()}
 else if(tube){if(tube>.36&&state==='ride')points('Tubo',Math.round(tube*350));tube=0}
 let air=sin(jump/.88*PI),y=surface(x,z,t)+.055+air*1.62
 prone+=((state==='paddle'||state==='fall'?1:0)-prone)*min(1,dt*6)
 rig.position.set(x,y-(state==='fall'?.37:0),z)
 rig.rotation.set(.36*(1-prone)+balance*.24,Math.atan(dz/max(v,1))+spin*2*PI*jump/.88,-.09*dz-.28*air)
 if(state==='fall')rig.rotation.z=drop*4
 pose(t,clamp(duck+abs(dz)*.15+.18*air),balance,prone,air,long&&last==='Hang five'&&cool>0?sin(PI*cool/1.4):0)
 let along=barrel||view
 let zoom=max(1,1.45/cam.aspect)
 if(menu){cam.position.set(x+4.3*zoom,y+1.42,z+3.1*zoom);cam.lookAt(x-.95,y+.76,z+1.04)}
 else{
 let dest=new T.Vector3(x+(along?3.95:3.8)*zoom,y+(along?1.06:1.94),z+(along?.23:4.85)*zoom)
 cam.position.lerp(dest,1-exp(-dt*8));cam.lookAt(x-.25,y+.59,z)}
 ocean(x,t,y,z,state==='fall'?3:jump?0:v*.16+abs(dz)*.46)
 if(noise)noise.gain.value=.06+.025*sin(t*1.2)+.025*abs(dz)+.1*+(barrel||state==='fall')
 if(!menu){
 $('hud').innerHTML=(mode==='clock'?Math.ceil(left)+' s':'Matinhos')+'  /  '+Math.round(v*3.6)+' km/h<b>'+score+' pts</b>'+(chain?name+' ×'+combo:'')+'<br>Equilíbrio <meter min="-1" max="1" value="'+balance+'"></meter>'
 $('hint').textContent=state==='fall'?'Caldo! Recupere a prancha':state==='paddle'?v<3?'Segure W para remar':'Espaço • subir na prancha':barrel?'Segure C • tubo '+tube.toFixed(1)+' s':'W/S linha · A/D equilíbrio · X curva · C tubo · Espaço aéreo no alto '+(long?'· L hang five ':'')+'· Esc pausa'
 }
}
home()
let prev=performance.now()
function frame(now){let dt=min(.1,(now-prev)/1000);prev=now;while(dt>0){step(min(.016,dt));dt-=.016}renderer.render(scene,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
