import { competitors, createRival, stepRival } from './rival-ai.js';

export const chapters = [
  { place:'Matinhos', title:'Primeiro verão', event:'Bateria do trapiche', speaker:'Mestre Beto',
    dialogue:'A direita abre perto da espuma. Rema por fora, espera a crista chegar e fica de pé. O Duda já está lá esperando pra bateria amistosa.',
    scene:[
      ['Bia','Tenho doze poses nesse filme. Guarda uma boa pra mim.'],
      ['Duda','À direita do trapiche dá para voltar remando sem levar o próximo jogo na cabeça. Eu mostro.'],
      ['Mestre Beto','Primeiro ache a onda, depois pensa em aparecer na foto.'],
    ],
    objective:'Pegue a primeira onda e fique de pé.', task:'ride', rivals:['Duda'], seconds:70, target:2 },
  { place:'Caiobá', title:'Mostre seu valor', event:'Taça de Caiobá', speaker:'Fábio',
    dialogue:'Você pegou uma onda em Matinhos e já quer vestir lycra de competição? Quero ver voltar pra espuma sem perder a linha.',
    scene:[
      ['Bia','Sua foto ficou boa. A do Fábio vai sair no cartaz, mas até a final eu quero ver quem sobra na água.'],
      ['Fábio','Você pegou uma onda em Matinhos e já quer vestir lycra de competição? Quero ver voltar pra espuma sem perder a linha.'],
      ['Duda','Se cortar cedo demais, você entrega a onda. Deixa ela abrir antes de voltar com X.'],
    ],
    objective:'Complete um cutback com X enquanto surfa.', task:'cutback', rivals:['Fábio','Duda'], seconds:80, target:3 },
  { place:'Pontal do Paraná', title:'Além da areia', event:'Desafio da vazante', speaker:'Caio',
    dialogue:'Na vazante fica só uma lâmina d’água. Corre, solta o skim e espera o pouso. Depois a gente se encontra no pico, de prancha de surfe.',
    scene:[
      ['Caio','O fabricante da minha prancha é o meu tio. Se riscar, ele remenda. Se cair, aí é problema seu.'],
      ['Caio','Na vazante fica só uma lâmina d’água. Corre, solta o skim e espera o pouso.'],
      ['Cris','A pista tá livre até a próxima série. Depois os três pegam o mar de prancha grande.'],
    ],
    objective:'Aterrisse um ollie ou shuvit no skimboard.', task:'skim', rivals:['Caio','Duda'], seconds:80, target:4 },
  { place:'Pontal do Sul', title:'Dentro da onda', event:'Clássico do canal', speaker:'Nando',
    dialogue:'A espuma esconde a entrada. Vem de baixo, agacha quando o lábio fechar e procura o clarão na saída.',
    scene:[
      ['Nando','No canal a corrente tira você do lugar sem avisar. Olha para a ponta do trapiche para saber onde está.'],
      ['Nando','Vem de baixo, agacha quando o lábio fechar e procura o clarão na saída.'],
      ['Tainá','A primeira vez eu só pensei em respirar. Depois você descobre que sobra tempo pra escolher a linha.'],
    ],
    objective:'Fique um segundo no tubo e saia surfando.', task:'barrel', rivals:['Nando','Tainá'], seconds:90, target:4 },
  { place:'Ilha do Mel', title:'A prova', event:'Classificatória da Ilha', speaker:'Tainá',
    dialogue:'O mar tá bonito, mas uma onda só não resolve. Fecha a primeira e volta com calma. A segunda é que te leva pra final.',
    scene:[
      ['Cris','O barco atrasou, mas a maré esperou a gente. Quem passar aqui corre em Matinhos no fim de semana.'],
      ['Tainá','Uma onda só não resolve. Fecha a primeira e volta com calma. A segunda é que te leva pra final.'],
      ['Bia','Sobrou uma pose do primeiro rolo. Quero usar quando você chegar em casa com a taça.'],
    ],
    objective:'Some pelo menos 320 pontos em uma sessão de treino.', task:'score', rivals:['Tainá','Nando','Caio'], seconds:90, target:5 },
  { place:'Matinhos', title:'O campeão do verão', event:'Final do Circuito Paranaense', speaker:'Fábio',
    dialogue:'Lembro da primeira vez que você apareceu aqui. Hoje a praia inteira veio ver a final. Boa bateria. Na água, a conversa é outra.',
    scene:[
      ['Fábio','Eu achava que você ia embora depois de Caiobá. Que bom que ficou. Hoje eu quero ganhar de você na água.'],
      ['Mestre Beto','Eu guardava a prancha no quarto porque não conhecia ninguém aqui. Agora tem gente esperando você no trapiche.'],
      ['Cris','Semifinal primeiro. A bateria decisiva sai depois da próxima série.'],
    ],
    objective:'Aterrisse um aéreo limpo antes da final.', task:'air', rivals:['Fábio','Tainá','Nando'], seconds:105, target:6 },
];

export const sideSessions=[
  { id:'firstRoll', title:'O primeiro rolo', speaker:'Bia', objective:'Fique de pé numa onda por 3 segundos para a Bia fazer a foto.', goal:'steadyRide', cash:25 },
  { id:'twinFin', title:'Teste de quilhas', speaker:'Duda', objective:'Teste a fish do Duda e complete um cutback limpo.', goal:'fishCutback', board:6, cash:32 },
  { id:'wetSand', title:'Areia em movimento', speaker:'Caio', objective:'Some 240 pontos numa sessão de skimboard.', goal:'skimTotal', board:16, cash:40 },
  { id:'daybreak', title:'Antes do sino', speaker:'Nando', objective:'Saia de um tubo de 1,6 segundo na sessão da manhã.', goal:'longTube', mode:'tube', cash:44 },
  { id:'twoFrames', title:'Duas poses', speaker:'Bia', objective:'Aterre um aéreo e feche a sessão com 400 pontos.', goal:'airTotal', cash:55 },
  { id:'encore', title:'Última onda do verão', speaker:'Tainá', objective:'Depois de um cutback e um aéreo, chegue a 480 pontos de surfe.', goal:'closingRun', cash:70 },
];

const key='wavez-campaign-v1';
export function loadCampaign() {
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if (data?.version===1 && Number.isInteger(data.chapter) &&
        data.chapter>=0 && data.chapter<chapters.length && [0,1,2].includes(data.rider) &&
        ['training','heat','semi','champion'].includes(data.stage) && data.gear &&
        Number.isFinite(data.reputation) && Number.isFinite(data.cash)) {
      if(!Array.isArray(data.results))data.results=[];
      if(!Array.isArray(data.sideResults))data.sideResults=[];
      return data;
    }
  } catch {}
  return null;
}
export function saveCampaign(data) {
  try { localStorage.setItem(key,JSON.stringify(data)); return true; } catch { return false; }
}
export function newCampaign(rider,gear) {
  return { version:1, chapter:0, stage:'training', rider, gear:{...gear}, reputation:0, cash:0, results:[], sideResults:[] };
}

export function chapterDialogue(chapter,stage) {
  if(stage==='champion')return [
    ['Bia','Olha pra cá. A última pose era essa mesmo.'],
    ['Fábio','Te vejo amanhã? Sem bateria. Só onda.'],
    ['Mestre Beto','Essa taça fica na casa. Amanhã, cedo, tem onda de novo.'],
  ];
  if(stage==='training')return chapter.scene;
  return [
    ['Cris',stage==='semi'?'Os dois primeiros avançam. A final sai logo depois.'
      :`Próxima bateria: ${chapter.event}. As duas melhores ondas de cada surfista valem para a classificação.`],
    [chapter.speaker,chapter.dialogue.match(/[^.!?]+[.!?]/)?.[0].trim()??chapter.dialogue],
    ['Bia','A câmera já está rodando. A gente conversa quando vocês voltarem.'],
  ];
}

const briefings={
  Duda:'É a primeira bateria dele. Quero ver se a gente divide o pico direitinho.',
  Fábio:'Caiobá me conhece. Agora quero que o resultado fale quando eu estiver fora daqui.',
  Caio:'Primeiro eu quero acertar a aterrissagem. Depois eu vejo se alguém fez melhor.',
  Nando:'Tem uma onda abrindo por trás da espuma. Vou esperar a próxima série.',
  Tainá:'Já escolhi a minha linha. Agora preciso de duas ondas, sem pressa.',
};
export function heatInterview(chapter,stage,result) {
  if(!result){
    const guest=chapter.rivals[0];
    return { label:'Antes da bateria', name:guest, line:briefings[guest], event:chapter.event, seconds:4.1 };
  }
  const {passed,final,semifinal}=result;
  if(final&&passed)return {label:'Depois da final',name:'Bia',line:'A taça fica em Matinhos. O último rolo do verão termina aqui.'};
  if(semifinal&&passed)return {label:'Depois da semifinal',name:'Cris',line:'A vaga na final está garantida. Respira e escolhe bem a primeira onda.'};
  if(passed)return {label:'Depois da bateria',name:'Mestre Beto',line:'Guarda o que funcionou hoje. Na próxima praia o mar muda, mas a leitura fica.'};
  return {label:'Depois da bateria',name:'Tainá',line:'Eu já saí de uma bateria sem nota. Volta pro treino e tenta outra vez. O circuito continua.'};
}

export function newSideProgress(session) {
  return { session, rideSeconds:0, hasAir:false, hasCutback:false };
}
export function updateSideProgress(progress,dt,frame) {
  if(frame.phase==='ride')progress.rideSeconds+=dt;
  else progress.rideSeconds=0;
  const { score, previousScore, trick, phase, previousAir, air, tubeBest, tubeInside }=frame;
  const landed=phase==='ride'&&previousAir>0&&air===0&&score-previousScore>=180;
  progress.hasAir||=landed;
  progress.hasCutback||=phase==='ride'&&trick==='cutback'&&score-previousScore>=125;
  switch(progress.session.goal){
    case 'steadyRide':return progress.rideSeconds>=3;
    case 'fishCutback':return progress.hasCutback;
    case 'skimTotal':return phase==='skimRide'&&score>=240;
    case 'longTube':return phase==='ride'&&!tubeInside&&tubeBest>=1.6;
    case 'airTotal':return progress.hasAir&&score>=400;
    case 'closingRun':return progress.hasAir&&progress.hasCutback&&score>=480;
    default:return false;
  }
}

export function eventRules(chapter, stage) {
  if(stage==='semi')return {...chapter,event:`Semifinal · ${chapter.place}`,rivals:['Tainá','Caio','Duda'],seconds:85,target:4.5};
  return chapter;
}
export function newHeat(chapter,time,playerX) {
  return {
    clock:0, notes:[], active:null, chapter, rivals:chapter.rivals.map((name,i)=>createRival(name,i,playerX,time)),
    interference:0, announcement:'', announcementId:0, priority:'Livre', rankVersion:0,
  };
}

const grade=(points,variety=0)=>Math.min(10,Math.round((Math.sqrt(Math.max(0,points))*.36+variety*.24)*10)/10);

function summarize({name,notes,interference=0}) {
  const sorted=[...notes].sort((a,b)=>b-a).slice(0,2);
  const total=(sorted[0]||0)+(sorted[1]||0)*(interference>=2?0:interference===1?.5:1);
  return {name,notes:sorted,total:Math.round(total*100)/100,interference};
}
export function rankHeat(heat) {
  if(heat.rank?.version===heat.rankVersion)return heat.rank.table;
  const table=[summarize({name:'Você',notes:heat.notes,interference:heat.interference}),...heat.rivals.map(summarize)]
    .sort((a,b)=>b.total-a.total || (b.notes[0]||0)-(a.notes[0]||0) || Number(a.name==='Você')-Number(b.name==='Você'));
  heat.rank={version:heat.rankVersion,table};
  return table;
}

function announce(heat,message) {
  heat.announcement=message;
  heat.announcementId++;
}

function sameLine(a,b) {
  if(a.wave!==b.wave||Math.abs(a.z-b.z)>4)return false;
  const fromA=b.x-a.x;
  return Math.abs(fromA)<4.6||(fromA*a.direction>0&&Math.abs(fromA)<10.5);
}
function playerLine(player) {
  if(!Number.isFinite(player.wave)||!Number.isFinite(player.x)||!Number.isFinite(player.z))return null;
  return {name:'Você',wave:player.wave,x:player.x,z:player.z,direction:Math.sign(player.vx)||1};
}

function canLaunch(heat,rival,wave,line) {
  const proposing={...rival,wave};
  if(line&&sameLine(line,proposing))return false;
  return !heat.rivals.some(other=>other!==rival&&other.phase==='ride'&&sameLine(other,proposing));
}

export function updateHeat(heat,dt,time,player) {
  heat.clock+=dt;
  const line=player.phase==='ride'?playerLine(player):null;
  if(player.phase==='ride'){
    if(!heat.active){
      const blocking=line&&heat.rivals.find(rival=>rival.phase==='ride'&&sameLine(rival,line));
      if(blocking){
        heat.interference++;
        heat.rankVersion++;
        announce(heat,`Interferência na onda de ${blocking.name} · desconto na segunda nota`);
      }
      heat.active={start:player.previousScore,age:0,moves:new Set(),flow:0};
    }
    heat.active.age+=dt;
    const speed=Number.isFinite(player.vx)?Math.abs(player.vx):0;
    const control=Number.isFinite(player.balance)?player.balance:.6;
    heat.active.flow+=dt*Math.min(14,speed)*Math.max(0,control)*.28;
    if(player.score-player.previousScore>18&&(player.maneuver?.name||player.trick))heat.active.moves.add(player.maneuver?.name||player.trick);
  }else if(heat.active) closeRide(heat,player.score,player.phase==='wipe');

  for(const rival of heat.rivals) {
    const action=stepRival(rival,dt,time,(surfer,wave)=>canLaunch(heat,surfer,wave,line));
    if(action?.kind==='wave'){
      const note=grade(action.points,action.variety);
      rival.notes.push(note);
      heat.rankVersion++;
      announce(heat,`${rival.name} · ${note.toFixed(1)} na onda`);
    }else if(action?.kind==='move')announce(heat,`${rival.name} · ${action.name}`);
  }

  const leading=heat.rivals.find(rival=>rival.phase==='ride');
  heat.priority=line?'Você':leading?.name??'Livre';
}

export function closeRide(heat,score,wipe=false) {
  if(!heat.active)return;
  const {start,age,moves,flow}=heat.active;
  if(age>.75&&score>start){
    const note=grade((score-start+flow)*(wipe?.55:1),moves.size);
    heat.notes.push(note);
    heat.rankVersion++;
    announce(heat,`Sua onda · ${note.toFixed(1)}`);
  }
  heat.active=null;
}

export { competitors };
