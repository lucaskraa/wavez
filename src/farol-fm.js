import {createShoreSound} from './shore-sound.js';

const audioUrl = name => new URL('../assets/audio/'+name+'.ogg',import.meta.url).href;
const relay = [
  ['Tea Roots','tea-roots','Kevin MacLeod',-18.17],
  ['Easy Jam','easy-jam','Kevin MacLeod',-18.54],
  ['Dub Eastern','dub-eastern','Kevin MacLeod',-16.74],
  ['Rhastafarian','rhastafarian','Jason Shaw',-17],
  ['Dub Feral','dub-feral','Kevin MacLeod',-16.64],
  ['Dark Red Wine','dark-red-wine','Jason Shaw',-17],
  ['Chill Wave','chill-wave','Kevin MacLeod',-17.11],
].map(([name,file,artist,loudness])=>({
  name,artist,url:audioUrl(file),gain:10**((-17-loudness)/20),
}));

const prefKey = 'wavez-audio-mix-v1';
const channelDefaults = {master:.84,music:.72,ambient:.73,effects:.78,voice:.87};
const inRange = n => Math.max(0,Math.min(1,n));

function loadSettings() {
  const channels = {...channelDefaults};
  let enabled = true;
  let muted = false;
  try {
    const raw = JSON.parse(localStorage.getItem(prefKey)||'{}');
    for (const key of Object.keys(channels)) {
      if(Number.isFinite(raw.channels?.[key])) channels[key] = inRange(raw.channels[key]);
    }
    const legacy = localStorage.getItem('wavez-radio-volume');
    if(raw.channels?.music===undefined&&legacy!==null&&Number.isFinite(Number(legacy)))channels.music = inRange(Number(legacy));
    enabled = raw.enabled??(localStorage.getItem('wavez-music')!=='off');
    muted = raw.muted===true;
  } catch {}
  return {channels,enabled,muted};
}

const spokenFiles = {
  id:audioUrl('farol-id'),
  intro:audioUrl('farol-intro'),
  heat:audioUrl('farol-heat'),
  result:audioUrl('farol-result'),
};
const fadeLength = 1.6;
const curvePoints = 30;

export function createFarolFM({trackChanged=()=>{},statusChanged=()=>{}}={}) {
  const settings = loadSettings();
  let context,buses,world,source;
  let current = null;
  let decks = [];
  let voices = {};
  let busy = null;
  let fade = null;
  let plays = 0;
  let voiceUntil = 0;
  let retry = 0;
  let status = 'pronta';
  let scene = {};
  let retryAt = 0;
  let waitingForGesture = false;

  function setStatus(value) {
    if (status === value) return;
    status = value;
    statusChanged(value);
  }

  function persist() {
    try {
      localStorage.setItem(prefKey,JSON.stringify(settings));
      localStorage.setItem('wavez-radio-volume',String(settings.channels.music));
      localStorage.setItem('wavez-music',settings.enabled?'on':'off');
    } catch {}
  }

  function boot() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if(!Context || context) return;
    context = new Context();
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -6;
    compressor.knee.value = 6;
    compressor.ratio.value = 3;
    compressor.release.value = .10;
    compressor.connect(context.destination);
    buses = Object.fromEntries(Object.keys(channelDefaults).map(key=>[key,context.createGain()]));
    buses.master.connect(compressor);
    for (const channel of ['music','ambient','effects','voice']) buses[channel].connect(buses.master);

    decks = ['a','b'].map(name=>{
      const audio = new Audio();
      audio.preload = 'auto';
      audio.playsInline = true;
      audio.hidden = true;
      audio.dataset.farolDeck = name;
      audio.dataset.farolRole = 'standby';
      document.body.append(audio);
      const volume = context.createGain();
      volume.gain.value = 0;
      context.createMediaElementSource(audio).connect(volume).connect(buses.music);
      const deck = {audio,volume:volume.gain,index:-1,serial:0};
      audio.addEventListener('ended',()=>{if(deck===current) advance(false);});
      audio.addEventListener('timeupdate',tick);
      audio.addEventListener('error',()=>{
        if(deck!==current||deck.audio.error?.code===1) return;
        if(++retry>=relay.length){setStatus('sem sinal');return;}
        advance(false);
      });
      return deck;
    });

    world = createShoreSound(context,buses.ambient,buses.effects);
    for(const [kind,url] of Object.entries(spokenFiles)) {
      voices[kind] = fetch(url).then(response=>{
        if(!response.ok) throw new Error('Farol FM voice');
        return response.arrayBuffer();
      }).then(data=>context.decodeAudioData(data)).catch(()=>null);
    }
    applyLevels();
  }

  function applyLevels() {
    if(!context) return;
    const now = context.currentTime;
    const {channels,muted} = settings;
    for(const key of Object.keys(channels)) {
      let level = channels[key];
      if (key==='master'&&muted) level=0;
      if (key==='music') level *= now<voiceUntil?.34 : scene.dialogue?.52 : scene.submerged?.82:1;
      buses[key].gain.setTargetAtTime(level,now,.12);
    }
  }

  function prepare(deck,index) {
    if(deck.index===index) return;
    deck.serial++;
    deck.index=index;
    deck.audio.src=relay[index].url;
    deck.audio.load();
  }

  function disposeFade() {
    if(!fade) return;
    const old = fade.from;
    old.audio.pause();
    old.volume.cancelScheduledValues(context.currentTime);
    old.volume.setValueAtTime(0,context.currentTime);
    old.audio.dataset.farolRole='standby';
    fade = null;
  }

  function planFade(deck,next) {
    const remaining=deck.audio.duration-deck.audio.currentTime;
    const duration=Math.min(fadeLength,next.audio.duration||fadeLength,remaining);
    if(!(duration>=.17)) return false;
    const now=context.currentTime;
    const input = new Float32Array(curvePoints);
    const output = new Float32Array(curvePoints);
    for(let i=0;i<curvePoints;i++){
      const theta=i/(curvePoints-1)*Math.PI/2;
      input[i]=Math.sin(theta)*relay[next.index].gain;
      output[i]=Math.cos(theta)*relay[deck.index].gain;
    }
    deck.volume.cancelScheduledValues(now);
    next.volume.cancelScheduledValues(now);
    next.volume.setValueCurveAtTime(input,now,duration);
    deck.volume.setValueCurveAtTime(output,now,duration);
    deck.audio.dataset.farolRole='outgoing';
    fade={from:deck,through:now+duration};
    return true;
  }

  function announceDeck(deck,previous,overlap) {
    const now=context.currentTime;
    current=deck;
    retry=0;
    waitingForGesture=false;
    deck.audio.dataset.farolRole='active';
    if(!previous||!overlap||!planFade(previous,deck)){
      if(previous&&previous!==deck){
        fade={from:previous,through:now};
        disposeFade();
      }
      deck.volume.cancelScheduledValues(now);
      deck.volume.setValueAtTime(relay[deck.index].gain,now);
    }
    trackChanged(relay[deck.index]);
    setStatus('no ar');
    if(previous&&++plays%3===0) speak('id');
    const spare=decks.find(d=>d!==deck);
    if(!fade&&spare) prepare(spare,(deck.index+1)%relay.length);
  }

  function play(deck,index,previous=null,overlap=false,same=false) {
    if(!settings.enabled||busy) return;
    prepare(deck,index);
    const token=Symbol();
    busy=token;
    const serial=deck.serial;
    if(previous!==deck){
      deck.volume.cancelScheduledValues(context.currentTime);
      deck.volume.setValueAtTime(0,context.currentTime);
    }
    deck.audio.play().then(()=>{
      if(busy!==token||deck.serial!==serial)return;
      busy=null;
      if(!settings.enabled){deck.audio.pause();return;}
      announceDeck(deck,same?null:previous,overlap);
    },error=>{
      if(busy!==token||deck.serial!==serial)return;
      busy=null;
      if(!settings.enabled)return;
      if(error?.name==='NotAllowedError'){
        if(previous&&previous!==deck&&!overlap){
          play(previous,index,null,false,true);
          return;
        }
        if(overlap){retryAt=context.currentTime+2;return;}
        waitingForGesture = true;
        setStatus('toque para ativar');
        return;
      }
      if(overlap){retryAt=context.currentTime+2;return;}
      if(++retry>=relay.length){setStatus('sem sinal');return;}
      const alternate=decks.find(candidate=>candidate!==deck);
      play(alternate,(index+1)%relay.length,previous,false);
    });
  }

  function advance(overlap) {
    if(!settings.enabled||!current||busy||waitingForGesture) return;
    if(fade) disposeFade();
    const next=decks.find(candidate=>candidate!==current);
    play(next,(current.index+1)%relay.length,current,overlap);
  }

  function tick() {
    if(!context) return;
    const now=context.currentTime;
    if(fade&&now>=fade.through){
      disposeFade();
      prepare(decks.find(candidate=>candidate!==current),(current.index+1)%relay.length);
    }
    if(!settings.enabled||!current||current.audio.paused||busy||fade||now<retryAt)return;
    const remaining=current.audio.duration-current.audio.currentTime;
    if(remaining>0&&remaining<=fadeLength)advance(true);
  }

  function start() {
    try {
      boot();
      if(!context){setStatus('indisponível');return;}
      if(context.state!=='running') context.resume().catch(()=>setStatus('toque para ativar'));
      if(!settings.enabled||busy)return;
      waitingForGesture=false;
      if(!current) play(decks[0],0);
      else if(current.audio.ended) advance(false);
      else if(current.audio.paused) play(current,current.index,null,false,true);
    } catch {
      setStatus('indisponível');
    }
  }

  async function speak(kind) {
    if(!context||settings.muted||context.currentTime<voiceUntil-.35)return;
    const buffer=await voices[kind];
    if(!buffer||context.state!=='running'||context.currentTime<voiceUntil-.35)return;
    source=context.createBufferSource();
    source.buffer=buffer;
    source.connect(buses.voice);
    source.start();
    voiceUntil=context.currentTime+buffer.duration+.17;
    applyLevels();
  }

  function setEnabled(enabled) {
    settings.enabled=enabled;
    persist();
    if(enabled){
      start();
    }else{
      busy=null;
      for(const deck of decks)deck.audio.pause();
      disposeFade();
      if(current){
        current.volume.cancelScheduledValues(context.currentTime);
        current.volume.setValueAtTime(relay[current.index].gain,context.currentTime);
      }
      setStatus('desligada');
    }
  }

  function setMuted(muted) {
    settings.muted=muted;
    persist();
    applyLevels();
    if(!muted)start();
  }

  function setVolume(channel,value) {
    if(!(channel in settings.channels)||!Number.isFinite(value))return;
    settings.channels[channel]=inRange(value);
    applyLevels();
    persist();
  }

  function update(nextScene) {
    scene=nextScene;
    if(!context)return;
    world.update(scene);
    tick();
    applyLevels();
  }

  return {
    settings,start,setEnabled,setMuted,setVolume,update,speak,
    effect:(...args)=>world?.effect(...args),
    track:()=>relay[current?.index??0],
  };
}
