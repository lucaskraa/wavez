import { nearestWave, shoreLine, waveCenter, waveHeight, wavePeel } from './ocean.js';

export const chapters = [
  { place:'Matinhos', title:'Primeiro verão', speaker:'Mestre Beto',
    dialogue:'A direita abre perto da espuma. Rema por fora, espera a crista chegar e fica de pé. O Duda já está lá esperando pra bateria amistosa.',
    objective:'Pegue a primeira onda e fique de pé.', task:'ride', rivals:['Duda'], seconds:70, target:2 },
  { place:'Caiobá', title:'Mostre seu valor', speaker:'Fábio',
    dialogue:'Você pegou uma onda em Matinhos e já quer vestir lycra de competição? Quero ver voltar pra espuma sem perder a linha.',
    objective:'Complete um cutback com X enquanto surfa.', task:'cutback', rivals:['Fábio','Duda'], seconds:80, target:3 },
  { place:'Pontal do Paraná', title:'Evolução', speaker:'Caio',
    dialogue:'Na vazante fica só uma lâmina d’água. Corre, solta o skim e espera o pouso. Depois a gente se encontra no pico, de prancha de surfe.',
    objective:'Aterrisse um ollie ou shuvit no skimboard.', task:'skim', rivals:['Caio','Duda'], seconds:80, target:4 },
  { place:'Pontal do Sul', title:'Controle do oceano', speaker:'Nando',
    dialogue:'A espuma esconde a entrada. Vem de baixo, agacha quando o lábio fechar e procura o clarão na saída.',
    objective:'Fique um segundo no tubo e saia surfando.', task:'barrel', rivals:['Nando','Tainá'], seconds:90, target:4 },
  { place:'Ilha do Mel', title:'A prova', speaker:'Tainá',
    dialogue:'O mar tá bonito, mas uma onda só não resolve. Fecha a primeira e volta com calma. A segunda é que te leva pra final.',
    objective:'Some pelo menos 320 pontos em uma sessão de treino.', task:'score', rivals:['Tainá','Nando','Caio'], seconds:90, target:5 },
  { place:'Matinhos', title:'A grande final', speaker:'Fábio',
    dialogue:'Lembro da primeira vez que você apareceu aqui. Hoje a praia inteira veio ver a final. Boa bateria. Na água, a conversa é outra.',
    objective:'Aterrisse um aéreo limpo antes da final.', task:'air', rivals:['Fábio','Tainá','Nando'], seconds:105, target:6 },
];

const key='wavez-campaign-v1';
export function loadCampaign() {
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if (data?.version===1 && Number.isInteger(data.chapter) &&
        data.chapter>=0 && data.chapter<chapters.length && [0,1,2].includes(data.rider) &&
        ['training','heat','semi','champion'].includes(data.stage) && data.gear &&
        Number.isFinite(data.reputation) && Number.isFinite(data.cash)) return data;
  } catch {}
  return null;
}
export function saveCampaign(data) {
  try { localStorage.setItem(key,JSON.stringify(data)); return true; } catch { return false; }
}
export function newCampaign(rider,gear) {
  return { version:1, chapter:0, stage:'training', rider, gear:{...gear}, reputation:0, cash:0, results:[] };
}

const profiles={
  Duda:{ pace:6.8, line:4.7, interval:9, move:'Carve' },
  Fábio:{ pace:9.5, line:4.3, interval:5, move:'Snap' },
  Caio:{ pace:8.8, line:3.1, interval:4, move:'Aéreo' },
  Nando:{ pace:8, line:2.1, interval:6, move:'Tubo' },
  Tainá:{ pace:8.3, line:4.5, interval:6, move:'Cutback' },
};
export function eventRules(chapter, stage) {
  if(stage==='semi')return {...chapter,rivals:['Tainá','Caio','Duda'],seconds:85,target:4.5};
  return chapter;
}
export function newHeat(chapter, waveTime, playerX) {
  return { clock:0, notes:[], active:null, chapter, rivals:chapter.rivals.map((name,i)=>{
    const x=playerX+(i%2? -1:1)*(5+i*5), z=shoreLine(x)+12+i*3;
    return { name, x, z, homeX:playerX, heading:-Math.PI/2, direction:i%2?-1:1, phase:'paddle',
      wave:nearestWave(x,z,waveTime), age:0, cooldown:1.3+i*2, notes:[], points:0, air:0 };
  }) };
}

const grade=(points, variety=0)=>Math.min(10,Math.round((Math.sqrt(Math.max(0,points))*.36+variety*.23)*10)/10);
const bestTwo=grades=>[...grades].sort((a,b)=>b-a).slice(0,2).reduce((total,mark)=>total+mark,0);
export function rankHeat(heat) {
  const table=[{name:'Você',notes:heat.notes},...heat.rivals];
  return table.map(({name,notes})=>({name,notes:[...notes].sort((a,b)=>b-a).slice(0,2), total:bestTwo(notes)}))
    .sort((a,b)=>b.total-a.total || (b.notes[0]||0)-(a.notes[0]||0) || Number(a.name==='Você')-Number(b.name==='Você'));
}

export function updateHeat(heat, dt, t, player) {
  heat.clock+=dt;
  if(player.phase==='ride'){
    heat.active??={start:player.previousScore,age:0,moves:new Set()};
    heat.active.age+=dt;
    if(player.score-player.previousScore>18&&player.trick)heat.active.moves.add(player.trick);
  }else if(heat.active) closeRide(heat,player.score,player.phase==='wipe');
  for(const rival of heat.rivals)stepRival(rival,dt,t);
}
export function closeRide(heat,score,wipe=false) {
  if(!heat.active)return;
  const {start,age,moves}=heat.active;
  if(age>.75&&score>start)heat.notes.push(grade((score-start)*(wipe?.55:1),moves.size));
  heat.active=null;
}

function stepRival(rival,dt,t) {
  const style=profiles[rival.name];
  rival.age+=dt;
  if(rival.phase==='ride'){
    const height=waveHeight(rival.wave,rival.x,t);
    rival.x+=rival.direction*style.pace*dt;
    const crest=waveCenter(rival.wave,rival.x,t);
    const pocket=crest-style.line+Math.sin(rival.age*.9)*1.25;
    rival.z+=(pocket-rival.z)*Math.min(1,dt*4);
    const cycle=rival.age%style.interval;
    const launch=Math.max(0,cycle-(style.interval-1));
    rival.air=style.move==='Aéreo'?Math.sin(launch*Math.PI)*.7:0;
    rival.heading=rival.direction>0?0:Math.PI;
    rival.points+=dt*(9+height*3);
    if(cycle<dt)rival.points+=style.move==='Tubo'?45*wavePeel(rival.wave,rival.x,t):35;
    const stranded=rival.z<shoreLine(rival.x)+2;
    const risky=style.move==='Aéreo'&&rival.age>5&&height>4.7;
    if(stranded||height<1.25||Math.abs(rival.x-rival.homeX)>29||risky){
      if(rival.age>1)rival.notes.push(grade(rival.points*(risky?.63:1),1));
      rival.phase=risky?'wipe':'paddle';
      rival.age=0;
      rival.cooldown=2.8;
      rival.air=0;
    }
    return;
  }
  if(rival.phase==='wipe'&&rival.age<1.1)return;
  rival.phase='paddle';
  rival.cooldown=Math.max(0,rival.cooldown-dt);
  rival.x+=(Math.sign(rival.homeX-rival.x)||1)*dt*1.9;
  rival.z+=(shoreLine(rival.x)+18-rival.z)*Math.min(1,dt*.25);
  const wave=nearestWave(rival.x,rival.z,t);
  const distance=rival.z-waveCenter(wave,rival.x,t);
  if(!rival.cooldown&&distance>-7&&distance<0&&waveHeight(wave,rival.x,t)>1.3){
    rival.wave=wave;
    rival.phase='ride';
    rival.age=0;
    rival.points=0;
    rival.direction=rival.x>rival.homeX?-1:1;
  }
}
